require('dotenv').config({ path: '.env.local' });
const { GoogleGenAI } = require('@google/genai');

const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
    try {
        const res = await gemini.models.embedContent({
            model: 'text-embedding-004',
            contents: ['hello', 'world']
        });
        console.log("Embeddings Array?:", Array.isArray(res.embeddings));
        console.log("Embeddings Count:", res.embeddings.length);
        console.log("Dimension:", res.embeddings[0].values.length);
    } catch (e) {
        console.error("Error:", e);
    }
}

test();
