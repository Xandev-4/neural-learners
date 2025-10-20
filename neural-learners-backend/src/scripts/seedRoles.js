import mongoose from "mongoose";
import dotenv from "dotenv";
import RoleTemplate from "../models/RoleTemplate.js";

dotenv.config();

// ========================================
// SEED ROLE TEMPLATES
// Purpose: Pre-populate database with common job roles
// Run once: node src/scripts/seedRoles.js
// ========================================

const roleTemplates = [
  // ========================================
  // FULL STACK DEVELOPER
  // ========================================
  {
    name: "Full Stack Developer",
    category: "Software Development",
    description:
      "Build complete web applications from frontend to backend with modern technologies.",
    requiredSkills: [
      { skillName: "JavaScript", minLevel: 90, priority: "high" },
      { skillName: "HTML/CSS", minLevel: 85, priority: "high" },
      { skillName: "React", minLevel: 85, priority: "high" },
      { skillName: "Node.js", minLevel: 80, priority: "high" },
      { skillName: "Git", minLevel: 75, priority: "medium" },
      { skillName: "Python", minLevel: 70, priority: "high" },
      { skillName: "Docker", minLevel: 60, priority: "high" },
      { skillName: "AWS", minLevel: 65, priority: "medium" },
      { skillName: "PostgreSQL", minLevel: 65, priority: "medium" },
      { skillName: "TypeScript", minLevel: 70, priority: "medium" },
      { skillName: "System Design", minLevel: 75, priority: "high" },
    ],
    insights: {
      avgSalaryMin: 85000,
      avgSalaryMax: 105000,
      totalJobsAvailable: 2340,
      estimatedTimeToReady: "4-6 months",
      topCompaniesHiring: ["Google", "Microsoft", "Amazon", "Meta", "Netflix"],
      demandLevel: "Very High",
    },
  },

  // ========================================
  // FRONTEND DEVELOPER
  // ========================================
  {
    name: "Frontend Developer",
    category: "Software Development",
    description:
      "Create beautiful, responsive user interfaces with modern JavaScript frameworks.",
    requiredSkills: [
      { skillName: "JavaScript", minLevel: 95, priority: "high" },
      { skillName: "HTML/CSS", minLevel: 95, priority: "high" },
      { skillName: "React", minLevel: 90, priority: "high" },
      { skillName: "TypeScript", minLevel: 80, priority: "high" },
      { skillName: "Git", minLevel: 80, priority: "medium" },
      { skillName: "Responsive Design", minLevel: 85, priority: "high" },
      { skillName: "REST APIs", minLevel: 70, priority: "medium" },
      { skillName: "Testing", minLevel: 65, priority: "medium" },
    ],
    insights: {
      avgSalaryMin: 75000,
      avgSalaryMax: 95000,
      totalJobsAvailable: 1850,
      estimatedTimeToReady: "3-5 months",
      topCompaniesHiring: ["Meta", "Netflix", "Airbnb", "Spotify", "Uber"],
      demandLevel: "Very High",
    },
  },

  // ========================================
  // BACKEND DEVELOPER
  // ========================================
  {
    name: "Backend Developer",
    category: "Software Development",
    description: "Design and build scalable server-side applications and APIs.",
    requiredSkills: [
      { skillName: "Node.js", minLevel: 90, priority: "high" },
      { skillName: "Python", minLevel: 85, priority: "high" },
      { skillName: "PostgreSQL", minLevel: 80, priority: "high" },
      { skillName: "MongoDB", minLevel: 75, priority: "medium" },
      { skillName: "REST APIs", minLevel: 90, priority: "high" },
      { skillName: "Docker", minLevel: 75, priority: "high" },
      { skillName: "Git", minLevel: 80, priority: "medium" },
      { skillName: "AWS", minLevel: 70, priority: "high" },
      { skillName: "System Design", minLevel: 80, priority: "high" },
    ],
    insights: {
      avgSalaryMin: 90000,
      avgSalaryMax: 110000,
      totalJobsAvailable: 1980,
      estimatedTimeToReady: "4-6 months",
      topCompaniesHiring: [
        "Amazon",
        "Google",
        "Microsoft",
        "Stripe",
        "Coinbase",
      ],
      demandLevel: "Very High",
    },
  },

  // ========================================
  // DEVOPS ENGINEER
  // ========================================
  {
    name: "DevOps Engineer",
    category: "DevOps",
    description:
      "Automate deployment pipelines and manage cloud infrastructure.",
    requiredSkills: [
      { skillName: "Docker", minLevel: 90, priority: "high" },
      { skillName: "AWS", minLevel: 85, priority: "high" },
      { skillName: "Git", minLevel: 85, priority: "high" },
      { skillName: "Linux", minLevel: 85, priority: "high" },
      { skillName: "Kubernetes", minLevel: 80, priority: "high" },
      { skillName: "CI/CD", minLevel: 85, priority: "high" },
      { skillName: "Python", minLevel: 70, priority: "medium" },
      { skillName: "Terraform", minLevel: 75, priority: "medium" },
    ],
    insights: {
      avgSalaryMin: 95000,
      avgSalaryMax: 120000,
      totalJobsAvailable: 1450,
      estimatedTimeToReady: "5-7 months",
      topCompaniesHiring: ["Amazon", "Google", "Netflix", "Uber", "Dropbox"],
      demandLevel: "Very High",
    },
  },

  // ========================================
  // DATA SCIENTIST
  // ========================================
  {
    name: "Data Scientist",
    category: "Data Science",
    description:
      "Analyze data and build machine learning models to solve business problems.",
    requiredSkills: [
      { skillName: "Python", minLevel: 95, priority: "high" },
      { skillName: "Machine Learning", minLevel: 85, priority: "high" },
      { skillName: "SQL", minLevel: 85, priority: "high" },
      { skillName: "Statistics", minLevel: 90, priority: "high" },
      { skillName: "Pandas", minLevel: 85, priority: "high" },
      { skillName: "NumPy", minLevel: 80, priority: "medium" },
      { skillName: "Data Visualization", minLevel: 75, priority: "medium" },
      { skillName: "TensorFlow", minLevel: 70, priority: "medium" },
    ],
    insights: {
      avgSalaryMin: 100000,
      avgSalaryMax: 130000,
      totalJobsAvailable: 1680,
      estimatedTimeToReady: "6-9 months",
      topCompaniesHiring: ["Google", "Meta", "Amazon", "Apple", "Microsoft"],
      demandLevel: "Very High",
    },
  },
];

// ========================================
// SEED FUNCTION
// ========================================
async function seedRoles() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing role templates
    await RoleTemplate.deleteMany({});
    console.log("🗑️  Cleared existing role templates");

    // Insert new role templates
    const roles = await RoleTemplate.insertMany(roleTemplates);
    console.log(`✅ Inserted ${roles.length} role templates:`);
    roles.forEach((role) => console.log(`   - ${role.name}`));

    console.log("\n🎉 Seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

// Run the seed function
seedRoles();
