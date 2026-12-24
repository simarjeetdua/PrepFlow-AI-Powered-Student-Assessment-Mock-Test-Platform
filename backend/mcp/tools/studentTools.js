import * as z from "zod/v4";

import MockTest from "../../models/MockTest.js";
import Question from "../../models/Question.js";
import Student from "../../models/Student.js";
import TestResult from "../../models/TestResult.js";
import { visibleTestsFilter } from "../../utils/mockTestAccess.js";

import {
    DAY_IN_MS,
    UNCATEGORIZED,
    averagePercentage,
    findResults,
    formatAttempt,
    round,
} from "./resultHelpers.js";
import { ToolError, registerTool } from "./toolKit.js";

export const findAvailableTests = async (
    context,
    { difficulty, onlyUnattempted = false } = {}
) => {
    // A published test without questions cannot be submitted, so it is left out.
    const [testsWithQuestions, results] = await Promise.all([
        Question.distinct("mockTest"),
        TestResult.find({ student: context.userId })
            .select("mockTest percentage")
            .lean(),
    ]);

    const filter = {
        $and: [
            visibleTestsFilter({ _id: context.userId, role: context.role }),
            { status: "Published", _id: { $in: testsWithQuestions } },
        ],
    };
    if (difficulty) filter.difficulty = difficulty;

    const tests = await MockTest.find(filter)
        .select("title description subject difficulty duration totalQuestions")
        .sort({ createdAt: -1 })
        .lean();

    const attemptsByTest = new Map();
    for (const result of results) {
        const testId = result.mockTest.toString();
        const attempts = attemptsByTest.get(testId) ?? [];
        attemptsByTest.set(testId, [...attempts, result.percentage]);
    }

    return tests
        .map((test) => {
            const attempts = attemptsByTest.get(test._id.toString()) ?? [];

            return {
                testId: test._id.toString(),
                title: test.title,
                description: test.description,
                subject: test.subject || UNCATEGORIZED,
                difficulty: test.difficulty,
                durationMinutes: test.duration,
                totalQuestions: test.totalQuestions,
                attempted: attempts.length > 0,
                attemptCount: attempts.length,
                bestPercentage: attempts.length
                    ? round(Math.max(...attempts))
                    : null,
            };
        })
        .filter((test) => !onlyUnattempted || !test.attempted);
};

export const registerStudentTools = (server) => {
    registerTool(
        server,
        "get_my_profile",
        {
            description:
                "Get the signed-in user's name, email, role and joining date. Use for questions about their account, not their results.",
            inputSchema: z.object({}),
        },
        async (_args, { userId }) => {
            const student = await Student.findById(userId)
                .select("name email role createdAt")
                .lean();

            if (!student) {
                throw new ToolError("This account no longer exists.", "NOT_FOUND");
            }

            return {
                name: student.name,
                email: student.email,
                role: student.role,
                joinedAt: student.createdAt,
            };
        }
    );

    registerTool(
        server,
        "get_my_mock_test_history",
        {
            description:
                "List the signed-in user's individual mock test attempts, newest first, with the score and answer counts of each. Use when they ask about specific past tests.",
            inputSchema: z.object({
                limit: z
                    .number()
                    .int()
                    .min(1)
                    .max(50)
                    .default(20)
                    .describe("Maximum number of attempts to return"),
            }),
        },
        async ({ limit }, { userId }) => {
            const [totalAttempts, results] = await Promise.all([
                TestResult.countDocuments({ student: userId }),
                findResults(userId).limit(limit).lean(),
            ]);

            return {
                totalAttempts,
                returnedAttempts: results.length,
                attempts: results.map(formatAttempt),
            };
        }
    );

    registerTool(
        server,
        "get_my_available_mock_tests",
        {
            description:
                "List the published mock tests the signed-in user can take now, showing which they have already attempted and their best percentage. Use when they ask what to take next.",
            inputSchema: z.object({
                difficulty: z
                    .enum(["Easy", "Medium", "Hard"])
                    .optional()
                    .describe("Only return tests of this difficulty"),
                onlyUnattempted: z
                    .boolean()
                    .default(false)
                    .describe("Only return tests never attempted"),
            }),
        },
        async (args, context) => {
            const tests = await findAvailableTests(context, args);
            return { count: tests.length, tests };
        }
    );

    registerTool(
        server,
        "get_my_recent_activity",
        {
            description:
                "Summarize how active the signed-in user has been over the last few days: tests submitted, active days, average percentage and a timeline. Only mock test submissions are tracked; notes and videos viewed are not.",
            inputSchema: z.object({
                days: z
                    .number()
                    .int()
                    .min(1)
                    .max(90)
                    .default(7)
                    .describe("How many days to look back"),
            }),
        },
        async ({ days }, { userId }) => {
            const since = new Date(Date.now() - days * DAY_IN_MS);

            const [results, latest] = await Promise.all([
                findResults(userId, { submittedAt: { $gte: since } }).lean(),
                TestResult.findOne({ student: userId })
                    .select("submittedAt")
                    .sort({ submittedAt: -1 })
                    .lean(),
            ]);

            const activeDays = new Set(
                results.map((result) =>
                    result.submittedAt.toISOString().slice(0, 10)
                )
            );

            return {
                periodDays: days,
                since,
                testsSubmitted: results.length,
                activeDays: activeDays.size,
                averagePercentage: averagePercentage(results),
                lastActivityAt: latest?.submittedAt ?? null,
                timeline: results.slice(0, 20).map((result) => ({
                    type: "mock_test_submitted",
                    testTitle: result.mockTest?.title ?? "Deleted test",
                    subject: result.mockTest?.subject || UNCATEGORIZED,
                    percentage: round(result.percentage),
                    submittedAt: result.submittedAt,
                })),
            };
        }
    );
};
