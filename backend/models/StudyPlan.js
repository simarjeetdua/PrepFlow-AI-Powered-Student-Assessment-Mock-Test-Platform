import mongoose from "mongoose";

const studyPlanSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true,
        },
        title: { type: String, required: true, trim: true, maxlength: 120 },
        goal: { type: String, required: true, trim: true, maxlength: 300 },
        status: {
            type: String,
            enum: ["active", "archived"],
            default: "active",
        },
        days: [
            {
                _id: false,
                day: { type: Number, required: true },
                focus: { type: String, required: true },
                tasks: { type: [String], required: true },
                minutes: { type: Number, required: true },
            },
        ],
    },
    { timestamps: true }
);

studyPlanSchema.index({ user: 1, status: 1, createdAt: -1 });

const StudyPlan =
    mongoose.models.StudyPlan || mongoose.model("StudyPlan", studyPlanSchema);

export default StudyPlan;
