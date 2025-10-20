import Course from "../models/Course.js";
import Skill from "../models/Skill.js";
import { extractSkillsFromCourse } from "../services/aiCourseService.js";
import { trackActivity } from "./achievementController.js";

// Complete a course and update all related skills
export const completeCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    console.log(
      `🎓 [COMPLETE COURSE] User ${userId} completing course ${courseId}`,
    );

    const course = await Course.findOne({
      _id: courseId,
      createdBy: userId,
    }).populate("skillsTaught", "name category");

    if (!course) {
      console.log("❌ [ERROR] Course not found or access denied");
      return res.status(404).json({
        success: false,
        message: "Course not found or you don't have access to it",
      });
    }

    if (course.isCompleted) {
      console.log("⚠️ [WARNING] Course already completed");
      return res.status(400).json({
        success: false,
        message: "Course has already been completed",
        completedAt: course.completedAt,
      });
    }

    // Auto-tag skills using AI if not already tagged
    if (!course.skillsTaught || course.skillsTaught.length === 0) {
      console.log(`🤖 [AUTO-TAG] Using AI to extract skills...`);

      const extractedSkills = await extractSkillsFromCourse(
        course.name,
        course.description,
        course.totalChapters,
      );

      console.log(`🎯 AI extracted skills: ${extractedSkills.join(", ")}`);

      if (extractedSkills.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Could not determine which skills this course teaches.",
        });
      }

      // Create/find skills and tag to course
      const skillIds = [];
      for (let skillName of extractedSkills) {
        let skill = await Skill.findOne({
          name: { $regex: new RegExp(`^${skillName}$`, "i") },
        });

        if (!skill) {
          skill = new Skill({
            userId: userId,
            name: skillName,
            category: "technical",
            level: 0,
            hours: 0,
            source: "course",
          });
          await skill.save();
          console.log(`✨ Created skill: ${skillName}`);
        }

        skillIds.push(skill._id);
      }

      course.skillsTaught = skillIds;
      course.skillsCovered = extractedSkills;
      await course.save();
      console.log(`✅ Tagged ${skillIds.length} skill(s) to course`);
    }

    // Mark course as completed
    await course.markComplete();
    console.log(`✅ [SUCCESS] Course marked complete at ${course.completedAt}`);

    // Update all skills taught in this course
    const updatedSkills = [];
    const newSkillsCreated = [];
    const skillUpdateErrors = [];

    const proficiencyGain = course.skillProficiencyGain;
    const courseDifficulty = course.difficulty;

    console.log(
      `📈 [SKILL UPDATE] Will increase skills by ${proficiencyGain} points (${courseDifficulty} course)`,
    );

    // Reload course with populated skills
    await course.populate("skillsTaught", "name category");

    for (let skillRef of course.skillsTaught) {
      try {
        const skillName = skillRef.name;
        const skillCategory = skillRef.category;

        console.log(`🔍 [PROCESSING] Skill: ${skillName}`);

        let userSkill = await Skill.findOne({
          userId: userId,
          name: skillName,
        });

        if (userSkill) {
          console.log(
            `📊 [UPDATE] Skill exists. Current level: ${userSkill.level}`,
          );

          await userSkill.addCourseCompletion(
            courseId,
            proficiencyGain,
            courseDifficulty,
          );

          console.log(
            `✨ [SUCCESS] Skill updated. New level: ${userSkill.level}`,
          );
          updatedSkills.push(userSkill);
        } else {
          console.log(`🆕 [CREATE] Skill doesn't exist. Creating new skill...`);

          userSkill = new Skill({
            userId: userId,
            name: skillName,
            category: skillCategory || "technical",
            level: proficiencyGain,
            hours: 0,
            source: "course",
            coursesCompleted: [
              {
                courseId: courseId,
                completedAt: new Date(),
                proficiencyGained: proficiencyGain,
                courseDifficulty: courseDifficulty,
              },
            ],
            totalCoursesCompleted: 1,
            lastPracticed: new Date(),
          });

          await userSkill.save();

          console.log(
            `🎉 [SUCCESS] New skill created with level ${userSkill.level}`,
          );
          newSkillsCreated.push(userSkill);
          updatedSkills.push(userSkill);
        }
      } catch (skillError) {
        console.error(
          `❌ [ERROR] Failed to update skill ${skillRef.name}:`,
          skillError.message,
        );
        skillUpdateErrors.push({
          skillName: skillRef.name,
          error: skillError.message,
        });
      }
    }

    const totalSkillsUpdated = updatedSkills.length;
    const totalNewSkills = newSkillsCreated.length;
    const totalExistingSkillsImproved = totalSkillsUpdated - totalNewSkills;

    console.log(`
📊 [COMPLETION SUMMARY]
   ✅ Course: ${course.name}
   🎯 Total skills updated: ${totalSkillsUpdated}
   🆕 New skills created: ${totalNewSkills}
   📈 Existing skills improved: ${totalExistingSkillsImproved}
   ⚠️ Errors: ${skillUpdateErrors.length}
    `);

    try {
      await trackActivity(userId, "course_completed");
      console.log("✨ [ACHIEVEMENT] Course completion tracked");
    } catch (achievementError) {
      console.error(
        "⚠️ [ACHIEVEMENT] Tracking failed:",
        achievementError.message,
      );
    }

    res.status(200).json({
      success: true,
      message: "🎉 Course completed successfully!",
      data: {
        course: {
          id: course._id,
          name: course.name,
          difficulty: course.difficulty,
          completedAt: course.completedAt,
          proficiencyGain: proficiencyGain,
        },
        skillsUpdated: updatedSkills.map((skill) => ({
          id: skill._id,
          name: skill.name,
          category: skill.category,
          currentLevel: skill.level,
          totalCoursesCompleted: skill.totalCoursesCompleted,
          proficiencyLabel: skill.proficiencyLabel,
        })),
        statistics: {
          totalSkillsUpdated,
          newSkillsCreated: totalNewSkills,
          existingSkillsImproved: totalExistingSkillsImproved,
        },
        errors: skillUpdateErrors.length > 0 ? skillUpdateErrors : undefined,
      },
    });
  } catch (error) {
    console.error("❌ [FATAL ERROR] in completeCourse:", error);
    res.status(500).json({
      success: false,
      message: "Failed to complete course",
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};

// Tag a course with skills it teaches (used during AI generation)
export const addSkillsToCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { skills } = req.body;
    const userId = req.user.id;

    console.log(
      `🔗 [ADD SKILLS] Adding ${skills.length} skills to course ${courseId}`,
    );

    if (!Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Skills must be a non-empty array",
      });
    }

    const course = await Course.findOne({
      _id: courseId,
      createdBy: userId,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const skillIds = [];
    const skillsProcessed = [];

    for (let skillName of skills) {
      const normalizedName = skillName.trim();

      if (!normalizedName) continue;

      console.log(`🔍 [SEARCH] Looking for skill: ${normalizedName}`);

      let skillTemplate = await Skill.findOne({
        name: { $regex: new RegExp(`^${normalizedName}$`, "i") },
      });

      if (!skillTemplate) {
        console.log(
          `✨ [CREATE] Creating new skill template: ${normalizedName}`,
        );

        const technicalKeywords = [
          "programming",
          "javascript",
          "python",
          "react",
          "node",
          "html",
          "css",
          "sql",
          "api",
          "database",
          "code",
          "dev",
        ];
        const isTechnical = technicalKeywords.some((keyword) =>
          normalizedName.toLowerCase().includes(keyword),
        );

        skillTemplate = new Skill({
          userId: userId,
          name: normalizedName,
          category: isTechnical ? "technical" : "soft",
          level: 0,
          hours: 0,
          source: "course",
        });

        await skillTemplate.save();
        console.log(
          `✅ [SAVED] Skill template created with ID: ${skillTemplate._id}`,
        );
      } else {
        console.log(`✓ [FOUND] Existing skill template: ${skillTemplate.name}`);
      }

      skillIds.push(skillTemplate._id);
      skillsProcessed.push({
        id: skillTemplate._id,
        name: skillTemplate.name,
        category: skillTemplate.category,
      });
    }

    course.skillsTaught = skillIds;
    course.skillsCovered = skillsProcessed.map((s) => s.name);

    await course.save();

    console.log(
      `✅ [SUCCESS] Added ${skillIds.length} skills to course "${course.name}"`,
    );

    res.status(200).json({
      success: true,
      message: "Skills successfully added to course",
      data: {
        course: {
          id: course._id,
          name: course.name,
          difficulty: course.difficulty,
        },
        skillsAdded: skillsProcessed,
        totalSkills: skillIds.length,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] in addSkillsToCourse:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add skills to course",
      error: error.message,
    });
  }
};

