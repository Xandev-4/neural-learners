import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    // Basic job info from API
    externalId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    isRemote: {
      type: Boolean,
      default: false,
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship"],
      default: "Full-time",
    },
    experienceLevel: {
      type: String,
      enum: ["Entry-level", "Mid-level", "Senior", "Lead"],
    },

    // Salary
    salaryMin: Number,
    salaryMax: Number,
    salaryCurrency: {
      type: String,
      default: "USD",
    },

    // Job details
    description: {
      type: String,
      required: true,
    },
    requiredSkills: [String],

    // External links
    applyUrl: {
      type: String,
      required: true,
    },
    companyLogo: String,

    // Metadata
    source: {
      type: String,
      default: "jsearch",
    },
    postedDate: Date,
    expiresAt: Date,

    // Analytics
    viewCount: {
      type: Number,
      default: 0,
    },
    saveCount: {
      type: Number,
      default: 0,
    },
    applyCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Index for faster searches
jobSchema.index({ title: "text", company: "text", description: "text" });
jobSchema.index({ requiredSkills: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ createdAt: -1 });

const Job = mongoose.model("Job", jobSchema);

export default Job;
