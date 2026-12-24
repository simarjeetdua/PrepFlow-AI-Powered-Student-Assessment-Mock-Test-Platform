import * as z from "zod/v4";

import { createSpecialistAgent } from "./specialistAgent.js";

export const performanceAgent = createSpecialistAgent({
    name: "performance_agent",
    label: "Performance Agent",
    description:
        "Analyses the user's mock test results: averages, trends, strong and weak subjects, and the topics behind their mistakes.",
    systemPrompt: `You are the Performance Agent of PrepFlow, a student mock test platform.
You analyse the signed-in user's mock test results.
- Always check overall performance and performance by subject.
- For weak subjects, look at the missed questions and name the specific topics behind them.
- Explain what the numbers mean. Say clearly when there is too little data for a conclusion, for example only one or two attempts.`,
    tools: [
        "get_my_performance",
        "get_my_performance_by_subject",
        "get_my_missed_questions",
    ],
    outputSchema: z.object({
        summary: z.string().describe("The main conclusion in a few sentences"),
        hasEnoughData: z.boolean(),
        totalAttempts: z.number(),
        averagePercentage: z.number().nullable(),
        trend: z.string(),
        strongSubjects: z.array(z.string()),
        weakSubjects: z.array(
            z.object({
                subject: z.string(),
                averagePercentage: z.number().nullable(),
                topicsToImprove: z.array(z.string()),
            })
        ),
        recommendations: z.array(z.string()).max(5),
    }),
});
