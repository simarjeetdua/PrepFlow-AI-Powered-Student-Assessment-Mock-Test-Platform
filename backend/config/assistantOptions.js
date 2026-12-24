// Everything a user can choose for their assistant. To add a language or a
// personality, add a line here and in frontend/src/utils/assistantOptions.js.

export const PERSONALITIES = {
    professional: "Be professional, precise and polite.",
    friendly: "Be warm, friendly and encouraging, like a helpful classmate.",
    motivational:
        "Be energetic and motivating. Acknowledge effort and push them to keep going.",
    strict:
        "Be a strict mentor: direct and demanding. Point out weak spots plainly and expect discipline, but never insult.",
    concise: "Be matter-of-fact and economical with words.",
    detailed_teacher:
        "Be a patient teacher who explains the reasoning behind every point.",
};

export const RESPONSE_STYLES = {
    short: "Keep answers short: a few sentences, or a short list.",
    detailed: "Give thorough explanations that cover the important details.",
    step_by_step: "Explain in numbered steps, one idea per step.",
    examples_first:
        "Start with a concrete example, then explain the idea behind it.",
};

export const LANGUAGES = {
    english: "Reply in English.",
    hindi: "Reply in Hindi, written in Devanagari. Keep technical terms in English.",
    hinglish:
        "Reply in Hinglish: conversational Hindi written in Latin letters, mixed with English. Keep technical terms in English.",
};

export const CONFIG_LIMITS = {
    assistantName: 30,
    customInstructions: 1000,
};

export const DEFAULT_CONFIG = {
    assistantName: "PrepFlow AI",
    avatarUrl: "",
    personality: "friendly",
    responseStyle: "detailed",
    language: "english",
    customInstructions: "",
};
