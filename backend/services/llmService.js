import { ChatMistralAI } from "@langchain/mistralai";
import * as z from "zod/v4";

const MODEL_NAME = process.env.MISTRAL_MODEL || "mistral-small-latest";

const models = new Map();

// One shared model per temperature. Models hold no user data.
export const getChatModel = (temperature = 0.3) => {
    if (!models.has(temperature)) {
        models.set(
            temperature,
            new ChatMistralAI({
                model: MODEL_NAME,
                temperature,
                apiKey: process.env.MISTRAL_API_KEY,
                maxRetries: 4,
            })
        );
    }

    return models.get(temperature);
};

const removeSchemaUrl = ({ $schema, ...schema }) => schema;

export const toModelTool = ({ name, description, schema }) => ({
    type: "function",
    function: { name, description, parameters: removeSchemaUrl(schema) },
});

export const zodToModelTool = ({ name, description, schema }) =>
    toModelTool({ name, description, schema: z.toJSONSchema(schema) });
