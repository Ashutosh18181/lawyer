import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { db } from "@/lib/db";
import { getOptimizedContext } from "@/lib/contextOptimizer";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";
import { RISK_SYSTEM_PROMPT, buildRiskUserPrompt } from "@/lib/prompts/risk";
import { RiskSchema } from "@/lib/validators/riskSchema";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, userId = "demo-user" } = await request.json();
        if (!caseId) return NextResponse.json({ error: "caseId required" }, { status: 400 });

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        const existingCase = await db.case.findUnique({ where: { id: caseId } });
        if (existingCase?.risk) {
            return NextResponse.json(existingCase.risk);
        }

        const context = await getOptimizedContext(caseId);

        let result = null;
        let attempts = 0;

        while (attempts < 2 && !result) {
            const response = await gemini.models.generateContent({
                model: "gemini-2.5-flash",
                contents: buildRiskUserPrompt(context),
                config: {
                    systemInstruction: RISK_SYSTEM_PROMPT,
                    temperature: 0.2,
                    responseMimeType: "application/json",
                }
            });

            const tokens = response.usageMetadata?.totalTokenCount ?? 0;
            await recordUsage(userId, "risk", tokens);

            try {
                const parsed = JSON.parse(response.text ?? "{}");
                result = RiskSchema.parse(parsed);
            } catch {
                attempts++;
            }
        }

        if (!result) return NextResponse.json({ error: "AI returned invalid response" }, { status: 502 });

        await db.case.update({
            where: { id: caseId },
            data: { risk: result as any }
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Risk error:", error);
        return NextResponse.json({ error: "Risk analysis failed" }, { status: 500 });
    }
}
