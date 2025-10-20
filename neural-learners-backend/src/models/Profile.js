// src/models/Profile.js
import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    // Link to the User
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One profile per user
    },

    // Basic Info
    avatar: {
      type: String,
      default: "👤", // Default emoji
    },
    role: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
      maxlength: 500, // Limit bio length
    },

    // Stats (for gamification)
    stats: {
      level: { type: Number, default: 1 },
      points: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      coursesCompleted: { type: Number, default: 0 },
      skillsMastered: { type: Number, default: 0 },
      hoursLearned: { type: Number, default: 0 },
    },

    // Education (array of objects)
    education: [
      {
        degree: { type: String, required: true },
        school: { type: String, required: true },
        year: { type: String, required: true },
        current: { type: Boolean, default: false },
      },
    ],

    // Experience (array of objects)
    experience: [
      {
        title: { type: String, required: true },
        company: { type: String, required: true },
        period: { type: String, required: true },
        current: { type: Boolean, default: false },
      },
    ],

    // Social Links
    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      portfolio: { type: String, default: "" },
    },

    // Career Preferences
    preferences: {
      learningGoal: { type: String, default: "" },
      targetRole: { type: String, default: "" },
      availability: { type: String, default: "" },
      preferredWorkMode: { type: String, default: "" },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  },
);

export default mongoose.model("Profile", profileSchema);
