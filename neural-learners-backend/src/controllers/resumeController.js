import Resume from "../models/Resume.js";
import Profile from "../models/Profile.js";
import User from "../models/User.js";
import Skill from "../models/Skill.js";
import Job from "../models/Job.js";
import {
  generateFullResume,
  generateProfessionalSummary,
  enhanceExperienceDescription,
  tailorResumeForJob as tailorResumeWithAI,
  suggestSkillsForJob,
} from "../services/resumeAIService.js";
import { generateResumePDF } from "../services/pdfService.js";

// ============================================
// CREATE NEW RESUME
// ============================================
export const createResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, template, targetJobTitle } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Resume name is required",
      });
    }

    console.log(`📝 Creating resume: "${name}" for user ${userId}`);

    // Create empty resume
    const resume = await Resume.create({
      userId,
      name: name.trim(),
      template: template || "modern",
      status: "draft",
      targetJobTitle: targetJobTitle || null,
      personalInfo: {},
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    });

    console.log(`✅ Resume created: ${resume._id}`);

    // ========================================
    // 🎯 TRACK ACHIEVEMENT
    // ========================================
    try {
      await trackActivity(userId, "resume_created");
    } catch (error) {
      console.error("⚠️ Achievement tracking failed:", error);
    }
    // ========================================

    res.status(201).json({
      success: true,
      message: "Resume created successfully!",
      data: { resume },
    });
  } catch (error) {
    console.error("❌ Create resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create resume",
      error: error.message,
    });
  }
};

// ============================================
// GET ALL USER RESUMES
// ============================================
export const getAllResumes = async (req, res) => {
  try {
    const userId = req.user.id;

    const resumes = await Resume.find({ userId })
      .sort({ updatedAt: -1 })
      .select("-aiSuggestions"); // Don't send suggestions in list

    console.log(`📋 Found ${resumes.length} resumes for user ${userId}`);

    res.status(200).json({
      success: true,
      data: { resumes },
    });
  } catch (error) {
    console.error("❌ Get resumes error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch resumes",
      error: error.message,
    });
  }
};

// ============================================
// GET SINGLE RESUME
// ============================================
export const getResumeById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ _id: resumeId, userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { resume },
    });
  } catch (error) {
    console.error("❌ Get resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch resume",
      error: error.message,
    });
  }
};

// ============================================
// UPDATE RESUME
// ============================================
export const updateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;
    const updates = req.body;

    const resume = await Resume.findOne({ _id: resumeId, userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Update fields
    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        resume[key] = updates[key];
      }
    });

    await resume.save();

    console.log(`✅ Resume updated: ${resumeId}`);

    res.status(200).json({
      success: true,
      message: "Resume updated successfully!",
      data: { resume },
    });
  } catch (error) {
    console.error("❌ Update resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update resume",
      error: error.message,
    });
  }
};

// ============================================
// DELETE RESUME
// ============================================
export const deleteResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    const resume = await Resume.findOneAndDelete({ _id: resumeId, userId });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    console.log(`🗑️ Resume deleted: ${resumeId}`);

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully!",
    });
  } catch (error) {
    console.error("❌ Delete resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete resume",
      error: error.message,
    });
  }
};

// ============================================
// DUPLICATE RESUME
// ============================================
export const duplicateResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    const originalResume = await Resume.findOne({ _id: resumeId, userId });

    if (!originalResume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Create duplicate
    const duplicateData = originalResume.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    duplicateData.name = `${originalResume.name} (Copy)`;
    duplicateData.status = "draft";
    duplicateData.pdfUrl = null;
    duplicateData.shareableLink = null;

    const newResume = await Resume.create(duplicateData);

    console.log(`📋 Resume duplicated: ${resumeId} → ${newResume._id}`);

    // ========================================
    // 🎯 TRACK ACHIEVEMENT
    // ========================================
    try {
      await trackActivity(userId, "resume_created");
    } catch (error) {
      console.error("⚠️ Achievement tracking failed:", error);
    }
    // ========================================

    res.status(201).json({
      success: true,
      message: "Resume duplicated successfully!",
      data: { resume: newResume },
    });
  } catch (error) {
    console.error("❌ Duplicate resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to duplicate resume",
      error: error.message,
    });
  }
};

