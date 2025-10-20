import Job from "../models/Job.js";
import SavedJob from "../models/SavedJob.js";
import Skill from "../models/Skill.js";
import UserProfile from "../models/UserProfile.js";
import { fetchAndSaveJobs } from "../services/jobService.js";

// Fetch fresh jobs from JSearch API and save to database
export const fetchJobs = async (req, res) => {
  try {
    const { query = "software developer", location = "United States" } =
      req.body;
    const userId = req.user.id;

    console.log(
      `🔍 [FETCH JOBS] User ${userId} fetching: "${query}" in "${location}"`,
    );

    // Fetch and save jobs
    const jobs = await fetchAndSaveJobs(query, location);

    res.status(200).json({
      success: true,
      message: `Fetched ${jobs.length} jobs successfully!`,
      data: {
        count: jobs.length,
        jobs: jobs.slice(0, 10), // Return first 10
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Fetch jobs failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
      error: error.message,
    });
  }
};

// Smart job matching algorithm
async function calculateJobMatch(job, userSkills, userProfile) {
  const requiredSkills = job.requiredSkills || [];

  if (requiredSkills.length === 0) {
    return {
      matchPercentage: 0,
      matchedSkills: [],
      missingSkills: [],
      weakSkills: [],
    };
  }

  const matchedSkills = [];
  const missingSkills = [];
  const weakSkills = [];

  let totalPoints = 0;
  const maxPoints = requiredSkills.length * 100;

  for (let requiredSkill of requiredSkills) {
    // Find user's skill (case-insensitive)
    const userSkill = userSkills.find(
      (s) => s.name.toLowerCase() === requiredSkill.toLowerCase(),
    );

    if (userSkill) {
      // User has this skill - calculate points based on level
      if (userSkill.level >= 70) {
        totalPoints += 100; // Expert level
        matchedSkills.push({
          name: requiredSkill,
          userLevel: userSkill.level,
          status: "strong",
        });
      } else if (userSkill.level >= 40) {
        totalPoints += 70; // Intermediate level
        matchedSkills.push({
          name: requiredSkill,
          userLevel: userSkill.level,
          status: "moderate",
        });
        weakSkills.push({
          name: requiredSkill,
          currentLevel: userSkill.level,
          targetLevel: 70,
        });
      } else {
        totalPoints += 40; // Beginner level
        matchedSkills.push({
          name: requiredSkill,
          userLevel: userSkill.level,
          status: "weak",
        });
        weakSkills.push({
          name: requiredSkill,
          currentLevel: userSkill.level,
          targetLevel: 40,
        });
      }
    } else {
      // User doesn't have this skill
      missingSkills.push(requiredSkill);
    }
  }

  const matchPercentage = Math.round((totalPoints / maxPoints) * 100);

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    weakSkills,
  };
}

// Get all jobs with smart matching
export const getJobs = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      search = "",
      location = "all",
      jobType = "all",
      experienceLevel = "all",
      minMatch = 0,
      page = 1,
      limit = 20,
    } = req.query;

    console.log(`📋 [GET JOBS] User ${userId} requesting jobs`);

    // Get user's skills and profile
    const userSkills = await Skill.find({ userId });
    const userProfile = await UserProfile.getOrCreate(userId);

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { requiredSkills: { $in: [new RegExp(search, "i")] } },
      ];
    }

    if (location !== "all") {
      if (location === "remote") {
        query.isRemote = true;
      } else {
        query.location = { $regex: location, $options: "i" };
      }
    }

    if (jobType !== "all") {
      query.jobType = jobType;
    }

    if (experienceLevel !== "all") {
      query.experienceLevel = experienceLevel;
    }

    // Fetch jobs
    const totalJobs = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Calculate match for each job
    const jobsWithMatch = await Promise.all(
      jobs.map(async (job) => {
        const match = await calculateJobMatch(job, userSkills, userProfile);

        // Check if user saved/applied
        const savedJob = await SavedJob.findOne({ userId, jobId: job._id });

        return {
          id: job._id,
          title: job.title,
          company: job.company,
          location: job.location,
          isRemote: job.isRemote,
          jobType: job.jobType,
          experienceLevel: job.experienceLevel,
          salary:
            job.salaryMin && job.salaryMax
              ? `$${Math.round(job.salaryMin / 1000)}k - $${Math.round(job.salaryMax / 1000)}k`
              : "Competitive",
          description: job.description.substring(0, 200) + "...",
          requiredSkills: job.requiredSkills,
          applyUrl: job.applyUrl,
          companyLogo: job.companyLogo,
          postedDate: job.postedDate,

          // Matching data
          matchPercentage: match.matchPercentage,
          matchedSkills: match.matchedSkills,
          missingSkills: match.missingSkills,
          weakSkills: match.weakSkills,

          // User actions
          saved: savedJob ? true : false,
          applied: savedJob?.applied || false,
          applicationStatus: savedJob?.applicationStatus || null,
        };
      }),
    );

    // Filter by minimum match percentage
    const filteredJobs = jobsWithMatch.filter(
      (job) => job.matchPercentage >= parseInt(minMatch),
    );

    // Sort by match percentage (highest first)
    filteredJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);

    console.log(`✅ Returning ${filteredJobs.length} jobs`);

    res.status(200).json({
      success: true,
      data: {
        jobs: filteredJobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalJobs,
          pages: Math.ceil(totalJobs / limit),
        },
        userStats: {
          totalSkills: userSkills.length,
          experienceLevel: userProfile.experienceLevel,
        },
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Get jobs failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
      error: error.message,
    });
  }
};

