"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { useMotion } from "@/components/motion-wrapper";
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
  Award,
  Trophy,
  Target,
  Flame,
  Star,
  Zap,
  Crown,
  TrendingUp,
  BookOpen,
  Code,
  Briefcase,
  Users,
  Calendar,
  Lock,
  CheckCircle2,
  Clock,
  Sparkles,
  Loader2,
  Brain,
  Lightbulb,
} from "lucide-react";
import { toast } from "sonner";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function AchievementsPage() {
  const motion = useMotion();

  // State
  const [loading, setLoading] = useState(true);
  const [achievements, setAchievements] = useState(null);
  const [badges, setBadges] = useState([]);
  const [insights, setInsights] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchAchievements();
    fetchBadges();
  }, []);

  const fetchAchievements = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/achievements", {
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        setAchievements(data.data.achievements);
      }
    } catch (error) {
      console.error("Failed to fetch achievements:", error);
      toast.error("Failed to load achievements");
    } finally {
      setLoading(false);
    }
  };

  const fetchBadges = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/achievements/badges",
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (response.ok) {
        setBadges(data.data.badges);
      }
    } catch (error) {
      console.error("Failed to fetch badges:", error);
    }
  };

  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const response = await fetch(
        "http://localhost:4000/api/achievements/insights",
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (response.ok) {
        setInsights(data.data.insights);
      }
    } catch (error) {
      console.error("Failed to fetch insights:", error);
    } finally {
      setLoadingInsights(false);
    }
  };

  const fetchSuggestions = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/achievements/suggestions",
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (response.ok) {
        setSuggestions(data.data.suggestions);
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
    }
  };

  // Get rarity color
  const getRarityColor = (rarity) => {
    switch (rarity) {
      case "common":
        return "from-gray-400 to-gray-600";
      case "rare":
        return "from-blue-400 to-blue-600";
      case "epic":
        return "from-purple-400 to-purple-600";
      case "legendary":
        return "from-yellow-400 to-orange-600";
      default:
        return "from-gray-400 to-gray-600";
    }
  };

  const getRarityBadge = (rarity) => {
    const colors = {
      common: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
      rare: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
      epic: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
      legendary:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    };
    return colors[rarity] || colors.common;
  };

  // Filter badges
  const unlockedBadges = badges.filter((b) => b.unlocked);
  const lockedBadges = badges.filter((b) => !b.unlocked);
  const learningBadges = badges.filter((b) => b.category === "learning");
  const skillBadges = badges.filter((b) => b.category === "skills");
  const careerBadges = badges.filter((b) => b.category === "career");
  const streakBadges = badges.filter((b) => b.category === "streak");

  // Calculate level progress
  const nextLevelPoints = achievements ? (achievements.level + 1) * 250 : 250;
  const currentLevelPoints = achievements ? achievements.level * 250 : 0;
  const progressPoints = achievements
    ? achievements.totalPoints - currentLevelPoints
    : 0;
  const levelProgress = achievements
    ? (progressPoints / (nextLevelPoints - currentLevelPoints)) * 100
    : 0;

  // Badge Card Component
  const BadgeCard = ({ badge }) => {
    const isLocked = !badge.unlocked;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card
          className={`hover:shadow-lg transition-shadow ${isLocked ? "opacity-60" : ""}`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div
                  className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getRarityColor(badge.rarity)} flex items-center justify-center text-3xl ${isLocked ? "grayscale" : ""} relative`}
                >
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                      <Lock className="w-6 h-6 text-white" />
                    </div>
                  )}
                  {badge.icon}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-base">{badge.name}</CardTitle>
                  <CardDescription className="text-xs mt-1">
                    {badge.description}
                  </CardDescription>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      className={`text-xs ${getRarityBadge(badge.rarity)}`}
                    >
                      {badge.rarity}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      {badge.points} pts
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          {!badge.unlocked && badge.progress !== undefined && (
            <CardContent className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400">
                  Progress
                </span>
                <span className="font-medium">
                  {badge.progress}/{badge.total}
                </span>
              </div>
              <Progress
                value={(badge.progress / badge.total) * 100}
                className="h-2"
              />
            </CardContent>
          )}
          {badge.unlocked && (
            <CardContent>
              <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Unlocked {new Date(badge.unlockedDate).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          )}
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading achievements...
          </p>
        </div>
      </div>
    );
  }

  if (!achievements) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Failed to load achievements</p>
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
              Achievements
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Track your progress and celebrate your learning journey
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={fetchInsights} disabled={loadingInsights}>
              {loadingInsights ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  AI Insights
                </>
              )}
            </Button>
            <Button variant="outline" onClick={fetchSuggestions}>
              <Lightbulb className="w-4 h-4 mr-2" />
              Suggestions
            </Button>
          </div>
        </div>
      </motion.div>

      {/* AI Insights Card */}
      {insights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI-Powered Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                {insights.message}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* AI Suggestions */}
      {suggestions && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Recommended Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {suggestions.message}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Level & Stats Overview */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white border-none overflow-hidden">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Level Progress */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                    <span className="text-2xl font-bold">
                      {achievements.level}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">
                      Level {achievements.level}
                    </h3>
                    <p className="text-white/80 text-sm">Learning Champion</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress to Level {achievements.level + 1}</span>
                    <span className="font-semibold">
                      {achievements.totalPoints} / {nextLevelPoints}
                    </span>
                  </div>
                  <Progress value={levelProgress} className="h-3 bg-white/20" />
                  <p className="text-xs text-white/70">
                    {nextLevelPoints - achievements.totalPoints} points to next
                    level
                  </p>
                </div>
              </div>

              {/* Streak & Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                  <Flame className="w-8 h-8 mb-2 text-orange-300" />
                  <div className="text-3xl font-bold">
                    {achievements.currentStreak}
                  </div>
                  <div className="text-sm text-white/80">Day Streak</div>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                  <Trophy className="w-8 h-8 mb-2 text-yellow-300" />
                  <div className="text-3xl font-bold">
                    {achievements.longestStreak}
                  </div>
                  <div className="text-sm text-white/80">Best Streak</div>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                  <Star className="w-8 h-8 mb-2 text-yellow-300" />
                  <div className="text-3xl font-bold">
                    {achievements.totalPoints}
                  </div>
                  <div className="text-sm text-white/80">Total Points</div>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-lg p-4">
                  <Award className="w-8 h-8 mb-2 text-blue-300" />
                  <div className="text-3xl font-bold">
                    {achievements.badges.length}
                  </div>
                  <div className="text-sm text-white/80">Badges Earned</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Badges Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Badges Collection
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {unlockedBadges.length} of {badges.length} badges earned
          </p>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto">
            <TabsTrigger value="all">All ({badges.length})</TabsTrigger>
            <TabsTrigger value="unlocked">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Earned ({unlockedBadges.length})
            </TabsTrigger>
            <TabsTrigger value="learning">
              <BookOpen className="w-4 h-4 mr-1" />
              Learning
            </TabsTrigger>
            <TabsTrigger value="skills">
              <Target className="w-4 h-4 mr-1" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="career">
              <Briefcase className="w-4 h-4 mr-1" />
              Career
            </TabsTrigger>
            <TabsTrigger value="streak">
              <Flame className="w-4 h-4 mr-1" />
              Streaks
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {badges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="unlocked">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedBadges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="learning">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {learningBadges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="skills">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {skillBadges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="career">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {careerBadges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="streak">
            <AnimatePresence mode="popLayout">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {streakBadges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
              </div>
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
