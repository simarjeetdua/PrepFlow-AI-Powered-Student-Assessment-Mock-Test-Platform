import * as z from "zod/v4";

import StudyPlan from "../../models/StudyPlan.js";

import { findStudyMaterials } from "./researchTools.js";
import {
    UNCATEGORIZED,
    findResults,
    summarizeBySubject,
} from "./resultHelpers.js";
import { findAvailableTests } from "./studentTools.js";
import { registerTool } from "./toolKit.js";

export const studyPlanSchema = z.object({
    title: z.string().min(3).max(120),
    goal: z.string().min(3).max(300),
    days: z
        .array(
            z.object({
                day: z.number().int().min(1).max(30),
                focus: z.string().min(2).max(150),
                tasks: z.array(z.string().min(3).max(300)).min(1).max(6),
                minutes: z.number().int().min(10).max(600),
            })
        )
        .min(1)
        .max(30),
});

const formatPlan = (plan) => ({
    planId: plan._id.toString(),
    title: plan.title,
    goal: plan.goal,
    createdAt: plan.createdAt,
    days: plan.days,
});

export const registerPlannerTools = (server) => {
    registerTool(
        server,
        "get_my_planning_context",
        {
            description:
                "Get what is needed to build a study plan for the signed-in user: results per subject (weakest first), published mock tests they have not taken, and PrepFlow notes and videos for the chosen subjects.",
            inputSchema: z.object({
                subjects: z
                    .array(z.string().min(2).max(100))
                    .max(6)
                    .default([])
                    .describe(
                        "Subjects to find materials for. Leave empty to use their weakest subjects."
                    ),
            }),
        },
        async ({ subjects }, context) => {
            const [results, untakenTests] = await Promise.all([
                findResults(context.userId).lean(),
                findAvailableTests(context, { onlyUnattempted: true }),
            ]);

            const performance = summarizeBySubject(results).map((item) => ({
                subject: item.subject,
                attempts: item.totalAttempts,
                averagePercentage: item.averagePercentage,
                trend: item.trend,
            }));

            const focusSubjects = subjects.length
                ? subjects
                : performance
                      .filter((item) => item.subject !== UNCATEGORIZED)
                      .slice(0, 3)
                      .map((item) => item.subject);

            const materials = await Promise.all(
                focusSubjects.map(async (subject) => ({
                    subject,
                    ...(await findStudyMaterials(subject)),
                }))
            );

            return {
                performanceBySubject: performance,
                focusSubjects,
                untakenTests: untakenTests.slice(0, 15).map((test) => ({
                    title: test.title,
                    subject: test.subject,
                    difficulty: test.difficulty,
                    durationMinutes: test.durationMinutes,
                })),
                materials,
            };
        }
    );

    registerTool(
        server,
        "get_my_study_plan",
        {
            description:
                "Get the signed-in user's current saved study plan, if they have one. Use when they refer to their plan or want it changed.",
            inputSchema: z.object({}),
        },
        async (_args, { userId }) => {
            const plan = await StudyPlan.findOne({
                user: userId,
                status: "active",
            })
                .sort({ createdAt: -1 })
                .lean();

            return { plan: plan ? formatPlan(plan) : null };
        }
    );

    registerTool(
        server,
        "save_my_study_plan",
        {
            description:
                "Save a study plan as the signed-in user's current plan. The previous plan is archived, not deleted.",
            inputSchema: studyPlanSchema,
            readOnly: false,
        },
        async (plan, { userId }) => {
            const saved = await StudyPlan.create({ ...plan, user: userId });

            await StudyPlan.updateMany(
                { user: userId, status: "active", _id: { $ne: saved._id } },
                { status: "archived" }
            );

            return { planId: saved._id.toString() };
        }
    );
};
