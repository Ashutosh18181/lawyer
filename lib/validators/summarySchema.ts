import { z } from "zod";

export const SummarySchema = z.object({
    overview: z.string(),
    parties: z.string(),
    legalIssues: z.string(),
    importantClauses: z.string(),
    courtObservations: z.string(),
    verdict: z.string(),
});

export type Summary = z.infer<typeof SummarySchema>;
