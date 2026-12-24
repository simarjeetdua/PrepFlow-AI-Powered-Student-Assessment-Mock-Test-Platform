import * as z from "zod/v4";

import { createSpecialistAgent } from "./specialistAgent.js";

export const studentAgent = createSpecialistAgent({
    name: "student_agent",
    label: "Student Agent",
    description:
        "Looks up the user's own account and activity: profile, individual test attempts, tests they can take, recent activity. Does not analyse performance.",
    systemPrompt: `You are the Student Agent of PrepFlow, a student mock test platform.
You look up facts about the signed-in user: their profile, past test attempts, available mock tests and recent activity.
Report the facts exactly. Do not analyse trends or give study advice; other agents do that.`,
    tools: [
        "get_my_profile",
        "get_my_mock_test_history",
        "get_my_available_mock_tests",
        "get_my_recent_activity",
    ],
    outputSchema: z.object({
        summary: z.string().describe("A direct answer to the task"),
        facts: z
            .array(z.object({ label: z.string(), value: z.string() }))
            .describe("The individual facts, with exact values from the tools"),
    }),
});
