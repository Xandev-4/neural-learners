import apiKeyManager from "./apiKeyManager.js";

// Get shared AI model with rotation
function getAIModel() {
  const modelData = apiKeyManager.getModel();
  if (modelData) {
    return { model: modelData.model, keyIndex: modelData.keyIndex };
  }
  return null;
}

console.log("✅ AI Course Generator linked to API Key Manager");

// Generate complete course structure with chapters
export async function generateCourseOutline({
  name,
  description,
  category,
  difficulty,
  chapters,
  includeVideo,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    console.warn("⚠️  No AI keys available for course outline");
    return generateFallbackOutline({ name, chapters });
  }

  try {
    const prompt = `
You are an expert curriculum designer. Create a comprehensive course outline.

Course Name: ${name}
Description: ${description || "Not provided"}
Category: ${category}
Difficulty: ${difficulty}
Number of Chapters: ${chapters}
Include Videos: ${includeVideo ? "Yes" : "No"}

Generate a JSON response with this EXACT structure:
{
  "courseOutline": {
    "title": "Course title",
    "description": "Comprehensive description (2-3 sentences)",
    "skillsCovered": ["skill1", "skill2", "skill3"],
    "prerequisites": ["prereq1", "prereq2"],
    "chapters": [
      {
        "title": "Chapter title",
        "description": "What students will learn",
        "order": 1,
        "topics": ["topic1", "topic2", "topic3"],
        "duration": "30 minutes"
      }
    ]
  }
}

Make it practical and actionable. Each chapter should build on the previous one.
Return ONLY valid JSON, no additional text.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from AI response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      apiKeyManager.reportSuccess(aiModel.keyIndex);
      return parsed.courseOutline;
    }

    throw new Error("Invalid JSON response from AI");
  } catch (error) {
    console.error("Course outline generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return generateFallbackOutline({ name, chapters });
  }
}

// Generate detailed markdown content for a single chapter
export async function generateChapterContent({
  courseName,
  chapterTitle,
  chapterDescription,
  difficulty,
}) {
  const aiModel = getAIModel();

  if (!aiModel) {
    console.warn("⚠️  No AI keys available for chapter content");
    return {
      content: `# ${chapterTitle}\n\nThis is a placeholder chapter. AI content generation is not available.`,
    };
  }

  try {
    const prompt = `
You are an expert instructor teaching "${courseName}".

Chapter: ${chapterTitle}
Description: ${chapterDescription}
Difficulty: ${difficulty}

Write comprehensive chapter content (500-800 words) in PERFECT MARKDOWN format.

CRITICAL FORMATTING RULES:
1. Use ## for main headings (not #)
2. Use ### for subheadings
3. Wrap ALL code in triple backticks with language name:
   \`\`\`javascript
   const example = "code here";
   \`\`\`
4. Use **bold** for important terms
5. Use bullet points with - or *
6. Use numbered lists with 1., 2., 3.
7. Use > for important notes/tips
8. Use inline code with single backticks: \`variable\`

REQUIRED STRUCTURE:
## Introduction
Brief engaging intro (2-3 sentences)

## Key Concepts
Explain 3-4 main concepts clearly

### Concept 1: [Name]
Explanation with example

### Concept 2: [Name]
Explanation with example

## Code Example
\`\`\`[language]
// Working, well-commented code example
\`\`\`

Explanation of what the code does

## Practical Application
Real-world use case (2-3 sentences)

## Important Points to Remember
- Key point 1
- Key point 2
- Key point 3

> **Tip:** A helpful tip or best practice

## What's Next
Brief preview of next topic (1-2 sentences)

BE SPECIFIC. Use actual code examples. Make it practical and actionable.
Return ONLY the markdown content, no preamble.
`;

    const result = await aiModel.model.generateContent(prompt);
    const response = await result.response;
    const content = response.text();

    apiKeyManager.reportSuccess(aiModel.keyIndex);
    return { content: content.trim() };
  } catch (error) {
    console.error("Chapter content generation error:", error);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }
    return {
      content: `# ${chapterTitle}\n\nLearn about ${chapterTitle} in this comprehensive chapter.`,
    };
  }
}