// Get single job details with match
export const getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Increment view count
    job.viewCount += 1;
    await job.save();

    // Get user skills and calculate match
    const userSkills = await Skill.find({ userId });
    const userProfile = await UserProfile.getOrCreate(userId);
    const match = await calculateJobMatch(job, userSkills, userProfile);

    // Check if saved/applied
    const savedJob = await SavedJob.findOne({ userId, jobId: job._id });

    res.status(200).json({
      success: true,
      data: {
        job: {
          id: job._id,
          title: job.title,
          company: job.company,
          location: job.location,
          isRemote: job.isRemote,
          jobType: job.jobType,
          experienceLevel: job.experienceLevel,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          description: job.description,
          requiredSkills: job.requiredSkills,
          applyUrl: job.applyUrl,
          companyLogo: job.companyLogo,
          postedDate: job.postedDate,
        },
        match,
        saved: savedJob ? true : false,
        applied: savedJob?.applied || false,
        applicationStatus: savedJob?.applicationStatus || null,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Get job by ID failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch job",
      error: error.message,
    });
  }
};

// Save a job
export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Check if already saved
    let savedJob = await SavedJob.findOne({ userId, jobId });

    if (savedJob) {
      return res.status(400).json({
        success: false,
        message: "Job already saved",
      });
    }

    // Calculate match
    const userSkills = await Skill.find({ userId });
    const userProfile = await UserProfile.getOrCreate(userId);
    const match = await calculateJobMatch(job, userSkills, userProfile);

    // Save job
    savedJob = await SavedJob.create({
      userId,
      jobId,
      matchPercentage: match.matchPercentage,
      skillGaps: match.missingSkills,
    });

    // Increment save count
    job.saveCount += 1;
    await job.save();

    console.log(`💾 User ${userId} saved job: ${job.title}`);

    res.status(200).json({
      success: true,
      message: "Job saved successfully!",
      data: { savedJob },
    });
  } catch (error) {
    console.error("❌ [ERROR] Save job failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save job",
      error: error.message,
    });
  }
};

// Unsave a job
export const unsaveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const savedJob = await SavedJob.findOneAndDelete({ userId, jobId });

    if (!savedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not in saved list",
      });
    }

    // Decrement save count
    await Job.findByIdAndUpdate(jobId, { $inc: { saveCount: -1 } });

    res.status(200).json({
      success: true,
      message: "Job removed from saved list",
    });
  } catch (error) {
    console.error("❌ [ERROR] Unsave job failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unsave job",
      error: error.message,
    });
  }
};

// Apply to a job
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Find or create saved job
    let savedJob = await SavedJob.findOne({ userId, jobId });

    if (!savedJob) {
      // Calculate match
      const userSkills = await Skill.find({ userId });
      const userProfile = await UserProfile.getOrCreate(userId);
      const match = await calculateJobMatch(job, userSkills, userProfile);

      savedJob = await SavedJob.create({
        userId,
        jobId,
        matchPercentage: match.matchPercentage,
        skillGaps: match.missingSkills,
      });
    }

    // Mark as applied
    await savedJob.markApplied();

    // Increment apply count
    job.applyCount += 1;
    await job.save();

    console.log(`✅ User ${userId} applied to: ${job.title}`);

    res.status(200).json({
      success: true,
      message: "Application submitted successfully!",
      data: {
        applyUrl: job.applyUrl,
        savedJob,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Apply to job failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to apply to job",
      error: error.message,
    });
  }
};

// Get saved jobs
export const getSavedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const savedJobs = await SavedJob.findByUser(userId);

    const jobsData = savedJobs.map((saved) => ({
      id: saved.jobId._id,
      title: saved.jobId.title,
      company: saved.jobId.company,
      location: saved.jobId.location,
      salary:
        saved.jobId.salaryMin && saved.jobId.salaryMax
          ? `$${Math.round(saved.jobId.salaryMin / 1000)}k - $${Math.round(saved.jobId.salaryMax / 1000)}k`
          : "Competitive",
      matchPercentage: saved.matchPercentage,
      skillGaps: saved.skillGaps,
      saved: true,
      applied: saved.applied,
      applicationStatus: saved.applicationStatus,
      savedAt: saved.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: {
        jobs: jobsData,
        count: jobsData.length,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Get saved jobs failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch saved jobs",
      error: error.message,
    });
  }
};

// Get applied jobs
export const getAppliedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const appliedJobs = await SavedJob.findAppliedByUser(userId);

    const jobsData = appliedJobs.map((saved) => ({
      id: saved.jobId._id,
      title: saved.jobId.title,
      company: saved.jobId.company,
      location: saved.jobId.location,
      salary:
        saved.jobId.salaryMin && saved.jobId.salaryMax
          ? `$${Math.round(saved.jobId.salaryMin / 1000)}k - $${Math.round(saved.jobId.salaryMax / 1000)}k`
          : "Competitive",
      matchPercentage: saved.matchPercentage,
      applied: true,
      appliedAt: saved.appliedAt,
      applicationStatus: saved.applicationStatus,
    }));

    res.status(200).json({
      success: true,
      data: {
        jobs: jobsData,
        count: jobsData.length,
      },
    });
  } catch (error) {
    console.error("❌ [ERROR] Get applied jobs failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch applied jobs",
      error: error.message,
    });
  }
};

export default {
  fetchJobs,
  getJobs,
  getJobById,
  saveJob,
  unsaveJob,
  applyToJob,
  getSavedJobs,
  getAppliedJobs,
};
