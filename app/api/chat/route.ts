import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getOptimizedContext } from "@/lib/contextOptimizer";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, messages, userId = "demo-user" } = await request.json();
        if (!caseId || !messages) return NextResponse.json({ error: "caseId and messages required" }, { status: 400 });

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        const lastMessage = messages[messages.length - 1]?.content ?? "";
        const context = await getOptimizedContext(caseId, lastMessage);

        const systemPrompt = `You are an expert legal research assistant. You have access to the following case document excerpts:

${context}

Answer all questions based on the document context above. Be precise, use legal terminology, cite specific sections when relevant. If the answer is not in the document, say so clearly.

DISCLAIMER: Responses are AI-generated for research purposes only and do not constitute legal advice.`;

        const stream = await gemini.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: messages.map((m: any) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: m.content }]
            })),
            config: {
                systemInstruction: systemPrompt,
                temperature: 0.3,
            }
        });

        const encoder = new TextEncoder();
        let totalTokens = 0;

        const readableStream = new ReadableStream({
            async start(controller) {
                for await (const chunk of stream) {
                    const text = chunk.text;
                    if (text) {
                        controller.enqueue(encoder.encode(text));
                    }
                    if (chunk.usageMetadata?.totalTokenCount) {
                        totalTokens = chunk.usageMetadata.totalTokenCount;
                    }
                }
                // Record usage after stream completes (approximate)
                if (totalTokens > 0) {
                    await recordUsage(userId, "chat", totalTokens).catch(() => { });
                }
                controller.close();
            },
        });

        return new Response(readableStream, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Transfer-Encoding": "chunked",
            },
        });
    } catch (error) {
        console.error("Chat error:", error);
        return NextResponse.json({ error: "Chat failed" }, { status: 500 });
    }
}
