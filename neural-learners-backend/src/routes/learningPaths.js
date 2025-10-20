import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import LearningPath from "../models/LearningPath.js";
import UserPathProgress from "../models/UserPathProgress.js";
import Skill from "../models/Skill.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import {
  generateMilestoneAdvice,
  generateWelcomeMessage,
  analyzeLearningPace,
} from "../services/aiService.js";

const router = Router();

// ========================================
// HELPER: Initialize milestone progress
// ========================================
function initializeMilestoneProgress(milestones) {
  return milestones.map((milestone) => ({
    milestoneOrder: milestone.order,
    status: milestone.order === 1 ? "not-started" : "locked",
    skillsCompleted: [],
  }));
}

// ========================================
// IMPORTANT: SPECIFIC ROUTES BEFORE DYNAMIC ROUTES!
// ========================================

// ← MOVED UP: Must come BEFORE /:pathId route
// ========================================
// ROUTE: Get User's All Progress
// GET /api/learning-paths/my/progress
// ========================================
router.get("/my/progress", requireAuth, async (req, res) => {
  try {
    const progressList = await UserPathProgress.find({
      userId: req.user.id,
    })
      .populate("pathId", "name icon color")
      .sort({ updatedAt: -1 });

    res.json({ progress: progressList });
  } catch (error) {
    console.error("Get progress error:", error);
    res.status(500).json({ error: "Failed to fetch progress" });
  }
});

// ← MOVED UP: Must come BEFORE /:pathId route
// ========================================
// ROUTE: Unenroll from ALL Paths (TESTING)
// DELETE /api/learning-paths/my/enrollments
// ========================================
router.delete("/my/enrollments", requireAuth, async (req, res) => {
  try {
    const result = await UserPathProgress.deleteMany({
      userId: req.user.id,
    });

    res.json({
      message: `Unenrolled from ${result.deletedCount} path(s)`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Bulk unenroll error:", error);
    res.status(500).json({ error: "Failed to unenroll" });
  }
});

// ========================================
// ROUTE: Get All Learning Paths
// GET /api/learning-paths
// ========================================
router.get("/", requireAuth, async (req, res) => {
  try {
    const { category, difficulty } = req.query;

    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const paths = await LearningPath.find(filter)
      .select("-__v")
      .sort({ "metrics.studentsEnrolled": -1 });

    const pathsWithProgress = await Promise.all(
      paths.map(async (path) => {
        const progress = await UserPathProgress.findOne({
          userId: req.user.id,
          pathId: path._id,
        });

        return {
          id: path._id,
          name: path.name,
          subtitle: path.subtitle,
          description: path.description,
          icon: path.icon,
          category: path.category,
          difficulty: path.difficulty,
          duration: path.duration,
          prerequisites: path.prerequisites,
          careerOutcomes: path.careerOutcomes,
          skills: path.skills,
          milestonesCount: path.milestones.length,
          metrics: {
            studentsEnrolled: path.metrics.studentsEnrolled,
            completionRate: path.metrics.completionRate,
            averageRating: path.metrics.averageRating,
            estimatedSalary: `$${path.metrics.estimatedSalaryMin / 1000}k - $${path.metrics.estimatedSalaryMax / 1000}k`,
          },
          color: path.color,
          borderColor: path.borderColor,
          isEnrolled: !!progress,
          currentProgress: progress ? progress.overallProgress : 0,
          currentMilestone: progress ? progress.currentMilestoneOrder : null,
        };
      }),
    );

    res.json({ paths: pathsWithProgress });
  } catch (error) {
    console.error("Get paths error:", error);
    res.status(500).json({ error: "Failed to fetch learning paths" });
  }
});

// ========================================
// ROUTE: Get Single Learning Path Details
// GET /api/learning-paths/:pathId
// ========================================
router.get("/:pathId", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.pathId)) {
      return res.status(400).json({ error: "Invalid path ID" });
    }

    const path = await LearningPath.findById(req.params.pathId);

    if (!path) {
      return res.status(404).json({ error: "Learning path not found" });
    }

    const progress = await UserPathProgress.findOne({
      userId: req.user.id,
      pathId: path._id,
    });

    const milestonesWithProgress = path.milestones.map((milestone) => {
      const userProgress = progress?.milestoneProgress.find(
        (mp) => mp.milestoneOrder === milestone.order,
      );

      return {
        id: milestone._id,
        title: milestone.title,
        description: milestone.description,
        order: milestone.order,
        skills: milestone.skills,
        duration: milestone.duration,
        prerequisites: milestone.prerequisites,
        status: userProgress?.status || "locked",
        startedAt: userProgress?.startedAt,
        completedAt: userProgress?.completedAt,
        skillsCompleted: userProgress?.skillsCompleted || [],
      };
    });

    res.json({
      path: {
        id: path._id,
        name: path.name,
        subtitle: path.subtitle,
        description: path.description,
        icon: path.icon,
        category: path.category,
        difficulty: path.difficulty,
        duration: path.duration,
        prerequisites: path.prerequisites,
        careerOutcomes: path.careerOutcomes,
        skills: path.skills,
        milestones: milestonesWithProgress,
        metrics: path.metrics,
        color: path.color,
        borderColor: path.borderColor,
      },
      userProgress: progress
        ? {
            isEnrolled: true,
            enrolledAt: progress.enrolledAt,
            overallProgress: progress.overallProgress,
            currentMilestoneOrder: progress.currentMilestoneOrder,
            isCompleted: progress.isCompleted,
            completedAt: progress.completedAt,
            userRating: progress.userRating,
          }
        : {
            isEnrolled: false,
          },
    });
  } catch (error) {
    console.error("Get path details error:", error);
    res.status(500).json({ error: "Failed to fetch path details" });
  }
});

