import mongoose from "mongoose";

// ========================================
// USER COURSE PROGRESS SCHEMA
// Purpose: Track user's progress through a course
// ========================================
const userCourseProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    // Progress tracking
    status: {
      type: String,
      enum: ["not-started", "in-progress", "completed"],
      default: "not-started",
    },
    currentChapter: {
      type: Number,
      default: 0,
    },
    completedChapters: [
      {
        chapterOrder: Number,
        completedAt: Date,
      },
    ],

    // Progress percentage
    overallProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Timestamps
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,

    // Certificate
    certificateEarned: {
      type: Boolean,
      default: false,
    },
    certificateIssuedAt: Date,

    // User rating
    userRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    userReview: String,

    // Notes
    notes: [
      {
        chapterOrder: Number,
        content: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Compound index for efficient queries
userCourseProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

// Update progress percentage before saving
userCourseProgressSchema.pre("save", function (next) {
  if (this.completedChapters.length > 0) {
    // This will be updated when we know total chapters
    this.overallProgress = 0; // Will calculate in route
  }
  next();
});

const UserCourseProgress = mongoose.model(
  "UserCourseProgress",
  userCourseProgressSchema,
);
export default UserCourseProgress;
