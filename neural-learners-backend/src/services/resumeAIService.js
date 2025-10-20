import apiKeyManager from "./apiKeyManager.js";

// Get shared AI model with rotation
function getAIModel() {
  const modelData = apiKeyManager.getModel();
  if (modelData) {
    return { model: modelData.model, keyIndex: modelData.keyIndex };
  }
  return null;
}

console.log("✅ Resume AI Service linked to API Key Manager");

// ============================================
// 1. GENERATE PROFESSIONAL SUMMARY
// ============================================
export async function generateProfessionalSummary(profile, skills, targetJob) {
  const aiModel = getAIModel();

  if (!aiModel) {
    console.warn("⚠️ AI not available, using fallback summary");
    return generateFallbackSummary(profile, skills);
  }

  try {
    const prompt = `Generate a professional resume summary (2-3 sentences) for:

Name: ${profile.personalInfo?.fullName || "Professional"}
Role: ${profile.role || targetJob?.title || "Software Developer"}
Experience Level: ${profile.experience?.length ? `${profile.experience.length}+ years` : "Entry level"}
Top Skills: ${skills
      .slice(0, 5)
      .map((s) => s.name)
      .join(", ")}
${targetJob ? `Target Position: ${targetJob.title} at ${targetJob.company}` : ""}

Requirements:
- Professional and concise
- Highlight relevant skills
- Quantify experience if possible
- Focus on value proposition
- ATS-friendly language

Return ONLY the summary text, no labels or formatting.`;

    const result = await aiModel.model.generateContent(prompt);
    const summary = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);
    console.log("✅ AI generated professional summary");
    return summary;
  } catch (error) {
    console.error("❌ AI summary generation failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return generateFallbackSummary(profile, skills);
  }
}

function generateFallbackSummary(profile, skills) {
  const role = profile.role || "Software Developer";
  const topSkills = skills
    .slice(0, 3)
    .map((s) => s.name)
    .join(", ");
  const expCount = profile.experience?.length || 0;

  if (expCount > 0) {
    return `Experienced ${role} with ${expCount}+ years of expertise in ${topSkills}. Passionate about building scalable solutions and delivering high-quality code. Seeking opportunities to leverage technical skills and drive innovation.`;
  } else {
    return `Motivated ${role} with strong foundation in ${topSkills}. Quick learner with passion for technology and problem-solving. Eager to contribute to innovative projects and grow technical expertise.`;
  }
}

// ============================================
// 2. ENHANCE EXPERIENCE DESCRIPTION
// ============================================
export async function enhanceExperienceDescription(experience, targetJob) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return enhanceFallbackExperience(experience);
  }

  try {
    const prompt = `Rewrite this work experience for a resume:

Position: ${experience.position}
Company: ${experience.company}
Current Description: ${experience.description}
${targetJob ? `Target Job: ${targetJob.title}` : ""}

Requirements:
- Use action verbs (Led, Developed, Implemented, etc.)
- Quantify achievements with metrics where possible
- Focus on impact and results
- Keep it 2-3 bullet points
- ATS-friendly keywords
- Professional tone

Return ONLY the enhanced description, no labels.`;

    const result = await aiModel.model.generateContent(prompt);
    const enhanced = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);
    console.log(`✅ Enhanced experience for ${experience.position}`);
    return enhanced;
  } catch (error) {
    console.error("❌ Experience enhancement failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return enhanceFallbackExperience(experience);
  }
}

function enhanceFallbackExperience(experience) {
  if (!experience.description) {
    return `• Worked as ${experience.position} at ${experience.company}\n• Contributed to key projects and team initiatives\n• Collaborated with cross-functional teams`;
  }
  return experience.description;
}

