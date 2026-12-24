import mongoose from "mongoose";

const mockTestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    // Optional: tests created before this field existed have no subject.
    subject: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    totalQuestions: {
      type: Number,
      required: [true, "Total Questions are required"],
      min: 1,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },

    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        
    },

    // Set only on practice tests the AI assistant wrote for one user.
    // Nobody else can see or take them.
    generatedFor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const MockTest = mongoose.model("MockTest", mockTestSchema);

export default MockTest;