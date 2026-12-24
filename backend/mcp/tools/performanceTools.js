import * as z from "zod/v4";

import {
    UNCATEGORIZED,
    averagePercentage,
    calculateTrend,
    findMissedQuestions,
    findResults,
    summarizeBySubject,
    summarizeResults,
} from "./resultHelpers.js";
import { registerTool } from "./toolKit.js";

export const registerPerformanceTools = (server) => {
    registerTool(
        server,
        "get_my_performance",
        {
            description:
                "Get the signed-in user's overall performance across all mock tests: average, best and lowest percentage, accuracy, answer totals, whether they are improving, and a breakdown by difficulty.",
            inputSchema: z.object({}),
        },
        async (_args, { userId }) => {
            const results = await findResults(userId).lean();

            const byDifficulty = ["Easy", "Medium", "Hard"]
                .map((difficulty) => {
                    const matching = results.filter(
                        (result) => result.mockTest?.difficulty === difficulty
                    );

                    return {
                        difficulty,
                        attempts: matching.length,
                        averagePercentage: averagePercentage(matching),
                    };
                })
                .filter((item) => item.attempts > 0);

            return {
                ...summarizeResults(results),
                trend: calculateTrend(results),
                byDifficulty,
            };
        }
    );

    registerTool(
        server,
        "get_my_performance_by_subject",
        {
            description:
                "Break down the signed-in user's mock test performance by subject, weakest subject first. Tests without a subject are grouped as Uncategorized, which is not a real subject.",
            inputSchema: z.object({}),
        },
        async (_args, { userId }) => {
            const subjects = summarizeBySubject(
                await findResults(userId).lean()
            );
            const ranked = subjects.filter(
                (item) => item.subject !== UNCATEGORIZED
            );

            // Strongest and weakest only mean something with two or more subjects.
            const canCompare = ranked.length > 1;

            return {
                weakestSubject: canCompare ? ranked[0].subject : null,
                strongestSubject: canCompare ? ranked.at(-1).subject : null,
                subjects,
            };
        }
    );

    registerTool(
        server,
        "get_my_missed_questions",
        {
            description:
                "List questions the signed-in user recently answered wrongly or skipped, most often wrong first. Use to find the exact topics they struggle with inside a subject.",
            inputSchema: z.object({
                subject: z
                    .string()
                    .max(100)
                    .optional()
                    .describe("Only questions from this subject"),
                limit: z.number().int().min(1).max(40).default(20),
            }),
        },
        async (args, { userId }) => {
            const questions = await findMissedQuestions(userId, args);
            return { count: questions.length, questions };
        }
    );
};
