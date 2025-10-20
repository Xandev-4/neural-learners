// src/routes/profile.js
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import Profile from "../models/Profile.js";

const router = Router();

// ========================================
// 1. GET PROFILE - Read your profile
// ========================================
router.get("/", requireAuth, async (req, res) => {
  try {
    // Find profile by userId (req.user.id comes from requireAuth middleware)
    const profile = await Profile.findOne({ userId: req.user.id });

    // If no profile exists yet, return empty data
    if (!profile) {
      return res.json({ profile: null });
    }

    // Send back the profile
    res.json({ profile });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// ========================================
// 2. POST PROFILE - Create new profile (first time)
// ========================================
router.post("/", requireAuth, async (req, res) => {
  try {
    // Check if profile already exists
    const existingProfile = await Profile.findOne({ userId: req.user.id });
    if (existingProfile) {
      return res
        .status(409)
        .json({ error: "Profile already exists. Use PATCH to update." });
    }

    // Create new profile with data from request body
    const profile = await Profile.create({
      userId: req.user.id,
      ...req.body, // Spread all the data sent from frontend
    });

    res.status(201).json({
      message: "Profile created successfully",
      profile,
    });
  } catch (error) {
    console.error("Create profile error:", error);
    res.status(500).json({ error: "Failed to create profile" });
  }
});

// ========================================
// 3. PATCH PROFILE - Update specific fields
// ========================================
router.patch("/", requireAuth, async (req, res) => {
  try {
    // Find and update the profile
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id }, // Find by userId
      { $set: req.body }, // Update with new data
      { new: true, runValidators: true }, // Return updated doc & validate
    );

    // If no profile exists, tell user to create one first
    if (!profile) {
      return res
        .status(404)
        .json({ error: "Profile not found. Create one first." });
    }

    res.json({
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// ========================================
// 4. DELETE PROFILE - Remove profile (optional)
// ========================================
router.delete("/", requireAuth, async (req, res) => {
  try {
    await Profile.findOneAndDelete({ userId: req.user.id });

    res.json({ message: "Profile deleted successfully" });
  } catch (error) {
    console.error("Delete profile error:", error);
    res.status(500).json({ error: "Failed to delete profile" });
  }
});

// ========================================
// GET CALCULATED STATS (NEW!)
// ========================================
router.get("/stats", requireAuth, async (req, res) => {
  try {
    // Import Skill model at top if not already
    const Skill = (await import("../models/Skill.js")).default;

    // Fetch all skills for this user
    const skills = await Skill.find({ userId: req.user.id });

    // Calculate skill-based stats
    const skillsMastered = skills.filter((s) => s.level >= 80).length;
    const hoursLearned = skills.reduce((sum, s) => sum + s.hours, 0);

    // Calculate level (gamification)
    // Formula: 1 level per 2 mastered skills
    const level = Math.floor(skillsMastered / 2) + 1;

    // Calculate points (gamification)
    // Formula: sum of all skill levels
    const points = skills.reduce((sum, s) => sum + s.level, 0);

    // Placeholder for future features
    const streak = 0; // TODO: Implement activity tracking
    const coursesCompleted = 0; // TODO: Count from Courses collection

    const stats = {
      level,
      points,
      streak,
      coursesCompleted,
      skillsMastered,
      hoursLearned,
    };

    res.json({ stats });
  } catch (error) {
    console.error("Get calculated stats error:", error);
    res.status(500).json({ error: "Failed to calculate stats" });
  }
});

export default router;