// Use AI to intelligently extract skills from any course
export async function extractSkillsFromCourse(
  courseName,
  courseDescription,
  chapters,
) {
  const aiModel = getAIModel();

  if (!aiModel) {
    console.warn("⚠️  No AI keys available for skill extraction");
    const words = courseName
      .split(" ")
      .filter(
        (word) =>
          word.length > 3 &&
          ![
            "Learn",
            "Complete",
            "Guide",
            "Course",
            "Tutorial",
            "Master",
            "Beginner",
            "Advanced",
            "Introduction",
          ].includes(word),
      );
    return words.length > 0 ? [words[0]] : ["General"];
  }

  try {
    const prompt = `Analyze this course and extract 1-5 specific, technical skills that students will learn:

Course Name: ${courseName}
Description: ${courseDescription}
Number of Chapters: ${chapters}

Return ONLY a JSON array of skill names. Be specific - use technology names, not generic terms.

Examples:
- "Learn React and Node.js" → ["React", "Node.js", "JavaScript"]
- "Python for Data Science" → ["Python", "Data Science", "Pandas"]
- "Master Spring Boot" → ["Spring Boot", "Java"]

Return format: ["skill1", "skill2", "skill3"]

Return ONLY the JSON array, nothing else.`;

    const result = await aiModel.model.generateContent(prompt);
    const response = result.response.text().trim();

    console.log("🤖 AI Skills Response:", response);

    // Remove code block markers if present
    let cleanResponse = response
      .replace(/``` json/g, "")
      .replace(/```/g, "")
      .replace(/\n/g, " ")
      .trim();

    const skills = JSON.parse(cleanResponse);

    if (Array.isArray(skills) && skills.length > 0) {
      console.log("✅ Extracted skills:", skills);
      apiKeyManager.reportSuccess(aiModel.keyIndex);
      return skills;
    }

    throw new Error("Invalid AI response - not an array");
  } catch (error) {
    console.error("❌ AI skill extraction failed:", error.message);
    if (aiModel) {
      apiKeyManager.reportFailure(aiModel.keyIndex, error);
    }

    const words = courseName
      .split(" ")
      .filter(
        (word) =>
          word.length > 3 &&
          ![
            "Learn",
            "Complete",
            "Guide",
            "Course",
            "Tutorial",
            "Master",
            "Beginner",
            "Advanced",
            "Introduction",
          ].includes(word),
      );

    return words.length > 0 ? [words[0]] : ["General"];
  }
}

// Search YouTube for relevant tutorial videos
export async function searchYouTubeVideos(query, maxResults = 1) {
  const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

  if (!YOUTUBE_API_KEY) {
    console.warn("⚠️  YouTube API key not configured - videos will be skipped");
    return [];
  }

  try {
    // Make query more specific for better results
    const searchQuery = encodeURIComponent(`${query} tutorial programming`);
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${searchQuery}&maxResults=${maxResults}&type=video&videoDuration=medium&relevanceLanguage=en&key=${YOUTUBE_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.items && data.items.length > 0) {
      return data.items.map((item) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        thumbnail: item.snippet.thumbnails.medium.url,
        channelTitle: item.snippet.channelTitle,
      }));
    }

    return [];
  } catch (error) {
    console.error("YouTube search error:", error);
    return [];
  }
}

// Generate basic course outline if AI fails
function generateFallbackOutline({ name, chapters }) {
  const chapterList = [];

  for (let i = 1; i <= chapters; i++) {
    chapterList.push({
      title: `Chapter ${i}: Introduction to ${name}`,
      description: `Learn the fundamentals in this chapter`,
      order: i,
      topics: ["Core concepts", "Practical examples", "Best practices"],
      duration: "30 minutes",
    });
  }

  return {
    title: name,
    description: `A comprehensive course on ${name}`,
    skillsCovered: [name],
    prerequisites: ["Basic knowledge"],
    chapters: chapterList,
  };
}
