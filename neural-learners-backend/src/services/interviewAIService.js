import apiKeyManager from "./apiKeyManager.js";

// Helper to call AI with automatic key rotation
async function callAIWithRetry(promptFn, maxRetries = 4) {
  let lastError = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const modelData = apiKeyManager.getModel();

    if (!modelData) {
      console.warn("⚠️ No API keys available");
      return null;
    }

    try {
      console.log(
        `🤖 Using API Key #${modelData.keyIndex} (attempt ${attempt + 1}/${maxRetries})`,
      );
      const result = await promptFn(modelData.model);
      apiKeyManager.reportSuccess(modelData.keyIndex);
      return result;
    } catch (error) {
      lastError = error;
      console.error(
        `❌ AI call failed with Key #${modelData.keyIndex}:`,
        error.message,
      );

      const rotated = apiKeyManager.reportFailure(modelData.keyIndex, error);

      if (!rotated && attempt < maxRetries - 1) {
        // Wait a bit before retry
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  console.error(`❌ All ${maxRetries} API keys exhausted or failed`);
  return null;
}

// ============================================
// GENERATE INTERVIEW QUESTIONS
// ============================================
export async function generateInterviewQuestions(config) {
  const { type, difficulty, targetJob, userSkills, count = 10 } = config;

  const result = await callAIWithRetry(async (model) => {
    const prompt = `Generate ${count} ${difficulty} ${type} interview questions for:

Job Title: ${targetJob?.title || "Software Developer"}
Company: ${targetJob?.company || "Tech Company"}
Required Skills: ${targetJob?.requiredSkills?.join(", ") || "Programming, Problem Solving"}
User's Skills: ${userSkills?.map((s) => s.name).join(", ") || "Not specified"}

Interview Type: ${type}
Difficulty: ${difficulty}

Requirements:
1. Questions should be realistic and relevant to the job
2. For technical: Include coding problems, system design, or technical concepts
3. For behavioral: Use STAR method format
4. For mixed: Combine both types
5. Match the difficulty level appropriately
6. Consider user's skill level

Return JSON array with this format:
[
  {
    "question": "Question text here",
    "category": "technical" or "behavioral" or "problem-solving",
    "difficulty": "easy" or "medium" or "hard",
    "expectedAnswer": "Brief ideal answer outline",
    "evaluationCriteria": ["criterion1", "criterion2"]
  }
]

Return ONLY valid JSON, no markdown or explanations.`;

    const aiResult = await model.generateContent(prompt);
    let response = aiResult.response.text().trim();

    response = response.replace(/``````/g, "").trim();
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    return JSON.parse(jsonMatch[0]);
  });

  if (result) {
    console.log(`✅ Generated ${result.length} interview questions with AI`);
    return result;
  }

  console.warn("⚠️ AI not available, using fallback questions");
  return generateFallbackQuestions(type, difficulty, count);
}

function generateFallbackQuestions(type, difficulty, count) {
  const technicalQuestions = [
    {
      question:
        "Explain the difference between var, let, and const in JavaScript.",
      category: "technical",
      difficulty: "easy",
      expectedAnswer:
        "var is function-scoped, let and const are block-scoped. const cannot be reassigned.",
    },
    {
      question: "What is a closure in JavaScript? Provide an example.",
      category: "technical",
      difficulty: "medium",
      expectedAnswer:
        "A closure is a function that has access to variables from its outer scope.",
    },
    {
      question: "Design a URL shortener service. Explain your approach.",
      category: "problem-solving",
      difficulty: "hard",
      expectedAnswer:
        "Discuss database schema, hash generation, scaling, caching.",
    },
  ];

  const behavioralQuestions = [
    {
      question:
        "Tell me about a time when you faced a challenging bug. How did you solve it?",
      category: "behavioral",
      difficulty: "easy",
      expectedAnswer:
        "Use STAR method to describe situation, task, action, result.",
    },
    {
      question:
        "Describe a situation where you had to work with a difficult team member.",
      category: "behavioral",
      difficulty: "medium",
      expectedAnswer: "Focus on communication, empathy, and resolution.",
    },
    {
      question: "Tell me about a project you led from start to finish.",
      category: "behavioral",
      difficulty: "hard",
      expectedAnswer:
        "Demonstrate leadership, planning, execution, and results.",
    },
  ];

  const questions =
    type === "technical"
      ? technicalQuestions
      : type === "behavioral"
        ? behavioralQuestions
        : [
            ...technicalQuestions.slice(0, 3),
            ...behavioralQuestions.slice(0, 3),
          ];

  return questions.slice(0, count);
}

// ============================================
// EVALUATE USER ANSWER
// ============================================
export async function evaluateAnswer(question, userAnswer, expectedAnswer) {
  const result = await callAIWithRetry(async (model) => {
    const prompt = `Evaluate this interview answer:

Question: ${question}
Expected Answer: ${expectedAnswer}
User's Answer: ${userAnswer}

Provide honest evaluation with:
1. Score (0-10) - Be strict! "No idea" should get 0-2
2. Feedback (2-3 sentences)
3. What was good
4. What could be improved

Return JSON:
{
  "score": 8,
  "feedback": "Good explanation with practical example...",
  "strengths": ["Clear explanation", "Good example"],
  "improvements": ["Could mention edge cases", "Add more detail on X"]
}

Return ONLY valid JSON.`;

    const aiResult = await model.generateContent(prompt);
    let response = aiResult.response.text().trim();

    response = response.replace(/``````/g, "").trim();
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    return JSON.parse(jsonMatch[0]);
  });

  if (result) {
    console.log(`✅ Evaluated answer with AI: ${result.score}/10`);
    return result;
  }

  return generateFallbackEvaluation(userAnswer);
}

function generateFallbackEvaluation(userAnswer) {
  const wordCount = userAnswer.split(" ").length;
  const hasExample = userAnswer.toLowerCase().includes("example");

  let score = 5;
  if (wordCount > 50) score += 1;
  if (wordCount > 100) score += 1;
  if (hasExample) score += 1;

  return {
    score: Math.min(score, 10),
    feedback:
      "Your answer demonstrates understanding. Consider adding more specific examples.",
    strengths: ["Answered the question"],
    improvements: ["Add more technical details", "Provide specific examples"],
  };
}

// ============================================
// GENERATE OVERALL FEEDBACK
// ============================================
export async function generateOverallFeedback(interview) {
  const result = await callAIWithRetry(async (model) => {
    const avgScore =
      interview.questions.reduce((sum, q) => sum + q.score, 0) /
      interview.questions.length;

    const prompt = `Generate overall interview feedback:

Interview Type: ${interview.type}
Difficulty: ${interview.difficulty}
Average Score: ${avgScore.toFixed(1)}/10

Provide:
1. Overall performance summary (2-3 sentences)
2. Top 3 strengths
3. Top 3 areas for improvement

Return JSON:
{
  "summary": "Overall performance summary...",
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["area1", "area2", "area3"]
}

Return ONLY valid JSON.`;

    const aiResult = await model.generateContent(prompt);
    let response = aiResult.response.text().trim();

    response = response.replace(/``````/g, "").trim();
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");

    return JSON.parse(jsonMatch[0]);
  });

  if (result) return result;

  return generateFallbackOverallFeedback(interview);
}

function generateFallbackOverallFeedback(interview) {
  const avgScore =
    interview.questions.reduce((sum, q) => sum + (q.score || 0), 0) /
    interview.questions.length;
  const percentage = (avgScore / 10) * 100;

  let summary = "";
  if (percentage >= 80) {
    summary = "Excellent performance! You demonstrated strong understanding.";
  } else if (percentage >= 60) {
    summary =
      "Good performance overall. With refinement, you'll be interview-ready.";
  } else {
    summary =
      "You showed potential, but there's room for improvement. Keep practicing!";
  }

  return {
    summary,
    strengths: [
      "Answered all questions",
      "Clear communication",
      "Showed enthusiasm",
    ],
    improvements: [
      "Provide more examples",
      "Structure answers better",
      "Practice core concepts",
    ],
  };
}

export default {
  generateInterviewQuestions,
  evaluateAnswer,
  generateOverallFeedback,
};
