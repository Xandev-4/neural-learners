import mongoose from "mongoose";

// ========================================
// CHAPTER SCHEMA
// Purpose: Individual chapters within a course
// Each chapter represents a single learning module
// ========================================
const chapterSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  order: {
    type: Number,
    required: true,
  },
  content: {
    type: String, // AI-generated text content
  },
  videoUrl: {
    type: String, // YouTube URL
  },
  duration: {
    type: String, // e.g., "15 minutes"
    default: "30 minutes",
  },
  topics: [
    {
      type: String, // Key topics covered in this chapter
    },
  ],
  resources: [
    {
      title: String,
      url: String,
      type: String, // 'article', 'video', 'docs', etc.
    },
  ],
});

// ========================================
// COURSE SCHEMA
// Purpose: Main course structure with AI-generated content
// Now includes skill tracking and completion features
// ========================================
const courseSchema = new mongoose.Schema(
  {
    // ========================================
    // SECTION 1: BASIC INFORMATION
    // Core identifying information about the course
    // ========================================
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String, // Emoji or image URL
      default: "📚",
    },
    bannerImage: {
      type: String, // AI-generated banner URL
    },

    // ========================================
    // SECTION 2: COURSE METADATA
    // Classification and difficulty level
    // ========================================
    category: {
      type: String,
      enum: [
        "programming",
        "design",
        "data-science",
        "business",
        "marketing",
        "other",
      ],
      default: "programming",
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
      // This determines how much proficiency gain users get upon completion
    },

    // ========================================
    // SECTION 3: COURSE CONTENT
    // The actual learning material
    // ========================================
    chapters: [chapterSchema],

    // ========================================
    // SECTION 4: SKILL TRACKING (NEW!)
    // Connects courses to the skills system
    // Purpose: Track which skills this course teaches
    // ========================================
    skillsTaught: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skill", // References the Skill model
        // This creates a relationship between Course and Skill
        // When you do .populate('skillsTaught'), you'll get full skill objects
      },
    ],

    skillProficiencyGain: {
      type: Number,
      default: 1, // Default gain for completing this course
      min: 1, // Minimum proficiency increase
      max: 3, // Maximum proficiency increase
      // Logic: beginner courses = +1, intermediate = +2, advanced = +3
      // This value is added to user's skill proficiency upon completion
    },

    // ========================================
    // SECTION 5: COMPLETION TRACKING (NEW!)
    // Tracks if and when the user completed this course
    // ========================================
    isCompleted: {
      type: Boolean,
      default: false,
      // When true, indicates this course has been finished
      // Triggers skill updates in the backend
    },

    completedAt: {
      type: Date,
      default: null,
      // Timestamp of when the course was marked complete
      // Null means not yet completed
      // Used for analytics and skill progress history
    },

    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      // Optional: Track partial progress
      // 0-100 representing how much of the course is done
    },

    // ========================================
    // SECTION 6: COURSE SETTINGS
    // Configuration options for the course
    // ========================================
    hasVideo: {
      type: Boolean,
      default: true,
    },
    isPublic: {
      type: Boolean,
      default: false, // Private by default
    },
    isAIGenerated: {
      type: Boolean,
      default: true,
    },

    // ========================================
    // SECTION 7: CREATOR & OWNERSHIP
    // Who created this course
    // ========================================
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // Every course must belong to a user
      // Used for filtering courses by user
    },

    // ========================================
    // SECTION 8: COURSE STATISTICS
    // Metrics and analytics
    // ========================================
    totalDuration: {
      type: String, // e.g., "6 hours"
      // Auto-calculated in pre-save hook below
    },
    totalChapters: {
      type: Number,
      default: 0,
      // Auto-calculated in pre-save hook below
    },
    enrollmentCount: {
      type: Number,
      default: 0,
      // How many users have enrolled in this course
    },
    averageRating: {
      type: Number,
      default: 0,
      // Future feature: User ratings
    },

    // ========================================
    // SECTION 9: LEARNING PATH INTEGRATION
    // Skills and prerequisites for this course
    // ========================================
    skillsCovered: [
      {
        type: String,
        // Human-readable skill names (e.g., ["React", "JavaScript"])
        // This is different from skillsTaught which stores ObjectIds
        // Used for display purposes and AI recommendations
      },
    ],
    prerequisites: [
      {
        type: String,
        // Skills needed before taking this course
        // Used to recommend courses in the right order
      },
    ],
  },
  {
    timestamps: true,
    // Automatically adds createdAt and updatedAt fields
    // createdAt: When the course was first created
    // updatedAt: Last time any field was modified
  },
);

