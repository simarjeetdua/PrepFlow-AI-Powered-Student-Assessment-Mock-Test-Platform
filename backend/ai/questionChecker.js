import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import * as z from "zod/v4";

import { getChatModel, zodToModelTool } from "../services/llmService.js";

const LETTERS = ["A", "B", "C", "D"];

const reviewSchema = z.object({
    answers: z.array(
        z.object({
            question: z.number().int(),
            reasoning: z
                .string()
                .describe("Judge every option in one short sentence each"),
            correctOptions: z
                .array(z.enum(LETTERS))
                .describe("Every option that can be defended as correct"),
        })
    ),
});

const reviewTool = zodToModelTool({
    name: "submit_answers",
    description: "Submit your answer to every question.",
    schema: reviewSchema,
});

const REVIEW_PROMPT = `You are a strict examiner checking multiple choice questions before students see them.
Solve every question yourself. Read the exact wording: words like "only", "all" and "always" change the answer.
For each question list every option a knowledgeable teacher could defend as correct.
If two options are defensible, list both. If none is correct, or the question is unclear, return an empty list.`;

/**
 * Keep only the questions whose answer is confirmed.
 *
 * Generated answer keys are sometimes wrong. A second call solves the
 * questions without seeing the key, and a question stays only when that
 * call finds exactly one correct option and it is the one in the key.
 */
export const keepReliableQuestions = async (questions) => {
    // Sorted, because the writer tends to put the correct option first.
    const sheets = questions.map(({ options }) => [...options].sort());

    const response = await getChatModel(0)
        .bindTools([reviewTool], { tool_choice: "any" })
        .invoke([
            new SystemMessage(REVIEW_PROMPT),
            new HumanMessage(
                questions
                    .map(({ questionText }, index) =>
                        [
                            `Question ${index + 1}: ${questionText}`,
                            ...sheets[index].map(
                                (option, i) => `${LETTERS[i]}. ${option}`
                            ),
                        ].join("\n")
                    )
                    .join("\n\n")
            ),
        ]);

    const { answers } = reviewSchema.parse(response.tool_calls?.[0]?.args);

    return questions.filter(({ correctAnswer }, index) => {
        const found = answers.find((item) => item.question === index + 1);
        if (found?.correctOptions.length !== 1) return false;

        const option = sheets[index][LETTERS.indexOf(found.correctOptions[0])];
        return option.trim() === correctAnswer.trim();
    });
};
