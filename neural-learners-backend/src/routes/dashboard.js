import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import User from "../models/User.js";
import Skill from "../models/Skill.js";
import UserPathProgress from "../models/UserPathProgress.js";
import LearningPath from "../models/LearningPath.js";
import GapAnalysisHistory from "../models/GapAnalysisHistory.js";
import {
  calculateJobReadinessScore,
  calculateLearningStreak,
  getRecentActivities,
  getSkillProgressBreakdown,
  getWeeklyStats,
} from "../services/dashboardService.js";
import {
  generateDailyLearningPlan,
  generateSmartRecommendations,
  generateWeeklySummary,
  predictCareerTimeline,
  generateGapInsights,
} from "../services/aiDashboardService.js";

const router = Router();

// ========================================
// ROUTE: Get Dashboard Overview
// GET /api/dashboard
// Purpose: Get all dashboard data in one call
// ========================================
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Get basic stats
    const [
      skills,
      enrollments,
      jobReadiness,
      learningStreak,
      recentActivities,
      skillProgress,
    ] = await Promise.all([
      Skill.find({ userId }),
      UserPathProgress.find({ userId }).populate("pathId", "name icon"),
      calculateJobReadinessScore(userId, user.targetRole),
      calculateLearningStreak(userId),
      getRecentActivities(userId, 5),
      getSkillProgressBreakdown(userId, 4),
    ]);

    // Calculate skills stats
    const totalSkills = skills.length;
    const masteredSkills = skills.filter((s) => s.level >= 80).length;
    const totalHours = skills.reduce((sum, s) => sum + s.hours, 0);

    // Get current learning path (most recent enrollment)
    const currentEnrollment = enrollments.sort(
      (a, b) => b.updatedAt - a.updatedAt,
    )[0];
    let currentPath = null;
    let currentMilestone = null;

    if (currentEnrollment) {
      const path = await LearningPath.findById(currentEnrollment.pathId);
      if (path) {
        currentPath = {
          id: path._id,
          name: path.name,
          icon: path.icon,
          progress: currentEnrollment.overallProgress,
          currentMilestoneOrder: currentEnrollment.currentMilestoneOrder,
          totalMilestones: path.milestones.length,
        };

        // Get current milestone details
        const milestone = path.milestones.find(
          (m) => m.order === currentEnrollment.currentMilestoneOrder,
        );
        if (milestone) {
          currentMilestone = {
            title: milestone.title,
            skills: milestone.skills,
            duration: milestone.duration,
          };
        }
      }
    }

    // Today's goals (simplified - based on current milestone)
    const todayGoals = [];
    if (currentMilestone) {
      todayGoals.push({
        id: 1,
        title: `Continue ${currentMilestone.title}`,
        completed: false,
      });
    }
    todayGoals.push(
      {
        id: 2,
        title: "Practice coding for 30 minutes",
        completed: false,
      },
      {
        id: 3,
        title: "Review yesterday's concepts",
        completed: false,
      },
    );

    res.json({
      overview: {
        userName: user.name,
        jobReadinessScore: jobReadiness,
        skillsCompleted: masteredSkills,
        totalSkills: totalSkills,
        learningStreak: learningStreak,
        totalHours: totalHours,
      },
      currentPath,
      todayGoals,
      recentActivities,
      skillProgress,
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// ========================================
// ROUTE: Get AI Daily Learning Plan
// GET /api/dashboard/ai/daily-plan
// Purpose: AI-generated personalized daily plan
// ========================================
router.get("/ai/daily-plan", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Get user data
    const skills = await Skill.find({ userId });
    const enrollments = await UserPathProgress.find({ userId })
      .populate("pathId", "name")
      .sort({ updatedAt: -1 });

    const currentEnrollment = enrollments[0];
    let currentPath = null;
    let currentMilestone = null;

    if (currentEnrollment) {
      currentPath = currentEnrollment.pathId;
      const path = await LearningPath.findById(currentEnrollment.pathId);
      if (path) {
        const milestone = path.milestones.find(
          (m) => m.order === currentEnrollment.currentMilestoneOrder,
        );
        currentMilestone = milestone;
      }
    }

    // Get recent activity
    const recentActivities = await getRecentActivities(userId, 1);
    const recentActivity =
      recentActivities.length > 0
        ? recentActivities[0].title
        : "No recent activity";

    // Generate AI plan
    const aiPlan = await generateDailyLearningPlan({
      userName: user.name,
      userSkills: skills.map((s) => ({ name: s.name, level: s.level })),
      currentPath,
      currentMilestone,
      recentActivity,
    });

    res.json({
      dailyPlan: aiPlan.message,
      generated: new Date(),
    });
  } catch (error) {
    console.error("Daily plan error:", error);
    res.status(500).json({ error: "Failed to generate daily plan" });
  }
});

