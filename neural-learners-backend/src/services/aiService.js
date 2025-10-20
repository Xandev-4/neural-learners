// src/services/aiService.js
import apiKeyManager from "./apiKeyManager.js";

// Initialize Gemini with first available key from manager
let model = null;

const modelData = apiKeyManager.getModel();
if (modelData) {
  model = modelData.model;
  console.log(
    `✅ Gemini AI (Learning) initialized with API Key #${modelData.keyIndex}`,
  );
} else {
  console.warn("⚠️  No Gemini API keys available for learning system");
}

// Generate milestone completion advice
export async function generateMilestoneAdvice({
  userName,
  pathName,
  completedMilestone,
  nextMilestone,
  userSkills,
  overallProgress,
  learningPace,
}) {
  if (!model) {
    return {
      success: false,
      message: `🎉 Congratulations on completing "${completedMilestone.title}"! You're making great progress. Keep up the excellent work!`,
      error: "AI not available",
    };
  }

  try {
    const prompt = `
You are a friendly, encouraging career mentor for a student learning programming.

Student: ${userName}
Learning Path: ${pathName}
Just Completed: "${completedMilestone.title}" milestone
Next Milestone: ${nextMilestone ? `"${nextMilestone.title}"` : "None (Path Complete!)"}
Overall Progress: ${overallProgress}%
Learning Pace: ${learningPace}
Student's Current Skills: ${userSkills.map((s) => `${s.name} (${s.level}%)`).join(", ")}

Skills learned in this milestone: ${completedMilestone.skills.join(", ")}

Generate a SHORT, personalized congratulations message and advice (max 150 words) that:
1. Celebrates their achievement
2. Mentions 1-2 specific concepts they just learned
3. Suggests ONE practical mini-project to solidify the concepts
4. Gives brief advice for the next milestone (if any)
5. Is encouraging and motivating

Use emojis sparingly. Be warm and supportive. Keep it concise.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      message: text.trim(),
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error("AI generation error:", error);

    return {
      success: false,
      message: `🎉 Congratulations on completing "${completedMilestone.title}"! You're making great progress. Keep up the excellent work!`,
      error: error.message,
    };
  }
}

// Generate welcome message on enrollment
export async function generateWelcomeMessage({
  userName,
  pathName,
  pathDescription,
  userSkills,
}) {
  if (!model) {
    return {
      success: false,
      message: `🎉 Welcome to ${pathName}! Excited to start this journey with you!`,
    };
  }

  try {
    const prompt = `
You are a friendly career mentor welcoming a new student.

Student: ${userName}
Just enrolled in: ${pathName}
Path description: ${pathDescription}
Student's current skills: ${userSkills.map((s) => s.name).join(", ")}

Generate a SHORT welcome message (max 100 words) that:
1. Welcomes them warmly
2. Explains why this path is great for them
3. Gives ONE key tip for success
4. Is encouraging

Keep it brief and friendly. Use 1-2 emojis.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      message: text.trim(),
    };
  } catch (error) {
    console.error("AI generation error:", error);
    return {
      success: false,
      message: `🎉 Welcome to ${pathName}! Excited to start this journey with you!`,
    };
  }
}

// Analyze learning pace
export function analyzeLearningPace(milestonesDuration, timeElapsed) {
  const expectedWeeks = parseInt(milestonesDuration) || 4;
  const actualWeeks = Math.ceil(timeElapsed / (7 * 24 * 60 * 60 * 1000));

  const ratio = actualWeeks / expectedWeeks;

  if (ratio < 0.8) return "fast";
  if (ratio > 1.3) return "slow";
  return "medium";
}
