import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  createInterview,
  getAllInterviews,
  getInterviewById,
  startInterview,
  submitAnswer,
  completeInterview,
  deleteInterview,
  getInterviewStats,
} from "../controllers/interviewController.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Create new interview
router.post("/", createInterview);

// Get all interviews
router.get("/", getAllInterviews);

// Get stats
router.get("/stats", getInterviewStats);

// Get single interview
router.get("/:interviewId", getInterviewById);

// Start interview
router.post("/:interviewId/start", startInterview);

// Submit answer
router.post("/:interviewId/answer/:questionIndex", submitAnswer);

// Complete interview
router.post("/:interviewId/complete", completeInterview);

// Delete interview
router.delete("/:interviewId", deleteInterview);

export default router;
