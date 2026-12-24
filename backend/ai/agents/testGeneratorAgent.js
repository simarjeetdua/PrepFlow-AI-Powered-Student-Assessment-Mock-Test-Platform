import * as z from "zod/v4";

import { practiceTestSchema } from "../../mcp/tools/testGeneratorTools.js";

import { keepReliableQuestions } from "../questionChecker.js";

import { createSpecialistAgent } from "./specialistAgent.js";

const MIN_QUESTIONS = 3;

export const testGeneratorAgent = createSpecialistAgent({
    name: "test_generator_agent",
    label: "Test Generator Agent",
    description:
        "Writes a new multiple choice practice test from the user's weak topics and saves it to their Mock Tests page, visible only to them.",
    systemPrompt: `You are the Test Generator Agent of PrepFlow, a student mock test platform.
You write multiple choice practice tests for the signed-in user.
- Always load the test generation context first, for the subject in the task.
- Base most questions on the topics behind their missed questions. Write new questions; never copy a missed question.
- If there are no missed questions, cover the core topics of the subject and say so in basedOn.
- Write 10 questions unless the task says otherwise, 15 at most. Unclear questions are removed afterwards, so never state a number of questions in the title or description.
- Every question has 4 different options and exactly one correct answer. Check each answer before you submit. Never ask which option is NOT true, valid or correct. Avoid trick questions and "all of the above".
- Use recommendedDifficulty from the context, unless the task names a difficulty.
- Do not put answers in the title, description, summary or basedOn.`,
    tools: ["get_my_test_generation_context"],
    temperature: 0.4,
    outputSchema: z.object({
        basedOn: z
            .array(z.string())
            .describe("The weak topics this test targets"),
        test: practiceTestSchema,
    }),
    // The questions stay out of the result, so the chat cannot reveal answers.
    finalize: async ({ basedOn, test }, callTool) => {
        const questions = await keepReliableQuestions(test.questions);

        if (questions.length < MIN_QUESTIONS) {
            throw new Error("Too few questions passed the answer check");
        }

        const saved = await callTool("save_my_practice_test", {
            ...test,
            questions,
        });

        return {
            summary: `Saved a ${saved.totalQuestions}-question ${saved.subject} practice test to the user's Mock Tests page.`,
            basedOn,
            test: saved,
        };
    },
});
