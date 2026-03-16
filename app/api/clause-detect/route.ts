import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { db } from "@/lib/db";
import { getOptimizedContext } from "@/lib/contextOptimizer";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";
import { CLAUSE_SYSTEM_PROMPT, buildClauseUserPrompt } from "@/lib/prompts/clause";
import { ClauseSchema } from "@/lib/validators/clauseSchema";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, userId = "demo-user" } = await request.json();
        if (!caseId) return NextResponse.json({ error: "caseId required" }, { status: 400 });

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        const existingCase = await db.case.findUnique({ where: { id: caseId } });
        if (existingCase?.clauses) {
            return NextResponse.json(existingCase.clauses);
        }

        const context = await getOptimizedContext(caseId);
        if (!context) return NextResponse.json({ error: "No content found" }, { status: 404 });

        let result = null;
        let attempts = 0;

        while (attempts < 2 && !result) {
            const response = await gemini.models.generateContent({
                model: "gemini-2.5-flash",
                contents: buildClauseUserPrompt(context),
                config: {
                    systemInstruction: CLAUSE_SYSTEM_PROMPT,
                    temperature: 0.1,
                    responseMimeType: "application/json",
                }
            });

            const tokens = response.usageMetadata?.totalTokenCount ?? 0;
            await recordUsage(userId, "clause", tokens);

            try {
                const parsed = JSON.parse(response.text ?? "{}");
                result = ClauseSchema.parse(parsed);
            } catch {
                attempts++;
            }
        }

        if (!result) return NextResponse.json({ error: "AI returned invalid response" }, { status: 502 });

        await db.case.update({
            where: { id: caseId },
            data: { clauses: result as any }
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error("Clause detect error:", error);
        return NextResponse.json({ error: "Clause detection failed" }, { status: 500 });
    }
}
