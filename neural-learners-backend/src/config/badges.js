// Badge definitions with unlock conditions
export const BADGE_DEFINITIONS = {
  // ========== LEARNING BADGES ==========
  FIRST_STEPS: {
    id: "first_steps",
    name: "First Steps",
    description: "Complete your first learning module",
    icon: "🎯",
    category: "learning",
    points: 50,
    rarity: "common",
    condition: (user, achievements) => achievements.totalCoursesCompleted >= 1,
  },
  SPEED_LEARNER: {
    id: "speed_learner",
    name: "Speed Learner",
    description: "Complete 5 modules in one day",
    icon: "⚡",
    category: "learning",
    points: 100,
    rarity: "rare",
    condition: null, // Manual trigger
  },
  KNOWLEDGE_SEEKER: {
    id: "knowledge_seeker",
    name: "Knowledge Seeker",
    description: "Complete 50 learning modules",
    icon: "📚",
    category: "learning",
    points: 200,
    rarity: "epic",
    condition: (user, achievements) => achievements.totalCoursesCompleted >= 50,
    progress: (achievements) => ({
      current: achievements.totalCoursesCompleted,
      total: 50,
    }),
  },
  MARATHON_LEARNER: {
    id: "marathon_learner",
    name: "Marathon Learner",
    description: "Study for 10+ hours",
    icon: "🏃",
    category: "learning",
    points: 150,
    rarity: "rare",
    condition: (user, achievements) => achievements.totalLearningHours >= 10,
    progress: (achievements) => ({
      current: achievements.totalLearningHours,
      total: 10,
    }),
  },

  // ========== SKILL BADGES ==========
  JAVASCRIPT_MASTER: {
    id: "javascript_master",
    name: "JavaScript Master",
    description: "Reach 90% proficiency in JavaScript",
    icon: "💛",
    category: "skills",
    points: 150,
    rarity: "rare",
    condition: null, // Check in controller with skills
  },
  FULL_STACK_DEV: {
    id: "full_stack_dev",
    name: "Full Stack Developer",
    description: "Master both frontend and backend skills",
    icon: "🎨",
    category: "skills",
    points: 300,
    rarity: "legendary",
    condition: null, // Check in controller
    progress: null, // Dynamic
  },
  SKILL_COLLECTOR: {
    id: "skill_collector",
    name: "Skill Collector",
    description: "Add 20 skills to your profile",
    icon: "🌟",
    category: "skills",
    points: 100,
    rarity: "common",
    condition: (user, achievements) => achievements.totalSkillsMastered >= 20,
    progress: (achievements) => ({
      current: achievements.totalSkillsMastered,
      total: 20,
    }),
  },

  // ========== CAREER BADGES ==========
  JOB_HUNTER: {
    id: "job_hunter",
    name: "Job Hunter",
    description: "Apply to your first job",
    icon: "💼",
    category: "career",
    points: 75,
    rarity: "common",
    condition: (user, achievements) => achievements.totalJobsApplied >= 1,
  },
  INTERVIEW_READY: {
    id: "interview_ready",
    name: "Interview Ready",
    description: "Complete 10 mock interviews",
    icon: "🎤",
    category: "career",
    points: 150,
    rarity: "rare",
    condition: (user, achievements) =>
      achievements.totalInterviewsCompleted >= 10,
    progress: (achievements) => ({
      current: achievements.totalInterviewsCompleted,
      total: 10,
    }),
  },
  RESUME_MASTER: {
    id: "resume_master",
    name: "Resume Master",
    description: "Create 5 tailored resumes",
    icon: "📄",
    category: "career",
    points: 100,
    rarity: "rare",
    condition: (user, achievements) => achievements.totalResumesCreated >= 5,
    progress: (achievements) => ({
      current: achievements.totalResumesCreated,
      total: 5,
    }),
  },

  // ========== STREAK BADGES ==========
  CONSISTENT_LEARNER: {
    id: "consistent_learner",
    name: "Consistent Learner",
    description: "Maintain a 7-day learning streak",
    icon: "🔥",
    category: "streak",
    points: 100,
    rarity: "rare",
    condition: (user, achievements) => achievements.longestStreak >= 7,
    progress: (achievements) => ({
      current: achievements.currentStreak,
      total: 7,
    }),
  },
  DEDICATION: {
    id: "dedication",
    name: "Dedication",
    description: "Maintain a 30-day learning streak",
    icon: "🌟",
    category: "streak",
    points: 300,
    rarity: "epic",
    condition: (user, achievements) => achievements.longestStreak >= 30,
    progress: (achievements) => ({
      current: achievements.currentStreak,
      total: 30,
    }),
  },
  UNSTOPPABLE: {
    id: "unstoppable",
    name: "Unstoppable",
    description: "Maintain a 100-day learning streak",
    icon: "👑",
    category: "streak",
    points: 500,
    rarity: "legendary",
    condition: (user, achievements) => achievements.longestStreak >= 100,
    progress: (achievements) => ({
      current: achievements.currentStreak,
      total: 100,
    }),
  },

  // ========== SPECIAL BADGES ==========
  EARLY_BIRD: {
    id: "early_bird",
    name: "Early Bird",
    description: "Join the platform in its first month",
    icon: "🐦",
    category: "special",
    points: 150,
    rarity: "rare",
    condition: null, // Manual
  },
  PERFECT_SCORE: {
    id: "perfect_score",
    name: "Perfect Score",
    description: "Get 100% on a mock interview",
    icon: "💯",
    category: "special",
    points: 250,
    rarity: "epic",
    condition: null, // Manual trigger
  },
};

// Milestone definitions
export const MILESTONE_DEFINITIONS = {
  LEVEL_10: {
    id: "level_10",
    title: "Reach Level 10",
    description: "Earn 2250 points",
    target: 2250,
    reward: "100 bonus points",
    icon: "Trophy",
  },
  LEVEL_15: {
    id: "level_15",
    title: "Reach Level 15",
    description: "Earn 3500 points",
    target: 3500,
    reward: "200 bonus points",
    icon: "Crown",
  },
  SKILL_MASTER: {
    id: "skill_master_10",
    title: "Complete 10 Skills",
    description: "Master 10 different skills",
    target: 10,
    reward: "Skill Master badge",
    icon: "Target",
  },
  FIRST_JOB: {
    id: "first_job",
    title: "Land Your First Job",
    description: "Get hired through the platform",
    target: 1,
    reward: "Career Success badge + 500 points",
    icon: "Briefcase",
  },
};
