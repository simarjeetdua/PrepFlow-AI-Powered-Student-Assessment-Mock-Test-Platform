import mongoose from "mongoose";

// Messages are separate documents, so a long conversation never
// reaches MongoDB's document size limit.
const messageSchema = new mongoose.Schema(
    {
        conversation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
            required: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true,
        },
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true, maxlength: 20000 },

        // Which specialists worked on an assistant message.
        agentRuns: {
            type: [
                {
                    _id: false,
                    agent: String,
                    status: String,
                    toolsUsed: [String],
                    durationMs: Number,
                },
            ],
            default: undefined,
        },

        // Set when the message created a practice test.
        practiceTest: {
            type: new mongoose.Schema(
                { testId: mongoose.Schema.Types.ObjectId, title: String },
                { _id: false }
            ),
            default: undefined,
        },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

messageSchema.index({ conversation: 1, _id: -1 });
messageSchema.index({ user: 1 });

const Message =
    mongoose.models.Message || mongoose.model("Message", messageSchema);

export default Message;
