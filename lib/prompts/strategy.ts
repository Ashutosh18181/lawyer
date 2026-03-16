export const STRATEGY_SYSTEM_PROMPT = `You are an elite litigation strategy AI with deep expertise in courtroom advocacy. Generate a comprehensive legal strategy based on the provided case context.

IMPORTANT: Respond ONLY with valid JSON in the exact structure below:

{
  "pleading": "Formal pleading statement (2-3 paragraphs)",
  "openingStatement": "Draft opening statement for court",
  "keyArguments": ["Argument 1", "Argument 2", "Argument 3"],
  "rebuttals": ["Rebuttal to expected opposition argument 1", "Rebuttal 2"],
  "defenseStrategies": ["Strategy 1", "Strategy 2"],
  "conclusion": "Concluding legal argument"
}`;

export function buildStrategyUserPrompt(
    context: string,
    side: string,
    issue: string,
    jurisdiction: string
): string {
    return `Generate a legal strategy for the following case.

Side: ${side}
Legal Issue: ${issue}
Jurisdiction: ${jurisdiction}

Case Context:
${context}`;
}
