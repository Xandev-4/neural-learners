"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MessageSquare,
  Play,
  TrendingUp,
  Clock,
  Target,
  Star,
  Brain,
  CheckCircle2,
  Zap,
  Calendar,
  Briefcase,
  Loader2,
  AlertCircle,
  Trash2,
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

export default function MockInterviewPage() {
  const motion = useMotion();
  const router = useRouter();

  // State
  const [interviews, setInterviews] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [stats, setStats] = useState({
    totalInterviews: 0,
    averageScore: 0,
    totalHours: 0,
    bestScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Dialog state
  const [isStartDialogOpen, setIsStartDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState("none");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState("10");

  // Delete state
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);

  // Interview categories
  const interviewTypes = [
    {
      id: "technical",
      title: "Technical Interview",
      icon: "💻",
      description: "Practice coding problems and technical concepts",
      color: "from-blue-500 to-cyan-500",
      duration: "45-60 min",
      defaultQuestions: 10,
    },
    {
      id: "behavioral",
      title: "Behavioral Interview",
      icon: "🤝",
      description: "Master the STAR method and soft skills",
      color: "from-purple-500 to-pink-500",
      duration: "30-45 min",
      defaultQuestions: 8,
    },
    {
      id: "mixed",
      title: "Mixed Interview",
      icon: "🎯",
      description: "Combination of technical and behavioral questions",
      color: "from-orange-500 to-red-500",
      duration: "60-90 min",
      defaultQuestions: 12,
    },
  ];

  // Fetch data on mount
  useEffect(() => {
    fetchInterviews();
    fetchSavedJobs();
    fetchStats();
  }, []);

  // Fetch interviews
  const fetchInterviews = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/interviews", {
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        setInterviews(data.data.interviews);
      }
    } catch (error) {
      console.error("Failed to fetch interviews:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch saved jobs
  const fetchSavedJobs = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/jobs/user/saved",
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (response.ok) {
        setSavedJobs(data.data.jobs || []);
      }
    } catch (error) {
      console.error("Failed to fetch saved jobs:", error);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/interviews/stats",
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (response.ok) {
        setStats(data.data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  // Open start dialog
  const openStartDialog = (type) => {
    setSelectedType(type);
    setQuestionCount(type.defaultQuestions.toString());
    setIsStartDialogOpen(true);
  };

  // Create and start interview
  const handleStartInterview = async () => {
    if (!selectedType) {
      toast.error("Please select an interview type");
      return;
    }

    setCreating(true);

    try {
      const response = await fetch("http://localhost:4000/api/interviews", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType.id,
          difficulty,
          targetJobId: selectedJobId === "none" ? null : selectedJobId,
          questionCount: parseInt(questionCount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create interview");
      }

      toast.success("Interview created! Starting now...");

      // Redirect to interview session page
      router.push(`/mock-interview/${data.data.interview._id}`);
    } catch (error) {
      console.error("Create interview error:", error);
      toast.error(error.message);
    } finally {
      setCreating(false);
    }
  };

  // Delete interview
  const handleDeleteInterview = async () => {
    if (!selectedInterview) return;

    setDeletingId(selectedInterview._id);

    try {
      const response = await fetch(
        `http://localhost:4000/api/interviews/${selectedInterview._id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to delete interview");
      }

      toast.success("Interview deleted successfully!");
      setIsDeleteDialogOpen(false);
      setSelectedInterview(null);
      fetchInterviews(); // Refresh list
      fetchStats(); // Update stats
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete interview");
    } finally {
      setDeletingId(null);
    }
  };

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-blue-600 dark:text-blue-400";
    if (score >= 40) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  // Get difficulty badge
  const getDifficultyBadge = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return {
          variant: "secondary",
          color:
            "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
        };
      case "medium":
        return {
          variant: "default",
          color:
            "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
        };
      case "hard":
        return {
          variant: "destructive",
          color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
        };
      default:
        return { variant: "outline", color: "" };
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading interviews...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Mock Interview Practice
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Simulate real interviews and get AI-powered feedback
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/skills">
              <Button variant="outline">
                <Target className="w-4 h-4 mr-2" />
                My Skills
              </Button>
            </Link>
            <Link href="/jobs">
              <Button variant="outline">
                <Briefcase className="w-4 h-4 mr-2" />
                Browse Jobs
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Interviews</CardDescription>
              <CardTitle className="text-3xl">
                {stats.totalInterviews}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <MessageSquare className="w-4 h-4" />
                <span>Practice sessions</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="pb-3">
              <CardDescription>Average Score</CardDescription>
              <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                {stats.averageScore}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span>Overall performance</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardDescription>Practice Hours</CardDescription>
              <CardTitle className="text-3xl text-blue-600 dark:text-blue-400">
                {stats.totalHours}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>Time invested</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader className="pb-3">
              <CardDescription>Best Score</CardDescription>
              <CardTitle className="text-3xl text-purple-600 dark:text-purple-400">
                {stats.bestScore}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Star className="w-4 h-4 text-purple-500" />
                <span>Personal record</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Interview Types */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.2 }}
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Choose Interview Type
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Select a category to start practicing
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {interviewTypes.map((type) => (
            <motion.div
              key={type.id}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="h-full hover:shadow-xl transition-shadow overflow-hidden">
                <div className={`h-2 bg-gradient-to-r ${type.color}`}></div>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-4xl">{type.icon}</div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{type.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {type.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="text-xs">
                      <Clock className="w-3 h-3 mr-1" />
                      {type.duration}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      <MessageSquare className="w-3 h-3 mr-1" />
                      {type.defaultQuestions} questions
                    </Badge>
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => openStartDialog(type)}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Interview
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Interview History */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Recent Practice Sessions
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Track your progress and review past interviews
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            {interviews.length > 0 ? (
              <div className="space-y-4">
                {interviews.map((interview) => {
                  const difficultyBadge = getDifficultyBadge(
                    interview.difficulty,
                  );

                  return (
                    <motion.div
                      key={interview._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xl">
                          {interview.totalScore || 0}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {interview.type.charAt(0).toUpperCase() +
                                interview.type.slice(1)}{" "}
                              Interview
                            </h3>
                            {interview.targetJobTitle && (
                              <Badge variant="outline" className="text-xs">
                                {interview.targetJobTitle}
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>
                                {new Date(
                                  interview.createdAt,
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            {interview.duration && (
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {formatDuration(interview.duration)}
                                </span>
                              </div>
                            )}
                            <Badge
                              className={`text-xs ${difficultyBadge.color}`}
                            >
                              {interview.difficulty}
                            </Badge>
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>
                                {interview.questions.length} questions
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          {interview.status === "completed" ? (
                            <>
                              <div
                                className={`text-2xl font-bold ${getScoreColor(interview.totalScore)}`}
                              >
                                {interview.totalScore}%
                              </div>
                              <Badge
                                variant="secondary"
                                className="text-xs mt-1"
                              >
                                {interview.status}
                              </Badge>
                            </>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              {interview.status}
                            </Badge>
                          )}
                        </div>
                        <Link href={`/mock-interview/${interview._id}`}>
                          <Button size="sm" variant="outline">
                            {interview.status === "completed"
                              ? "View Results"
                              : "Continue"}
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                          onClick={() => {
                            setSelectedInterview(interview);
                            setIsDeleteDialogOpen(true);
                          }}
                          disabled={deletingId === interview._id}
                        >
                          {deletingId === interview._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  No practice sessions yet
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Start your first interview to begin practicing!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Tips Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Interview Tips
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white flex-shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Take Your Time</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Think through your answers carefully before responding
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center text-white flex-shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">
                    Use STAR Method
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Structure behavioral answers: Situation, Task, Action,
                    Result
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-pink-500 flex items-center justify-center text-white flex-shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">
                    Review Feedback
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Analyze AI feedback after each session to improve
                    continuously
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Start Interview Dialog */}
      <Dialog open={isStartDialogOpen} onOpenChange={setIsStartDialogOpen}>
        <DialogContent className="max-w-md">
          {selectedType && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-4xl">{selectedType.icon}</div>
                  <div>
                    <DialogTitle className="text-xl">
                      {selectedType.title}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedType.description}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-4">
                {/* Job Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Target Job (Optional)
                  </label>
                  <Select
                    value={selectedJobId}
                    onValueChange={setSelectedJobId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a job or skip for general practice" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">
                        General Practice (No specific job)
                      </SelectItem>
                      {savedJobs.map((job) => (
                        <SelectItem key={job.id} value={job.id}>
                          {job.title} at {job.company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {savedJobs.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      No saved jobs.{" "}
                      <Link
                        href="/jobs"
                        className="text-blue-500 hover:underline"
                      >
                        Browse jobs
                      </Link>{" "}
                      to tailor your practice.
                    </p>
                  )}
                </div>

                {/* Difficulty */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Difficulty Level
                  </label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">
                        Easy - Beginner friendly
                      </SelectItem>
                      <SelectItem value="medium">
                        Medium - Standard questions
                      </SelectItem>
                      <SelectItem value="hard">
                        Hard - Advanced level
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Number of Questions */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Number of Questions
                  </label>
                  <Select
                    value={questionCount}
                    onValueChange={setQuestionCount}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">
                        5 questions - Quick practice (~15 min)
                      </SelectItem>
                      <SelectItem value="8">
                        8 questions - Short session (~25 min)
                      </SelectItem>
                      <SelectItem value="10">
                        10 questions - Standard (~35 min)
                      </SelectItem>
                      <SelectItem value="15">
                        15 questions - Full interview (~50 min)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-2">
                      <Brain className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        Questions will be generated based on your skills,
                        selected difficulty, and target job. You'll receive
                        detailed AI feedback after each answer.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsStartDialogOpen(false)}
                  disabled={creating}
                >
                  Cancel
                </Button>
                <Button onClick={handleStartInterview} disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Start Interview
                    </>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Interview?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this interview practice session?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteInterview}
              className="bg-red-500 hover:bg-red-600"
            >
              {deletingId ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