// ========================================
// ROUTE: Get AI Smart Recommendations
// GET /api/dashboard/ai/recommendations
// Purpose: AI-powered skill recommendations
// ========================================
router.get("/ai/recommendations", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Get latest gap analysis
    const latestGapAnalysis = await GapAnalysisHistory.findOne({
      userId,
      roleId: user.targetRole,
    }).sort({ analyzedAt: -1 });

    if (!latestGapAnalysis) {
      return res.json({
        recommendation: {
          message:
            "Complete a gap analysis first to get personalized recommendations!",
        },
      });
    }

    const skills = await Skill.find({ userId });

    // Generate AI recommendation
    const aiRecommendation = await generateSmartRecommendations({
      userName: user.name,
      userSkills: skills.map((s) => ({ name: s.name, level: s.level })),
      targetRole: latestGapAnalysis.targetRole,
      gapAnalysis: latestGapAnalysis,
    });

    res.json({
      recommendation: aiRecommendation,
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    res.status(500).json({ error: "Failed to generate recommendations" });
  }
});

// ========================================
// ROUTE: Get AI Weekly Summary
// GET /api/dashboard/ai/weekly-summary
// Purpose: AI-generated weekly progress report
// ========================================
router.get("/ai/weekly-summary", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Get weekly stats
    const weeklyStats = await getWeeklyStats(userId);

    // Get skills improved this week
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const skillsImproved = await Skill.find({
      userId,
      updatedAt: { $gte: oneWeekAgo },
    });

    // Generate AI summary
    const aiSummary = await generateWeeklySummary({
      userName: user.name,
      weeklyStats,
      skillsImproved: skillsImproved.map((s) => ({
        name: s.name,
        level: s.level,
      })),
    });

    res.json({
      summary: aiSummary.message,
      stats: weeklyStats,
      generated: new Date(),
    });
  } catch (error) {
    console.error("Weekly summary error:", error);
    res.status(500).json({ error: "Failed to generate weekly summary" });
  }
});

// ========================================
// ROUTE: Get AI Career Timeline
// GET /api/dashboard/ai/career-timeline
// Purpose: Predict when user will be job-ready
// ========================================
router.get("/ai/career-timeline", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Get latest gap analysis
    const latestGapAnalysis = await GapAnalysisHistory.findOne({
      userId,
      roleId: user.targetRole,
    }).sort({ analyzedAt: -1 });

    if (!latestGapAnalysis) {
      return res.json({
        timeline: {
          message: "Complete a gap analysis to see your career timeline!",
        },
      });
    }

    // Get enrollments
    const enrollments = await UserPathProgress.find({ userId });
    const avgProgress =
      enrollments.length > 0
        ? enrollments.reduce((sum, e) => sum + e.overallProgress, 0) /
          enrollments.length
        : 0;

    // Calculate remaining milestones
    let totalMilestones = 0;
    let completedMilestones = 0;

    for (const enrollment of enrollments) {
      const completed = enrollment.milestoneProgress.filter(
        (m) => m.status === "completed",
      ).length;
      completedMilestones += completed;
      totalMilestones += enrollment.milestoneProgress.length;
    }

    const remainingMilestones = totalMilestones - completedMilestones;

    // Determine learning pace (simplified)
    const learningPace = avgProgress > 50 ? 3 : avgProgress > 25 ? 2 : 1;

    // Generate AI timeline
    const aiTimeline = await predictCareerTimeline({
      userName: user.name,
      targetRole: latestGapAnalysis.targetRole,
      currentProgress: Math.round(latestGapAnalysis.matchPercentage),
      remainingMilestones,
      learningPace,
    });

    res.json({
      timeline: aiTimeline.message,
      stats: {
        currentProgress: Math.round(latestGapAnalysis.matchPercentage),
        remainingMilestones,
        learningPace:
          learningPace === 3 ? "Fast" : learningPace === 2 ? "Medium" : "Slow",
      },
      generated: new Date(),
    });
  } catch (error) {
    console.error("Career timeline error:", error);
    res.status(500).json({ error: "Failed to generate career timeline" });
  }
});

// ========================================
// ROUTE: Get AI Gap Insights for Skill
// GET /api/dashboard/ai/gap-insights/:skillName
// Purpose: Explain why a skill is important
// ========================================
router.get("/ai/gap-insights/:skillName", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    const { skillName } = req.params;

    // Get latest gap analysis
    const latestGapAnalysis = await GapAnalysisHistory.findOne({
      userId,
      roleId: user.targetRole,
    }).sort({ analyzedAt: -1 });

    if (!latestGapAnalysis) {
      return res.json({
        insights: {
          message: `${skillName} is an important skill to learn!`,
        },
      });
    }

    // Find the skill in missing skills
    const skillData = latestGapAnalysis.missingSkills.find(
      (s) => s.name.toLowerCase() === skillName.toLowerCase(),
    );

    const marketData = skillData || {
      demand: "High",
      avgSalary: "$90k",
      jobsRequiring: "Many",
    };

    // Generate AI insights
    const aiInsights = await generateGapInsights({
      skillName,
      targetRole: latestGapAnalysis.targetRole,
      marketData,
    });

    res.json({
      insights: aiInsights.message,
      generated: new Date(),
    });
  } catch (error) {
    console.error("Gap insights error:", error);
    res.status(500).json({ error: "Failed to generate gap insights" });
  }
});

export default router;
