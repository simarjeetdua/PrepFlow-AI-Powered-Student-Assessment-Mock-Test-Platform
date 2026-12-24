// The keys must match backend/config/assistantOptions.js.

export const DEFAULT_CONFIG = {
    assistantName: "PrepFlow AI",
    avatarUrl: "",
    personality: "friendly",
    responseStyle: "detailed",
    language: "english",
    customInstructions: "",
};

export const PERSONALITIES = [
    { value: "professional", label: "Professional" },
    { value: "friendly", label: "Friendly" },
    { value: "motivational", label: "Motivational" },
    { value: "strict", label: "Strict mentor" },
    { value: "concise", label: "Concise" },
    { value: "detailed_teacher", label: "Detailed teacher" },
];

export const RESPONSE_STYLES = [
    { value: "short", label: "Short answers" },
    { value: "detailed", label: "Detailed explanations" },
    { value: "step_by_step", label: "Step by step" },
    { value: "examples_first", label: "Examples first" },
];

export const LANGUAGES = [
    { value: "english", label: "English" },
    { value: "hindi", label: "Hindi" },
    { value: "hinglish", label: "Hinglish" },
];

export const NAME_LIMIT = 30;
export const INSTRUCTIONS_LIMIT = 1000;
export const AVATAR_LIMIT_MB = 2;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Shown while a specialist agent is working.
export const AGENT_ACTIVITY = {
    student_agent: "Looking up your account",
    research_agent: "Finding study material",
    performance_agent: "Analysing your results",
    planner_agent: "Building your study plan",
    test_generator_agent: "Writing your practice test",
};

export const MEMORY_CATEGORIES = {
    learning_preference: "Learning preference",
    academic_goal: "Goal",
    weak_subject: "Weak subject",
    study_subject: "Studying",
    important_context: "Context",
    user_preference: "Preference",
};
