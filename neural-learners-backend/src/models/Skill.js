// src/models/Skill.js
import mongoose from "mongoose";

// ========================================
// COURSE COMPLETION SUB-SCHEMA
// Purpose: Track individual courses that improved this skill
// This is an embedded subdocument (not a separate collection)
// ========================================
const courseCompletionSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course", // Reference to the Course model
      required: true,
      // This allows us to .populate() to get full course details
    },

    completedAt: {
      type: Date,
      default: Date.now,
      // When the user completed this specific course
      // Used for timeline and history tracking
    },

    proficiencyGained: {
      type: Number,
      default: 1,
      min: 0,
      max: 3,
      // How much this course increased the skill level
      // Stored here for historical reference
    },

    courseDifficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      // Snapshot of course difficulty at time of completion
      // Helps analyze learning progression
    },
  },
  {
    _id: true, // Each completion gets its own ID
    timestamps: false, // We only need completedAt, not updatedAt
  },
);

// ========================================
// MAIN SKILL SCHEMA
// Purpose: Represents a single skill owned by a user
// Tracks proficiency, hours invested, and course history
// ========================================
const skillSchema = new mongoose.Schema(
  {
    // ========================================
    // SECTION 1: OWNERSHIP
    // Links this skill to a specific user
    // ========================================
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // Fast queries by userId
      // Every skill belongs to one user
      // Used to filter skills: "Show me MY skills"
    },

    // ========================================
    // SECTION 2: SKILL IDENTIFICATION
    // Basic information about the skill
    // ========================================
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true, // Removes whitespace from both ends
      maxlength: [100, "Skill name too long"],
      // Example: "React", "JavaScript", "Public Speaking"
    },

    category: {
      type: String,
      required: true,
      enum: ["technical", "soft"], // Only these two values allowed
      default: "technical",
      // Used for filtering and categorization in UI
    },

    // ========================================
    // SECTION 3: SKILL PROFICIENCY (Original System)
    // Your existing tracking system
    // ========================================
    level: {
      type: Number,
      required: true,
      min: [0, "Level cannot be negative"],
      max: [100, "Level cannot exceed 100"],
      default: 0,
      // 0-100 scale representing mastery level
      // Increases when courses are completed
      // Can also be manually updated by user
    },

    hours: {
      type: Number,
      required: true,
      min: [0, "Hours cannot be negative"],
      default: 0,
      // Total hours spent practicing this skill
      // Can be manually tracked by user
    },

    // ========================================
    // SECTION 4: COURSE COMPLETION TRACKING (NEW!)
    // Connects skills to the learning platform
    // ========================================
    coursesCompleted: [courseCompletionSchema],
    // Array of embedded subdocuments
    // Each entry represents one completed course
    // Why embedded? Because:
    //   1. Small, bounded array (won't grow huge)
    //   2. Always accessed together with the skill
    //   3. No need for separate queries
    // Read more: https://mongoosejs.com/docs/subdocs.html

    totalCoursesCompleted: {
      type: Number,
      default: 0,
      min: 0,
      // Quick counter - no need to calculate coursesCompleted.length every time
      // Updated automatically in middleware below
      // Used for stats and badges: "Completed 10 courses!"
    },

    lastPracticed: {
      type: Date,
      default: Date.now,
      // Most recent activity timestamp
      // Updated when:
      //   - User completes a course teaching this skill
      //   - User manually logs practice time
      // Used for: "Skills you haven't practiced in 30 days"
    },

    // ========================================
    // SECTION 5: SKILL STATUS (NEW!)
    // Additional metadata for better tracking
    // ========================================
    source: {
      type: String,
      enum: ["manual", "course", "gap-analysis", "import"],
      default: "manual",
      // How was this skill added?
      // - manual: User added it themselves
      // - course: Auto-created from course completion
      // - gap-analysis: Added from gap analysis feature
      // - import: Imported from external source
    },

    targetLevel: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
      // Optional goal setting
      // User can set: "I want to reach level 80 in React"
      // Used for progress visualization and recommendations
    },

    notes: {
      type: String,
      maxlength: 500,
      // Optional user notes about this skill
      // "Currently learning hooks", "Need to practice more", etc.
    },
  },
  {
    timestamps: true, // Auto-adds createdAt, updatedAt
    // createdAt: When skill was first added
    // updatedAt: Last time any field changed
  },
);

