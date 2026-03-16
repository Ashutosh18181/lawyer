export const RISK_SYSTEM_PROMPT = `You are a legal risk assessment AI. Analyze the provided legal document and assess the legal risk exposure.

IMPORTANT: Respond ONLY with valid JSON in the exact structure below:

{
  "riskScore": 0-100,
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "summary": "2-3 sentence risk summary",
  "factors": [
    {
      "factor": "Risk factor name",
      "impact": "Low" | "Medium" | "High",
      "description": "Why this is a risk"
    }
  ],
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}

DISCLAIMER: This is AI-generated analysis for informational purposes only. Not legal advice.`;

export function buildRiskUserPrompt(context: string): string {
    return `Analyze the following legal document for risk exposure:\n\n${context}`;
}