// ============================================
// 3. TAILOR RESUME FOR JOB
// ============================================
export async function tailorResumeForJob(resume, job, userSkills) {
  console.log(`🎯 Tailoring resume for: ${job.title} at ${job.company}`);

  const aiModel = getAIModel();

  if (!aiModel) {
    return generateFallbackTailoring(resume, job, userSkills);
  }

  try {
    const prompt = `Analyze this resume against a job posting and provide tailoring suggestions:

RESUME SUMMARY:
${resume.personalInfo?.summary || "No summary"}

RESUME SKILLS:
${resume.skills.map((s) => s.name).join(", ")}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Required Skills: ${job.requiredSkills.join(", ")}
Description: ${job.description.substring(0, 500)}

USER'S ACTUAL SKILLS:
${userSkills.map((s) => `${s.name} (${s.level}%)`).join(", ")}

Provide:
1. Match Score (0-100%)
2. Skills to highlight (from resume skills that match job)
3. Skills to add (from user's skills that aren't in resume but match job)
4. Keywords to include (from job description)
5. Summary improvement suggestion

Return as JSON:
{
  "matchScore": 85,
  "skillsToHighlight": ["React", "Node.js"],
  "skillsToAdd": ["TypeScript"],
  "keywords": ["scalable", "microservices"],
  "summarySuggestion": "Enhanced summary text here"
}

Return ONLY valid JSON, no markdown or explanations.`;

    const result = await aiModel.model.generateContent(prompt);
    let response = result.response.text().trim();

    // Clean markdown
    response = response
      .replace(/``` json/g, "")
      .replace(/```/g, "")
      .trim();

    // Extract JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const suggestions = JSON.parse(jsonMatch[0]);

    apiKeyManager.reportSuccess(aiModel.keyIndex);
    console.log(`✅ Resume tailored with ${suggestions.matchScore}% match`);
    return suggestions;
  } catch (error) {
    console.error("❌ Resume tailoring failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return generateFallbackTailoring(resume, job, userSkills);
  }
}

function generateFallbackTailoring(resume, job, userSkills) {
  // Simple matching algorithm
  const resumeSkillNames = resume.skills.map((s) => s.name.toLowerCase());
  const jobSkillNames = job.requiredSkills.map((s) => s.toLowerCase());
  const userSkillNames = userSkills.map((s) => s.name.toLowerCase());

  // Skills in resume that match job
  const skillsToHighlight = resume.skills
    .filter((s) => jobSkillNames.includes(s.name.toLowerCase()))
    .map((s) => s.name)
    .slice(0, 5);

  // User's skills that match job but not in resume
  const skillsToAdd = userSkills
    .filter(
      (s) =>
        jobSkillNames.includes(s.name.toLowerCase()) &&
        !resumeSkillNames.includes(s.name.toLowerCase()),
    )
    .map((s) => s.name)
    .slice(0, 3);

  // Calculate match score
  const matchedSkills = resumeSkillNames.filter((s) =>
    jobSkillNames.includes(s),
  );
  const matchScore = Math.round(
    (matchedSkills.length / jobSkillNames.length) * 100,
  );

  return {
    matchScore: Math.min(matchScore, 95),
    skillsToHighlight,
    skillsToAdd,
    keywords: job.requiredSkills.slice(0, 5),
    summarySuggestion: `Consider emphasizing your experience with ${skillsToHighlight.join(", ")} to match the ${job.title} role at ${job.company}.`,
  };
}

// ============================================
// 4. GENERATE PROJECT DESCRIPTION
// ============================================
export async function generateProjectDescription(
  projectName,
  technologies,
  targetJob,
) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return `Developed ${projectName} using ${technologies.join(", ")}. Implemented key features and ensured high-quality code standards.`;
  }

  try {
    const prompt = `Generate a professional project description for a resume:

Project Name: ${projectName}
Technologies: ${technologies.join(", ")}
${targetJob ? `Target Job: ${targetJob.title}` : ""}

Requirements:
- 2-3 sentences
- Focus on technical achievements
- Mention key features or impact
- Professional tone

Return ONLY the description, no labels.`;

    const result = await aiModel.model.generateContent(prompt);
    const description = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);
    console.log(`✅ Generated project description for ${projectName}`);
    return description;
  } catch (error) {
    console.error("❌ Project description generation failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return `Developed ${projectName} using ${technologies.join(", ")}. Implemented key features and ensured high-quality code standards.`;
  }
}

// ============================================
// 5. SUGGEST SKILLS FOR JOB
// ============================================
export async function suggestSkillsForJob(userSkills, job) {
  const jobSkills = job.requiredSkills.map((s) => s.toLowerCase());
  const userSkillNames = userSkills.map((s) => s.name.toLowerCase());

  // Skills user has that match job
  const matchedSkills = userSkills.filter((s) =>
    jobSkills.includes(s.name.toLowerCase()),
  );

  // Skills user is missing
  const missingSkills = job.requiredSkills.filter(
    (s) => !userSkillNames.includes(s.toLowerCase()),
  );

  // Skills user should improve (has but low level)
  const weakSkills = userSkills.filter(
    (s) => jobSkills.includes(s.name.toLowerCase()) && s.level < 50,
  );

  return {
    matched: matchedSkills.map((s) => ({ name: s.name, level: s.level })),
    missing: missingSkills,
    toImprove: weakSkills.map((s) => ({
      name: s.name,
      currentLevel: s.level,
      targetLevel: 70,
    })),
  };
}

// ============================================
// 6. GENERATE FULL RESUME FROM PROFILE
// ============================================
export async function generateFullResume(user, profile, skills, targetJob) {
  console.log(`📝 Generating full resume for ${user.name}`);

  // Generate summary
  const summary = await generateProfessionalSummary(profile, skills, targetJob);

  // Prepare personal info
  const personalInfo = {
    fullName: user.name,
    email: user.email,
    phone: profile.personalInfo?.phone || "",
    location: profile.location || "",
    linkedin: profile.socialLinks?.linkedin || "",
    github: profile.socialLinks?.github || "",
    portfolio: profile.socialLinks?.portfolio || "",
    summary,
  };

  // Map experience
  const experience =
    profile.experience?.map((exp) => ({
      position: exp.title,
      company: exp.company,
      location: "",
      startDate: exp.period.split(" - ")[0] || "",
      endDate: exp.current ? "Present" : exp.period.split(" - ")[1] || "",
      current: exp.current,
      description: `• Worked as ${exp.title} at ${exp.company}\n• Contributed to key projects and initiatives`,
      isAIGenerated: false,
    })) || [];

  // Map education
  const education =
    profile.education?.map((edu) => ({
      degree: edu.degree,
      institution: edu.school,
      location: "",
      graduationDate: edu.year,
      gpa: "",
    })) || [];

  // Map skills (prioritize by level if targeting job)
  let resumeSkills = skills.map((s) => ({
    skillId: s._id,
    name: s.name,
    category: s.category,
  }));

  // If targeting a job, prioritize matching skills
  if (targetJob) {
    const jobSkills = targetJob.requiredSkills.map((s) => s.toLowerCase());
    resumeSkills.sort((a, b) => {
      const aMatches = jobSkills.includes(a.name.toLowerCase());
      const bMatches = jobSkills.includes(b.name.toLowerCase());
      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;
      return 0;
    });
  }

  return {
    personalInfo,
    experience,
    education,
    skills: resumeSkills,
    projects: [],
    certifications: [],
  };
}

export default {
  generateProfessionalSummary,
  enhanceExperienceDescription,
  tailorResumeForJob,
  generateProjectDescription,
  suggestSkillsForJob,
  generateFullResume,
};
