import User from "../models/User.js";
import Achievement from "../models/Achievement.js";
import Skill from "../models/Skill.js";
import { BADGE_DEFINITIONS, MILESTONE_DEFINITIONS } from "../config/badges.js";
import {
  generateAchievementInsights,
  generateBadgeCelebration,
  predictMilestoneCompletion,
  suggestNextAchievements,
} from "../services/achievementAIService.js";

// Get or create user achievements
export const getUserAchievements = async (req, res) => {
  try {
    const userId = req.user.id;

    let achievements = await Achievement.findOne({ userId });

    if (!achievements) {
      achievements = await Achievement.create({ userId });
      console.log(`✨ Created achievements for user ${userId}`);
    }

    // Update streak
    await achievements.updateStreak();

    // Check for auto-unlockable badges
    await checkAndUnlockBadges(userId, achievements);

    res.status(200).json({
      success: true,
      data: { achievements },
    });
  } catch (error) {
    console.error("Get achievements error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch achievements",
      error: error.message,
    });
  }
};

// Get all badges with unlock status
export const getAllBadges = async (req, res) => {
  try {
    const userId = req.user.id;

    const achievements = await Achievement.findOne({ userId });
    const unlockedBadgeIds = achievements?.badges.map((b) => b.badgeId) || [];

    // Build badge list with unlock status
    const badges = Object.values(BADGE_DEFINITIONS).map((badge) => {
      const unlocked = unlockedBadgeIds.includes(badge.id);
      const unlockedData = achievements?.badges.find(
        (b) => b.badgeId === badge.id,
      );

      const badgeInfo = {
        id: badge.id,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        category: badge.category,
        points: badge.points,
        rarity: badge.rarity,
        unlocked,
      };

      if (unlocked && unlockedData) {
        badgeInfo.unlockedDate = unlockedData.unlockedAt;
      } else if (badge.progress && achievements) {
        const progress = badge.progress(achievements);
        badgeInfo.progress = progress.current;
        badgeInfo.total = progress.total;
      }

      return badgeInfo;
    });

    res.status(200).json({
      success: true,
      data: { badges },
    });
  } catch (error) {
    console.error("Get badges error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch badges",
      error: error.message,
    });
  }
};

// Get AI-powered insights
export const getAchievementInsights = async (req, res) => {
  try {
    const userId = req.user.id;
    const userName = req.user.name;

    const achievements = await Achievement.findOne({ userId });

    if (!achievements) {
      return res.status(404).json({
        success: false,
        message: "Achievements not found",
      });
    }

    // Get recent badges (last 7 days)
    const recentBadges = achievements.badges.filter((b) => {
      const daysSince =
        (Date.now() - new Date(b.unlockedAt)) / (1000 * 60 * 60 * 24);
      return daysSince <= 7;
    });

    // Determine next goals
    const nextGoals = [];
    const nextLevel = achievements.level + 1;
    const pointsNeeded = nextLevel * 250 - achievements.totalPoints;
    nextGoals.push(`Reach Level ${nextLevel} (${pointsNeeded} points needed)`);

    // Generate AI insights
    const insights = await generateAchievementInsights({
      userName,
      achievements,
      recentBadges,
      nextGoals,
    });

    res.status(200).json({
      success: true,
      data: { insights },
    });
  } catch (error) {
    console.error("Get insights error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate insights",
      error: error.message,
    });
  }
};

// Get badge suggestions
export const getBadgeSuggestions = async (req, res) => {
  try {
    const userId = req.user.id;
    const userName = req.user.name;

    const achievements = await Achievement.findOne({ userId });
    const unlockedBadgeIds = achievements?.badges.map((b) => b.badgeId) || [];

    // Get available badges with progress
    const availableBadges = Object.values(BADGE_DEFINITIONS)
      .filter((b) => !unlockedBadgeIds.includes(b.id))
      .filter((b) => b.progress) // Only badges with trackable progress
      .map((b) => {
        const progress = b.progress(achievements);
        return {
          ...b,
          ...progress,
        };
      });

    const userStats = {
      level: achievements.level,
      totalCoursesCompleted: achievements.totalCoursesCompleted,
      totalSkillsMastered: achievements.totalSkillsMastered,
      totalInterviewsCompleted: achievements.totalInterviewsCompleted,
    };

    const suggestions = await suggestNextAchievements({
      userName,
      userStats,
      availableBadges,
    });

    res.status(200).json({
      success: true,
      data: { suggestions },
    });
  } catch (error) {
    console.error("Get suggestions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get suggestions",
      error: error.message,
    });
  }
};

// Manually award points (called from other controllers)
export const awardPoints = async (userId, points, reason) => {
  try {
    let achievements = await Achievement.findOne({ userId });

    if (!achievements) {
      achievements = await Achievement.create({ userId });
    }

    await achievements.addPoints(points, reason);
    await checkAndUnlockBadges(userId, achievements);

    return achievements;
  } catch (error) {
    console.error("Award points error:", error);
    throw error;
  }
};

// Track activity (called from other controllers)
export const trackActivity = async (userId, activityType, data = {}) => {
  try {
    let achievements = await Achievement.findOne({ userId });

    if (!achievements) {
      achievements = await Achievement.create({ userId });
    }

    // Update relevant stats
    switch (activityType) {
      case "course_completed":
        achievements.totalCoursesCompleted += 1;
        await achievements.addPoints(50, "Completed course");
        break;
      case "skill_mastered":
        achievements.totalSkillsMastered += 1;
        await achievements.addPoints(75, "Mastered skill");
        break;
      case "interview_completed":
        achievements.totalInterviewsCompleted += 1;
        await achievements.addPoints(100, "Completed interview");
        break;
      case "job_applied":
        achievements.totalJobsApplied += 1;
        await achievements.addPoints(25, "Applied to job");
        break;
      case "resume_created":
        achievements.totalResumesCreated += 1;
        await achievements.addPoints(30, "Created resume");
        break;
      case "learning_hours":
        achievements.totalLearningHours += data.hours || 1;
        await achievements.addPoints(10 * (data.hours || 1), "Learning time");
        break;
    }

    // Update streak
    await achievements.updateStreak();

    // Check for newly unlocked badges
    await checkAndUnlockBadges(userId, achievements);

    return achievements;
  } catch (error) {
    console.error("Track activity error:", error);
    throw error;
  }
};

// Check and auto-unlock badges
async function checkAndUnlockBadges(userId, achievements) {
  const user = await User.findById(userId);
  const unlockedBadgeIds = achievements.badges.map((b) => b.badgeId);

  for (const badge of Object.values(BADGE_DEFINITIONS)) {
    // Skip if already unlocked
    if (unlockedBadgeIds.includes(badge.id)) continue;

    // Skip if no condition (manual unlock only)
    if (!badge.condition) continue;

    // Check condition
    const shouldUnlock = badge.condition(user, achievements);

    if (shouldUnlock) {
      await achievements.unlockBadge({
        badgeId: badge.id,
        name: badge.name,
        category: badge.category,
        points: badge.points,
      });

      console.log(`🎉 Auto-unlocked badge: ${badge.name}`);

      // Generate celebration (don't await)
      generateBadgeCelebration({
        userName: user.name,
        badge,
        totalBadges: achievements.badges.length,
      }).then((msg) => {
        console.log(`🎊 Celebration: ${msg}`);
      });
    }
  }
}

export default {
  getUserAchievements,
  getAllBadges,
  getAchievementInsights,
  getBadgeSuggestions,
  awardPoints,
  trackActivity,
};
