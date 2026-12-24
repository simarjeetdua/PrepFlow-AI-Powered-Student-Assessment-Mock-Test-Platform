import * as z from "zod/v4";

import MockTest from "../../models/MockTest.js";
import Question from "../../models/Question.js";

import {
    UNCATEGORIZED,
    findMissedQuestions,
    findResults,
    summarizeBySubject,
} from "./resultHelpers.js";
import { registerTool } from "./toolKit.js";

const MINUTES_PER_QUESTION = 1.5;
const AI_NOTICE = "Written by AI, so an answer may occasionally be wrong.";

const recommendDifficulty = (average) => {
    if (average === null || average < 50) return "Easy";
    return average <= 75 ? "Medium" : "Hard";
};

const normalize = (text) => text.trim().toLowerCase();

const questionSchema = z
    .object({
        questionText: z.string().min(8).max(600),
        options: z.array(z.string().min(1).max(300)).length(4),
        correctAnswer: z
            .string()
            .min(1)
            .max(300)
            .describe("Exactly the same text as one of the options"),
    })
    .refine(({ options }) => new Set(options.map(normalize)).size === 4, {
        message: "The four options must be different",
    })
    .refine(
        ({ options, correctAnswer }) =>
            options.some((option) => option.trim() === correctAnswer.trim()),
        { message: "correctAnswer must match one of the options" }
    );

export const practiceTestSchema = z.object({
    title: z.string().min(3).max(120),
    description: z.string().min(3).max(300),
    subject: z.string().min(2).max(100),
    difficulty: z.enum(["Easy", "Medium", "Hard"]),
    questions: z.array(questionSchema).min(3).max(15),
});

// Models tend to put the correct answer in the same position every time.
const shuffle = (items) => {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
};

export const registerTestGeneratorTools = (server) => {
    registerTool(
        server,
        "get_my_test_generation_context",
        {
            description:
                "Get what is needed to write a practice test for the signed-in user: their result per subject and the questions they got wrong or skipped in the chosen subject.",
            inputSchema: z.object({
                subject: z
                    .string()
                    .max(100)
                    .optional()
                    .describe(
                        "The subject to test. Leave out to use their weakest subject."
                    ),
            }),
        },
        async ({ subject }, { userId }) => {
            const subjects = summarizeBySubject(
                await findResults(userId).lean()
            );
            const chosen =
                subject?.trim() ||
                subjects.find((item) => item.subject !== UNCATEGORIZED)
                    ?.subject ||
                null;

            const result = subjects.find(
                (item) => item.subject.toLowerCase() === chosen?.toLowerCase()
            );

            return {
                subject: chosen,
                recommendedDifficulty: recommendDifficulty(
                    result?.averagePercentage ?? null
                ),
                performanceBySubject: subjects.map((item) => ({
                    subject: item.subject,
                    attempts: item.totalAttempts,
                    averagePercentage: item.averagePercentage,
                })),
                missedQuestions: await findMissedQuestions(userId, {
                    subject: chosen ?? undefined,
                    limit: 15,
                }),
            };
        }
    );

    registerTool(
        server,
        "save_my_practice_test",
        {
            description:
                "Save a generated practice test that only the signed-in user can see and take.",
            inputSchema: practiceTestSchema,
            readOnly: false,
        },
        async ({ questions, ...details }, { userId }) => {
            const test = await MockTest.create({
                ...details,
                description: `${details.description.trim()} ${AI_NOTICE}`,
                duration: Math.ceil(questions.length * MINUTES_PER_QUESTION),
                totalQuestions: questions.length,
                status: "Published",
                generatedFor: userId,
            });

            try {
                await Question.insertMany(
                    questions.map((question) => ({
                        mockTest: test._id,
                        questionText: question.questionText.trim(),
                        options: shuffle(
                            question.options.map((option) => option.trim())
                        ),
                        correctAnswer: question.correctAnswer.trim(),
                    }))
                );
            } catch (error) {
                // Do not leave a test without questions behind.
                await Question.deleteMany({ mockTest: test._id });
                await test.deleteOne();
                throw error;
            }

            return {
                testId: test._id.toString(),
                title: test.title,
                subject: test.subject,
                difficulty: test.difficulty,
                totalQuestions: test.totalQuestions,
                durationMinutes: test.duration,
            };
        }
    );
};
