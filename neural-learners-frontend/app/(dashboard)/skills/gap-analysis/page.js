"use client";

import { useState, useEffect } from "react"; // ← Added useEffect
import { useMotion } from "@/components/motion-wrapper";
import { useSearchParams } from "next/navigation"; // ← NEW: Get role from URL
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Briefcase,
  Award,
  ArrowLeft,
  Plus,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function GapAnalysisPage() {
  const motion = useMotion();
  const searchParams = useSearchParams();

  // ← NEW: State for real data
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  // ← NEW: Fetch available roles on mount
  useEffect(() => {
    fetchRoles();
  }, []);

  // ← NEW: Auto-analyze if role ID in URL
  useEffect(() => {
    const roleIdFromUrl = searchParams.get("role");
    if (roleIdFromUrl && roles.length > 0) {
      setSelectedRoleId(roleIdFromUrl);
      performGapAnalysis(roleIdFromUrl);
    } else if (roles.length > 0 && !selectedRoleId) {
      // Default to Full Stack Developer
      const fullStack = roles.find((r) => r.name === "Full Stack Developer");
      if (fullStack) {
        setSelectedRoleId(fullStack.id);
        performGapAnalysis(fullStack.id);
      }
    }
  }, [roles, searchParams]);

  // ← Fetch all available roles
  const fetchRoles = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/gap-analysis/roles",
        {
          credentials: "include",
        },
      );
      const data = await response.json();
      setRoles(data.roles);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch roles:", error);
      toast.error("Failed to load roles");
      setLoading(false);
    }
  };

  // ← Perform gap analysis for selected role
  const performGapAnalysis = async (roleId) => {
    setAnalyzing(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/gap-analysis/${roleId}`,
        {
          credentials: "include",
        },
      );
      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setAnalysis(data.analysis);
      toast.success("Gap analysis completed!");
    } catch (error) {
      console.error("Gap analysis failed:", error);
      toast.error("Failed to perform gap analysis");
    } finally {
      setAnalyzing(false);
    }
  };

  // ← Handle role change
  const handleRoleChange = (roleId) => {
    setSelectedRoleId(roleId);
    performGapAnalysis(roleId);
  };

  // ← Helper functions
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400";
      case "medium":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "low":
        return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "mastered":
        return "text-green-600 dark:text-green-400";
      case "needs-improvement":
        return "text-yellow-600 dark:text-yellow-400";
      case "missing":
        return "text-red-600 dark:text-red-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  // ← Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading roles...</p>
        </div>
      </div>
    );
  }

  // ← No analysis yet
  if (!analysis) {
    return (
      <div className="space-y-8">
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <Link href="/skills">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Skills
            </Button>
          </Link>
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
            <Target className="w-16 h-16 text-indigo-500" />
            <h2 className="text-2xl font-bold">Select a Role to Analyze</h2>
            <Select onValueChange={handleRoleChange}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="Choose a job role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <Link href="/skills">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Skills
          </Button>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Gap Analysis
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Detailed analysis for:{" "}
              <span className="font-semibold">{analysis.targetRole}</span>
            </p>
          </div>
          <div className="flex gap-3">
            {/* Role Selector */}
            <Select
              value={selectedRoleId}
              onValueChange={handleRoleChange}
              disabled={analyzing}
            >
              <SelectTrigger className="w-[200px]">
                <Briefcase className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Link href="/learning">
              <Button>
                <Zap className="w-4 h-4 mr-2" />
                Start Learning
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Analyzing Overlay */}
      {analyzing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="p-8 text-center">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-lg font-medium">Analyzing your skills...</p>
          </Card>
        </div>
      )}

      {/* Match Score Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              Overall Match Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-5xl font-bold text-indigo-600 dark:text-indigo-400">
                  {analysis.matchPercentage}%
                </span>
                <Badge
                  className={
                    analysis.matchPercentage >= 70
                      ? "bg-green-500"
                      : analysis.matchPercentage >= 40
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }
                >
                  {analysis.matchPercentage >= 70
                    ? "Good Match"
                    : analysis.matchPercentage >= 40
                      ? "Needs Work"
                      : "Getting Started"}
                </Badge>
              </div>
              <Progress value={analysis.matchPercentage} className="h-4 mb-4" />
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <span>
                    Est. {analysis.insights.estimatedTimeToReady} to job-ready
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="w-4 h-4 text-indigo-500" />
                  <span>
                    {analysis.insights.totalJobsAvailable} jobs available
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-indigo-500" />
                  <span>
                    ${analysis.insights.avgSalaryMin / 1000}k - $
                    {analysis.insights.avgSalaryMax / 1000}k
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Current Skills Status */}
      {analysis.currentSkills.length > 0 && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Current Skills Assessment</CardTitle>
              <CardDescription>
                How your existing skills match the role requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.currentSkills.map((skill, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {skill.name}
                          </span>
                          {skill.status === "mastered" ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-yellow-500" />
                          )}
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-sm font-bold ${getStatusColor(skill.status)}`}
                          >
                            {skill.currentLevel}% / {skill.requiredLevel}%
                            required
                          </div>
                        </div>
                      </div>
                      <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="absolute h-full bg-gray-300 dark:bg-gray-600 rounded-full"
                          style={{ width: `${skill.requiredLevel}%` }}
                        ></div>
                        <div
                          className={`absolute h-full rounded-full ${
                            skill.status === "mastered"
                              ? "bg-green-500"
                              : "bg-yellow-500"
                          }`}
                          style={{ width: `${skill.currentLevel}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>Your level</span>
                        <span>Required minimum</span>
                      </div>
                    </div>
                    {skill.status === "needs-improvement" && (
                      <Link href="/skills">
                        <Button size="sm" variant="outline">
                          Improve
                        </Button>
                      </Link>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Missing Skills */}
      {analysis.missingSkills.length > 0 && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Skills You Need to Learn
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Prioritized by demand and impact on job readiness
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {analysis.missingSkills.map((skill, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            {skill.name}
                          </h3>
                          <Badge className={getPriorityColor(skill.priority)}>
                            {skill.priority} priority
                          </Badge>
                          <Badge variant="secondary">
                            {skill.demand} demand
                          </Badge>
                        </div>
                        <div className="grid md:grid-cols-4 gap-3 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{skill.timeToLearn}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4" />
                            <span>{skill.jobsRequiring} jobs</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4" />
                            <span>{skill.avgSalary} avg salary</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            <span>{skill.requiredLevel}% needed</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href="/learning">
                          <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Start Learning
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* No Skills Message */}
      {analysis.currentSkills.length === 0 &&
        analysis.missingSkills.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Target className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-bold mb-2">No Skills Data</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Add your skills first to see a detailed gap analysis.
              </p>
              <Link href="/skills">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Skills
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

      {/* Insights & Recommendations */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.4 }}
      >
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Career Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.missingSkills.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  🎯 Recommended Focus
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Start with high-priority skills like{" "}
                  <strong>
                    {analysis.missingSkills
                      .filter((s) => s.priority === "high")
                      .map((s) => s.name)
                      .slice(0, 3)
                      .join(", ")}
                  </strong>{" "}
                  to maximize your job readiness and salary potential.
                </p>
              </div>
            )}

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                💼 Top Companies Hiring
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.insights.topCompaniesHiring.map((company, index) => (
                  <Badge key={index} variant="secondary">
                    {company}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                ⏱️ Learning Plan
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                With consistent daily learning (1-2 hours), you can be job-ready
                in approximately{" "}
                <strong>{analysis.insights.estimatedTimeToReady}</strong>.
              </p>
            </div>

            <Link href="/skills/learning-paths">
              <Button className="w-full">
                View Recommended Learning Paths{" "}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
