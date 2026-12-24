import {
    getAssistantConfig,
    removeAssistantAvatar,
    setAssistantAvatar,
    updateAssistantConfig,
} from "../services/assistantConfigService.js";
import { handleChatMessage } from "../services/assistantService.js";
import {
    createConversation,
    deleteConversation,
    getConversation,
    getMessages,
    getUserConversations,
    renameConversation,
} from "../services/conversationService.js";
import {
    deleteAllMemories,
    deleteMemory,
    getAllMemories,
    updateMemory,
} from "../services/memoryService.js";
import ApiError from "../utils/ApiError.js";

const MAX_MESSAGE_LENGTH = 4000;
const HEARTBEAT_MS = 15_000;

// Expected errors keep their message; anything else stays in our logs.
const toClientError = (error) => {
    if (error instanceof ApiError) {
        return { status: error.statusCode, message: error.message };
    }

    console.error("AI request failed:", error);
    return {
        status: 500,
        message: "The assistant is not available right now. Please try again.",
    };
};

// Every handler gets the user id from the verified login only.
const handle = (action) => async (req, res) => {
    try {
        const data = await action(req, req.student._id.toString());
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        const { status, message } = toClientError(error);
        res.status(status).json({ success: false, message });
    }
};

const readChatRequest = (body) => {
    const { message, conversationId } = body ?? {};

    if (typeof message !== "string" || !message.trim()) {
        throw new ApiError("Message is required", 400);
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
        throw new ApiError(
            `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
            400
        );
    }

    return { message: message.trim(), conversationId };
};

// --------------------------------------------------
// Chat
// --------------------------------------------------

// Complete answer in one JSON response.
export const chatWithAI = handle(async (req) => {
    const { conversation, message } = await handleChatMessage({
        user: req.student,
        ...readChatRequest(req.body),
    });

    return { reply: message.content, conversation, message };
});

// Same work, but progress and text are sent while they are produced.
export const streamChatWithAI = async (req, res) => {
    let request;

    try {
        request = readChatRequest(req.body);
    } catch (error) {
        const { status, message } = toClientError(error);
        return res.status(status).json({ success: false, message });
    }

    res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        // Stops nginx from collecting the whole answer first.
        "X-Accel-Buffering": "no",
    });

    // If the user leaves, the answer is still finished and saved.
    const send = (event) => {
        if (!res.destroyed) res.write(`data: ${JSON.stringify(event)}\n\n`);
    };
    const heartbeat = setInterval(() => {
        if (!res.destroyed) res.write(": waiting\n\n");
    }, HEARTBEAT_MS);

    try {
        const { message } = await handleChatMessage({
            user: req.student,
            ...request,
            onEvent: send,
        });
        send({ type: "done", message });
    } catch (error) {
        const { status, message } = toClientError(error);
        send({ type: "error", status, message });
    } finally {
        clearInterval(heartbeat);
        res.end();
    }
};

// --------------------------------------------------
// Conversations
// --------------------------------------------------

export const listConversations = handle(async (_req, userId) => ({
    conversations: await getUserConversations(userId),
}));

export const addConversation = handle(async (req, userId) => {
    const title = req.body?.title;

    return {
        conversation: await createConversation(
            userId,
            typeof title === "string" && title.trim() ? title : undefined
        ),
    };
});

export const readConversation = handle(async (req, userId) => ({
    conversation: await getConversation(userId, req.params.id),
    ...(await getMessages(userId, req.params.id, { before: req.query.before })),
}));

export const editConversation = handle(async (req, userId) => ({
    conversation: await renameConversation(
        userId,
        req.params.id,
        req.body?.title
    ),
}));

export const removeConversation = handle(async (req, userId) => {
    await deleteConversation(userId, req.params.id);
    return { message: "Conversation deleted." };
});

// --------------------------------------------------
// Memories
// --------------------------------------------------

export const listMemories = handle(async (_req, userId) => ({
    memories: await getAllMemories(userId),
}));

export const editMemory = handle(async (req, userId) => ({
    memory: await updateMemory(userId, req.params.id, req.body?.content),
}));

export const removeMemory = handle(async (req, userId) => {
    await deleteMemory(userId, req.params.id);
    return { message: "Memory deleted." };
});

export const removeAllMemories = handle(async (_req, userId) => ({
    deleted: await deleteAllMemories(userId),
}));

// --------------------------------------------------
// Assistant settings
// --------------------------------------------------

export const readAssistantConfig = handle(async (_req, userId) => ({
    config: await getAssistantConfig(userId),
}));

export const editAssistantConfig = handle(async (req, userId) => ({
    config: await updateAssistantConfig(userId, req.body),
}));

export const uploadAvatar = handle(async (req, userId) => ({
    config: await setAssistantAvatar(userId, req.file),
}));

export const removeAvatar = handle(async (_req, userId) => ({
    config: await removeAssistantAvatar(userId),
}));
