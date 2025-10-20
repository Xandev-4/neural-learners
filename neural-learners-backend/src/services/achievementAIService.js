import apiKeyManager from "./apiKeyManager.js";

function getAIModel() {
  const modelData = apiKeyManager.getModel();
  if (modelData) {
    return { model: modelData.model, keyIndex: modelData.keyIndex };
  }
  return null;
}

console.log("✅ Achievement AI Service linked to API Key Manager");

// Generate personalized achievement insights
export async function generateAchievementInsights({
  userName,
  achievements,
  recentBadges,
  nextGoals,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return {
      success: false,
      message: `Amazing progress, ${userName}! Keep pushing towards your goals! 🚀`,
    };
  }

  try {
    const prompt = `You are an encouraging achievement coach analyzing a student's progress.

Student: ${userName}
Level: ${achievements.level}
Total Points: ${achievements.totalPoints}
Current Streak: ${achievements.currentStreak} days
Badges Earned: ${achievements.badges.length}
Recent Badges: ${recentBadges.map((b) => b.name).join(", ")}
Courses Completed: ${achievements.totalCoursesCompleted}
Skills Mastered: ${achievements.totalSkillsMastered}

Next Goals: ${nextGoals.join(", ")}

Generate an encouraging, personalized insight message (max 100 words) that:
1. Celebrates recent achievements
2. Highlights impressive stats
3. Suggests SPECIFIC next step
4. Motivates them

Be warm and specific. Use 1-2 emojis. Be concise.`;

    const result = await aiModel.model.generateContent(prompt);
    const message = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message,
    };
  } catch (error) {
    console.error("Achievement insight generation failed:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: `Great work, ${userName}! You're on fire! 🔥`,
    };
  }
}

// Generate badge unlock celebration
export async function generateBadgeCelebration({
  userName,
  badge,
  totalBadges,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    return `🎉 Congratulations, ${userName}! You've unlocked the "${badge.name}" badge!`;
  }

  try {
    const prompt = `Generate a SHORT, personalized celebration message for unlocking a badge:

Student: ${userName}
Badge: ${badge.name}
Description: ${badge.description}
Total Badges: ${totalBadges}
Points Earned: ${badge.points}

Create an exciting 2-sentence celebration (max 50 words):
1. Congratulate specifically for THIS achievement
2. Encourage next step

Use 2-3 emojis. Be energetic and specific!`;

    const result = await aiModel.model.generateContent(prompt);
    const message = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return message;
  } catch (error) {
    console.error("Badge celebration generation failed:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return `🎉 Awesome! You unlocked "${badge.name}"! Keep it up!`;
  }
}

// Predict milestone completion
export async function predictMilestoneCompletion({
  userName,
  milestone,
  currentProgress,
  dailyAverage,
}) {
  const aiModel = getAIModel();

  const remaining = milestone.total - currentProgress;
  const daysEstimate = Math.ceil(remaining / (dailyAverage || 1));

  if (!aiModel) {
    return {
      success: false,
      estimatedDays: daysEstimate,
      message: `At your current pace, you'll complete "${milestone.name}" in about ${daysEstimate} days!`,
    };
  }

  try {
    const prompt = `You are a progress predictor analyzing learning patterns.

Student: ${userName}
Milestone: ${milestone.name}
Current Progress: ${currentProgress}/${milestone.total}
Daily Average: ${dailyAverage.toFixed(1)}

Predict completion timeline (max 80 words):
1. Estimated days to completion
2. What they need to do
3. ONE tip to accelerate
4. Encouraging message

Be specific and actionable. Use 1-2 emojis.`;

    const result = await aiModel.model.generateContent(prompt);
    const message = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      estimatedDays: daysEstimate,
      message,
    };
  } catch (error) {
    console.error("Milestone prediction failed:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      estimatedDays: daysEstimate,
      message: `Keep going! You're ${Math.round((currentProgress / milestone.total) * 100)}% there! 🎯`,
    };
  }
}

// Suggest next achievements to pursue
export async function suggestNextAchievements({
  userName,
  userStats,
  availableBadges,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    // Simple fallback - closest to completion
    const suggestions = availableBadges
      .filter((b) => b.progress !== undefined)
      .sort((a, b) => b.progress / b.total - a.progress / a.total)
      .slice(0, 3);

    return {
      success: false,
      suggestions: suggestions.map((b) => ({
        badge: b,
        reason: `You're ${Math.round((b.progress / b.total) * 100)}% complete!`,
      })),
    };
  }

  try {
    const badgeList = availableBadges
      .map(
        (b) =>
          `${b.name}: ${b.description} (${b.progress || 0}/${b.total || 100})`,
      )
      .join("\n");

    const prompt = `Analyze which achievements this student should pursue next:

Student: ${userName}
Current Stats:
- Level: ${userStats.level}
- Courses: ${userStats.totalCoursesCompleted}
- Skills: ${userStats.totalSkillsMastered}
- Interviews: ${userStats.totalInterviewsCompleted}

Available Badges:
${badgeList}

Recommend TOP 3 badges to pursue and explain WHY (max 120 words).
Consider:
1. How close they are to completion
2. Impact on career goals
3. Skill synergies

Format:
Badge 1: [name] - [reason]
Badge 2: [name] - [reason]
Badge 3: [name] - [reason]

Be specific and actionable.`;

    const result = await aiModel.model.generateContent(prompt);
    const message = result.response.text().trim();

    apiKeyManager.reportSuccess(aiModel.keyIndex);

    return {
      success: true,
      message,
    };
  } catch (error) {
    console.error("Achievement suggestion failed:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      success: false,
      message: "Focus on your closest badges - you're almost there!",
    };
  }
}

export default {
  generateAchievementInsights,
  generateBadgeCelebration,
  predictMilestoneCompletion,
  suggestNextAchievements,
};
