// src/routes/gapAnalysis.js
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import RoleTemplate from "../models/RoleTemplate.js";
import Skill from "../models/Skill.js";
import GapAnalysisHistory from "../models/GapAnalysisHistory.js";
import mongoose from "mongoose";

const router = Router();

// ========================================
// HELPER: Calculate Gap Analysis
// Purpose: Compare user's skills against role requirements
// Returns: Detailed analysis with match percentage
// ========================================
async function calculateGapAnalysis(userId, roleId) {
  try {
    // Fetch user's current skills from database
    const userSkills = await Skill.find({ userId });

    // Fetch target role requirements
    const role = await RoleTemplate.findById(roleId);

    if (!role) {
      throw new Error("Role not found");
    }

    // Initialize result object
    const analysis = {
      targetRole: role.name,
      roleDescription: role.description,
      currentSkills: [],
      missingSkills: [],
      matchPercentage: 0,
      insights: role.insights,
    };

    // Convert user skills array to Map for O(1) lookup
    const userSkillsMap = new Map();
    userSkills.forEach((skill) => {
      userSkillsMap.set(skill.name.toLowerCase(), skill);
    });

    // Compare each required skill
    let totalRequiredSkills = role.requiredSkills.length;
    let fullyMasteredCount = 0;
    let partiallyMasteredCount = 0;

    role.requiredSkills.forEach((required) => {
      const userSkill = userSkillsMap.get(required.skillName.toLowerCase());

      if (!userSkill) {
        // User doesn't have this skill at all
        analysis.missingSkills.push({
          name: required.skillName,
          requiredLevel: required.minLevel,
          currentLevel: 0,
          gap: required.minLevel,
          priority: required.priority,
          status: "missing",
          demand: getDemandLevel(required.skillName),
          timeToLearn: getEstimatedTimeToLearn(required.minLevel),
          jobsRequiring: getJobCount(required.skillName),
          avgSalary: getAvgSalary(required.skillName),
        });
      } else {
        // User has this skill, check proficiency level
        const gap = Math.max(0, required.minLevel - userSkill.level);
        const isMastered = userSkill.level >= required.minLevel;

        if (isMastered) {
          fullyMasteredCount++;
        } else {
          partiallyMasteredCount++;
        }

        analysis.currentSkills.push({
          name: required.skillName,
          currentLevel: userSkill.level,
          requiredLevel: required.minLevel,
          gap: gap,
          priority: required.priority,
          status: isMastered ? "mastered" : "needs-improvement",
        });
      }
    });

    // Calculate match percentage
    // Formula: (Fully mastered + 0.5 * Partially mastered) / Total * 100
    const weightedMatch = fullyMasteredCount + partiallyMasteredCount * 0.5;
    analysis.matchPercentage = Math.round(
      (weightedMatch / totalRequiredSkills) * 100,
    );

    // Sort skills by priority and gap
    analysis.currentSkills.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "needs-improvement" ? -1 : 1;
      }
      return b.gap - a.gap;
    });

    analysis.missingSkills.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return b.requiredLevel - a.requiredLevel;
    });

    return analysis;
  } catch (error) {
    throw error;
  }
}

// ========================================
// HELPER: Get Demand Level (Static for MVP)
// Future: Fetch from job market API
// ========================================
function getDemandLevel(skillName) {
  const demandMap = {
    javascript: "Very High",
    python: "Very High",
    react: "Very High",
    "node.js": "Very High",
    docker: "High",
    aws: "Very High",
    typescript: "High",
    postgresql: "High",
    "system design": "Very High",
    git: "Very High",
    "html/css": "High",
    mongodb: "High",
  };
  return demandMap[skillName.toLowerCase()] || "Medium";
}

// ========================================
// HELPER: Estimate Time to Learn
// Formula: ~40 hours per 10% proficiency increase
// ========================================
function getEstimatedTimeToLearn(targetLevel) {
  if (targetLevel <= 30) return "2-4 weeks";
  if (targetLevel <= 50) return "1-2 months";
  if (targetLevel <= 70) return "2-3 months";
  if (targetLevel <= 85) return "3-4 months";
  return "4-6 months";
}

