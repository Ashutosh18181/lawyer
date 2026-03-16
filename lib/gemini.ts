import { GoogleGenAI } from "@google/genai";

const globalForGemini = globalThis as unknown as {
    gemini: GoogleGenAI | undefined;
};

// Lazy initialization getter
export const getGemini = () => {
    if (!globalForGemini.gemini) {
        globalForGemini.gemini = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY || "dummy-key-for-build",
        });
    }
    return globalForGemini.gemini;
};

export const gemini = new Proxy({} as GoogleGenAI, {
    get: (target, prop) => {
        return Reflect.get(getGemini(), prop);
    }
});
