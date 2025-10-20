import express from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  getUserAchievements,
  getAllBadges,
  getAchievementInsights,
  getBadgeSuggestions,
} from "../controllers/achievementController.js";

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Get user achievements
router.get("/", getUserAchievements);

// Get all badges with unlock status
router.get("/badges", getAllBadges);

// Get AI-powered insights
router.get("/insights", getAchievementInsights);

// Get badge suggestions
router.get("/suggestions", getBadgeSuggestions);

export default router;
