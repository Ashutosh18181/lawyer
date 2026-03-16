import { GoogleGenAI } from "@google/genai";

const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
    try {
        const res = await gemini.models.embedContent({
            model: "gemini-embedding-001",
            contents: ["hello", "world"]
        });
        const dim = res.embeddings?.[0]?.values?.length;
        console.log("Without truncation:", dim);

        const res2 = await gemini.models.embedContent({
            model: "gemini-embedding-001",
            contents: ["hello"],
            config: {
                outputDimensionality: 1536
            }
        });
        console.log("With truncation config:", res2.embeddings?.[0]?.values?.length);
    } catch (e) {
        console.error("Error:", e.message);
    }
}

test();
