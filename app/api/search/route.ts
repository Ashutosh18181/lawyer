import { NextRequest, NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";
import { getPineconeIndex } from "@/lib/pinecone";
import { db } from "@/lib/db";
import { checkRateLimit, recordUsage } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
    try {
        const { caseId, query, userId = "demo-user" } = await request.json();
        if (!caseId || !query) return NextResponse.json({ error: "caseId and query required" }, { status: 400 });

        const { allowed, reason } = await checkRateLimit(userId, "ai");
        if (!allowed) return NextResponse.json({ error: reason }, { status: 429 });

        // Embed user query
        const embeddingRes = await gemini.models.embedContent({
            model: "gemini-embedding-001",
            contents: query,
            config: { outputDimensionality: 1024 }
        });
        const queryVector = embeddingRes.embeddings![0].values!;

        // Search Pinecone
        const index = getPineconeIndex();
        const results = await index.query({
            vector: queryVector,
            topK: 5,
            filter: { caseId },
            includeMetadata: true,
        });

        const vectorIds = results.matches.map((m) => m.id);
        const chunks = await db.chunk.findMany({
            where: { vectorId: { in: vectorIds }, caseId },
            orderBy: { chunkIndex: "asc" },
        });

        const context = chunks.map((c) => c.content).join("\n\n");

        // AI re-ranking response
        const aiResponse = await gemini.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Query: ${query}\n\nCase Excerpts:\n${context}`,
            config: {
                systemInstruction: "You are a legal research assistant. Answer the user's legal query based only on the provided case excerpts. Be precise and cite specific text when relevant.",
                temperature: 0.3,
            }
        });

        const tokens = aiResponse.usageMetadata?.totalTokenCount ?? 0;
        await recordUsage(userId, "search", tokens);

        return NextResponse.json({
            answer: aiResponse.text,
            sources: chunks.map((c) => ({ chunkIndex: c.chunkIndex, excerpt: c.content.slice(0, 200) + "..." })),
        });
    } catch (error) {
        console.error("Search error:", error);
        return NextResponse.json({ error: "Search failed" }, { status: 500 });
    }
}
