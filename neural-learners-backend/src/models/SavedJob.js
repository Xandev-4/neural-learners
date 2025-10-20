import mongoose from "mongoose";

const savedJobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    // Application tracking
    applied: {
      type: Boolean,
      default: false,
    },
    appliedAt: Date,
    applicationStatus: {
      type: String,
      enum: ["saved", "applied", "interview", "offer", "rejected", "withdrawn"],
      default: "saved",
    },

    // Notes and tracking
    notes: String,
    lastViewed: {
      type: Date,
      default: Date.now,
    },

    // Skill match at time of saving
    matchPercentage: Number,
    skillGaps: [String],
  },
  {
    timestamps: true,
  },
);

// Ensure user can't save same job twice
savedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });

// Find all saved jobs for a user
savedJobSchema.statics.findByUser = function (userId) {
  return this.find({ userId }).populate("jobId").sort({ createdAt: -1 });
};

// Find applied jobs for a user
savedJobSchema.statics.findAppliedByUser = function (userId) {
  return this.find({ userId, applied: true })
    .populate("jobId")
    .sort({ appliedAt: -1 });
};

// Mark as applied
savedJobSchema.methods.markApplied = async function () {
  this.applied = true;
  this.appliedAt = new Date();
  this.applicationStatus = "applied";
  return this.save();
};

// Update application status
savedJobSchema.methods.updateStatus = async function (status) {
  this.applicationStatus = status;
  return this.save();
};

const SavedJob = mongoose.model("SavedJob", savedJobSchema);

export default SavedJob;
