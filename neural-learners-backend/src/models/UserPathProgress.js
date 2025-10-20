import mongoose from "mongoose";

// ========================================
// USER PATH PROGRESS MODEL
// Purpose: Track user's progress through learning paths
// Use Case: Store which milestones completed, current progress
// ========================================

const milestoneProgressSchema = new mongoose.Schema({
  milestoneOrder: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["not-started", "in-progress", "completed", "locked"],
    default: "locked",
  },
  startedAt: {
    type: Date,
  },
  completedAt: {
    type: Date,
  },
  // Skills completed in this milestone
  skillsCompleted: [
    {
      type: String,
    },
  ],
});

const userPathProgressSchema = new mongoose.Schema(
  {
    // Link to user
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Link to learning path
    pathId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningPath",
      required: true,
    },

    // Enrollment info
    enrolledAt: {
      type: Date,
      default: Date.now,
    },

    // Overall progress percentage (0-100)
    overallProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Milestone-by-milestone progress
    milestoneProgress: [milestoneProgressSchema],

    // Current milestone user is on
    currentMilestoneOrder: {
      type: Number,
      default: 1,
    },

    // Completion status
    isCompleted: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
    },

    // User rating (after completion)
    userRating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  },
);

// Unique constraint: One user can enroll in each path only once
userPathProgressSchema.index({ userId: 1, pathId: 1 }, { unique: true });

// Calculate overall progress based on completed milestones
userPathProgressSchema.methods.calculateProgress = function () {
  if (this.milestoneProgress.length === 0) return 0;

  const completedCount = this.milestoneProgress.filter(
    (m) => m.status === "completed",
  ).length;

  return Math.round((completedCount / this.milestoneProgress.length) * 100);
};

// Update overall progress
userPathProgressSchema.pre("save", function (next) {
  this.overallProgress = this.calculateProgress();
  next();
});

export default mongoose.model("UserPathProgress", userPathProgressSchema);
