import mongoose from "mongoose";
import dotenv from "dotenv";
import LearningPath from "../models/LearningPath.js";

dotenv.config();

// ========================================
// SEED LEARNING PATHS
// Purpose: Pre-populate database with 4 learning paths
// Run once: node src/scripts/seedLearningPaths.js
// ========================================

const learningPaths = [
  // ========================================
  // FRONTEND DEVELOPER PATH
  // ========================================
  {
    name: "Frontend Developer Path",
    subtitle: "Master modern web development",
    description:
      "Learn to build beautiful, responsive web applications with React and modern frontend tools.",
    icon: "🎨",
    category: "Software Development",
    difficulty: "Intermediate",
    duration: "6 months",
    prerequisites: ["HTML", "CSS", "JavaScript basics"],
    careerOutcomes: ["Frontend Developer", "React Developer", "UI Developer"],

    skills: [
      { name: "HTML/CSS Advanced", level: "core" },
      { name: "JavaScript ES6+", level: "core" },
      { name: "React", level: "core" },
      { name: "TypeScript", level: "core" },
      { name: "Next.js", level: "advanced" },
      { name: "Tailwind CSS", level: "core" },
      { name: "State Management", level: "advanced" },
      { name: "Testing (Jest/RTL)", level: "advanced" },
    ],

    milestones: [
      {
        title: "Foundation",
        description: "Master HTML5, CSS3, and JavaScript fundamentals",
        order: 1,
        skills: ["HTML5", "CSS3", "JavaScript"],
        duration: "4 weeks",
        prerequisites: [],
      },
      {
        title: "React Fundamentals",
        description: "Learn React components, hooks, and state management",
        order: 2,
        skills: ["React", "Components", "Hooks", "Props"],
        duration: "6 weeks",
        prerequisites: [1],
      },
      {
        title: "Advanced React",
        description: "Deep dive into Context API, routing, and performance",
        order: 3,
        skills: ["Context API", "React Router", "Performance"],
        duration: "4 weeks",
        prerequisites: [2],
      },
      {
        title: "TypeScript",
        description: "Add type safety to your React applications",
        order: 4,
        skills: ["TypeScript", "Type Safety", "Interfaces"],
        duration: "3 weeks",
        prerequisites: [3],
      },
      {
        title: "Full Stack Integration",
        description: "Build full-stack apps with Next.js",
        order: 5,
        skills: ["Next.js", "API Routes", "SSR"],
        duration: "6 weeks",
        prerequisites: [4],
      },
      {
        title: "Production Ready",
        description: "Testing, optimization, and deployment",
        order: 6,
        skills: ["Testing", "Deployment", "Optimization"],
        duration: "3 weeks",
        prerequisites: [5],
      },
    ],

    metrics: {
      studentsEnrolled: 12450,
      completionRate: 78,
      averageRating: 4.8,
      estimatedSalaryMin: 75000,
      estimatedSalaryMax: 95000,
    },

    color: "from-blue-500 to-cyan-500",
    borderColor: "border-blue-500",
    isPublished: true,
  },

  // ========================================
  // BACKEND DEVELOPER PATH
  // ========================================
  {
    name: "Backend Developer Path",
    subtitle: "Build scalable server applications",
    description:
      "Master server-side development, databases, APIs, and cloud infrastructure.",
    icon: "⚙️",
    category: "Software Development",
    difficulty: "Advanced",
    duration: "8 months",
    prerequisites: ["Programming fundamentals", "Basic web concepts"],
    careerOutcomes: ["Backend Developer", "API Developer", "DevOps Engineer"],

    skills: [
      { name: "Node.js", level: "core" },
      { name: "Express.js", level: "core" },
      { name: "Python", level: "core" },
      { name: "SQL & Databases", level: "core" },
      { name: "MongoDB", level: "core" },
      { name: "REST APIs", level: "core" },
      { name: "Authentication", level: "advanced" },
      { name: "Docker", level: "advanced" },
      { name: "AWS Basics", level: "advanced" },
    ],

    milestones: [
      {
        title: "Server Fundamentals",
        description: "Learn Node.js and Express basics",
        order: 1,
        skills: ["Node.js", "Express", "HTTP"],
        duration: "5 weeks",
        prerequisites: [],
      },
      {
        title: "Databases",
        description: "Master SQL and NoSQL databases",
        order: 2,
        skills: ["SQL", "MongoDB", "Queries"],
        duration: "6 weeks",
        prerequisites: [1],
      },
      {
        title: "API Development",
        description: "Build REST and GraphQL APIs",
        order: 3,
        skills: ["REST", "GraphQL", "Authentication"],
        duration: "6 weeks",
        prerequisites: [2],
      },
      {
        title: "Python Backend",
        description: "Learn Python for backend development",
        order: 4,
        skills: ["Python", "Django/Flask", "APIs"],
        duration: "6 weeks",
        prerequisites: [3],
      },
      {
        title: "DevOps Basics",
        description: "Deployment and containerization",
        order: 5,
        skills: ["Docker", "CI/CD", "AWS"],
        duration: "5 weeks",
        prerequisites: [4],
      },
      {
        title: "Production & Scale",
        description: "Performance, security, and scaling",
        order: 6,
        skills: ["Performance", "Security", "Deployment"],
        duration: "4 weeks",
        prerequisites: [5],
      },
    ],

    metrics: {
      studentsEnrolled: 9800,
      completionRate: 72,
      averageRating: 4.7,
      estimatedSalaryMin: 80000,
      estimatedSalaryMax: 110000,
    },

    color: "from-green-500 to-emerald-500",
    borderColor: "border-green-500",
    isPublished: true,
  },

  // ========================================
  // FULL STACK DEVELOPER PATH
  // ========================================
  {
    name: "Full Stack Developer Path",
    subtitle: "Complete end-to-end development",
    description:
      "Become a complete developer with both frontend and backend expertise.",
    icon: "🚀",
    category: "Software Development",
    difficulty: "Advanced",
    duration: "12 months",
    prerequisites: ["Web development basics", "Programming fundamentals"],
    careerOutcomes: ["Full Stack Developer", "Software Engineer", "Tech Lead"],

    skills: [
      { name: "React", level: "core" },
      { name: "Node.js", level: "core" },
      { name: "TypeScript", level: "core" },
      { name: "MongoDB", level: "core" },
      { name: "PostgreSQL", level: "core" },
      { name: "REST APIs", level: "core" },
      { name: "Next.js", level: "advanced" },
      { name: "AWS", level: "advanced" },
      { name: "Docker & K8s", level: "advanced" },
      { name: "System Design", level: "advanced" },
    ],

    milestones: [
      {
        title: "Web Fundamentals",
        description: "HTML, CSS, and JavaScript mastery",
        order: 1,
        skills: ["HTML", "CSS", "JavaScript"],
        duration: "6 weeks",
        prerequisites: [],
      },
      {
        title: "Frontend Mastery",
        description: "React and modern frontend",
        order: 2,
        skills: ["React", "State", "Routing"],
        duration: "8 weeks",
        prerequisites: [1],
      },
      {
        title: "Backend Development",
        description: "Node.js and Express APIs",
        order: 3,
        skills: ["Node.js", "Express", "APIs"],
        duration: "8 weeks",
        prerequisites: [2],
      },
      {
        title: "Database & Auth",
        description: "Database design and authentication",
        order: 4,
        skills: ["MongoDB", "SQL", "JWT"],
        duration: "6 weeks",
        prerequisites: [3],
      },
      {
        title: "Full Stack Integration",
        description: "Build complete applications",
        order: 5,
        skills: ["Next.js", "Full Stack Apps"],
        duration: "8 weeks",
        prerequisites: [4],
      },
      {
        title: "DevOps & Cloud",
        description: "Deployment and infrastructure",
        order: 6,
        skills: ["Docker", "AWS", "CI/CD"],
        duration: "6 weeks",
        prerequisites: [5],
      },
      {
        title: "Advanced Concepts",
        description: "System design and architecture",
        order: 7,
        skills: ["System Design", "Microservices", "Performance"],
        duration: "8 weeks",
        prerequisites: [6],
      },
    ],

    metrics: {
      studentsEnrolled: 15600,
      completionRate: 65,
      averageRating: 4.9,
      estimatedSalaryMin: 90000,
      estimatedSalaryMax: 120000,
    },

    color: "from-purple-500 to-pink-500",
    borderColor: "border-purple-500",
    isPublished: true,
  },

  // ========================================
  // DATA SCIENCE PATH
  // ========================================
  {
    name: "Data Science Path",
    subtitle: "Analyze data and build ML models",
    description:
      "Learn data analysis, machine learning, and AI to extract insights from data.",
    icon: "📊",
    category: "Data Science",
    difficulty: "Advanced",
    duration: "10 months",
    prerequisites: ["Python basics", "Math fundamentals"],
    careerOutcomes: ["Data Scientist", "ML Engineer", "Data Analyst"],

    skills: [
      { name: "Python", level: "core" },
      { name: "NumPy & Pandas", level: "core" },
      { name: "Data Visualization", level: "core" },
      { name: "Statistics", level: "core" },
      { name: "Machine Learning", level: "advanced" },
      { name: "Deep Learning", level: "advanced" },
      { name: "SQL", level: "core" },
      { name: "TensorFlow/PyTorch", level: "advanced" },
    ],

    milestones: [
      {
        title: "Python for Data Science",
        description: "Python programming and data libraries",
        order: 1,
        skills: ["Python", "NumPy", "Pandas"],
        duration: "6 weeks",
        prerequisites: [],
      },
      {
        title: "Data Analysis",
        description: "EDA, visualization, and statistics",
        order: 2,
        skills: ["EDA", "Visualization", "Statistics"],
        duration: "6 weeks",
        prerequisites: [1],
      },
      {
        title: "Machine Learning",
        description: "Supervised and unsupervised learning",
        order: 3,
        skills: ["Supervised", "Unsupervised", "Algorithms"],
        duration: "8 weeks",
        prerequisites: [2],
      },
      {
        title: "Deep Learning",
        description: "Neural networks and frameworks",
        order: 4,
        skills: ["Neural Networks", "CNN", "RNN"],
        duration: "8 weeks",
        prerequisites: [3],
      },
      {
        title: "Production ML",
        description: "Deploy and monitor ML models",
        order: 5,
        skills: ["MLOps", "Deployment", "Monitoring"],
        duration: "6 weeks",
        prerequisites: [4],
      },
    ],

    metrics: {
      studentsEnrolled: 8900,
      completionRate: 68,
      averageRating: 4.6,
      estimatedSalaryMin: 95000,
      estimatedSalaryMax: 130000,
    },

    color: "from-orange-500 to-red-500",
    borderColor: "border-orange-500",
    isPublished: true,
  },
];

// ========================================
// SEED FUNCTION
// ========================================
async function seedLearningPaths() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing learning paths
    await LearningPath.deleteMany({});
    console.log("🗑️  Cleared existing learning paths");

    // Insert new learning paths
    const paths = await LearningPath.insertMany(learningPaths);
    console.log(`✅ Inserted ${paths.length} learning paths:`);
    paths.forEach((path) => {
      console.log(`   - ${path.name} (${path.milestones.length} milestones)`);
    });

    console.log("\n🎉 Learning paths seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// Run the seed function
seedLearningPaths();
