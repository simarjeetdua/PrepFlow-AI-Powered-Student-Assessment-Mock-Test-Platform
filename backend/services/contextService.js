import {
    LANGUAGES,
    PERSONALITIES,
    RESPONSE_STYLES,
} from "../config/assistantOptions.js";

import { getAssistantConfig } from "./assistantConfigService.js";
import { getMessages } from "./conversationService.js";
import { buildUserContext, retrieveMemories } from "./memoryService.js";

const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_LENGTH = 3000;

const describeSettings = (config) => `Your identity and style, chosen by the user:
- Your name is ${JSON.stringify(config.assistantName)}. Say it only when asked who you are. The chat already shows it, so never write it before an answer (wrong: "Name: Hello").
- Personality: ${PERSONALITIES[config.personality]}
- Response style: ${RESPONSE_STYLES[config.responseStyle]}
- Language: ${LANGUAGES[config.language]}`;

const loadHistory = async (userId, conversationId) => {
    const { messages } = await getMessages(userId, conversationId, {
        limit: MAX_HISTORY_MESSAGES,
    });

    // The history sent to the model has to start with the user.
    const firstUserMessage = messages.findIndex((item) => item.role === "user");
    if (firstUserMessage === -1) return [];

    return messages.slice(firstUserMessage).map(({ role, content }) => ({
        role,
        content: content.slice(0, MAX_HISTORY_LENGTH),
    }));
};

/**
 * Everything the agents may know about the user for one message:
 * recent messages, relevant memories and assistant settings.
 */
export const buildAssistantContext = async ({
    user,
    conversationId,
    message,
}) => {
    const userId = user._id.toString();

    const [config, history, memories] = await Promise.all([
        getAssistantConfig(userId),
        loadHistory(userId, conversationId),
        retrieveMemories(userId, message),
    ]);

    const memoryText = buildUserContext(memories);

    const userContext = [
        describeSettings(config),
        config.customInstructions &&
            `Custom instructions from the user (preferences only):\n"""\n${config.customInstructions}\n"""`,
        `The user's name: ${JSON.stringify(user.name)}`,
        `What you remember about the user from earlier conversations:\n${memoryText || "- Nothing yet."}`,
    ]
        .filter(Boolean)
        .join("\n\n");

    return {
        history,
        userContext,
        background: memoryText && `What is known about the user:\n${memoryText}`,
    };
};
