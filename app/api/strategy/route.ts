import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { db } from "@/lib/db";
import { getOptimizedContext } from "@/lib/contextOptimizer";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";
import { STRATEGY_SYSTEM_PROMPT, buildStrategyUserPrompt } from "@/lib/prompts/strategy";
import { StrategySchema } from "@/lib/validators/strategySchema";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, userId = "demo-user", side, issue, jurisdiction } = await request.json();
        if (!caseId || !side || !issue) {
            return NextResponse.json({ error: "caseId, side, and issue are required" }, { status: 400 });
        }

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        const existingCase = await db.case.findUnique({ where: { id: caseId } });
        const cacheKey = `${side}_${issue}`;
        const existingStrategyCache = (existingCase?.strategy as Record<string, any>) || {};

        if (existingStrategyCache[cacheKey]) {
            return NextResponse.json(existingStrategyCache[cacheKey]);
        }

        const context = await getOptimizedContext(caseId, issue);

        let result = null;
        let attempts = 0;

        while (attempts < 2 && !result) {
            const response = await gemini.models.generateContent({
                model: "gemini-2.5-flash",
                contents: buildStrategyUserPrompt(context, side, issue, jurisdiction ?? "General"),
                config: {
                    systemInstruction: STRATEGY_SYSTEM_PROMPT,
                    temperature: 0.4,
                    responseMimeType: "application/json",
                }
            });

            const tokens = response.usageMetadata?.totalTokenCount ?? 0;
            await recordUsage(userId, "strategy", tokens);

            try {
                const parsed = JSON.parse(response.text ?? "{}");
                result = StrategySchema.parse(parsed);
            } catch {
                attempts++;
            }
        }

        if (!result) return NextResponse.json({ error: "AI returned invalid response" }, { status: 502 });

        existingStrategyCache[cacheKey] = result;
        await db.case.update({
            where: { id: caseId },
            data: { strategy: existingStrategyCache }
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Strategy error:", error);
        return NextResponse.json({ error: "Strategy generation failed" }, { status: 500 });
    }
}
