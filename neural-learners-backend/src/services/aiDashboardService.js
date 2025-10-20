// src/services/aiDashboardService.js
import apiKeyManager from "./apiKeyManager.js";

// Get shared AI model with rotation
function getAIModel() {
  const modelData = apiKeyManager.getModel();
  if (modelData) {
    return { model: modelData.model, keyIndex: modelData.keyIndex };
  }
  return null;
}

console.log("✅ AI Dashboard Service linked to API Key Manager");

// Helper: Get time of day greeting
function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

// ========================================
// AI FEATURE 1: Daily Learning Assistant
// ========================================
export async function generateDailyLearningPlan({
  userName,
  userSkills,
  currentPath,
  currentMilestone,
  recentActivity,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return {
      success: false,
      message: `Good ${getTimeOfDay()}, ${userName}! 👋\n\nKeep pushing forward with your learning journey. Focus on your current milestone and practice what you've learned!`,
    };
  }

  try {
    const timeOfDay = getTimeOfDay();

    const prompt = `
You are an encouraging, personalized AI learning coach.

Student: ${userName}
Time: ${timeOfDay}
Current Learning Path: ${currentPath?.name || "None"}
Current Milestone: ${currentMilestone?.title || "None"}
Skills: ${userSkills.map((s) => `${s.name} (${s.level}%)`).join(", ")}
Recent Activity: ${recentActivity || "No recent activity"}

Generate a SHORT, personalized daily message (max 120 words) that:
1. Greets them warmly based on time of day
2. Acknowledges their recent progress
3. Suggests ONE specific task for today (realistic, 1-2 hours)
4. Motivates them
5. Is friendly and encouraging

Use 1-2 emojis. Be concise and actionable.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("Daily plan generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: `Good ${getTimeOfDay()}, ${userName}! Keep learning! 🚀`,
    };
  }
}

// ========================================
// AI FEATURE 2: Smart Skill Recommendations
// ========================================
export async function generateSmartRecommendations({
  userName,
  userSkills,
  targetRole,
  gapAnalysis,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    // Fallback: Return top missing skill
    if (
      gapAnalysis &&
      gapAnalysis.missingSkills &&
      gapAnalysis.missingSkills.length > 0
    ) {
      const topSkill = gapAnalysis.missingSkills[0];
      return {
        success: false,
        recommendation: {
          skill: topSkill.name,
          reason: `Required for ${targetRole}`,
          impact: "High",
          timeEstimate: topSkill.timeToLearn,
        },
      };
    }
    return null;
  }

  try {
    const prompt = `
You are a career advisor analyzing skill gaps.

Student: ${userName}
Target Role: ${targetRole}
Current Skills: ${userSkills.map((s) => `${s.name} (${s.level}%)`).join(", ")}
Missing Skills: ${gapAnalysis.missingSkills.map((s) => s.name).join(", ")}

Recommend THE ONE best skill to learn next (max 100 words):
1. Skill name
2. Why it's the best choice right now
3. Impact on career (High/Medium)
4. Estimated time to learn
5. Brief motivation

Be specific and actionable. Use 1 emoji.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("Recommendation generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return null;
  }
}

// ========================================
// AI FEATURE 3: Weekly Progress Summary
// ========================================
export async function generateWeeklySummary({
  userName,
  weeklyStats,
  skillsImproved,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return {
      success: false,
      message: `Great week, ${userName}! You completed ${weeklyStats.milestonesCompleted} milestones and improved ${weeklyStats.skillsImproved} skills. Keep it up! 🔥`,
    };
  }

  try {
    const prompt = `
You are an encouraging progress tracker.

Student: ${userName}
This Week's Stats:
- Milestones completed: ${weeklyStats.milestonesCompleted}
- Skills improved: ${weeklyStats.skillsImproved}
- Skills added: ${weeklyStats.skillsAdded}
- Hours studied: ${weeklyStats.totalHours}

Skills that improved: ${skillsImproved.map((s) => s.name).join(", ")}

Generate a motivational weekly summary (max 120 words):
1. Celebrate their achievements
2. Highlight the most impressive metric
3. Give 1 insight or pattern you noticed
4. Suggest next week's focus
5. Be warm and encouraging

Use 2-3 emojis. Be personal and specific.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("Weekly summary generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: `Awesome week, ${userName}! Keep up the momentum! 🚀`,
    };
  }
}

// ========================================
// AI FEATURE 4: Career Timeline Predictor
// ========================================
export async function predictCareerTimeline({
  userName,
  targetRole,
  currentProgress,
  remainingMilestones,
  learningPace,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    // Simple calculation
    const weeksRemaining = Math.ceil(
      (remainingMilestones * 4) / (learningPace || 2),
    );
    const monthsRemaining = Math.ceil(weeksRemaining / 4);

    return {
      success: false,
      estimatedMonths: monthsRemaining,
      message: `At your current pace, you'll be job-ready in approximately ${monthsRemaining} months!`,
    };
  }

  try {
    const prompt = `
You are a career timeline predictor.

Student: ${userName}
Target Role: ${targetRole}
Current Progress: ${currentProgress}%
Remaining Milestones: ${remainingMilestones}
Learning Pace: ${learningPace} (1=slow, 2=medium, 3=fast)

Predict when they'll be job-ready (max 100 words):
1. Estimated timeline in months
2. What they need to complete
3. ONE tip to speed up progress
4. Encouraging message

Be realistic but motivating. Use 1-2 emojis.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("Timeline prediction error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: "Keep going! You're making great progress! 🎯",
    };
  }
}

// ========================================
// AI FEATURE 6: Skill Gap Insights
// ========================================
export async function generateGapInsights({
  skillName,
  targetRole,
  marketData,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return {
      success: false,
      message: `${skillName} is important for ${targetRole}. Start learning it to increase your job prospects!`,
    };
  }

  try {
    const prompt = `
You are a career insights analyzer.

Skill: ${skillName}
Target Role: ${targetRole}
Market Data: ${JSON.stringify(marketData)}

Explain WHY they should learn this skill (max 100 words):
1. How common it is in job postings
2. Salary impact
3. Which companies use it
4. How it connects to their existing skills
5. Brief motivation

Be specific with numbers. Use 1-2 emojis.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("Gap insights generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: `${skillName} is a valuable skill to learn!`,
    };
  }
}
