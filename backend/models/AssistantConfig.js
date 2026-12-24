import mongoose from "mongoose";

import {
    CONFIG_LIMITS,
    DEFAULT_CONFIG,
    LANGUAGES,
    PERSONALITIES,
    RESPONSE_STYLES,
} from "../config/assistantOptions.js";

const choice = (options, defaultValue) => ({
    type: String,
    enum: Object.keys(options),
    default: defaultValue,
});

const assistantConfigSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true,
            unique: true,
        },
        assistantName: {
            type: String,
            trim: true,
            minlength: 1,
            maxlength: CONFIG_LIMITS.assistantName,
            default: DEFAULT_CONFIG.assistantName,
        },
        avatarUrl: { type: String, default: "" },
        avatarPublicId: { type: String, default: "" },
        personality: choice(PERSONALITIES, DEFAULT_CONFIG.personality),
        responseStyle: choice(RESPONSE_STYLES, DEFAULT_CONFIG.responseStyle),
        language: choice(LANGUAGES, DEFAULT_CONFIG.language),
        customInstructions: {
            type: String,
            trim: true,
            maxlength: CONFIG_LIMITS.customInstructions,
            default: "",
        },
    },
    { timestamps: true }
);

const AssistantConfig =
    mongoose.models.AssistantConfig ||
    mongoose.model("AssistantConfig", assistantConfigSchema);

export default AssistantConfig;
