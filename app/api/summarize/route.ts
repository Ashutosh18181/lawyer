import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { db } from "@/lib/db";
import { getOptimizedContext } from "@/lib/contextOptimizer";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";
import { SUMMARIZE_SYSTEM_PROMPT, buildSummarizeUserPrompt } from "@/lib/prompts/summarize";
import { SummarySchema } from "@/lib/validators/summarySchema";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, userId = "demo-user" } = await request.json();
        if (!caseId) return NextResponse.json({ error: "caseId required" }, { status: 400 });

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        const existingCase = await db.case.findUnique({ where: { id: caseId } });
        if (existingCase?.summary) {
            return NextResponse.json(existingCase.summary);
        }

        const context = await getOptimizedContext(caseId);
        if (!context) return NextResponse.json({ error: "No content found for this case" }, { status: 404 });

        let result = null;
        let attempts = 0;

        while (attempts < 2 && !result) {
            const response = await gemini.models.generateContent({
                model: "gemini-2.5-flash",
                contents: buildSummarizeUserPrompt(context),
                config: {
                    systemInstruction: SUMMARIZE_SYSTEM_PROMPT,
                    temperature: 0.2,
                    responseMimeType: "application/json",
                }
            });

            const tokens = response.usageMetadata?.totalTokenCount ?? 0;
            await recordUsage(userId, "summarize", tokens);

            try {
                const parsed = JSON.parse(response.text ?? "{}");
                result = SummarySchema.parse(parsed);
            } catch {
                attempts++;
            }
        }

        if (!result) return NextResponse.json({ error: "AI returned invalid response. Please try again." }, { status: 502 });

        await db.case.update({
            where: { id: caseId },
            data: { summary: result }
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Summarize error:", error);
        return NextResponse.json({ error: "Summary generation failed" }, { status: 500 });
    }
}