// ========================================
// ROUTE: Enroll in Learning Path
// POST /api/learning-paths/:pathId/enroll
// ========================================
router.post("/:pathId/enroll", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.pathId)) {
      return res.status(400).json({ error: "Invalid path ID" });
    }

    // Check if path exists
    const path = await LearningPath.findById(req.params.pathId);
    if (!path) {
      return res.status(404).json({ error: "Learning path not found" });
    }

    // Check if already enrolled
    const existing = await UserPathProgress.findOne({
      userId: req.user.id,
      pathId: path._id,
    });

    if (existing) {
      return res.status(409).json({
        error: "Already enrolled in this path",
        progress: existing,
      });
    }

    // Get user's existing skills
    const userSkills = await Skill.find({ userId: req.user.id });
    const userSkillsMap = new Map(
      userSkills.map((s) => [s.name.toLowerCase(), s]),
    );

    // ← NEW: Auto-add missing skills from path
    const skillsAdded = [];
    for (const pathSkill of path.skills) {
      const skillName = pathSkill.name;
      const skillKey = skillName.toLowerCase();

      // Only add if user doesn't already have this skill
      if (!userSkillsMap.has(skillKey)) {
        try {
          const newSkill = await Skill.create({
            userId: req.user.id,
            name: skillName,
            category: "technical", // Default category
            level: 0,
            hours: 0,
          });

          skillsAdded.push(skillName);
          userSkillsMap.set(skillKey, newSkill);
        } catch (skillError) {
          // Skip if skill creation fails (e.g., duplicate)
          console.log(
            `Skill "${skillName}" already exists or failed to create`,
          );
        }
      }
    }

    // Initialize milestone progress with smart completion
    const milestoneProgress = path.milestones.map((milestone, index) => {
      // Check if user already has all skills for this milestone
      const milestoneSkills = milestone.skills;
      const hasAllSkills = milestoneSkills.every((skillName) => {
        const userSkill = userSkillsMap.get(skillName.toLowerCase());
        return userSkill && userSkill.level >= 50; // 50% proficiency threshold
      });

      // Auto-complete if user has all skills
      if (hasAllSkills) {
        return {
          milestoneOrder: milestone.order,
          status: "completed",
          skillsCompleted: milestoneSkills,
          completedAt: new Date(),
        };
      }

      // First incomplete milestone → not-started
      // Rest → locked
      if (index === 0 || milestone.order === 1) {
        return {
          milestoneOrder: milestone.order,
          status: "not-started",
          skillsCompleted: [],
        };
      }

      return {
        milestoneOrder: milestone.order,
        status: "locked",
        skillsCompleted: [],
      };
    });

    // Find first incomplete milestone
    const firstIncompleteMilestone = milestoneProgress.find(
      (mp) => mp.status !== "completed",
    );

    const currentMilestone = firstIncompleteMilestone
      ? firstIncompleteMilestone.milestoneOrder
      : path.milestones.length;

    // Unlock first incomplete milestone
    if (firstIncompleteMilestone) {
      firstIncompleteMilestone.status = "not-started";
    }

    // Create progress entry
    const progress = await UserPathProgress.create({
      userId: req.user.id,
      pathId: path._id,
      milestoneProgress: milestoneProgress,
      currentMilestoneOrder: currentMilestone,
    });

    // Calculate how many were auto-completed
    const autoCompleted = milestoneProgress.filter(
      (mp) => mp.status === "completed",
    ).length;

    // Update enrollment count
    await LearningPath.findByIdAndUpdate(path._id, {
      $inc: { "metrics.studentsEnrolled": 1 },
    });

    // Generate AI welcome message
    let aiWelcome = null;
    try {
      const user = await User.findById(req.user.id);

      aiWelcome = await generateWelcomeMessage({
        userName: user.name,
        pathName: path.name,
        pathDescription: path.description,
        userSkills: Array.from(userSkillsMap.values()).map((s) => ({
          name: s.name,
          level: s.level,
        })),
      });
    } catch (aiError) {
      console.error("AI welcome generation failed:", aiError);
    }

    // ← NEW: Build enhanced response
    const response = {
      message: `Successfully enrolled in ${path.name}`,
      progress,
      aiWelcome: aiWelcome?.message || null,
      skillsAdded: skillsAdded, // ← NEW: List of auto-added skills
      smartEnrollment: {
        autoCompleted: autoCompleted,
        currentMilestone: currentMilestone,
        totalMilestones: path.milestones.length,
        initialProgress: progress.overallProgress,
        skillsAddedCount: skillsAdded.length,
        message:
          skillsAdded.length > 0
            ? `📚 Added ${skillsAdded.length} new skill${skillsAdded.length > 1 ? "s" : ""} to your profile!${autoCompleted > 0 ? ` Plus auto-completed ${autoCompleted} milestone${autoCompleted > 1 ? "s" : ""}!` : ""}`
            : autoCompleted > 0
              ? `🎉 Great news! Based on your existing skills, we've auto-completed ${autoCompleted} milestone${autoCompleted > 1 ? "s" : ""}!`
              : "🚀 Start with the first milestone!",
      },
    };

    res.status(201).json(response);
  } catch (error) {
    console.error("Enroll error:", error);
    res.status(500).json({ error: "Failed to enroll in learning path" });
  }
});

