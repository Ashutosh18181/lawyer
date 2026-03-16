import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const cases = await db.case.findMany({
            where: { deletedAt: null },
            orderBy: { createdAt: "desc" },
            take: 20,
            select: { id: true, title: true, fileName: true, status: true, createdAt: true },
        });
        return NextResponse.json({ cases });
    } catch {
        return NextResponse.json({ cases: [] });
    }
}
