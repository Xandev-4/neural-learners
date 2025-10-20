import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import Course from "../models/Course.js";
import UserCourseProgress from "../models/UserCourseProgress.js";
import {
  generateCourseOutline,
  generateChapterContent,
  searchYouTubeVideos,
} from "../services/aiCourseService.js";

const router = Router();

// Get category icon
function getCategoryIcon(category) {
  const icons = {
    programming: "💻",
    design: "🎨",
    "data-science": "📊",
    business: "💼",
    marketing: "📈",
  };
  return icons[category] || "📚";
}

// Generate New Course with AI
router.post("/generate", requireAuth, async (req, res) => {
  try {
    const { name, description, category, difficulty, chapters, includeVideo } =
      req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Course name is required" });
    }

    if (chapters < 3 || chapters > 20) {
      return res
        .status(400)
        .json({ error: "Chapters must be between 3 and 20" });
    }

    console.log(`🤖 Generating course: "${name}" with ${chapters} chapters...`);

    const courseOutline = await generateCourseOutline({
      name,
      description,
      category: category || "programming",
      difficulty: difficulty || "beginner",
      chapters,
      includeVideo: includeVideo !== false,
    });

    let finalChapters = courseOutline.chapters || [];

    while (finalChapters.length < chapters) {
      const chapterNum = finalChapters.length + 1;
      finalChapters.push({
        title: `Chapter ${chapterNum}: Advanced ${name} Concepts`,
        description: `Deep dive into advanced topics`,
        order: chapterNum,
        topics: ["Advanced concepts", "Best practices", "Real-world examples"],
        duration: "30 minutes",
      });
    }

    if (finalChapters.length > chapters) {
      finalChapters = finalChapters.slice(0, chapters);
    }

    finalChapters = finalChapters.map((ch, idx) => ({
      ...ch,
      order: idx + 1,
    }));

    console.log(`✅ Generated ${finalChapters.length} chapters`);

    const chaptersWithContent = await Promise.all(
      finalChapters.map(async (chapter, index) => {
        console.log(
          `📝 Generating content for Chapter ${index + 1}: ${chapter.title}...`,
        );

        const { content } = await generateChapterContent({
          courseName: name,
          chapterTitle: chapter.title,
          chapterDescription: chapter.description,
          difficulty: difficulty || "beginner",
        });

        let videoUrl = null;
        if (includeVideo !== false) {
          console.log(`🎥 Searching YouTube for: "${name} ${chapter.title}"`);

          const videos = await searchYouTubeVideos(
            `${name} ${chapter.title}`,
            1,
          );

          if (videos.length > 0) {
            videoUrl = videos[0].url;
            console.log(`✅ Found video: ${videos[0].title}`);
          } else {
            console.log(`⚠️  No video found for "${chapter.title}"`);
          }

          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        return {
          title: chapter.title,
          description: chapter.description,
          order: chapter.order,
          content: content,
          videoUrl: videoUrl,
          duration: chapter.duration,
          topics: chapter.topics || [],
        };
      }),
    );

    console.log(`✅ All chapters generated with content and videos!`);

    const course = await Course.create({
      name: courseOutline.title || name,
      description:
        courseOutline.description ||
        description ||
        `Learn ${name} from scratch`,
      thumbnail: getCategoryIcon(category),
      category: category || "programming",
      difficulty: difficulty || "beginner",
      chapters: chaptersWithContent,
      hasVideo: includeVideo !== false,
      isAIGenerated: true,
      createdBy: req.user.id,
      skillsCovered: courseOutline.skillsCovered || [name],
      prerequisites: courseOutline.prerequisites || [],
    });

    await UserCourseProgress.create({
      userId: req.user.id,
      courseId: course._id,
      status: "not-started",
      currentChapter: 0,
      enrolledAt: new Date(),
    });

    course.enrollmentCount = 1;
    await course.save();

    console.log(`🎉 Course created successfully! ID: ${course._id}`);

    res.status(201).json({
      message: "Course generated successfully!",
      course: {
        id: course._id,
        name: course.name,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        difficulty: course.difficulty,
        totalChapters: course.totalChapters,
        totalDuration: course.totalDuration,
        hasVideo: course.hasVideo,
        createdAt: course.createdAt,
      },
    });
  } catch (error) {
    console.error("❌ Course generation error:", error);
    res.status(500).json({ error: "Failed to generate course" });
  }
});