// ========================================
// ROUTE: Unenroll from Learning Path
// DELETE /api/learning-paths/:pathId/enrollment
// ========================================
router.delete("/:pathId/enrollment", requireAuth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.pathId)) {
      return res.status(400).json({ error: "Invalid path ID" });
    }

    const progress = await UserPathProgress.findOneAndDelete({
      userId: req.user.id,
      pathId: req.params.pathId,
    });

    if (!progress) {
      return res.status(404).json({ error: "Not enrolled in this path" });
    }

    await LearningPath.findByIdAndUpdate(req.params.pathId, {
      $inc: { "metrics.studentsEnrolled": -1 },
    });

    res.json({
      message: "Successfully unenrolled from path",
    });
  } catch (error) {
    console.error("Unenroll error:", error);
    res.status(500).json({ error: "Failed to unenroll" });
  }
});

// ========================================
// ROUTE: Start Milestone
// POST /api/learning-paths/:pathId/milestones/:order/start
// ========================================
router.post(
  "/:pathId/milestones/:order/start",
  requireAuth,
  async (req, res) => {
    try {
      const { pathId, order } = req.params;
      const milestoneOrder = parseInt(order);

      if (!mongoose.Types.ObjectId.isValid(pathId)) {
        return res.status(400).json({ error: "Invalid path ID" });
      }

      const progress = await UserPathProgress.findOne({
        userId: req.user.id,
        pathId,
      });

      if (!progress) {
        return res.status(404).json({ error: "Not enrolled in this path" });
      }

      const milestoneProgress = progress.milestoneProgress.find(
        (mp) => mp.milestoneOrder === milestoneOrder,
      );

      if (!milestoneProgress) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      if (milestoneProgress.status === "locked") {
        return res.status(403).json({
          error: "Complete previous milestones first",
        });
      }

      milestoneProgress.status = "in-progress";
      milestoneProgress.startedAt = new Date();
      progress.currentMilestoneOrder = milestoneOrder;

      await progress.save();

      res.json({
        message: "Milestone started",
        progress,
      });
    } catch (error) {
      console.error("Start milestone error:", error);
      res.status(500).json({ error: "Failed to start milestone" });
    }
  },
);

