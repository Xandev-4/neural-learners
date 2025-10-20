import mongoose from "mongoose";

// ========================================
// LEARNING PATH MODEL
// Purpose: Store structured learning roadmaps with milestones
// Use Case: Guided skill development journeys
// ========================================

const milestoneSchema = new mongoose.Schema({
  // Milestone basic info
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
  order: {
    type: Number,
    required: true, // Order in the path (1, 2, 3...)
  },

  // Skills covered in this milestone
  skills: [
    {
      type: String,
      required: true,
    },
  ],

  // Duration estimate
  duration: {
    type: String,
    default: "4 weeks",
  },

  // Prerequisites (milestones that must be completed first)
  prerequisites: [
    {
      type: Number, // References other milestone orders
    },
  ],
});

const learningPathSchema = new mongoose.Schema(
  {
    // Basic path info
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    subtitle: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    icon: {
      type: String,
      default: "📚",
    },

    // Category and difficulty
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

    difficulty: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"],
    },

    // Duration and prerequisites
    duration: {
      type: String,
      required: true, // e.g., "6 months"
    },

    prerequisites: [
      {
        type: String, // e.g., ["HTML basics", "JavaScript fundamentals"]
      },
    ],

    // Career outcomes
    careerOutcomes: [
      {
        type: String, // e.g., ["Frontend Developer", "React Developer"]
      },
    ],

    // Skills taught in this path
    skills: [
      {
        name: {
          type: String,
          required: true,
        },
        level: {
          type: String,
          enum: ["core", "advanced"],
          default: "core",
        },
      },
    ],

    // Milestones (ordered learning steps)
    milestones: [milestoneSchema],

    // Path metrics
    metrics: {
      studentsEnrolled: {
        type: Number,
        default: 0,
      },
      completionRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      estimatedSalaryMin: {
        type: Number,
        default: 0,
      },
      estimatedSalaryMax: {
        type: Number,
        default: 0,
      },
    },

    // Visual styling
    color: {
      type: String,
      default: "from-blue-500 to-cyan-500",
    },

    borderColor: {
      type: String,
      default: "border-blue-500",
    },

    // Active/published status
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Index for fast queries
learningPathSchema.index({ name: 1, category: 1 });
learningPathSchema.index({ difficulty: 1 });

export default mongoose.model("LearningPath", learningPathSchema);
