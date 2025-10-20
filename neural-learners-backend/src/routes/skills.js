// src/routes/skills.js
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import Skill from "../models/Skill.js";

const router = Router();

// ========================================
// GET ALL SKILLS (with search & filter)
// ========================================
router.get("/", requireAuth, async (req, res) => {
  try {
    const { search, category } = req.query;

    // ← Build query filter
    const filter = { userId: req.user.id };

    // ← Add search if provided
    if (search) {
      filter.name = { $regex: search, $options: "i" }; // Case-insensitive search
    }

    // ← Add category filter if not 'all'
    if (category && category !== "all") {
      filter.category = category;
    }

    // ← Fetch skills, sorted by level descending
    const skills = await Skill.find(filter).sort({ level: -1, createdAt: -1 });

    res.json({ skills });
  } catch (error) {
    console.error("Get skills error:", error);
    res.status(500).json({ error: "Failed to fetch skills" });
  }
});

// ========================================
// GET SKILL STATS
// ========================================
router.get("/stats", requireAuth, async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user.id });

    // ← Calculate stats
    const stats = {
      totalSkills: skills.length,
      masteredSkills: skills.filter((s) => s.level >= 80).length,
      inProgressSkills: skills.filter((s) => s.level > 0 && s.level < 80)
        .length,
      totalHours: skills.reduce((sum, s) => sum + s.hours, 0),
    };

    res.json({ stats });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// ========================================
// GET SINGLE SKILL
// ========================================
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const skill = await Skill.findOne({
      _id: req.params.id,
      userId: req.user.id, // Ensure user owns this skill
    });

    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }

    res.json({ skill });
  } catch (error) {
    console.error("Get skill error:", error);
    res.status(500).json({ error: "Failed to fetch skill" });
  }
});

// ========================================
// CREATE SKILL
// ========================================
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, category, level, hours } = req.body;

    // ← Validate required fields
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Skill name is required" });
    }

    // ← Check for duplicate skill name
    const existing = await Skill.findOne({
      userId: req.user.id,
      name: { $regex: `^${name.trim()}$`, $options: "i" }, // Case-insensitive
    });

    if (existing) {
      return res.status(409).json({ error: "You already have this skill" });
    }

    // ← Create skill
    const skill = await Skill.create({
      userId: req.user.id,
      name: name.trim(),
      category: category || "technical",
      level: parseInt(level) || 0,
      hours: parseInt(hours) || 0,
    });

    res.status(201).json({
      message: "Skill added successfully",
      skill,
    });
  } catch (error) {
    console.error("Create skill error:", error);
    res.status(500).json({ error: "Failed to add skill" });
  }
});

// ========================================
// UPDATE SKILL
// ========================================
router.patch("/:id", requireAuth, async (req, res) => {
  try {
    const { name, category, level, hours } = req.body;

    // ← Find skill and ensure user owns it
    const skill = await Skill.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }

    // ← If changing name, check for duplicates
    if (name && name.trim() !== skill.name) {
      const existing = await Skill.findOne({
        userId: req.user.id,
        name: { $regex: `^${name.trim()}$`, $options: "i" },
        _id: { $ne: skill._id }, // Exclude current skill
      });

      if (existing) {
        return res
          .status(409)
          .json({ error: "You already have a skill with this name" });
      }
    }

    // ← Update fields
    if (name) skill.name = name.trim();
    if (category) skill.category = category;
    if (level !== undefined) skill.level = parseInt(level);
    if (hours !== undefined) skill.hours = parseInt(hours);

    await skill.save();

    res.json({
      message: "Skill updated successfully",
      skill,
    });
  } catch (error) {
    console.error("Update skill error:", error);
    res.status(500).json({ error: "Failed to update skill" });
  }
});

// ========================================
// DELETE SKILL
// ========================================
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id, // Ensure user owns this skill
    });

    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }

    res.json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("Delete skill error:", error);
    res.status(500).json({ error: "Failed to delete skill" });
  }
});

export default router;
