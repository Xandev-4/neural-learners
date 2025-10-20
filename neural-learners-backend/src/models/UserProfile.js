import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Professional info
    experienceLevel: {
      type: String,
      enum: ["Entry-level", "Mid-level", "Senior", "Lead"],
      default: "Entry-level",
    },
    yearsOfExperience: {
      type: Number,
      default: 0,
    },
    currentRole: String,

    // Job preferences
    preferredLocations: [String],
    preferredRemote: {
      type: Boolean,
      default: true,
    },
    preferredJobTypes: {
      type: [String],
      enum: ["Full-time", "Part-time", "Contract", "Internship"],
      default: ["Full-time"],
    },
    expectedSalaryMin: Number,
    expectedSalaryMax: Number,

    // Additional info
    bio: String,
    portfolioUrl: String,
    resumeUrl: String,
    githubUrl: String,
    linkedinUrl: String,

    // Job search status
    isActivelyLooking: {
      type: Boolean,
      default: true,
    },
    availableFrom: Date,
  },
  {
    timestamps: true,
  },
);

// Get or create profile for user
userProfileSchema.statics.getOrCreate = async function (userId) {
  let profile = await this.findOne({ userId });

  if (!profile) {
    profile = await this.create({ userId });
  }

  return profile;
};

// Update profile
userProfileSchema.methods.updateProfile = async function (updates) {
  Object.assign(this, updates);
  return this.save();
};

const UserProfile = mongoose.model("UserProfile", userProfileSchema);

export default UserProfile;