// ========================================
// INDEXES FOR PERFORMANCE
// Purpose: Speed up common queries
// ========================================

// Compound index: Find user's skills by name (fast search)
skillSchema.index({ userId: 1, name: 1 });

// Prevent duplicate skill names per user
// A user can't have two "React" skills
skillSchema.index({ userId: 1, name: 1 }, { unique: true });

// Index for filtering by category
skillSchema.index({ userId: 1, category: 1 });

// Index for finding stale skills (not practiced recently)
skillSchema.index({ userId: 1, lastPracticed: -1 });

// Index for finding skills by level (e.g., "Show beginner skills")
skillSchema.index({ userId: 1, level: 1 });

// ========================================
// MIDDLEWARE: PRE-SAVE HOOK
// Purpose: Auto-update calculated fields before saving
// ========================================
skillSchema.pre("save", function (next) {
  // Auto-update totalCoursesCompleted counter
  // This runs every time a skill is saved
  this.totalCoursesCompleted = this.coursesCompleted.length;

  // If coursesCompleted array is not empty, update lastPracticed
  if (this.coursesCompleted.length > 0) {
    // Find the most recent completion
    const latestCompletion = this.coursesCompleted.reduce((latest, current) => {
      return current.completedAt > latest.completedAt ? current : latest;
    });

    // Update lastPracticed to most recent course completion
    if (
      !this.lastPracticed ||
      latestCompletion.completedAt > this.lastPracticed
    ) {
      this.lastPracticed = latestCompletion.completedAt;
    }
  }

  next();
});

// ========================================
// VIRTUAL PROPERTIES
// Purpose: Calculated properties not stored in database
// These are computed on-the-fly when you access them
// ========================================

// Check if skill is a beginner level
skillSchema.virtual("isBeginner").get(function () {
  return this.level < 30;
});

// Check if skill is intermediate level
skillSchema.virtual("isIntermediate").get(function () {
  return this.level >= 30 && this.level < 70;
});

// Check if skill is advanced level
skillSchema.virtual("isAdvanced").get(function () {
  return this.level >= 70;
});

// Calculate progress towards target (if target is set)
skillSchema.virtual("progressToTarget").get(function () {
  if (!this.targetLevel || this.targetLevel === 0) return null;
  return Math.round((this.level / this.targetLevel) * 100);
});

