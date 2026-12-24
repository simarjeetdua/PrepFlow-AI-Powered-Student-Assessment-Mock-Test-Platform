import { randomUUID } from "node:crypto";

import cloudinary from "../config/cloudinary.js";
import {
    CONFIG_LIMITS,
    DEFAULT_CONFIG,
    LANGUAGES,
    PERSONALITIES,
    RESPONSE_STYLES,
} from "../config/assistantOptions.js";
import AssistantConfig from "../models/AssistantConfig.js";
import ApiError from "../utils/ApiError.js";

const CHOICES = {
    personality: PERSONALITIES,
    responseStyle: RESPONSE_STYLES,
    language: LANGUAGES,
};

const formatConfig = (config) =>
    Object.fromEntries(
        Object.keys(DEFAULT_CONFIG).map((field) => [
            field,
            config?.[field] ?? DEFAULT_CONFIG[field],
        ])
    );

// Keeps only known fields and rejects anything invalid.
const validateChanges = (input) => {
    const changes = {};

    for (const [field, options] of Object.entries(CHOICES)) {
        if (input[field] === undefined) continue;

        if (
            typeof input[field] !== "string" ||
            !Object.hasOwn(options, input[field])
        ) {
            throw new ApiError(`Invalid value for ${field}.`, 400);
        }
        changes[field] = input[field];
    }

    for (const [field, limit] of Object.entries(CONFIG_LIMITS)) {
        if (input[field] === undefined) continue;

        if (typeof input[field] !== "string") {
            throw new ApiError(`Invalid value for ${field}.`, 400);
        }

        const value = input[field].trim();
        if (value.length > limit) {
            throw new ApiError(
                `${field} must be ${limit} characters or fewer.`,
                400
            );
        }
        changes[field] = value;
    }

    if (changes.assistantName !== undefined) {
        // The name goes into the prompt, so it has to stay on one line.
        changes.assistantName = changes.assistantName.replace(/\s+/g, " ");

        if (!changes.assistantName) {
            throw new ApiError("Assistant name is required.", 400);
        }
    }

    return changes;
};

export const getAssistantConfig = async (userId) =>
    formatConfig(await AssistantConfig.findOne({ user: userId }).lean());

const saveChanges = (userId, changes, returnDocument) =>
    AssistantConfig.findOneAndUpdate({ user: userId }, changes, {
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
        returnDocument,
    }).lean();

export const updateAssistantConfig = async (userId, input) =>
    formatConfig(await saveChanges(userId, validateChanges(input ?? {}), "after"));

const IMAGE_SIGNATURES = [
    (bytes) => bytes.subarray(0, 3).toString("hex") === "ffd8ff",
    (bytes) => bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
    (bytes) =>
        bytes.subarray(0, 4).toString() === "RIFF" &&
        bytes.subarray(8, 12).toString() === "WEBP",
];

const uploadImage = (buffer) =>
    new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    resource_type: "image",
                    folder: "prepflow/assistant-avatars",
                    public_id: randomUUID(),
                    transformation: [
                        { width: 256, height: 256, crop: "fill", gravity: "auto" },
                    ],
                },
                (error, result) => (error ? reject(error) : resolve(result))
            )
            .end(buffer);
    });

const removeImage = async (publicId) => {
    if (!publicId) return;

    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error("Avatar cleanup failed:", error.message);
    }
};

export const setAssistantAvatar = async (userId, file) => {
    if (!file) throw new ApiError("Please select an image.", 400);

    if (!IMAGE_SIGNATURES.some((matches) => matches(file.buffer))) {
        throw new ApiError("Please use a JPG, PNG or WebP image.", 400);
    }

    const image = await uploadImage(file.buffer);

    let previous;
    try {
        previous = await saveChanges(
            userId,
            { avatarUrl: image.secure_url, avatarPublicId: image.public_id },
            "before"
        );
    } catch (error) {
        await removeImage(image.public_id);
        throw error;
    }

    await removeImage(previous?.avatarPublicId);
    return getAssistantConfig(userId);
};

export const removeAssistantAvatar = async (userId) => {
    const previous = await saveChanges(
        userId,
        { avatarUrl: "", avatarPublicId: "" },
        "before"
    );

    await removeImage(previous?.avatarPublicId);
    return getAssistantConfig(userId);
};
