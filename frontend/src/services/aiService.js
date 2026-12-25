import api, { reportRejectedToken } from "./api";

const get = async (path, params) =>
    (await api.get(`/ai${path}`, { params })).data;

// Reads "data: {...}" events as they arrive.
const readEvents = async (body, onEvent) => {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    for (;;) {
        const { value, done } = await reader.read();
        if (done) return;

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop();

        blocks
            .filter((block) => block.startsWith("data: "))
            .forEach((block) => onEvent(JSON.parse(block.slice(6))));
    }
};

/**
 * Send a message and receive the answer while it is written.
 * axios cannot stream in the browser, so this uses fetch.
 * Resolves with the saved assistant message.
 */
const streamMessage = async ({ message, conversationId, onEvent }) => {
    const authorization = `Bearer ${localStorage.getItem("token")}`;

    const response = await fetch(
        `${api.defaults.baseURL}/ai/chat/stream`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: authorization,
            },
            body: JSON.stringify({ message, conversationId }),
        }
    );

    if (response.status === 401) reportRejectedToken(authorization);

    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message ?? "The assistant is not available.");
    }

    let answer = null;
    let failure = null;

    await readEvents(response.body, (event) => {
        if (event.type === "done") answer = event.message;
        else if (event.type === "error") failure = event.message;
        else onEvent(event);
    });

    if (failure) throw new Error(failure);
    if (!answer) {
        throw new Error(
            "The connection was lost. Your answer may still appear under History."
        );
    }

    return answer;
};

const uploadAvatar = async (file) => {
    const form = new FormData();
    form.append("avatar", file);

    return (await api.post("/ai/assistant/avatar", form)).data.config;
};

const aiService = {
    streamMessage,

    getConversations: async () => (await get("/conversations")).conversations,
    getConversation: (id, before) => get(`/conversations/${id}`, { before }),
    renameConversation: async (id, title) =>
        (await api.patch(`/ai/conversations/${id}`, { title })).data.conversation,
    deleteConversation: (id) => api.delete(`/ai/conversations/${id}`),

    getMemories: async () => (await get("/memories")).memories,
    updateMemory: async (id, content) =>
        (await api.patch(`/ai/memories/${id}`, { content })).data.memory,
    deleteMemory: (id) => api.delete(`/ai/memories/${id}`),
    deleteAllMemories: () => api.delete("/ai/memories"),

    getConfig: async () => (await get("/assistant")).config,
    updateConfig: async (config) =>
        (await api.put("/ai/assistant", config)).data.config,
    uploadAvatar,
    removeAvatar: async () =>
        (await api.delete("/ai/assistant/avatar")).data.config,
};

export const getErrorMessage = (error, fallback) =>
    error.response?.data?.message ?? fallback;

export default aiService;
