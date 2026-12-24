import mongoose from "mongoose";

export const MEMORY_CATEGORIES = [
    "learning_preference",
    "academic_goal",
    "weak_subject",
    "study_subject",
    "important_context",
    "user_preference",
];

const userMemorySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true,
        },

        // Names the fact, for example "main_goal". Saving the same key again
        // updates the memory instead of adding a second, conflicting one.
        key: { type: String, required: true, maxlength: 60 },
        category: { type: String, enum: MEMORY_CATEGORIES, required: true },
        content: { type: String, required: true, trim: true, maxlength: 300 },
        sourceConversation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
            default: null,
        },
    },
    { timestamps: true }
);

userMemorySchema.index({ user: 1, key: 1 }, { unique: true });
userMemorySchema.index({ user: 1, updatedAt: -1 });

const UserMemory =
    mongoose.models.UserMemory ||
    mongoose.model("UserMemory", userMemorySchema);

export default UserMemory;