// ============================================
// AUTO-FILL FROM PROFILE
// ============================================
export const autoFillFromProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Fetch user data
    const user = await User.findById(userId);
    const profile = await Profile.findOne({ userId });
    const skills = await Skill.find({ userId });

    if (!user || !profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found. Please complete your profile first.",
      });
    }

    console.log(`🔄 Auto-filling resume ${resumeId} from profile`);

    // Fill personal info
    resume.personalInfo = {
      fullName: user.name,
      email: user.email,
      phone: resume.personalInfo?.phone || "",
      location: profile.location || "",
      linkedin: profile.socialLinks?.linkedin || "",
      github: profile.socialLinks?.github || "",
      portfolio: profile.socialLinks?.portfolio || "",
      summary: resume.personalInfo?.summary || profile.bio || "",
    };

    // Fill experience
    if (profile.experience && profile.experience.length > 0) {
      resume.experience = profile.experience.map((exp) => ({
        position: exp.title,
        company: exp.company,
        location: "",
        startDate: exp.period.split(" - ")[0] || "",
        endDate: exp.current ? "Present" : exp.period.split(" - ")[1] || "",
        current: exp.current,
        description: `• Worked as ${exp.title} at ${exp.company}`,
        isAIGenerated: false,
      }));
    }

    // Fill education
    if (profile.education && profile.education.length > 0) {
      resume.education = profile.education.map((edu) => ({
        degree: edu.degree,
        institution: edu.school,
        location: "",
        graduationDate: edu.year,
        gpa: "",
      }));
    }

    // Fill skills
    if (skills && skills.length > 0) {
      resume.skills = skills.map((skill) => ({
        skillId: skill._id,
        name: skill.name,
        category: skill.category,
      }));
    }

    await resume.save();

    console.log(`✅ Resume auto-filled successfully`);

    res.status(200).json({
      success: true,
      message: "Resume auto-filled from profile!",
      data: { resume },
    });
  } catch (error) {
    console.error("❌ Auto-fill error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to auto-fill resume",
      error: error.message,
    });
  }
};

// ============================================
// GENERATE RESUME WITH AI
// ============================================
export const generateResumeWithAI = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, template, targetJobId, targetJobTitle } = req.body;

    console.log(`🤖 Generating AI resume for user ${userId}`);

    // Fetch user data
    const user = await User.findById(userId);
    const profile = await Profile.findOne({ userId });
    const skills = await Skill.find({ userId });

    if (!user || !profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found. Please complete your profile first.",
      });
    }

    // Fetch target job if provided
    let targetJob = null;
    if (targetJobId) {
      targetJob = await Job.findById(targetJobId);
    }

    // Generate resume content with AI
    const resumeContent = await generateFullResume(
      user,
      profile,
      skills,
      targetJob,
    );

    // Create resume
    const resume = await Resume.create({
      userId,
      name: name || `${targetJob?.title || "Professional"} Resume`,
      template: template || "modern",
      status: "draft",
      targetJobId: targetJobId || null,
      targetJobTitle: targetJobTitle || targetJob?.title || null,
      targetCompany: targetJob?.company || null,
      ...resumeContent,
    });

    console.log(`✅ AI-generated resume created: ${resume._id}`);

    // ========================================
    // 🎯 TRACK ACHIEVEMENT
    // ========================================
    try {
      await trackActivity(userId, "resume_created");
    } catch (error) {
      console.error("⚠️ Achievement tracking failed:", error);
    }
    // ========================================

    res.status(201).json({
      success: true,
      message: "Resume generated successfully with AI!",
      data: { resume },
    });
  } catch (error) {
    console.error("❌ AI generation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate resume with AI",
      error: error.message,
    });
  }
};