// ========================================
// HELPER: Get Job Count (Static for MVP)
// Future: Fetch from LinkedIn/Indeed API
// ========================================
function getJobCount(skillName) {
  const jobCountMap = {
    javascript: 3200,
    python: 2800,
    react: 2100,
    "node.js": 1650,
    docker: 890,
    aws: 1450,
    typescript: 1100,
    postgresql: 750,
    "system design": 980,
    git: 2500,
    "html/css": 2800,
  };
  return jobCountMap[skillName.toLowerCase()] || 500;
}

// ========================================
// HELPER: Get Average Salary (Static for MVP)
// Future: Fetch from Glassdoor/Salary APIs
// ========================================
function getAvgSalary(skillName) {
  const salaryMap = {
    javascript: "$88k",
    python: "$95k",
    react: "$90k",
    "node.js": "$92k",
    docker: "$90k",
    aws: "$98k",
    typescript: "$92k",
    postgresql: "$88k",
    "system design": "$105k",
    git: "$85k",
    "html/css": "$80k",
  };
  return salaryMap[skillName.toLowerCase()] || "$85k";
}

// ========================================
// ROUTE: Get All Available Roles
// GET /api/gap-analysis/roles
// ========================================
router.get("/roles", requireAuth, async (req, res) => {
  try {
    const roles = await RoleTemplate.find({})
      .select("name category description insights")
      .sort({ name: 1 });

    res.json({
      roles: roles.map((role) => ({
        id: role._id,
        name: role.name,
        category: role.category,
        description: role.description,
        avgSalary: `$${role.insights.avgSalaryMin / 1000}k - $${role.insights.avgSalaryMax / 1000}k`,
        totalJobs: role.insights.totalJobsAvailable,
        demandLevel: role.insights.demandLevel,
      })),
    });
  } catch (error) {
    console.error("Get roles error:", error);
    res.status(500).json({ error: "Failed to fetch roles" });
  }
});

// ========================================
// ROUTE: Get Single Role Details
// GET /api/gap-analysis/roles/:roleId
// ========================================
router.get("/roles/:roleId", requireAuth, async (req, res) => {
  try {
    const role = await RoleTemplate.findById(req.params.roleId);

    if (!role) {
      return res.status(404).json({ error: "Role not found" });
    }

    res.json({ role });
  } catch (error) {
    console.error("Get role error:", error);
    res.status(500).json({ error: "Failed to fetch role details" });
  }
});

// ========================================
// ROUTE: Perform Gap Analysis (AUTO-SAVES TO HISTORY)
// GET /api/gap-analysis/:roleId
// Returns: Analysis + saves snapshot to history
// ========================================
router.get("/:roleId", requireAuth, async (req, res) => {
  try {
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.roleId)) {
      return res.status(400).json({
        error: "Invalid role ID format",
      });
    }

    // Perform gap analysis calculation
    const analysis = await calculateGapAnalysis(req.user.id, req.params.roleId);

    // Save to history (non-blocking - don't fail request if this fails)
    try {
      const historyEntry = await GapAnalysisHistory.create({
        userId: req.user.id,
        roleId: req.params.roleId,
        roleName: analysis.targetRole,
        matchPercentage: analysis.matchPercentage,
        currentSkills: analysis.currentSkills,
        missingSkills: analysis.missingSkills,
        totalSkillsRequired:
          analysis.currentSkills.length + analysis.missingSkills.length,
        masteredCount: analysis.currentSkills.filter(
          (s) => s.status === "mastered",
        ).length,
        needsImprovementCount: analysis.currentSkills.filter(
          (s) => s.status === "needs-improvement",
        ).length,
        missingCount: analysis.missingSkills.length,
        analyzedAt: new Date(),
      });

      // Add history metadata to response
      analysis.historyId = historyEntry._id;
      analysis.analyzedAt = historyEntry.analyzedAt;
    } catch (historyError) {
      // Log error but don't fail the request
      console.error("Failed to save history:", historyError);
    }

    res.json({ analysis });
  } catch (error) {
    console.error("Gap analysis error:", error);

    if (error.message === "Role not found") {
      return res.status(404).json({ error: "Role template not found" });
    }

    res.status(500).json({ error: "Failed to perform gap analysis" });
  }
});

