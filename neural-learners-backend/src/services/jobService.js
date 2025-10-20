import apiKeyManager from "./apiKeyManager.js";
import Job from "../models/Job.js";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

console.log("🔑 RAPIDAPI_KEY loaded:", RAPIDAPI_KEY ? "YES ✅" : "NO ❌");
console.log("✅ Job Service AI linked to API Key Manager");

// Get shared AI model with rotation
function getAIModel() {
  const modelData = apiKeyManager.getModel();
  if (modelData) {
    return { model: modelData.model, keyIndex: modelData.keyIndex };
  }
  return null;
}

// Use Gemini AI to extract skills from job description
async function extractSkillsFromJobDescription(jobTitle, jobDescription) {
  const aiModel = getAIModel();

  if (!aiModel) {
    console.warn("⚠️ AI not available, using fallback skill extraction");
    return extractSkillsFallback(jobTitle, jobDescription);
  }

  try {
    const prompt = `Analyze this job posting and extract 5-10 specific technical skills required:

Job Title: ${jobTitle}
Job Description: ${jobDescription}

Extract ONLY technical skills, tools, and technologies. Be specific and use standard names.

Examples:
- "React.js" not "React experience"
- "Python" not "Python programming"
- "AWS" not "Cloud experience"

Return a JSON array of skill names: ["skill1", "skill2", "skill3"]

Return ONLY the JSON array, nothing else.`;

    const result = await aiModel.model.generateContent(prompt);
    const response = result.response.text().trim();

    // Clean response - remove all markdown and extra text
    let cleanResponse = response
      .replace(/``` json/g, "")
      .replace(/```/g, "")
      .replace(/json/gi, "")
      .replace(/\n/g, " ")
      .trim();

    // Extract just the array part
    const arrayMatch = cleanResponse.match(/\[[\s\S]*?\]/);
    if (!arrayMatch) {
      throw new Error("No JSON array found in response");
    }

    cleanResponse = arrayMatch[0];
    const skills = JSON.parse(cleanResponse);

    if (Array.isArray(skills) && skills.length > 0) {
      console.log(
        `✅ AI extracted ${skills.length} skills:`,
        skills.join(", "),
      );
      apiKeyManager.reportSuccess(aiModel.keyIndex);
      return skills;
    }

    throw new Error("Invalid AI response");
  } catch (error) {
    console.error("❌ AI skill extraction failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return extractSkillsFallback(jobTitle, jobDescription);
  }
}

// Fallback: Simple keyword matching
function extractSkillsFallback(jobTitle, jobDescription) {
  const commonSkills = [
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "React",
    "Node.js",
    "Angular",
    "Vue",
    "TypeScript",
    "HTML",
    "CSS",
    "MongoDB",
    "PostgreSQL",
    "MySQL",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Git",
    "Linux",
    "API",
    "REST",
    "GraphQL",
    "Redis",
    "Elasticsearch",
    "TensorFlow",
    "PyTorch",
    "Django",
    "Flask",
    "Spring",
    "Express",
    "Next.js",
    "Tailwind",
    "Bootstrap",
  ];

  const text = `${jobTitle} ${jobDescription}`.toLowerCase();
  const foundSkills = [];

  for (let skill of commonSkills) {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escapedSkill.toLowerCase()}\\b`, "i");
    if (regex.test(text)) {
      foundSkills.push(skill);
    }
  }

  return foundSkills.slice(0, 10); // Limit to 10 skills
}

// Fetch jobs from JSearch API
export async function fetchJobsFromAPI(
  query,
  location = "United States",
  page = 1,
) {
  if (!RAPIDAPI_KEY) {
    throw new Error("JSearch API key not configured");
  }

  try {
    const searchQuery = encodeURIComponent(query);
    const searchLocation = encodeURIComponent(location);

    const url = `https://jsearch.p.rapidapi.com/search?query=${searchQuery}&page=${page}&num_pages=1&location=${searchLocation}`;

    console.log(`🔍 Fetching jobs: "${query}" in "${location}"`);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    });

    if (!response.ok) {
      throw new Error(`JSearch API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data || data.data.length === 0) {
      console.log("⚠️ No jobs found");
      return [];
    }

    console.log(`✅ Found ${data.data.length} jobs from API`);

    // Process each job and extract skills with AI
    const processedJobs = await Promise.all(
      data.data.map(async (jobData) => {
        // Extract skills using AI with rotation
        const skills = await extractSkillsFromJobDescription(
          jobData.job_title,
          jobData.job_description || "",
        );

        // Determine experience level from title/description
        const experienceLevel = determineExperienceLevel(
          jobData.job_title,
          jobData.job_description,
        );

        // Parse salary
        const salary = parseSalary(
          jobData.job_min_salary,
          jobData.job_max_salary,
        );

        return {
          externalId: jobData.job_id,
          title: jobData.job_title,
          company: jobData.employer_name,
          location: jobData.job_city
            ? `${jobData.job_city}, ${jobData.job_state || jobData.job_country}`
            : "Remote",
          isRemote: jobData.job_is_remote || false,
          jobType: normalizeJobType(jobData.job_employment_type),
          experienceLevel: experienceLevel,
          salaryMin: salary.min,
          salaryMax: salary.max,
          salaryCurrency: "USD",
          description: jobData.job_description || "No description available",
          requiredSkills: skills,
          applyUrl: jobData.job_apply_link,
          companyLogo: jobData.employer_logo,
          postedDate: jobData.job_posted_at_datetime_utc
            ? new Date(jobData.job_posted_at_datetime_utc)
            : new Date(),
          expiresAt: jobData.job_offer_expiration_datetime_utc
            ? new Date(jobData.job_offer_expiration_datetime_utc)
            : null,
        };
      }),
    );

    return processedJobs;
  } catch (error) {
    console.error("❌ JSearch API error:", error);
    throw error;
  }
}

// Save jobs to database (avoid duplicates)
export async function saveJobsToDatabase(jobs) {
  const savedJobs = [];

  for (let jobData of jobs) {
    try {
      // Check if job already exists
      const existingJob = await Job.findOne({ externalId: jobData.externalId });

      if (existingJob) {
        console.log(`⏭️ Job already exists: ${jobData.title}`);
        savedJobs.push(existingJob);
        continue;
      }

      // Create new job
      const newJob = await Job.create(jobData);
      console.log(`✅ Saved job: ${newJob.title} at ${newJob.company}`);
      savedJobs.push(newJob);
    } catch (error) {
      console.error(`❌ Failed to save job ${jobData.title}:`, error.message);
    }
  }

  return savedJobs;
}

// Determine experience level from job title/description
function determineExperienceLevel(title, description) {
  const text = `${title} ${description}`.toLowerCase();

  if (
    text.includes("senior") ||
    text.includes("lead") ||
    text.includes("principal") ||
    text.includes("staff")
  ) {
    return "Senior";
  }

  if (
    text.includes("junior") ||
    text.includes("entry") ||
    text.includes("intern") ||
    text.includes("graduate")
  ) {
    return "Entry-level";
  }

  if (text.includes("mid") || text.includes("intermediate")) {
    return "Mid-level";
  }

  // Default
  return "Mid-level";
}

// Parse salary range
function parseSalary(minSalary, maxSalary) {
  return {
    min: minSalary ? Math.round(minSalary) : null,
    max: maxSalary ? Math.round(maxSalary) : null,
  };
}

// Normalize job type to match our enum
function normalizeJobType(apiJobType) {
  if (!apiJobType) return "Full-time";

  const typeMap = {
    FULLTIME: "Full-time",
    PARTTIME: "Part-time",
    CONTRACTOR: "Contract",
    CONTRACT: "Contract",
    INTERN: "Internship",
    INTERNSHIP: "Internship",
  };

  // Convert to uppercase and remove spaces/hyphens
  const normalized = apiJobType.toUpperCase().replace(/[\s-]/g, "");

  return typeMap[normalized] || "Full-time";
}

// Fetch and save jobs in one go
export async function fetchAndSaveJobs(query, location = "United States") {
  console.log(`🚀 Fetching jobs for: "${query}" in "${location}"`);

  const jobs = await fetchJobsFromAPI(query, location);
  const savedJobs = await saveJobsToDatabase(jobs);

  console.log(`✅ Saved ${savedJobs.length} jobs to database`);

  return savedJobs;
}
