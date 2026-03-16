// PDF text extraction and chunking utility

export async function extractTextFromBuffer(buffer: Buffer): Promise<string> {
    // Dynamic import to avoid issues with Next.js edge runtime
    const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
    const data = await pdfParse(buffer);
    return data.text;
}

/**
 * Split text into chunks of approximately targetTokens tokens.
 * Rough estimate: 1 token ≈ 4 characters.
 */
export function chunkText(
    text: string,
    targetTokens: number = 800,
    overlapTokens: number = 80
): string[] {
    const chunkSize = targetTokens * 4;
    const overlapSize = overlapTokens * 4;
    const chunks: string[] = [];

    // Normalise whitespace
    const normalised = text.replace(/\s+/g, " ").trim();

    let start = 0;
    while (start < normalised.length) {
        const end = Math.min(start + chunkSize, normalised.length);
        chunks.push(normalised.slice(start, end));
        start += chunkSize - overlapSize;
        if (start >= normalised.length) break;
    }

    return chunks.filter((c) => c.trim().length > 50);
}
