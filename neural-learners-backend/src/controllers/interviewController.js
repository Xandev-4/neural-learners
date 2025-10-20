import Interview from "../models/Interview.js";
import Job from "../models/Job.js";
import Skill from "../models/Skill.js";
import {
  generateInterviewQuestions,
  evaluateAnswer,
  generateOverallFeedback,
} from "../services/interviewAIService.js";
import { trackActivity } from "./achievementController.js";

// ============================================
// CREATE NEW INTERVIEW
// ============================================
export const createInterview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, difficulty, targetJobId, questionCount = 10 } = req.body;

    console.log(
      `🎤 Creating ${type} interview (${difficulty}) for user ${userId}`,
    );

    // Fetch target job if provided
    let targetJob = null;
    if (targetJobId) {
      targetJob = await Job.findById(targetJobId);
    }

    // Fetch user skills
    const userSkills = await Skill.find({ userId });

    // Generate questions with AI
    const questions = await generateInterviewQuestions({
      type,
      difficulty,
      targetJob,
      userSkills,
      count: questionCount,
    });

    // Create interview
    const interview = await Interview.create({
      userId,
      type,
      difficulty,
      targetJobId: targetJobId || null,
      targetJobTitle: targetJob?.title || null,
      targetCompany: targetJob?.company || null,
      status: "pending",
      questions: questions.map((q) => ({
        question: q.question,
        category: q.category,
        difficulty: q.difficulty,
        expectedAnswer: q.expectedAnswer,
        userAnswer: "",
        score: 0,
        feedback: "",
        timeTaken: 0,
      })),
    });

    console.log(
      `✅ Interview created: ${interview._id} with ${questions.length} questions`,
    );

    res.status(201).json({
      success: true,
      message: "Interview created successfully!",
      data: { interview },
    });
  } catch (error) {
    console.error("❌ Create interview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create interview",
      error: error.message,
    });
  }
};

// ============================================
// GET ALL USER INTERVIEWS
// ============================================
export const getAllInterviews = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const filter = { userId };
    if (status) {
      filter.status = status;
    }

    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .select("-questions.expectedAnswer"); // Don't send expected answers

    console.log(`📋 Found ${interviews.length} interviews for user ${userId}`);

    res.status(200).json({
      success: true,
      data: { interviews },
    });
  } catch (error) {
    console.error("❌ Get interviews error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch interviews",
      error: error.message,
    });
  }
};

// ============================================
// GET SINGLE INTERVIEW
// ============================================
export const getInterviewById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interviewId } = req.params;

    const interview = await Interview.findOne({ _id: interviewId, userId });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { interview },
    });
  } catch (error) {
    console.error("❌ Get interview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch interview",
      error: error.message,
    });
  }
};

// ============================================
// START INTERVIEW
// ============================================
export const startInterview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interviewId } = req.params;

    const interview = await Interview.findOne({ _id: interviewId, userId });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Interview already started or completed",
      });
    }

    interview.status = "in-progress";
    interview.startedAt = new Date();
    await interview.save();

    console.log(`▶️ Interview started: ${interviewId}`);

    res.status(200).json({
      success: true,
      message: "Interview started!",
      data: { interview },
    });
  } catch (error) {
    console.error("❌ Start interview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to start interview",
      error: error.message,
    });
  }
};

// ============================================
// SUBMIT ANSWER
// ============================================
export const submitAnswer = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interviewId, questionIndex } = req.params;
    const { answer, timeTaken } = req.body;

    console.log(
      `📝 Submitting answer for interview ${interviewId}, question ${questionIndex}`,
    );

    const interview = await Interview.findOne({ _id: interviewId, userId });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.status !== "in-progress") {
      return res.status(400).json({
        success: false,
        message: "Interview not in progress",
      });
    }

    const question = interview.questions[questionIndex];
    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found",
      });
    }

    // Evaluate answer with AI
    const evaluation = await evaluateAnswer(
      question.question,
      answer,
      question.expectedAnswer,
    );

    // Update question
    interview.questions[questionIndex].userAnswer = answer;
    interview.questions[questionIndex].score = evaluation.score;
    interview.questions[questionIndex].feedback = evaluation.feedback;
    interview.questions[questionIndex].timeTaken = timeTaken || 0;

    await interview.save();

    console.log(`✅ Answer evaluated: ${evaluation.score}/10`);

    res.status(200).json({
      success: true,
      message: "Answer submitted successfully!",
      data: {
        evaluation: {
          score: evaluation.score,
          feedback: evaluation.feedback,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
        },
      },
    });
  } catch (error) {
    console.error("❌ Submit answer error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit answer",
      error: error.message,
    });
  }
};

