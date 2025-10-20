import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  createResume,
  getAllResumes,
  getResumeById,
  updateResume,
  deleteResume,
  duplicateResume,
  autoFillFromProfile,
  generateResumeWithAI,
  tailorResumeForJob,
  enhanceExperience,
  suggestSkillsForJobRoute,
} from "../controllers/resumeController.js";
import { exportResumeToPDF } from "../controllers/resumeController.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// ============================================
// BASIC CRUD
// ============================================

// Create new resume
router.post("/", createResume);

// Get all user's resumes
router.get("/", getAllResumes);

// Get single resume
router.get("/:resumeId", getResumeById);

// Update resume
router.patch("/:resumeId", updateResume);

// Delete resume
router.delete("/:resumeId", deleteResume);

// Duplicate resume
router.post("/:resumeId/duplicate", duplicateResume);

// ============================================
// AUTO-FILL & GENERATION
// ============================================

// Auto-fill resume from profile
router.post("/:resumeId/auto-fill", autoFillFromProfile);

// Generate complete resume with AI
router.post("/generate", generateResumeWithAI);

// ============================================
// JOB TAILORING (Priority #1)
// ============================================

// Tailor resume for specific job
router.post("/:resumeId/tailor/:jobId", tailorResumeForJob);

// Suggest skills based on target job
router.get("/:resumeId/suggest-skills", suggestSkillsForJobRoute);

// ============================================
// AI ENHANCEMENT
// ============================================

// Enhance specific experience with AI
router.post(
  "/:resumeId/enhance-experience/:experienceIndex",
  enhanceExperience,
);

// Gets to download resume as PDF
router.get("/:resumeId/export/pdf", exportResumeToPDF);

export default router;