// ========================================
// ROUTE: Complete Milestone
// POST /api/learning-paths/:pathId/milestones/:order/complete
// ========================================
router.post(
  "/:pathId/milestones/:order/complete",
  requireAuth,
  async (req, res) => {
    try {
      const { pathId, order } = req.params;
      const milestoneOrder = parseInt(order);

      if (!mongoose.Types.ObjectId.isValid(pathId)) {
        return res.status(400).json({ error: "Invalid path ID" });
      }

      const [progress, path, user, userSkills] = await Promise.all([
        UserPathProgress.findOne({ userId: req.user.id, pathId }),
        LearningPath.findById(pathId),
        User.findById(req.user.id),
        Skill.find({ userId: req.user.id }),
      ]);

      if (!progress) {
        return res.status(404).json({ error: "Not enrolled in this path" });
      }

      if (!path) {
        return res.status(404).json({ error: "Path not found" });
      }

      const milestoneProgress = progress.milestoneProgress.find(
        (mp) => mp.milestoneOrder === milestoneOrder,
      );

      if (!milestoneProgress) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      const completionTime = new Date();
      milestoneProgress.status = "completed";
      milestoneProgress.completedAt = completionTime;

      const nextMilestone = progress.milestoneProgress.find(
        (mp) => mp.milestoneOrder === milestoneOrder + 1,
      );

      let isPathCompleted = false;
      if (nextMilestone) {
        nextMilestone.status = "not-started";
        progress.currentMilestoneOrder = milestoneOrder + 1;
      } else {
        progress.isCompleted = true;
        progress.completedAt = completionTime;
        isPathCompleted = true;
      }

      await progress.save();

      let aiRecommendation = null;
      try {
        const completedMilestone = path.milestones.find(
          (m) => m.order === milestoneOrder,
        );
        const nextMilestoneData = nextMilestone
          ? path.milestones.find((m) => m.order === milestoneOrder + 1)
          : null;

        const timeElapsed = milestoneProgress.startedAt
          ? completionTime - milestoneProgress.startedAt
          : 0;
        const learningPace = analyzeLearningPace(
          completedMilestone.duration,
          timeElapsed,
        );

        aiRecommendation = await generateMilestoneAdvice({
          userName: user.name,
          pathName: path.name,
          completedMilestone: {
            title: completedMilestone.title,
            skills: completedMilestone.skills,
          },
          nextMilestone: nextMilestoneData
            ? {
                title: nextMilestoneData.title,
              }
            : null,
          userSkills: userSkills.map((s) => ({
            name: s.name,
            level: s.level,
          })),
          overallProgress: progress.overallProgress,
          learningPace,
        });
      } catch (aiError) {
        console.error("AI recommendation generation failed:", aiError);
        aiRecommendation = {
          success: false,
          message: `🎉 Congratulations! You've completed this milestone. ${
            nextMilestone
              ? "Ready for the next challenge?"
              : "You finished the entire path!"
          }`,
        };
      }

      res.json({
        message: isPathCompleted
          ? "🎉 Path completed! Congratulations!"
          : "Milestone completed!",
        progress,
        aiRecommendation: aiRecommendation.message,
        isPathCompleted,
      });
    } catch (error) {
      console.error("Complete milestone error:", error);
      res.status(500).json({ error: "Failed to complete milestone" });
    }
  },
);

export default router;