// Get All User's Courses
router.get("/", requireAuth, async (req, res) => {
  try {
    const { category, search } = req.query;

    const userProgress = await UserCourseProgress.find({
      userId: req.user.id,
    }).select(
      "courseId status currentChapter completedChapters overallProgress enrolledAt",
    );

    const courseIds = userProgress.map((p) => p.courseId);

    const query = { _id: { $in: courseIds } };
    if (category && category !== "all") {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const courses = await Course.find(query)
      .select("-chapters.content -__v")
      .sort({ createdAt: -1 });

    const coursesWithProgress = courses.map((course) => {
      const progress = userProgress.find(
        (p) => p.courseId.toString() === course._id.toString(),
      );

      const courseCreatorId = course.createdBy
        ? course.createdBy.toString()
        : null;
      const currentUserId = req.user.id ? req.user.id.toString() : null;
      const isCreatedByUser =
        courseCreatorId && currentUserId && courseCreatorId === currentUserId;

      return {
        id: course._id,
        name: course.name,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        difficulty: course.difficulty,
        chapters: course.totalChapters,
        completedChapters: progress?.completedChapters.length || 0,
        progress: progress?.overallProgress || 0,
        duration: course.totalDuration,
        createdBy: isCreatedByUser ? "You" : "Community",
        enrolledDate: progress?.enrolledAt,
        status: progress?.status || "not-started",
        hasVideo: course.hasVideo,
      };
    });

    res.json({
      courses: coursesWithProgress,
      total: coursesWithProgress.length,
    });
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// Get Course Details
router.get("/:courseId", requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    const progress = await UserCourseProgress.findOne({
      userId: req.user.id,
      courseId: courseId,
    });

    const chaptersWithStatus = course.chapters.map((chapter) => {
      const isCompleted = progress?.completedChapters.some(
        (c) => c.chapterOrder === chapter.order,
      );

      return {
        id: chapter._id,
        title: chapter.title,
        description: chapter.description,
        order: chapter.order,
        duration: chapter.duration,
        topics: chapter.topics,
        hasVideo: !!chapter.videoUrl,
        isCompleted: isCompleted,
        isCurrent: progress?.currentChapter === chapter.order,
      };
    });

    res.json({
      course: {
        id: course._id,
        name: course.name,
        description: course.description,
        thumbnail: course.thumbnail,
        category: course.category,
        difficulty: course.difficulty,
        totalChapters: course.totalChapters,
        totalDuration: course.totalDuration,
        hasVideo: course.hasVideo,
        skillsCovered: course.skillsCovered,
        prerequisites: course.prerequisites,
        chapters: chaptersWithStatus,
        createdAt: course.createdAt,
        isCompleted: course.isCompleted || false,
      },
      progress: progress
        ? {
            status: progress.status,
            currentChapter: progress.currentChapter,
            completedChapters: progress.completedChapters,
            overallProgress: Math.round(
              (progress.completedChapters.length / course.totalChapters) * 100,
            ), // FIXED: Recalculate!
            enrolledAt: progress.enrolledAt,
            lastAccessedAt: progress.lastAccessedAt,
            certificateEarned: progress.certificateEarned,
          }
        : null,
    });
  } catch (error) {
    console.error("Get course details error:", error);
    res.status(500).json({ error: "Failed to fetch course details" });
  }
});

// Get Chapter Content
router.get(
  "/:courseId/chapters/:chapterOrder",
  requireAuth,
  async (req, res) => {
    try {
      const { courseId, chapterOrder } = req.params;

      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }

      const chapter = course.chapters.find(
        (c) => c.order === parseInt(chapterOrder),
      );
      if (!chapter) {
        return res.status(404).json({ error: "Chapter not found" });
      }

      await UserCourseProgress.findOneAndUpdate(
        { userId: req.user.id, courseId: courseId },
        {
          lastAccessedAt: new Date(),
          currentChapter: parseInt(chapterOrder),
        },
      );

      res.json({
        chapter: {
          id: chapter._id,
          title: chapter.title,
          description: chapter.description,
          order: chapter.order,
          content: chapter.content,
          videoUrl: chapter.videoUrl,
          duration: chapter.duration,
          topics: chapter.topics,
          resources: chapter.resources || [],
        },
      });
    } catch (error) {
      console.error("Get chapter content error:", error);
      res.status(500).json({ error: "Failed to fetch chapter content" });
    }
  },
);

// Complete Chapter
router.post(
  "/:courseId/chapters/:chapterOrder/complete",
  requireAuth,
  async (req, res) => {
    try {
      const { courseId, chapterOrder } = req.params;
      const order = parseInt(chapterOrder);

      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }

      let progress = await UserCourseProgress.findOne({
        userId: req.user.id,
        courseId: courseId,
      });

      if (!progress) {
        progress = await UserCourseProgress.create({
          userId: req.user.id,
          courseId: courseId,
          status: "in-progress",
        });
      }

      const alreadyCompleted = progress.completedChapters.some(
        (c) => c.chapterOrder === order,
      );

      if (!alreadyCompleted) {
        progress.completedChapters.push({
          chapterOrder: order,
          completedAt: new Date(),
        });

        if (progress.status === "not-started") {
          progress.status = "in-progress";
        }

        progress.overallProgress = Math.round(
          (progress.completedChapters.length / course.totalChapters) * 100,
        );

        if (progress.completedChapters.length === course.totalChapters) {
          progress.status = "completed";
          progress.completedAt = new Date();
          progress.certificateEarned = true;
          progress.certificateIssuedAt = new Date();
        }

        if (order < course.totalChapters) {
          progress.currentChapter = order + 1;
        }

        await progress.save();
      }

      const nextChapter = course.chapters.find((c) => c.order === order + 1);

      res.json({
        message: "Chapter completed!",
        progress: {
          overallProgress: progress.overallProgress,
          completedChapters: progress.completedChapters,
          status: progress.status,
          certificateEarned: progress.certificateEarned,
        },
        nextChapter: nextChapter
          ? {
              order: nextChapter.order,
              title: nextChapter.title,
            }
          : null,
      });
    } catch (error) {
      console.error("Complete chapter error:", error);
      res.status(500).json({ error: "Failed to complete chapter" });
    }
  },
);

