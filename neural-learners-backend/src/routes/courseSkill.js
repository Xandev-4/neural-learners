// routes/courseSkill.js
import express from "express";
import {
  completeCourse,
  addSkillsToCourse,
  getCoursesBySkill,
  getSkillProgress,
  getCourseRecommendations,
} from "../controllers/courseSkillController.js";

// Use YOUR auth middleware (not the generic one I mentioned)
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// Complete a course and update skills
router.post("/complete/:courseId", requireAuth, completeCourse);

// Add skills to a course (during AI generation)
router.post("/add-skills/:courseId", requireAuth, addSkillsToCourse);

// Get all courses teaching a specific skill
router.get("/by-skill/:skillId", requireAuth, getCoursesBySkill);

// Get comprehensive skill progress with course history
router.get("/progress", requireAuth, getSkillProgress);

// Get AI-powered course recommendations based on skill gaps
router.get("/recommendations", requireAuth, getCourseRecommendations);

export default router;
