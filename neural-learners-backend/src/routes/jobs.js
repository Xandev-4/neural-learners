import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  fetchJobs,
  getJobs,
  getJobById,
  saveJob,
  unsaveJob,
  applyToJob,
  getSavedJobs,
  getAppliedJobs,
} from "../controllers/jobController.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Fetch fresh jobs from JSearch API
router.post("/fetch", fetchJobs);

// Get all jobs with smart matching
router.get("/", getJobs);

// Get single job details
router.get("/:jobId", getJobById);

// Save a job
router.post("/:jobId/save", saveJob);

// Unsave a job
router.delete("/:jobId/save", unsaveJob);

// Apply to a job
router.post("/:jobId/apply", applyToJob);

// Get user's saved jobs
router.get("/user/saved", getSavedJobs);

// Get user's applied jobs
router.get("/user/applied", getAppliedJobs);

export default router;