// Get Course Stats
router.get("/user/stats", requireAuth, async (req, res) => {
  try {
    const allProgress = await UserCourseProgress.find({
      userId: req.user.id,
    }).populate("courseId", "totalDuration");

    const stats = {
      totalCourses: allProgress.length,
      inProgress: allProgress.filter((p) => p.status === "in-progress").length,
      completed: allProgress.filter((p) => p.status === "completed").length,
      totalHours: allProgress.reduce((sum, p) => {
        if (p.courseId && p.courseId.totalDuration) {
          const hours = parseInt(p.courseId.totalDuration.split(" ")[0]) || 0;
          return sum + hours;
        }
        return sum;
      }, 0),
    };

    res.json({ stats });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Delete Course
router.delete("/:courseId", requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    const courseCreatorId = course.createdBy.toString();
    const currentUserId = req.user.id.toString();

    if (courseCreatorId !== currentUserId) {
      return res.status(403).json({
        error: "You can only delete courses you created",
      });
    }

    await UserCourseProgress.deleteMany({ courseId: courseId });
    await Course.findByIdAndDelete(courseId);

    console.log(`✅ Course deleted: ${course.name} (ID: ${courseId})`);

    res.json({
      message: "Course deleted successfully",
      deletedCourse: {
        id: course._id,
        name: course.name,
      },
    });
  } catch (error) {
    console.error("Delete course error:", error);
    res.status(500).json({ error: "Failed to delete course" });
  }
});

export default router;
