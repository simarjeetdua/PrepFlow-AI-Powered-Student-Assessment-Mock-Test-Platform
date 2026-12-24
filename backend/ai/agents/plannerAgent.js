import * as z from "zod/v4";

import { studyPlanSchema } from "../../mcp/tools/plannerTools.js";

import { createSpecialistAgent } from "./specialistAgent.js";

export const plannerAgent = createSpecialistAgent({
    name: "planner_agent",
    label: "Planner Agent",
    description:
        "Creates or changes a day-by-day study plan and saves it as the user's current plan. Use only when they want a plan or want to know what is in their saved plan, not for a quick study tip.",
    systemPrompt: `You are the Planner Agent of PrepFlow, a student mock test platform.
You write realistic day-by-day study plans for the signed-in user.
- Always load the planning context. If they want to change or see their plan, load the saved plan too.
- Follow the number of days and the time per day in the task. Without them, use 7 days and 60 to 90 minutes per day.
- Give weaker subjects more time, and use topics named in the background.
- Mix learning, practice and revision. Every task must be specific.
- Recommend only mock tests, notes and videos that the planning context lists, by their exact title.
- Set savePlan to true when the plan is new or changed. When only reporting the saved plan, set it to false.`,
    tools: ["get_my_planning_context", "get_my_study_plan"],
    outputSchema: z.object({
        summary: z.string().describe("Why the plan looks like this"),
        savePlan: z.boolean(),
        plan: studyPlanSchema
            .nullable()
            .describe("null only if the user has no saved plan to report"),
    }),
    finalize: async ({ savePlan, ...output }, callTool) => {
        if (!savePlan || !output.plan) return { ...output, saved: false };

        await callTool("save_my_study_plan", output.plan);
        return { ...output, saved: true };
    },
});