// ============================================
// TAILOR RESUME FOR JOB (Priority #1)
// ============================================
export const tailorResumeForJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId, jobId } = req.params;

    console.log(`🎯 Tailoring resume ${resumeId} for job ${jobId}`);

    // Fetch resume
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Fetch job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Fetch user skills
    const userSkills = await Skill.find({ userId });

    // Get AI suggestions for tailoring
    const suggestions = await tailorResumeWithAI(resume, job, userSkills);

    // Update resume with suggestions
    resume.targetJobId = jobId;
    resume.targetJobTitle = job.title;
    resume.targetCompany = job.company;
    resume.matchScore = suggestions.matchScore;

    // Add AI suggestions
    const newSuggestions = [
      {
        section: "skills",
        suggestion: `Add these skills: ${suggestions.skillsToAdd.join(", ")}`,
        applied: false,
      },
      {
        section: "skills",
        suggestion: `Highlight these skills: ${suggestions.skillsToHighlight.join(", ")}`,
        applied: false,
      },
      {
        section: "summary",
        suggestion: suggestions.summarySuggestion,
        applied: false,
      },
    ];

    resume.aiSuggestions = [...(resume.aiSuggestions || []), ...newSuggestions];

    await resume.save();

    console.log(`✅ Resume tailored with ${suggestions.matchScore}% match`);

    res.status(200).json({
      success: true,
      message: `Resume tailored for ${job.title} at ${job.company}!`,
      data: {
        resume,
        suggestions,
      },
    });
  } catch (error) {
    console.error("❌ Tailor resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to tailor resume",
      error: error.message,
    });
  }
};

// ============================================
// ENHANCE EXPERIENCE WITH AI
// ============================================
export const enhanceExperience = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId, experienceIndex } = req.params;

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Check if experience array exists
    if (!resume.experience || resume.experience.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No experience entries found. Please add experience first.",
      });
    }

    // Check if specific experience exists
    if (!resume.experience[experienceIndex]) {
      return res.status(404).json({
        success: false,
        message: `Experience #${parseInt(experienceIndex) + 1} not found`,
      });
    }

    const experience = resume.experience[experienceIndex];

    // Validate experience has minimum data
    if (!experience.position || !experience.company) {
      return res.status(400).json({
        success: false,
        message: "Please fill in position and company before enhancing",
      });
    }

    // Get target job if available
    let targetJob = null;
    if (resume.targetJobId) {
      targetJob = await Job.findById(resume.targetJobId);
    }

    console.log(
      `🤖 Enhancing experience: ${experience.position} at ${experience.company}`,
    );

    // Enhance with AI
    const enhanced = await enhanceExperienceDescription(experience, targetJob);

    // Update resume
    resume.experience[experienceIndex].description = enhanced;
    resume.experience[experienceIndex].isAIGenerated = true;

    await resume.save();

    console.log(`✅ Experience enhanced for ${experience.position}`);

    res.status(200).json({
      success: true,
      message: "Experience enhanced successfully!",
      data: {
        experience: resume.experience[experienceIndex],
      },
    });
  } catch (error) {
    console.error("❌ Enhance experience error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to enhance experience",
      error: error.message,
    });
  }
};

// ============================================
// SUGGEST SKILLS FOR JOB
// ============================================
export const suggestSkillsForJobRoute = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    if (!resume.targetJobId) {
      return res.status(400).json({
        success: false,
        message: "No target job set for this resume",
      });
    }

    const job = await Job.findById(resume.targetJobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Target job not found",
      });
    }

    const userSkills = await Skill.find({ userId });

    const suggestions = await suggestSkillsForJob(userSkills, job);

    res.status(200).json({
      success: true,
      data: { suggestions },
    });
  } catch (error) {
    console.error("❌ Suggest skills error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to suggest skills",
      error: error.message,
    });
  }
};

// ============================================
// EXPORT RESUME AS PDF
// ============================================
export const exportResumeToPDF = async (req, res) => {
  try {
    const userId = req.user.id;
    const { resumeId } = req.params;

    console.log(`📥 Exporting resume ${resumeId} to PDF`);

    // Fetch resume
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    // Generate PDF
    const pdfData = await generateResumePDF(resume);

    // Update resume with PDF URL
    resume.pdfUrl = pdfData.url;
    resume.downloadCount = (resume.downloadCount || 0) + 1;
    await resume.save();

    console.log(`✅ PDF exported: ${pdfData.filename}`);

    // Send file for download
    res.download(pdfData.filepath, `${resume.name}.pdf`, (err) => {
      if (err) {
        console.error("❌ Download error:", err);
      }
    });
  } catch (error) {
    console.error("❌ Export PDF error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to export PDF",
      error: error.message,
    });
  }
};

export default {
  createResume,
  getAllResumes,
  getResumeById,
  updateResume,
  deleteResume,
  duplicateResume,
  autoFillFromProfile,
  generateResumeWithAI,
  tailorResumeForJob,
  enhanceExperience,
  suggestSkillsForJobRoute,
  exportResumeToPDF,
};