// Check if skill is stale (not practiced in 30 days)
skillSchema.virtual("isStale").get(function () {
  if (!this.lastPracticed) return false;
  const daysSinceLastPractice =
    (Date.now() - this.lastPracticed.getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceLastPractice > 30;
});

// Human-readable proficiency description
skillSchema.virtual("proficiencyLabel").get(function () {
  if (this.level < 20) return "Novice";
  if (this.level < 40) return "Beginner";
  if (this.level < 60) return "Intermediate";
  if (this.level < 80) return "Advanced";
  return "Expert";
});

// ========================================
// INSTANCE METHODS
// Purpose: Helper functions you can call on skill documents
// Example: await skill.addCourseCompletion(courseId, 2, 'intermediate')
// ========================================

/**
 * Add a completed course to this skill's history
 * @param {ObjectId} courseId - The course that was completed
 * @param {Number} proficiencyGain - How much to increase skill level
 * @param {String} difficulty - Course difficulty level
 * @returns {Promise<Skill>} Updated skill document
 */
skillSchema.methods.addCourseCompletion = async function (
  courseId,
  proficiencyGain = 1,
  difficulty = "beginner",
) {
  // Check if this course was already completed
  const alreadyCompleted = this.coursesCompleted.some(
    (completion) => completion.courseId.toString() === courseId.toString(),
  );

  if (alreadyCompleted) {
    throw new Error("Course already completed for this skill");
  }

  // Add to completion history
  this.coursesCompleted.push({
    courseId,
    completedAt: new Date(),
    proficiencyGained: proficiencyGain,
    courseDifficulty: difficulty,
  });

  // Increase skill level (max 100)
  this.level = Math.min(this.level + proficiencyGain, 100);

  // Update last practiced timestamp
  this.lastPracticed = new Date();

  // Save and return
  return this.save();
};

/**
 * Update skill level and hours manually
 * @param {Number} newLevel - New skill level (0-100)
 * @param {Number} hoursToAdd - Hours to add to total
 * @returns {Promise<Skill>} Updated skill document
 */
skillSchema.methods.updateProgress = async function (
  newLevel = null,
  hoursToAdd = 0,
) {
  if (newLevel !== null) {
    this.level = Math.max(0, Math.min(newLevel, 100)); // Clamp between 0-100
  }

  if (hoursToAdd > 0) {
    this.hours += hoursToAdd;
    this.lastPracticed = new Date();
  }

  return this.save();
};

/**
 * Remove a course from completion history
 * Useful if user wants to retake a course
 * @param {ObjectId} courseId - The course to remove
 * @returns {Promise<Skill>} Updated skill document
 */
skillSchema.methods.removeCourseCompletion = async function (courseId) {
  const completionIndex = this.coursesCompleted.findIndex(
    (completion) => completion.courseId.toString() === courseId.toString(),
  );

  if (completionIndex === -1) {
    throw new Error("Course completion not found");
  }

  // Get proficiency that was gained from this course
  const proficiencyLost =
    this.coursesCompleted[completionIndex].proficiencyGained;

  // Remove from array
  this.coursesCompleted.splice(completionIndex, 1);

  // Decrease skill level (min 0)
  this.level = Math.max(this.level - proficiencyLost, 0);

  return this.save();
};

// ========================================
// STATIC METHODS
// Purpose: Helper functions you can call on the Skill model
// Example: await Skill.findStaleSkills(userId)
// ========================================

/**
 * Find all skills that haven't been practiced in X days
 * @param {ObjectId} userId - User to check
 * @param {Number} days - Number of days (default 30)
 * @returns {Promise<Skill[]>} Array of stale skills
 */
skillSchema.statics.findStaleSkills = function (userId, days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return this.find({
    userId,
    lastPracticed: { $lt: cutoffDate },
  }).sort({ lastPracticed: 1 });
};

/**
 * Find skills that were improved by a specific course
 * @param {ObjectId} courseId - Course to search for
 * @param {ObjectId} userId - User to filter by (optional)
 * @returns {Promise<Skill[]>} Array of skills
 */
skillSchema.statics.findByCourse = function (courseId, userId = null) {
  const query = {
    "coursesCompleted.courseId": courseId,
  };

  if (userId) {
    query.userId = userId;
  }

  return this.find(query).populate(
    "coursesCompleted.courseId",
    "name difficulty",
  );
};

/**
 * Get skills that need improvement (below target level)
 * @param {ObjectId} userId - User to check
 * @returns {Promise<Skill[]>} Array of skills below target
 */
skillSchema.statics.findBelowTarget = function (userId) {
  return this.find({
    userId,
    targetLevel: { $ne: null }, // Has a target set
    $expr: { $lt: ["$level", "$targetLevel"] }, // Current level < target
  }).sort({ level: 1 }); // Lowest level first
};

/**
 * Get comprehensive skill statistics for a user
 * @param {ObjectId} userId - User to analyze
 * @returns {Promise<Object>} Statistics object
 */
skillSchema.statics.getUserStats = async function (userId) {
  const skills = await this.find({ userId });

  const stats = {
    totalSkills: skills.length,
    technicalSkills: skills.filter((s) => s.category === "technical").length,
    softSkills: skills.filter((s) => s.category === "soft").length,
    totalHours: skills.reduce((sum, s) => sum + s.hours, 0),
    totalCoursesCompleted: skills.reduce(
      (sum, s) => sum + s.totalCoursesCompleted,
      0,
    ),
    averageLevel:
      skills.length > 0
        ? (skills.reduce((sum, s) => sum + s.level, 0) / skills.length).toFixed(
            1,
          )
        : 0,
    beginnerSkills: skills.filter((s) => s.level < 30).length,
    intermediateSkills: skills.filter((s) => s.level >= 30 && s.level < 70)
      .length,
    advancedSkills: skills.filter((s) => s.level >= 70).length,
    staleSkills: skills.filter((s) => {
      const daysSince = (Date.now() - s.lastPracticed) / (1000 * 60 * 60 * 24);
      return daysSince > 30;
    }).length,
    recentlyPracticed: skills.filter((s) => {
      const daysSince = (Date.now() - s.lastPracticed) / (1000 * 60 * 60 * 24);
      return daysSince <= 7;
    }).length,
  };

  return stats;
};

/**
 * Find skills that could benefit from a specific course
 * Useful for course recommendations
 * @param {String[]} skillNames - Array of skill names the course teaches
 * @param {ObjectId} userId - User to check
 * @returns {Promise<Skill[]>} Skills that match and are below intermediate
 */
skillSchema.statics.findForCourseRecommendation = function (
  skillNames,
  userId,
) {
  return this.find({
    userId,
    name: { $in: skillNames },
    level: { $lt: 70 }, // Only recommend if skill is below advanced
  }).sort({ level: 1 }); // Prioritize lowest level skills
};

// ========================================
// CUSTOM QUERY HELPERS
// Purpose: Chainable query modifiers
// Example: Skill.find().byUser(userId).technical().sort('level')
// ========================================
skillSchema.query.byUser = function (userId) {
  return this.where({ userId });
};

skillSchema.query.technical = function () {
  return this.where({ category: "technical" });
};

skillSchema.query.soft = function () {
  return this.where({ category: "soft" });
};

skillSchema.query.belowLevel = function (level) {
  return this.where({ level: { $lt: level } });
};

skillSchema.query.aboveLevel = function (level) {
  return this.where({ level: { $gte: level } });
};

// ========================================
// CONFIGURE VIRTUALS IN JSON OUTPUT
// Purpose: Include virtual properties when converting to JSON
// ========================================
skillSchema.set("toJSON", {
  virtuals: true, // Include virtual properties
  transform: function (doc, ret) {
    // Remove internal fields from API responses
    delete ret.__v;
    return ret;
  },
});

skillSchema.set("toObject", {
  virtuals: true,
});

// ========================================
// EXPORT MODEL
// ========================================
export default mongoose.model("Skill", skillSchema);

// ========================================
// USAGE EXAMPLES (for your reference):
// ========================================

// 1. Add a course completion to a skill:
// const skill = await Skill.findOne({ userId, name: 'React' });
// await skill.addCourseCompletion(courseId, 2, 'intermediate');
// Result: skill.level increases by 2, course added to history

// 2. Find stale skills (not practiced in 30 days):
// const staleSkills = await Skill.findStaleSkills(userId, 30);

// 3. Get all skills improved by a specific course:
// const skills = await Skill.findByCourse(courseId, userId);

// 4. Get comprehensive user statistics:
// const stats = await Skill.getUserStats(userId);
// Result: { totalSkills: 15, averageLevel: 45.3, totalCoursesCompleted: 8, ... }

// 5. Use query helpers:
// const technicalSkills = await Skill.find()
//   .byUser(userId)
//   .technical()
//   .aboveLevel(50)
//   .sort({ level: -1 });

// 6. Access virtual properties:
// const skill = await Skill.findById(skillId);
// console.log(skill.proficiencyLabel); // "Intermediate"
// console.log(skill.isStale); // true/false
// console.log(skill.progressToTarget); // 67 (if target is set)

// 7. Update skill manually:
// await skill.updateProgress(55, 5); // Set level to 55, add 5 hours

// 8. Populate course details:
// const skill = await Skill.findById(skillId)
//   .populate('coursesCompleted.courseId', 'name description difficulty');
// Now skill.coursesCompleted[0].courseId has full course data!
