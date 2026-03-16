import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
    _request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const caseRecord = await db.case.findUnique({
            where: { id: params.id, deletedAt: null },
            select: { id: true, status: true, title: true },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: "Case not found" }, { status: 404 });
        }

        return NextResponse.json(caseRecord);
    } catch (error) {
        console.error("Status check error:", error);
        return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 });
    }
}
