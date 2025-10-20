// src/models/RoleTemplate.js
import mongoose from "mongoose";

// ========================================
// ROLE TEMPLATE MODEL
// Purpose: Store predefined job roles with their required skills
// Used by: Gap Analysis to compare user's skills against role requirements
// ========================================

const roleTemplateSchema = new mongoose.Schema(
  {
    // ← Basic role info
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Software Development",
        "Data Science",
        "DevOps",
        "Design",
        "Management",
      ],
    },

    description: {
      type: String,
      required: true,
    },

    // ← Required skills for this role
    requiredSkills: [
      {
        skillName: {
          type: String,
          required: true,
        },
        minLevel: {
          type: Number,
          required: true,
          min: 0,
          max: 100,
        },
        priority: {
          type: String,
          enum: ["high", "medium", "low"],
          default: "medium",
        },
      },
    ],

    // ← Market insights for this role
    insights: {
      avgSalaryMin: {
        type: Number,
        default: 0,
      },
      avgSalaryMax: {
        type: Number,
        default: 0,
      },
      totalJobsAvailable: {
        type: Number,
        default: 0,
      },
      estimatedTimeToReady: {
        type: String,
        default: "3-6 months",
      },
      topCompaniesHiring: {
        type: [String],
        default: [],
      },
      demandLevel: {
        type: String,
        enum: ["Very High", "High", "Medium", "Low"],
        default: "Medium",
      },
    },
  },
  {
    timestamps: true,
  },
);

// ← Index for fast role lookup
roleTemplateSchema.index({ name: 1, category: 1 });

export default mongoose.model("RoleTemplate", roleTemplateSchema);
