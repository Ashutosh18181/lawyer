import { gemini } from "@/lib/gemini";
import { getPineconeIndex } from "@/lib/pinecone";
import { db } from "@/lib/db";

const MAX_CONTEXT_TOKENS = 2500;
const CHARS_PER_TOKEN = 4;
const MAX_CONTEXT_CHARS = MAX_CONTEXT_TOKENS * CHARS_PER_TOKEN;

/**
 * Get all chunks for a case and return the most relevant ones within token budget.
 * If a query is provided, uses semantic similarity (Pinecone) to rank chunks.
 * Otherwise returns first N chunks by index.
 */
export async function getOptimizedContext(
    caseId: string,
    query?: string
): Promise<string> {
    if (query) {
        // Semantic retrieval - embed query, fetch top chunks from Pinecone
        const embeddingRes = await gemini.models.embedContent({
            model: "gemini-embedding-001",
            contents: query,
            config: { outputDimensionality: 1024 }
        });
        const queryVector = embeddingRes.embeddings![0].values!;

        const index = getPineconeIndex();
        const results = await index.query({
            vector: queryVector,
            topK: 8,
            filter: { caseId },
            includeMetadata: true,
        });

        const vectorIds = results.matches.map((m) => m.id);
        const chunks = await db.chunk.findMany({
            where: { vectorId: { in: vectorIds }, caseId },
            orderBy: { chunkIndex: "asc" },
        });

        // Fit within token budget
        let context = "";
        for (const chunk of chunks) {
            if (context.length + chunk.content.length > MAX_CONTEXT_CHARS) break;
            context += chunk.content + "\n\n";
        }
        return context.trim();
    } else {
        // No query: use first N chunks ordered by index
        const chunks = await db.chunk.findMany({
            where: { caseId },
            orderBy: { chunkIndex: "asc" },
        });

        let context = "";
        for (const chunk of chunks) {
            if (context.length + chunk.content.length > MAX_CONTEXT_CHARS) break;
            context += chunk.content + "\n\n";
        }
        return context.trim();
    }
}
