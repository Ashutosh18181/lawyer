import { z } from "zod";

export const ClauseSchema = z.object({
    clauses: z.array(
        z.object({
            clause_type: z.string(),
            text: z.string(),
            risk_level: z.enum(["Low", "Medium", "High"]),
            recommendation: z.string(),
        })
    ),
});

export type ClauseResult = z.infer<typeof ClauseSchema>;
