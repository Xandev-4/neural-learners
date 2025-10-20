"use client";

import { useState, useEffect } from "react";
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
import { useMotion } from "@/components/motion-wrapper";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Brain,
  Target,
  Briefcase,
  FileText,
  TrendingUp,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  Zap,
  BookOpen,
  Sparkles,
  Calendar,
  Lightbulb,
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

export default function DashboardPage() {
  const motion = useMotion();

  // State management
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [currentPath, setCurrentPath] = useState(null);
  const [todayGoals, setTodayGoals] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [skillProgress, setSkillProgress] = useState([]);

  // AI features state
  const [aiDailyPlan, setAiDailyPlan] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [aiWeeklySummary, setAiWeeklySummary] = useState(null);
  const [aiCareerTimeline, setAiCareerTimeline] = useState(null);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [aiDialogContent, setAiDialogContent] = useState("");
  const [aiDialogTitle, setAiDialogTitle] = useState("");

  // Fetch dashboard data on mount
  useEffect(() => {
    fetchDashboardData();
    fetchAIFeatures();
  }, []);

  // Fetch main dashboard data
  const fetchDashboardData = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/dashboard", {
        credentials: "include",
      });
      const data = await response.json();

      setOverview(data.overview);
      setCurrentPath(data.currentPath);
      setTodayGoals(data.todayGoals);
      setRecentActivities(data.recentActivities);
      setSkillProgress(data.skillProgress);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
      toast.error("Failed to load dashboard data");
      setLoading(false);
    }
  };

  // Fetch AI features
  const fetchAIFeatures = async () => {
    try {
      // Fetch all AI features in parallel
      const [dailyPlan, recommendations, weeklySummary, careerTimeline] =
        await Promise.all([
          fetch("http://localhost:4000/api/dashboard/ai/daily-plan", {
            credentials: "include",
          }).then((r) => r.json()),
          fetch("http://localhost:4000/api/dashboard/ai/recommendations", {
            credentials: "include",
          }).then((r) => r.json()),
          fetch("http://localhost:4000/api/dashboard/ai/weekly-summary", {
            credentials: "include",
          }).then((r) => r.json()),
          fetch("http://localhost:4000/api/dashboard/ai/career-timeline", {
            credentials: "include",
          }).then((r) => r.json()),
        ]);

      setAiDailyPlan(dailyPlan.dailyPlan);
      setAiRecommendations(recommendations.recommendation);
      setAiWeeklySummary(weeklySummary.summary);
      setAiCareerTimeline(careerTimeline.timeline);
    } catch (error) {
      console.error("Failed to fetch AI features:", error);
    }
  };

  // Show AI dialog
  const showAI = (title, content) => {
    setAiDialogTitle(title);
    setAiDialogContent(content);
    setShowAiDialog(true);
  };

  // Get icon for activity type
  const getActivityIcon = (iconName) => {
    const icons = {
      CheckCircle2: CheckCircle2,
      Award: Award,
      Briefcase: Briefcase,
      FileText: FileText,
    };
    return icons[iconName] || CheckCircle2;
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const completedGoals = todayGoals.filter((g) => g.completed).length;
  const goalProgress =
    todayGoals.length > 0 ? (completedGoals / todayGoals.length) * 100 : 0;

  const quickActions = [
    {
      title: "Your Skills",
      description: "Track your progress",
      href: "/skills",
      icon: Brain,
      color: "bg-purple-500",
    },
    {
      title: "Gap Analysis",
      description: "Find skill gaps",
      href: "/skills/gap-analysis",
      icon: Target,
      color: "bg-blue-500",
    },
    {
      title: "Learning Paths",
      description: "Structured learning",
      href: "/skills/learning-paths",
      icon: BookOpen,
      color: "bg-green-500",
    },
    {
      title: "Profile",
      description: "Manage account",
      href: "/profile",
      icon: FileText,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-8">
      {/* AI Dialog */}
      <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              {aiDialogTitle}
            </DialogTitle>
            <DialogDescription className="text-base pt-4 leading-relaxed whitespace-pre-line">
              {aiDialogContent}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setShowAiDialog(false)}>Got it!</Button>
        </DialogContent>
      </Dialog>

      {/* Welcome Header */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Welcome back, {overview?.userName}! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Here's what's happening with your career journey today
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              <Zap className="w-3 h-3 mr-1" />
              {overview?.learningStreak || 0} day streak
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* AI Daily Learning Plan Banner */}
      {aiDailyPlan && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ delay: 0.1 }}
        >
          <Card
            className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-0 cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => showAI("🤖 Your AI Learning Coach", aiDailyPlan)}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Daily Learning Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-purple-100 line-clamp-2">
                {aiDailyPlan}
              </p>
              <Button variant="secondary" className="mt-4" size="sm">
                View Full Plan <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Stats Cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Job Readiness Score */}
        <motion.div variants={fadeInUp}>
          <Card className="relative overflow-hidden border-2 border-indigo-200 dark:border-indigo-800">
            <CardHeader className="pb-3">
              <CardDescription>Job Readiness Score</CardDescription>
              <CardTitle className="text-4xl">
                {overview?.jobReadinessScore || 0}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress
                value={overview?.jobReadinessScore || 0}
                className="h-2"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {(overview?.jobReadinessScore || 0) >= 70
                  ? "Great progress!"
                  : "Keep going!"}
              </p>
            </CardContent>
            <div className="absolute top-4 right-4">
              <TrendingUp className="w-8 h-8 text-indigo-500 opacity-20" />
            </div>
          </Card>
        </motion.div>

        {/* Skills Progress */}
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Skills Mastered</CardDescription>
              <CardTitle className="text-4xl">
                {overview?.skillsCompleted || 0}/{overview?.totalSkills || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress
                value={
                  overview?.totalSkills > 0
                    ? (overview.skillsCompleted / overview.totalSkills) * 100
                    : 0
                }
                className="h-2"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {(overview?.totalSkills || 0) -
                  (overview?.skillsCompleted || 0)}{" "}
                skills remaining
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Learning Streak */}
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Learning Streak</CardDescription>
              <CardTitle className="text-4xl flex items-center gap-2">
                {overview?.learningStreak || 0}
                <span className="text-xl">🔥</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                days in a row
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Keep the momentum going!
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Goals */}
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Today's Goals</CardDescription>
              <CardTitle className="text-4xl">
                {completedGoals}/{todayGoals.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={goalProgress} className="h-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {goalProgress === 100 ? "All done! 🎉" : "Almost there!"}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Learning Path */}
          {currentPath && (
            <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
              <Card className="border-2 border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{currentPath.icon}</div>
                      <div>
                        <CardTitle>{currentPath.name}</CardTitle>
                        <CardDescription>
                          Milestone {currentPath.currentMilestoneOrder} of{" "}
                          {currentPath.totalMilestones}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {currentPath.progress}% Complete
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <Progress value={currentPath.progress} className="h-3 mb-4" />
                  <Link href="/skills/learning-paths">
                    <Button className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Continue Learning
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* AI Features Row */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* AI Recommendations */}
            {aiRecommendations && (
              <motion.div variants={fadeInUp}>
                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20"
                  onClick={() =>
                    showAI(
                      "🎯 Smart Recommendations",
                      aiRecommendations.message ||
                        "Complete a gap analysis to get recommendations!",
                    )
                  }
                >
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-green-600" />
                      AI Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {aiRecommendations.message || "Click to view..."}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* AI Career Timeline */}
            {aiCareerTimeline && (
              <motion.div variants={fadeInUp}>
                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20"
                  onClick={() =>
                    showAI(
                      "📅 Career Timeline",
                      aiCareerTimeline.message ||
                        "Complete a gap analysis to see your timeline!",
                    )
                  }
                >
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-orange-600" />
                      Career Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {aiCareerTimeline.message || "Click to view..."}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Quick Actions */}
          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.title} href={action.href}>
                    <motion.div
                      whileHover={{ y: -5 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${action.color}`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">
                                {action.title}
                              </CardTitle>
                              <CardDescription>
                                {action.description}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Skills Progress */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Skills Progress</CardTitle>
                <CardDescription>Track your learning journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {skillProgress.length > 0 ? (
                  <>
                    {skillProgress.map((skill) => (
                      <div key={skill.name}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {skill.name}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {skill.progress}%
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${skill.progress}%` }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className={`h-full ${skill.color}`}
                          />
                        </div>
                      </div>
                    ))}
                    <Link href="/skills">
                      <Button variant="outline" className="w-full mt-4">
                        View All Skills <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No skills yet. Add your first skill!</p>
                    <Link href="/skills">
                      <Button className="mt-4">Add Skills</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Today's Goals */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Today's Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {todayGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        goal.completed
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      {goal.completed && (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        goal.completed
                          ? "line-through text-gray-500"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {goal.title}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity) => {
                    const Icon = getActivityIcon(activity.icon);
                    return (
                      <div
                        key={activity.id || Math.random()}
                        className="flex items-start gap-3"
                      >
                        <Icon className={`w-5 h-5 mt-0.5 ${activity.color}`} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {activity.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(activity.time).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No recent activity
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Weekly Summary */}
          {aiWeeklySummary && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ delay: 0.3 }}
            >
              <Card
                className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 cursor-pointer hover:shadow-xl transition-shadow"
                onClick={() =>
                  showAI("📈 This Week's Highlights", aiWeeklySummary)
                }
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Weekly Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-indigo-100 line-clamp-3">
                    {aiWeeklySummary}
                  </p>
                  <Button variant="secondary" className="w-full mt-4">
                    View Full Summary
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
