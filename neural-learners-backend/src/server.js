import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/database.js";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import skillsRoutes from "./routes/skills.js";
import gapAnalysisRoutes from "./routes/gapAnalysis.js";
import learningPathsRoutes from "./routes/learningPaths.js";
import dashboardRoutes from "./routes/dashboard.js";
import coursesRoutes from "./routes/courses.js";
import courseSkillRoutes from "./routes/courseSkill.js";
import jobRoutes from "./routes/jobs.js";
import resumeRoutes from "./routes/resumes.js";
import interviewRoutes from "./routes/interviews.js";
import achievementRoutes from "./routes/achievements.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Connect to database
connectDB();

// ✨ CORS configuration - MUST be FIRST
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200, // ← This handles OPTIONS automatically
  }),
);

// Body parsers - AFTER CORS
app.use(express.json());
app.use(cookieParser());

// Routes
app.get("/health", (req, res) => {
  res.json({ message: "Server is running!" });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/gap-analysis", gapAnalysisRoutes);
app.use("/api/learning-paths", learningPathsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/course-skills", courseSkillRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/interviews", interviewRoutes);
app.use("/api/achievements", achievementRoutes);

// 404 handler
app.use((req, res) => {
  console.log("❌ 404 - Route not found:", req.method, req.url);
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});
