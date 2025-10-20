import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    template: {
      type: String,
      enum: [
        "modern",
        "professional",
        "minimal",
        "creative",
        "executive",
        "tech",
      ],
      default: "modern",
    },

    status: {
      type: String,
      enum: ["draft", "complete"],
      default: "draft",
    },

    // Personal Information
    personalInfo: {
      fullName: String,
      email: String,
      phone: String,
      location: String,
      linkedin: String,
      github: String,
      portfolio: String,
      summary: String,
    },

    // Experience
    experience: [
      {
        position: String,
        company: String,
        location: String,
        startDate: String,
        endDate: String,
        current: { type: Boolean, default: false },
        description: String,
        isAIGenerated: { type: Boolean, default: false },
      },
    ],

    // Education
    education: [
      {
        degree: String,
        institution: String,
        location: String,
        graduationDate: String,
        gpa: String,
      },
    ],

    // Skills (references to Skill model)
    skills: [
      {
        skillId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Skill",
        },
        name: String,
        category: String,
      },
    ],

    // Projects
    projects: [
      {
        name: String,
        description: String,
        technologies: [String],
        link: String,
      },
    ],

    // Certifications
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
        credentialId: String,
      },
    ],

    // Job Targeting
    targetJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    targetJobTitle: String,
    targetCompany: String,

    // Match Score (for ATS optimization)
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },

    // AI Suggestions
    aiSuggestions: [
      {
        section: String, // 'summary', 'experience', 'skills'
        suggestion: String,
        applied: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // Export
    pdfUrl: String,
    shareableLink: String,

    // Analytics
    downloadCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Index for faster queries
resumeSchema.index({ userId: 1, createdAt: -1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