// ============================================
// COMPLETE INTERVIEW
// ============================================
export const completeInterview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interviewId } = req.params;

    console.log(`🏁 Completing interview ${interviewId}`);

    const interview = await Interview.findOne({ _id: interviewId, userId });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    // Calculate total score
    const answeredQuestions = interview.questions.filter((q) => q.userAnswer);
    const totalScore =
      answeredQuestions.length > 0
        ? Math.round(
            (answeredQuestions.reduce((sum, q) => sum + q.score, 0) /
              answeredQuestions.length) *
              10,
          )
        : 0;

    // Calculate duration
    const duration = interview.startedAt
      ? Math.round((Date.now() - interview.startedAt.getTime()) / 1000)
      : 0;

    // Generate overall feedback
    const overallFeedback = await generateOverallFeedback(interview);

    // Update interview
    interview.status = "completed";
    interview.completedAt = new Date();
    interview.totalScore = totalScore;
    interview.duration = duration;
    interview.overallFeedback = overallFeedback.summary;
    interview.strengths = overallFeedback.strengths;
    interview.improvements = overallFeedback.improvements;

    await interview.save();

    console.log(`✅ Interview completed with score: ${totalScore}%`);

    // ========================================
    // 🎯 TRACK ACHIEVEMENT
    // ========================================
    try {
      await trackActivity(userId, "interview_completed");

      // Bonus points for perfect score
      if (totalScore === 100) {
        await trackActivity(userId, "perfect_interview", { score: 100 });
      }
    } catch (error) {
      console.error("⚠️ Achievement tracking failed:", error);
      // Don't fail the request if achievement tracking fails
    }
    // ========================================

    res.status(200).json({
      success: true,
      message: "Interview completed successfully!",
      data: {
        interview,
        feedback: overallFeedback,
      },
    });
  } catch (error) {
    console.error("❌ Complete interview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to complete interview",
      error: error.message,
    });
  }
};

// ============================================
// DELETE INTERVIEW
// ============================================
export const deleteInterview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { interviewId } = req.params;

    const interview = await Interview.findOneAndDelete({
      _id: interviewId,
      userId,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    console.log(`🗑️ Interview deleted: ${interviewId}`);

    res.status(200).json({
      success: true,
      message: "Interview deleted successfully!",
    });
  } catch (error) {
    console.error("❌ Delete interview error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete interview",
      error: error.message,
    });
  }
};

// ============================================
// GET INTERVIEW STATS
// ============================================
export const getInterviewStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const interviews = await Interview.find({ userId, status: "completed" });

    const stats = {
      totalInterviews: interviews.length,
      averageScore:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.totalScore || 0), 0) /
                interviews.length,
            )
          : 0,
      totalHours:
        interviews.length > 0
          ? Math.round(
              interviews.reduce((sum, i) => sum + (i.duration || 0), 0) / 3600,
            )
          : 0,
      bestScore:
        interviews.length > 0
          ? Math.max(...interviews.map((i) => i.totalScore || 0))
          : 0,
      byType: {
        technical: interviews.filter((i) => i.type === "technical").length,
        behavioral: interviews.filter((i) => i.type === "behavioral").length,
        mixed: interviews.filter((i) => i.type === "mixed").length,
      },
      recentInterviews: interviews.slice(0, 5).map((i) => ({
        id: i._id,
        type: i.type,
        score: i.totalScore,
        date: i.completedAt,
      })),
    };

    res.status(200).json({
      success: true,
      data: { stats },
    });
  } catch (error) {
    console.error("❌ Get stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stats",
      error: error.message,
    });
  }
};

export default {
  createInterview,
  getAllInterviews,
  getInterviewById,
  startInterview,
  submitAnswer,
  completeInterview,
  deleteInterview,
  getInterviewStats,
};
