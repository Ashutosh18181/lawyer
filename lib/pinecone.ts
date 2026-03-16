import { Pinecone } from "@pinecone-database/pinecone";

const globalForPinecone = globalThis as unknown as {
    pinecone: Pinecone | undefined;
};

export const getPinecone = () => {
    if (!globalForPinecone.pinecone) {
        globalForPinecone.pinecone = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY || "dummy-key-for-build",
        });
    }
    return globalForPinecone.pinecone;
};

export const pinecone = new Proxy({} as Pinecone, {
    get: (target, prop) => {
        return Reflect.get(getPinecone(), prop);
    }
});

export function getPineconeIndex() {
    return getPinecone().index(process.env.PINECONE_INDEX || "justice-ai");
}
