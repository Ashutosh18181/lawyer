import { db } from "@/lib/db";

const FREE_DAILY_LIMIT = 50;
const FREE_UPLOAD_LIMIT = 3;

export async function checkRateLimit(
    userId: string,
    type: "upload" | "ai"
): Promise<{ allowed: boolean; reason?: string }> {
    return { allowed: true };
}

export async function recordUsage(
    userId: string,
    type: string,
    tokens: number
) {
    await db.usage.create({
        data: { userId, type, tokens },
    });
}
