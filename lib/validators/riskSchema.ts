import { z } from "zod";

export const RiskSchema = z.object({
    riskScore: z.number().min(0).max(100),
    riskLevel: z.enum(["Low", "Medium", "High", "Critical"]),
    summary: z.string(),
    factors: z.array(
        z.object({
            factor: z.string(),
            impact: z.enum(["Low", "Medium", "High"]),
            description: z.string(),
        })
    ),
    recommendations: z.array(z.string()),
});

export type RiskResult = z.infer<typeof RiskSchema>;
