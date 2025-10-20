import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Achievement stats
    level: {
      type: Number,
      default: 1,
    },
    totalPoints: {
      type: Number,
      default: 0,
    },
    // Streaks
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    lastActivityDate: {
      type: Date,
      default: Date.now,
    },
    // Badges
    badges: [
      {
        badgeId: String,
        name: String,
        category: String,
        unlockedAt: Date,
        points: Number,
      },
    ],
    // Milestones
    milestones: [
      {
        milestoneId: String,
        name: String,
        completedAt: Date,
        reward: String,
      },
    ],
    // Activity tracking
    totalLearningHours: {
      type: Number,
      default: 0,
    },
    totalCoursesCompleted: {
      type: Number,
      default: 0,
    },
    totalSkillsMastered: {
      type: Number,
      default: 0,
    },
    totalInterviewsCompleted: {
      type: Number,
      default: 0,
    },
    totalJobsApplied: {
      type: Number,
      default: 0,
    },
    totalResumesCreated: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Calculate level from points
achievementSchema.methods.calculateLevel = function () {
  // Level = floor(points / 250) + 1
  const newLevel = Math.floor(this.totalPoints / 250) + 1;
  if (newLevel > this.level) {
    this.level = newLevel;
  }
  return this.level;
};

// Add points and recalculate level
achievementSchema.methods.addPoints = async function (points, reason) {
  this.totalPoints += points;
  this.calculateLevel();
  await this.save();
  console.log(`✨ User earned ${points} points for: ${reason}`);
  return this;
};

// Unlock badge
achievementSchema.methods.unlockBadge = async function (badgeData) {
  const exists = this.badges.find((b) => b.badgeId === badgeData.badgeId);
  if (exists) {
    return false; // Already unlocked
  }

  this.badges.push({
    ...badgeData,
    unlockedAt: new Date(),
  });

  this.totalPoints += badgeData.points;
  this.calculateLevel();
  await this.save();

  console.log(
    `🏆 Badge unlocked: ${badgeData.name} (+${badgeData.points} points)`,
  );
  return true;
};

// Update streak
achievementSchema.methods.updateStreak = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActivity = new Date(this.lastActivityDate);
  lastActivity.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // Same day, no change
    return this.currentStreak;
  } else if (daysDiff === 1) {
    // Consecutive day
    this.currentStreak += 1;
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
  } else {
    // Streak broken
    this.currentStreak = 1;
  }

  this.lastActivityDate = new Date();
  await this.save();

  console.log(`🔥 Streak updated: ${this.currentStreak} days`);
  return this.currentStreak;
};

// Get points needed for next level
achievementSchema.methods.getNextLevelPoints = function () {
  const nextLevel = this.level + 1;
  const pointsForNextLevel = (nextLevel - 1) * 250;
  return pointsForNextLevel - this.totalPoints;
};

const Achievement = mongoose.model("Achievement", achievementSchema);

export default Achievement;
