import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getPineconeIndex } from "@/lib/pinecone";

export const dynamic = "force-dynamic";

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const caseId = params.id;

        // Check if case exists
        const caseRecord = await db.case.findUnique({ where: { id: caseId } });
        if (!caseRecord) {
            return NextResponse.json({ error: "Case not found" }, { status: 404 });
        }

        // 1. Delete vectors from Pinecone
        try {
            const index = getPineconeIndex();
            // Delete all vectors matching this caseId metadata
            // Not all Pinecone tiers support delete-by-metadata, but standard does.
            // Alternatively, fetch all chunk IDs to delete individually
            const chunks = await db.chunk.findMany({
                where: { caseId },
                select: { vectorId: true }
            });
            const vectorIds = chunks.map(c => c.vectorId);

            if (vectorIds.length > 0) {
                // Batch delete in chunks of 1000 if needed, but usually cases are < 1000
                const batchSize = 1000;
                for (let i = 0; i < vectorIds.length; i += batchSize) {
                    const batch = vectorIds.slice(i, i + batchSize);
                    await index.deleteMany(batch);
                }
            }
        } catch (vidErr) {
            console.error("Error deleting vectors from Pinecone:", vidErr);
            // Continue with DB deletion even if vector delete fails
        }

        // 2. Delete database records (Cascade will handle chunks if configured, but we do soft delete usually, or explicit delete)
        await db.chunk.deleteMany({ where: { caseId } });
        await db.case.delete({ where: { id: caseId } });

        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error) {
        console.error("Failed to delete case:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