// Find all courses that teach a specific skill
export const getCoursesBySkill = async (req, res) => {
  try {
    const { skillId } = req.params;
    const userId = req.user.id;

    console.log(`🔍 [SEARCH] Finding courses teaching skill ${skillId}`);

    const courses = await Course.find({
      createdBy: userId,
      skillsTaught: skillId,
    })
      .populate("skillsTaught", "name category")
      .sort({ createdAt: -1 });

    console.log(`✅ [FOUND] ${courses.length} courses teaching this skill`);

    const completedCourses = courses.filter((c) => c.isCompleted).length;
    const inProgressCourses = courses.filter(
      (c) => !c.isCompleted && c.completionPercentage > 0,
    ).length;
    const notStartedCourses = courses.filter(
      (c) => c.completionPercentage === 0,
    ).length;

    res.status(200).json({
      success: true,
      data: {
        courses: courses.map((course) => ({
          id: course._id,
          name: course.name,
          description: course.description,
          difficulty: course.difficulty,
          isCompleted: course.isCompleted,
          completionPercentage: course.completionPercentage,
          completedAt: course.completedAt,
          totalChapters: course.totalChapters,
          totalDuration: course.totalDuration,
          skillsTaught: course.skillsTaught,
        })),
        statistics: {
          total: courses.length,
          completed: completedCourses,
          inProgress: inProgressCourses,
          notStarted: notStartedCourses,
        },
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] in getCoursesBySkill:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
};

// Get comprehensive skill progress with course history
export const getSkillProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log(`📊 [STATS] Fetching skill progress for user ${userId}`);

    const skills = await Skill.find({ userId })
      .populate("coursesCompleted.courseId", "name difficulty thumbnail")
      .sort({ level: -1 });

    const stats = await Skill.getUserStats(userId);

    // Top 5 skills (highest level)
    const topSkills = skills.slice(0, 5).map((skill) => ({
      id: skill._id,
      name: skill.name,
      level: skill.level,
      proficiencyLabel: skill.proficiencyLabel,
      category: skill.category,
      coursesCompleted: skill.totalCoursesCompleted,
    }));

    // Skills that need improvement (below level 30)
    const skillsNeedingWork = skills
      .filter((s) => s.level < 30)
      .map((skill) => ({
        id: skill._id,
        name: skill.name,
        level: skill.level,
        category: skill.category,
      }));

    // Recently practiced skills (last 7 days)
    const recentSkills = skills
      .filter((skill) => {
        const daysSince =
          (Date.now() - new Date(skill.lastPracticed)) / (1000 * 60 * 60 * 24);
        return daysSince <= 7;
      })
      .map((skill) => ({
        id: skill._id,
        name: skill.name,
        lastPracticed: skill.lastPracticed,
        level: skill.level,
      }));

    const staleSkills = await Skill.findStaleSkills(userId, 30);

    const detailedSkills = skills.map((skill) => ({
      id: skill._id,
      name: skill.name,
      category: skill.category,
      level: skill.level,
      proficiencyLabel: skill.proficiencyLabel,
      hours: skill.hours,
      totalCoursesCompleted: skill.totalCoursesCompleted,
      lastPracticed: skill.lastPracticed,
      source: skill.source,
      isStale: skill.isStale,
      courseHistory: skill.coursesCompleted.map((completion) => ({
        courseId: completion.courseId?._id,
        courseName: completion.courseId?.name,
        courseDifficulty: completion.courseDifficulty,
        completedAt: completion.completedAt,
        proficiencyGained: completion.proficiencyGained,
      })),
    }));

    console.log(
      `✅ [SUCCESS] Loaded ${skills.length} skills with full history`,
    );

    res.status(200).json({
      success: true,
      data: {
        overview: stats,
        insights: {
          topSkills,
          skillsNeedingWork: {
            count: skillsNeedingWork.length,
            skills: skillsNeedingWork.slice(0, 5),
          },
          recentlyPracticed: {
            count: recentSkills.length,
            skills: recentSkills,
          },
          staleSkills: {
            count: staleSkills.length,
            skills: staleSkills.slice(0, 5).map((s) => ({
              id: s._id,
              name: s.name,
              level: s.level,
              lastPracticed: s.lastPracticed,
              daysSinceLastPractice: Math.floor(
                (Date.now() - new Date(s.lastPracticed)) /
                  (1000 * 60 * 60 * 24),
              ),
            })),
          },
        },
        skills: detailedSkills,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] in getSkillProgress:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch skill progress",
      error: error.message,
    });
  }
};

// Recommend courses based on skill gaps
export const getCourseRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log(`💡 [RECOMMENDATIONS] Generating for user ${userId}`);

    const userSkills = await Skill.find({ userId });

    const skillsToImprove = userSkills
      .filter((skill) => skill.level < 70)
      .sort((a, b) => a.level - b.level)
      .slice(0, 10);

    if (skillsToImprove.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Great! All your skills are at advanced level",
        data: {
          recommendations: [],
        },
      });
    }

    const skillIds = skillsToImprove.map((s) => s._id);

    const recommendedCourses = await Course.find({
      createdBy: userId,
      skillsTaught: { $in: skillIds },
      isCompleted: false,
    })
      .populate("skillsTaught", "name category")
      .limit(10);

    const scoredCourses = recommendedCourses.map((course) => {
      const relevantSkills = course.skillsTaught.filter((skill) =>
        skillIds.some((id) => id.toString() === skill._id.toString()),
      );

      const relevanceScore = relevantSkills.length;

      let difficultyScore = 0;
      const avgSkillLevel =
        skillsToImprove.reduce((sum, s) => sum + s.level, 0) /
        skillsToImprove.length;

      if (course.difficulty === "beginner" && avgSkillLevel < 30)
        difficultyScore = 3;
      if (
        course.difficulty === "intermediate" &&
        avgSkillLevel >= 30 &&
        avgSkillLevel < 70
      )
        difficultyScore = 3;
      if (course.difficulty === "advanced" && avgSkillLevel >= 70)
        difficultyScore = 3;

      const totalScore = relevanceScore * 10 + difficultyScore;

      return {
        course,
        relevantSkills,
        score: totalScore,
      };
    });

    scoredCourses.sort((a, b) => b.score - a.score);

    const recommendations = scoredCourses.map((item) => ({
      course: {
        id: item.course._id,
        name: item.course.name,
        description: item.course.description,
        difficulty: item.course.difficulty,
        totalChapters: item.course.totalChapters,
        totalDuration: item.course.totalDuration,
        thumbnail: item.course.thumbnail,
      },
      reason: `This course will improve: ${item.relevantSkills.map((s) => s.name).join(", ")}`,
      skillsImproved: item.relevantSkills.map((skill) => ({
        id: skill._id,
        name: skill.name,
        currentLevel:
          userSkills.find((s) => s._id.toString() === skill._id.toString())
            ?.level || 0,
      })),
      relevanceScore: item.score,
    }));

    console.log(
      `✅ [SUCCESS] Generated ${recommendations.length} recommendations`,
    );

    res.status(200).json({
      success: true,
      message: "Course recommendations based on your skill gaps",
      data: {
        recommendations,
        skillsPrioritized: skillsToImprove.map((skill) => ({
          id: skill._id,
          name: skill.name,
          level: skill.level,
          proficiencyLabel: skill.proficiencyLabel,
        })),
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] in getCourseRecommendations:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate recommendations",
      error: error.message,
    });
  }
};

export default {
  completeCourse,
  addSkillsToCourse,
  getCoursesBySkill,
  getSkillProgress,
  getCourseRecommendations,
};
