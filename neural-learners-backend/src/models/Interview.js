import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Interview Configuration
    type: {
      type: String,
      enum: ["technical", "behavioral", "mixed"],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },

    targetJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },

    targetJobTitle: String,
    targetCompany: String,

    // Interview Status
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "abandoned"],
      default: "pending",
    },

    // Questions & Answers
    questions: [
      {
        question: String,
        category: String, // technical, behavioral, problem-solving
        difficulty: String,
        expectedAnswer: String, // AI-generated ideal answer
        userAnswer: String,
        score: Number, // 0-10 per question
        feedback: String,
        timeTaken: Number, // seconds
      },
    ],

    // Overall Results
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
    },

    duration: Number, // Total time in seconds

    // AI Feedback
    overallFeedback: String,
    strengths: [String],
    improvements: [String],

    // Metadata
    startedAt: Date,
    completedAt: Date,
  },
  {
    timestamps: true,
  },
);

// Index for faster queries
interviewSchema.index({ userId: 1, createdAt: -1 });
interviewSchema.index({ status: 1 });

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
