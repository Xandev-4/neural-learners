import Skill from "../models/Skill.js";
import UserPathProgress from "../models/UserPathProgress.js";
import LearningPath from "../models/LearningPath.js";
import GapAnalysisHistory from "../models/GapAnalysisHistory.js";

// ========================================
// DASHBOARD SERVICE
// Purpose: Calculate dashboard statistics and analytics
// ========================================

// Calculate job readiness score
export async function calculateJobReadinessScore(userId, targetRole = null) {
  try {
    const skills = await Skill.find({ userId });

    if (skills.length === 0) return 0;

    // If target role specified, use gap analysis
    if (targetRole) {
      const latestGapAnalysis = await GapAnalysisHistory.findOne({
        userId,
        roleId: targetRole,
      }).sort({ analyzedAt: -1 });

      if (latestGapAnalysis) {
        return latestGapAnalysis.matchPercentage;
      }
    }

    // Otherwise, calculate based on skills
    const totalLevel = skills.reduce((sum, skill) => sum + skill.level, 0);
    const averageLevel = totalLevel / skills.length;

    // Job readiness = (average skill level + path progress) / 2
    const pathProgress = await calculateOverallPathProgress(userId);
    const readiness = Math.round((averageLevel + pathProgress) / 2);

    return readiness;
  } catch (error) {
    console.error("Calculate readiness error:", error);
    return 0;
  }
}

// Calculate overall learning path progress
export async function calculateOverallPathProgress(userId) {
  try {
    const enrollments = await UserPathProgress.find({ userId });

    if (enrollments.length === 0) return 0;

    const totalProgress = enrollments.reduce(
      (sum, enrollment) => sum + enrollment.overallProgress,
      0,
    );

    return Math.round(totalProgress / enrollments.length);
  } catch (error) {
    console.error("Calculate path progress error:", error);
    return 0;
  }
}

// Calculate learning streak
export async function calculateLearningStreak(userId) {
  try {
    // Get recent skill updates and milestone completions
    const recentSkills = await Skill.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(30);

    const recentMilestones = await UserPathProgress.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(30);

    // Combine and sort by date
    const activities = [
      ...recentSkills.map((s) => ({ date: s.updatedAt, type: "skill" })),
      ...recentMilestones.map((m) => ({
        date: m.updatedAt,
        type: "milestone",
      })),
    ].sort((a, b) => b.date - a.date);

    if (activities.length === 0) return 0;

    // Count consecutive days
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const activity of activities) {
      const activityDate = new Date(activity.date);
      activityDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor(
        (currentDate - activityDate) / (1000 * 60 * 60 * 24),
      );

      if (dayDiff === streak) {
        streak++;
      } else if (dayDiff > streak) {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error("Calculate streak error:", error);
    return 0;
  }
}

// Get recent activities
export async function getRecentActivities(userId, limit = 5) {
  try {
    const activities = [];

    // Get recent skill updates
    const recentSkills = await Skill.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(limit);

    recentSkills.forEach((skill) => {
      if (
        skill.level >= 80 &&
        skill.updatedAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ) {
        activities.push({
          type: "skill_mastered",
          title: `Mastered ${skill.name}`,
          time: skill.updatedAt,
          icon: "CheckCircle2",
          color: "text-green-500",
        });
      }
    });

    // Get recent milestone completions
    const enrollments = await UserPathProgress.find({ userId })
      .populate("pathId", "name")
      .sort({ updatedAt: -1 })
      .limit(limit);

    enrollments.forEach((enrollment) => {
      const completedMilestones = enrollment.milestoneProgress.filter(
        (m) =>
          m.status === "completed" &&
          m.completedAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      );

      completedMilestones.forEach((milestone) => {
        activities.push({
          type: "milestone_completed",
          title: `Completed milestone in ${enrollment.pathId.name}`,
          time: milestone.completedAt,
          icon: "Award",
          color: "text-blue-500",
        });
      });
    });

    // Sort by time and return top N
    return activities.sort((a, b) => b.time - a.time).slice(0, limit);
  } catch (error) {
    console.error("Get activities error:", error);
    return [];
  }
}

// Get skill progress breakdown
export async function getSkillProgressBreakdown(userId, limit = 5) {
  try {
    const skills = await Skill.find({ userId })
      .sort({ level: -1 })
      .limit(limit);

    return skills.map((skill) => ({
      name: skill.name,
      progress: skill.level,
      hours: skill.hours,
      color: getSkillColor(skill.name),
    }));
  } catch (error) {
    console.error("Get skill breakdown error:", error);
    return [];
  }
}

// Helper: Get color for skill
function getSkillColor(skillName) {
  const colors = {
    JavaScript: "bg-yellow-500",
    Python: "bg-blue-500",
    React: "bg-cyan-500",
    "Node.js": "bg-green-500",
    TypeScript: "bg-blue-600",
    Docker: "bg-blue-400",
    AWS: "bg-orange-500",
  };
  return colors[skillName] || "bg-gray-500";
}

// Calculate weekly stats for progress summary
export async function getWeeklyStats(userId) {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Skills improved this week
    const skillsImproved = await Skill.find({
      userId,
      updatedAt: { $gte: oneWeekAgo },
    });

    // Milestones completed this week
    const enrollments = await UserPathProgress.find({ userId });
    let milestonesCompleted = 0;

    enrollments.forEach((enrollment) => {
      const weeklyMilestones = enrollment.milestoneProgress.filter(
        (m) => m.status === "completed" && m.completedAt >= oneWeekAgo,
      );
      milestonesCompleted += weeklyMilestones.length;
    });

    // Total hours this week
    const totalHours = skillsImproved.reduce((sum, skill) => {
      // Estimate hours added this week (simplified)
      return sum + 2; // Placeholder
    }, 0);

    return {
      skillsImproved: skillsImproved.length,
      milestonesCompleted,
      totalHours,
      skillsAdded: skillsImproved.filter((s) => s.createdAt >= oneWeekAgo)
        .length,
    };
  } catch (error) {
    console.error("Get weekly stats error:", error);
    return {
      skillsImproved: 0,
      milestonesCompleted: 0,
      totalHours: 0,
      skillsAdded: 0,
    };
  }
}
