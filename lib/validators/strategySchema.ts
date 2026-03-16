import { z } from "zod";

export const StrategySchema = z.object({
    pleading: z.string(),
    openingStatement: z.string(),
    keyArguments: z.array(z.string()),
    rebuttals: z.array(z.string()),
    defenseStrategies: z.array(z.string()),
    conclusion: z.string(),
});

export type Strategy = z.infer<typeof StrategySchema>;
