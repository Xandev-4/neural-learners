"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useMotion } from "@/components/motion-wrapper";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Rocket,
  CheckCircle2,
  Circle,
  Lock,
  Clock,
  Award,
  Users,
  TrendingUp,
  BookOpen,
  Target,
  Zap,
  Star,
  X,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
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

export default function LearningPathsPage() {
  const motion = useMotion();

  // State management
  const [learningPaths, setLearningPaths] = useState([]);
  const [selectedPath, setSelectedPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [aiMessage, setAiMessage] = useState(null);
  const [showAiDialog, setShowAiDialog] = useState(false);

  // Fetch all learning paths on mount
  useEffect(() => {
    fetchLearningPaths();
  }, []);

  // Fetch learning paths from backend
  const fetchLearningPaths = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/learning-paths", {
        credentials: "include",
      });
      const data = await response.json();
      setLearningPaths(data.paths);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch learning paths:", error);
      toast.error("Failed to load learning paths");
      setLoading(false);
    }
  };

  // Fetch detailed path info when selected
  const handlePathSelect = async (path) => {
    setSelectedPath(path);

    // Fetch full details with milestones
    try {
      const response = await fetch(
        `http://localhost:4000/api/learning-paths/${path.id}`,
        {
          credentials: "include",
        },
      );
      const data = await response.json();
      setSelectedPath({
        ...path,
        milestones: data.path.milestones,
        userProgress: data.userProgress,
      });
    } catch (error) {
      console.error("Failed to fetch path details:", error);
      toast.error("Failed to load path details");
    }
  };

  // Enroll in learning path
  // Update handleEnroll function:
  const handleEnroll = async (pathId) => {
    setEnrolling(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/learning-paths/${pathId}/enroll`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to enroll");
      }

      toast.success(data.message);

      // ← NEW: Show skills added notification
      if (data.skillsAdded && data.skillsAdded.length > 0) {
        toast.success(
          `📚 ${data.skillsAdded.length} skills added to your profile!`,
          { duration: 4000 },
        );
      }

      // Show smart enrollment message
      if (data.smartEnrollment && data.smartEnrollment.autoCompleted > 0) {
        setAiMessage(
          `${data.smartEnrollment.message}\n\n${data.aiWelcome || ""}`,
        );
        setShowAiDialog(true);
      } else if (data.aiWelcome) {
        setAiMessage(data.aiWelcome);
        setShowAiDialog(true);
      }

      // Refresh data
      fetchLearningPaths();
      if (selectedPath) {
        handlePathSelect(selectedPath);
      }
    } catch (error) {
      console.error("Enroll error:", error);
      toast.error(error.message);
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async (pathId) => {
    if (
      !confirm("Are you sure you want to unenroll? Your progress will be lost.")
    ) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:4000/api/learning-paths/${pathId}/enrollment`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to unenroll");
      }

      toast.success("Unenrolled successfully!");

      // Refresh data
      fetchLearningPaths();
      if (selectedPath) {
        handlePathSelect(selectedPath);
      }
    } catch (error) {
      console.error("Unenroll error:", error);
      toast.error(error.message);
    }
  };

  // Start milestone
  const handleStartMilestone = async (pathId, milestoneOrder) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/learning-paths/${pathId}/milestones/${milestoneOrder}/start`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to start milestone");
      }

      toast.success("Milestone started!");

      // Refresh path details
      handlePathSelect(selectedPath);
    } catch (error) {
      console.error("Start milestone error:", error);
      toast.error(error.message);
    }
  };

  // Complete milestone
  const handleCompleteMilestone = async (pathId, milestoneOrder) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/learning-paths/${pathId}/milestones/${milestoneOrder}/complete`,
        {
          method: "POST",
          credentials: "include",
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to complete milestone");
      }

      toast.success(data.message);

      // Show AI recommendation if available
      if (data.aiRecommendation) {
        setAiMessage(data.aiRecommendation);
        setShowAiDialog(true);
      }

      // Refresh paths and details
      fetchLearningPaths();
      handlePathSelect(selectedPath);
    } catch (error) {
      console.error("Complete milestone error:", error);
      toast.error(error.message);
    }
  };

  // Helper functions
  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "in-progress":
        return <Circle className="w-5 h-5 text-blue-500 fill-blue-500" />;
      case "locked":
        return <Lock className="w-5 h-5 text-gray-400" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400";
      case "Intermediate":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400";
      case "Advanced":
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading learning paths...
          </p>
        </div>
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
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Learning Paths
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Click any path to view detailed roadmap and milestones
          </p>
        </div>
      </motion.div>

      {/* AI Message Dialog */}
      <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              AI Recommendation
            </DialogTitle>
            <DialogDescription className="text-base pt-4 leading-relaxed whitespace-pre-line">
              {aiMessage}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setShowAiDialog(false)}>Got it!</Button>
        </DialogContent>
      </Dialog>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN - Details Panel (Sticky) */}
        <AnimatePresence mode="wait">
          {selectedPath ? (
            <motion.div
              key={selectedPath.id}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -50 }}
              variants={slideInLeft}
              className="lg:col-span-1 lg:sticky lg:top-24 lg:self-start"
            >
              <Card className="max-h-[calc(100vh-120px)] overflow-y-auto">
                <CardHeader className="sticky top-0 bg-white dark:bg-gray-900 z-10 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{selectedPath.icon}</div>
                      <div>
                        <CardTitle className="text-lg">
                          {selectedPath.name}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {selectedPath.subtitle}
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPath(null)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* Enroll Button */}
                  <Button
                    className="w-full mt-3"
                    size="sm"
                    onClick={() => handleEnroll(selectedPath.id)}
                    disabled={enrolling || selectedPath.isEnrolled}
                  >
                    {enrolling
                      ? "Enrolling..."
                      : selectedPath.isEnrolled
                        ? "Enrolled ✓"
                        : "Enroll Now"}
                  </Button>
                  {/* Unenroll button */}
                  {selectedPath.isEnrolled && (
                    <Button
                      className="w-full mt-2"
                      size="sm"
                      variant="outline"
                      onClick={() => handleUnenroll(selectedPath.id)}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Unenroll
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="pt-4">
                  <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview" className="text-xs">
                        Overview
                      </TabsTrigger>
                      <TabsTrigger value="milestones" className="text-xs">
                        Milestones
                      </TabsTrigger>
                      <TabsTrigger value="skills" className="text-xs">
                        Skills
                      </TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-4">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                            {selectedPath.duration}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Duration
                          </div>
                        </div>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-lg font-bold text-green-600 dark:text-green-400">
                            {selectedPath.metrics.completionRate}%
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Complete Rate
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Prerequisites */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-indigo-500" />
                            Prerequisites
                          </h4>
                          <div className="space-y-1">
                            {selectedPath.prerequisites.map((prereq, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 text-xs"
                              >
                                <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                                <span>{prereq}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Career Outcomes */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Target className="w-4 h-4 text-indigo-500" />
                            Career Outcomes
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {selectedPath.careerOutcomes.map(
                              (outcome, index) => (
                                <Badge
                                  key={index}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {outcome}
                                </Badge>
                              ),
                            )}
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {selectedPath.description}
                          </p>
                        </div>

                        {/* Stats */}
                        <div className="pt-2 border-t space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 dark:text-gray-400">
                              Students
                            </span>
                            <span className="font-semibold">
                              {selectedPath.metrics.studentsEnrolled.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 dark:text-gray-400">
                              Rating
                            </span>
                            <span className="font-semibold flex items-center gap-1">
                              {selectedPath.metrics.averageRating}
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600 dark:text-gray-400">
                              Salary Range
                            </span>
                            <span className="font-semibold">
                              {selectedPath.metrics.estimatedSalary}
                            </span>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Milestones Tab */}
                    <TabsContent value="milestones" className="space-y-3">
                      {selectedPath.milestones?.map((milestone, index) => (
                        <div
                          key={milestone.id}
                          className={`p-3 rounded-lg border text-sm ${
                            milestone.status === "completed"
                              ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800"
                              : milestone.status === "in-progress"
                                ? "bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800"
                                : "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700"
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <div className="flex-shrink-0 mt-0.5">
                              {getStatusIcon(milestone.status)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-gray-900 dark:text-white mb-1">
                                {milestone.title}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mb-2">
                                <Clock className="w-3 h-3" />
                                <span>{milestone.duration}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 mb-2">
                                {milestone.skills.map((skill, idx) => (
                                  <Badge
                                    key={idx}
                                    variant="outline"
                                    className="text-xs py-0"
                                  >
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                              {/* Action buttons for enrolled users */}
                              {selectedPath.isEnrolled && (
                                <div className="flex gap-2 mt-2">
                                  {milestone.status === "not-started" && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-7 text-xs"
                                      onClick={() =>
                                        handleStartMilestone(
                                          selectedPath.id,
                                          milestone.order,
                                        )
                                      }
                                    >
                                      Start
                                    </Button>
                                  )}
                                  {milestone.status === "in-progress" && (
                                    <Button
                                      size="sm"
                                      className="h-7 text-xs"
                                      onClick={() =>
                                        handleCompleteMilestone(
                                          selectedPath.id,
                                          milestone.order,
                                        )
                                      }
                                    >
                                      Complete
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </TabsContent>

                    {/* Skills Tab */}
                    <TabsContent value="skills" className="space-y-4">
                      {/* Core Skills */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                          Core Skills
                        </h4>
                        <div className="space-y-2">
                          {selectedPath.skills
                            .filter((s) => s.level === "core")
                            .map((skill, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm"
                              >
                                <div className="flex items-center gap-2">
                                  <Circle className="w-4 h-4 text-gray-400" />
                                  <span className="font-medium">
                                    {skill.name}
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>

                      {/* Advanced Skills */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                          Advanced Skills
                        </h4>
                        <div className="space-y-2">
                          {selectedPath.skills
                            .filter((s) => s.level === "advanced")
                            .map((skill, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm"
                              >
                                <div className="flex items-center gap-2">
                                  <Lock className="w-4 h-4 text-gray-400" />
                                  <span className="font-medium">
                                    {skill.name}
                                  </span>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  Advanced
                                </Badge>
                              </div>
                            ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="lg:col-span-1 hidden lg:flex items-center justify-center"
            >
              <Card className="w-full">
                <CardContent className="pt-12 pb-12 text-center">
                  <div className="text-5xl mb-4">👈</div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Select a Learning Path
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Click any path card to view detailed information,
                    milestones, and skills
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* RIGHT COLUMN - Path Cards Grid */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className={selectedPath ? "lg:col-span-2" : "lg:col-span-3"}
        >
          <div
            className={`grid ${selectedPath ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"} gap-4`}
          >
            {learningPaths.map((path) => (
              <motion.div key={path.id} variants={fadeInUp}>
                <Card
                  className={`h-full hover:shadow-xl transition-all cursor-pointer border-2 ${
                    selectedPath?.id === path.id
                      ? path.borderColor
                      : "border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                  }`}
                  onClick={() => handlePathSelect(path)}
                >
                  <div className={`h-2 bg-gradient-to-r ${path.color}`}></div>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="text-3xl">{path.icon}</div>
                        <div>
                          <CardTitle className="text-base leading-tight">
                            {path.name}
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {path.subtitle}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge
                        className={`${getDifficultyColor(path.difficulty)} text-xs`}
                      >
                        {path.difficulty}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">
                          Progress
                        </span>
                        <span className="font-bold">
                          {path.currentProgress}%
                        </span>
                      </div>
                      <Progress
                        value={path.currentProgress}
                        className="h-1.5"
                      />
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{path.duration}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span>{path.metrics.averageRating}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnroll(path.id);
                      }}
                      disabled={path.isEnrolled}
                    >
                      {path.isEnrolled ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                          Enrolled
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 mr-1.5" />
                          Enroll
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
