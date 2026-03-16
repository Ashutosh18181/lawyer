import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { gemini } from "@/lib/gemini";
import { getPineconeIndex } from "@/lib/pinecone";
import { extractTextFromBuffer, chunkText } from "@/lib/pdf";
import { checkRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
const ALLOWED_MIME = "application/pdf";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const uploadId = formData.get("uploadId") as string | null;
        // In real app, get userId from session. Using placeholder for demo.
        const userId = formData.get("userId") as string ?? "demo-user";

        if (!file || !uploadId) {
            return NextResponse.json({ error: "file and uploadId are required" }, { status: 400 });
        }

        // --- Demo User Auto-Creation ---
        await db.user.upsert({
            where: { id: userId },
            update: {},
            create: { id: userId, email: `${userId}@example.com`, name: "Demo User" }
        });
        // ---------------------------------

        // File size check
        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json({ error: "File exceeds 25MB limit" }, { status: 413 });
        }

        // MIME type check
        if (file.type !== ALLOWED_MIME) {
            return NextResponse.json({ error: "Only PDF files are accepted" }, { status: 415 });
        }

        // Rate limit check
        const { allowed, reason } = await checkRateLimit(userId, "upload");
        if (!allowed) {
            return NextResponse.json({ error: reason }, { status: 429 });
        }

        // Idempotency: check if upload already processed
        const existing = await db.case.findUnique({ where: { uploadId } });
        if (existing) {
            return NextResponse.json({ caseId: existing.id, status: existing.status }, { status: 200 });
        }

        // Create case record immediately
        const newCase = await db.case.create({
            data: {
                userId,
                title: file.name.replace(".pdf", ""),
                fileName: file.name,
                uploadId,
                status: "PROCESSING",
            },
        });

        // Return immediately — process in background
        const caseId = newCase.id;

        // Background processing (non-blocking)
        processCase(caseId, file).catch(async (err) => {
            console.error("Processing error:", err);
            await db.case.update({ where: { id: caseId }, data: { status: "FAILED" } });
        });

        return NextResponse.json({ caseId, status: "PROCESSING" }, { status: 202 });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}

async function processCase(caseId: string, file: File) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractTextFromBuffer(buffer);

    if (!text.trim()) {
        throw new Error("Could not extract text from PDF");
    }

    const chunks = chunkText(text, 800, 80);
    const index = getPineconeIndex();

    // Generate embeddings in batches of 10
    const batchSize = 10;
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const embeddingRes = await gemini.models.embedContent({
            model: "gemini-embedding-001",
            contents: batch,
            config: { outputDimensionality: 1024 }
        });

        const vectors = embeddingRes.embeddings!.map((emb, j) => ({
            id: `${caseId}-chunk-${i + j}`,
            values: emb.values!,
            metadata: { caseId, chunkIndex: i + j, content: batch[j] },
        }));

        await index.upsert(vectors);

        // Store chunks in DB (vectorId only, no embedding JSON)
        await db.chunk.createMany({
            data: batch.map((content, j) => ({
                caseId,
                content,
                vectorId: `${caseId}-chunk-${i + j}`,
                chunkIndex: i + j,
            })),
        });
    }

    await db.case.update({ where: { id: caseId }, data: { status: "READY" } });
}