// ========================================
// ROUTE: Get Gap Analysis History for Role
// GET /api/gap-analysis/:roleId/history
// Returns: Progress over time for specific role
// ========================================
router.get("/:roleId/history", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.roleId)) {
      return res.status(400).json({ error: "Invalid role ID format" });
    }

    // Get history, limit to last 20 entries
    const limit = parseInt(req.query.limit) || 20;
    const history = await GapAnalysisHistory.find({
      userId: req.user.id,
      roleId: req.params.roleId,
    })
      .sort({ analyzedAt: -1 })
      .limit(limit)
      .select(
        "matchPercentage masteredCount needsImprovementCount missingCount analyzedAt",
      );

    // Calculate improvement metrics
    let improvement = 0;
    if (history.length >= 2) {
      const latest = history[0].matchPercentage;
      const oldest = history[history.length - 1].matchPercentage;
      improvement = latest - oldest;
    }

    res.json({
      history,
      summary: {
        totalAnalyses: history.length,
        latestMatch: history.length > 0 ? history[0].matchPercentage : 0,
        improvement: improvement,
        firstAnalyzed:
          history.length > 0 ? history[history.length - 1].analyzedAt : null,
        lastAnalyzed: history.length > 0 ? history[0].analyzedAt : null,
      },
    });
  } catch (error) {
    console.error("Get history error:", error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// ========================================
// ROUTE: Get All History (All Roles)
// GET /api/gap-analysis/history/all
// Returns: Complete history across all roles
// ========================================
router.get("/history/all", requireAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;

    const history = await GapAnalysisHistory.find({ userId: req.user.id })
      .sort({ analyzedAt: -1 })
      .limit(limit)
      .populate("roleId", "name category");

    // Group by role
    const byRole = {};
    history.forEach((entry) => {
      const roleName = entry.roleName;
      if (!byRole[roleName]) {
        byRole[roleName] = [];
      }
      byRole[roleName].push({
        matchPercentage: entry.matchPercentage,
        analyzedAt: entry.analyzedAt,
      });
    });

    res.json({
      history,
      byRole,
      summary: {
        totalAnalyses: history.length,
        rolesAnalyzed: Object.keys(byRole).length,
      },
    });
  } catch (error) {
    console.error("Get all history error:", error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// ========================================
// ROUTE: Compare Progress Between Dates
// GET /api/gap-analysis/:roleId/compare
// Query: ?from=DATE&to=DATE (optional)
// Returns: Before/after comparison with improvements
// ========================================
router.get("/:roleId/compare", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.roleId)) {
      return res.status(400).json({ error: "Invalid role ID format" });
    }

    const { from, to } = req.query;

    // Get oldest analysis
    const oldAnalysis = from
      ? await GapAnalysisHistory.findOne({
          userId: req.user.id,
          roleId: req.params.roleId,
          analyzedAt: { $gte: new Date(from) },
        }).sort({ analyzedAt: 1 })
      : await GapAnalysisHistory.findOne({
          userId: req.user.id,
          roleId: req.params.roleId,
        }).sort({ analyzedAt: 1 });

    // Get newest analysis
    const newAnalysis = to
      ? await GapAnalysisHistory.findOne({
          userId: req.user.id,
          roleId: req.params.roleId,
          analyzedAt: { $lte: new Date(to) },
        }).sort({ analyzedAt: -1 })
      : await GapAnalysisHistory.findOne({
          userId: req.user.id,
          roleId: req.params.roleId,
        }).sort({ analyzedAt: -1 });

    if (!oldAnalysis || !newAnalysis) {
      return res.status(404).json({
        error: "Not enough history data to compare",
      });
    }

    // Calculate improvements
    const comparison = {
      old: {
        matchPercentage: oldAnalysis.matchPercentage,
        masteredCount: oldAnalysis.masteredCount,
        date: oldAnalysis.analyzedAt,
      },
      new: {
        matchPercentage: newAnalysis.matchPercentage,
        masteredCount: newAnalysis.masteredCount,
        date: newAnalysis.analyzedAt,
      },
      improvements: {
        matchPercentage:
          newAnalysis.matchPercentage - oldAnalysis.matchPercentage,
        masteredCount: newAnalysis.masteredCount - oldAnalysis.masteredCount,
        daysElapsed: Math.floor(
          (newAnalysis.analyzedAt - oldAnalysis.analyzedAt) /
            (1000 * 60 * 60 * 24),
        ),
      },
    };

    res.json({ comparison });
  } catch (error) {
    console.error("Compare error:", error);
    res.status(500).json({ error: "Failed to compare analyses" });
  }
});

export default router;