// ========================================
// MIDDLEWARE: PRE-SAVE HOOK
// Purpose: Auto-calculate fields before saving to database
// Runs every time .save() is called on a course
// ========================================
courseSchema.pre("save", function (next) {
  // Calculate total number of chapters
  this.totalChapters = this.chapters.length;

  // Calculate total duration based on chapter count
  // Assumption: Each chapter takes ~30 minutes
  const totalMinutes = this.chapters.length * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Format duration string
  this.totalDuration = hours > 0 ? `${hours} hours` : `${minutes} minutes`;

  // ========================================
  // AUTO-SET SKILL PROFICIENCY GAIN
  // Based on course difficulty level
  // ========================================
  if (!this.isModified("skillProficiencyGain")) {
    // Only auto-set if not manually specified
    switch (this.difficulty) {
      case "beginner":
        this.skillProficiencyGain = 1;
        break;
      case "intermediate":
        this.skillProficiencyGain = 2;
        break;
      case "advanced":
        this.skillProficiencyGain = 3;
        break;
      default:
        this.skillProficiencyGain = 1;
    }
  }

  // Continue with save operation
  next();
});

// ========================================
// INDEXING FOR PERFORMANCE
// Purpose: Speed up common queries
// ========================================
// Index on createdBy for fast user-specific queries
courseSchema.index({ createdBy: 1 });

// Index on skillsTaught for finding courses by skill
courseSchema.index({ skillsTaught: 1 });

// Compound index for filtering by user and completion status
courseSchema.index({ createdBy: 1, isCompleted: 1 });

// Index on difficulty for recommendation queries
courseSchema.index({ difficulty: 1 });

// ========================================
// VIRTUAL PROPERTIES (Optional)
// Purpose: Computed properties that aren't stored in DB
// ========================================
courseSchema.virtual("isInProgress").get(function () {
  // A course is "in progress" if started but not completed
  return this.completionPercentage > 0 && !this.isCompleted;
});

// ========================================
// INSTANCE METHODS
// Purpose: Helper functions you can call on course documents
// ========================================

// Method to mark course as complete
courseSchema.methods.markComplete = function () {
  this.isCompleted = true;
  this.completedAt = new Date();
  this.completionPercentage = 100;
  return this.save();
};

// Method to update progress
courseSchema.methods.updateProgress = function (percentage) {
  this.completionPercentage = Math.min(Math.max(percentage, 0), 100);
  return this.save();
};

// Method to add a skill to this course
courseSchema.methods.addSkill = async function (skillId) {
  if (!this.skillsTaught.includes(skillId)) {
    this.skillsTaught.push(skillId);
    return this.save();
  }
  return this;
};

// ========================================
// STATIC METHODS
// Purpose: Helper functions you can call on the Course model
// ========================================

// Find all completed courses for a user
courseSchema.statics.findCompletedByUser = function (userId) {
  return this.find({ createdBy: userId, isCompleted: true })
    .populate("skillsTaught")
    .sort({ completedAt: -1 });
};

// Find courses teaching a specific skill
courseSchema.statics.findBySkill = function (skillId, userId = null) {
  const query = { skillsTaught: skillId };
  if (userId) query.createdBy = userId;
  return this.find(query).populate("skillsTaught");
};

// Get courses that would improve a user's skill gap
courseSchema.statics.findForSkillGap = function (
  missingSkills,
  userId,
  difficulty = null,
) {
  const query = {
    createdBy: userId,
    isCompleted: false,
    skillsTaught: { $in: missingSkills },
  };

  if (difficulty) {
    query.difficulty = difficulty;
  }

  return this.find(query)
    .populate("skillsTaught")
    .sort({ difficulty: 1, createdAt: -1 });
};

// ========================================
// EXPORT MODEL
// ========================================
const Course = mongoose.model("Course", courseSchema);
export default Course;

// ========================================
// USAGE EXAMPLES (for reference):
// ========================================

// Create a new course with skills:
// const newCourse = new Course({
//   name: "React Fundamentals",
//   description: "Learn React from scratch",
//   difficulty: "beginner",
//   skillsTaught: [reactSkillId, jsSkillId], // Array of Skill ObjectIds
//   createdBy: userId
// });
// await newCourse.save();

// Mark course as complete:
// const course = await Course.findById(courseId);
// await course.markComplete();
// This will trigger your course-skill controller to update skills!

// Find all courses teaching React:
// const reactCourses = await Course.findBySkill(reactSkillId, userId);

// Populate skills when fetching:
// const course = await Course.findById(courseId).populate('skillsTaught');
// Now course.skillsTaught will be full Skill objects, not just IDs
