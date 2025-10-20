import mongoose from "mongoose";

// ========================================
// GAP ANALYSIS HISTORY MODEL
// Purpose: Store snapshots of gap analysis results over time
// Use Case: Track user progress and skill improvement
// ========================================

const gapAnalysisHistorySchema = new mongoose.Schema(
  {
    // ← Link to user
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ← Link to role analyzed
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoleTemplate",
      required: true,
    },

    // ← Core metrics (snapshot at time of analysis)
    roleName: {
      type: String,
      required: true,
    },

    matchPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    // ← Skills breakdown (snapshot)
    currentSkills: [
      {
        name: String,
        currentLevel: Number,
        requiredLevel: Number,
        gap: Number,
        status: {
          type: String,
          enum: ["mastered", "needs-improvement"],
        },
      },
    ],

    missingSkills: [
      {
        name: String,
        requiredLevel: Number,
        priority: {
          type: String,
          enum: ["high", "medium", "low"],
        },
      },
    ],

    // ← Summary stats
    totalSkillsRequired: {
      type: Number,
      required: true,
    },

    masteredCount: {
      type: Number,
      required: true,
      default: 0,
    },

    needsImprovementCount: {
      type: Number,
      required: true,
      default: 0,
    },

    missingCount: {
      type: Number,
      required: true,
      default: 0,
    },

    // ← Metadata
    analyzedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// ← Compound index for efficient queries
// Get all analyses for a user+role, sorted by date
gapAnalysisHistorySchema.index({ userId: 1, roleId: 1, analyzedAt: -1 });

// ← Static method: Get latest analysis for a role
gapAnalysisHistorySchema.statics.getLatestForRole = function (userId, roleId) {
  return this.findOne({ userId, roleId }).sort({ analyzedAt: -1 }).limit(1);
};

// ← Static method: Get progress over time
gapAnalysisHistorySchema.statics.getProgressHistory = function (
  userId,
  roleId,
  limit = 10,
) {
  return this.find({ userId, roleId })
    .sort({ analyzedAt: -1 })
    .limit(limit)
    .select("matchPercentage masteredCount analyzedAt");
};

export default mongoose.model("GapAnalysisHistory", gapAnalysisHistorySchema);
