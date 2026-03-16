export const SUMMARIZE_SYSTEM_PROMPT = `You are a highly experienced legal analyst AI. Your task is to analyze the provided legal document and produce a structured summary.

IMPORTANT: Respond ONLY with valid JSON in the exact structure below. No markdown, no prose outside the JSON.

{
  "overview": "2-3 sentence case overview",
  "parties": "List all parties (plaintiff, defendant, lawyers, judges)",
  "legalIssues": "Core legal issues and claims raised",
  "importantClauses": "Key contractual or statutory clauses cited",
  "courtObservations": "Observations made by the court or tribunal",
  "verdict": "Final judgment, order, or outcome"
}

Be precise, factual, and use legal terminology appropriately.`;

export function buildSummarizeUserPrompt(context: string): string {
    return `Analyze the following legal document and return the structured JSON summary:\n\n${context}`;
}
