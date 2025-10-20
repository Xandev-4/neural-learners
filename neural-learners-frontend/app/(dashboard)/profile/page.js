"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // ← NEW: Added router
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
  User,
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Link2,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Edit,
  Award,
  Target,
  TrendingUp,
  BookOpen,
  Zap,
  Clock,
  CheckCircle2,
  Star,
  LogOut, // ← NEW: Added LogOut icon
} from "lucide-react";
import { toast } from "sonner"; // ← NEW: For logout notification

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

export default function ProfilePage() {
  const motion = useMotion();
  const router = useRouter(); // ← NEW: Router for redirect

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false); // ← NEW: Logout state

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch current user info
        const userRes = await fetch("http://localhost:4000/api/auth/me", {
          credentials: "include",
        });
        const userData = await userRes.json();

        // Fetch profile data
        const profileRes = await fetch("http://localhost:4000/api/profile", {
          credentials: "include",
        });
        const profileData = await profileRes.json();

        // ← NEW: Fetch top skills from Skills collection
        const skillsRes = await fetch("http://localhost:4000/api/skills", {
          credentials: "include",
        });
        const skillsData = await skillsRes.json();

        // ← NEW: Fetch calculated stats
        const statsRes = await fetch(
          "http://localhost:4000/api/profile/stats",
          {
            credentials: "include",
          },
        );
        const statsData = await statsRes.json();

        // Get top 5 skills sorted by level
        const topSkills = skillsData.skills
          .sort((a, b) => b.level - a.level)
          .slice(0, 5)
          .map((skill) => ({
            name: skill.name,
            level: skill.level,
            color: getRandomColor(),
          }));

        setUser({
          name: userData.user.name,
          email: userData.user.email,
          avatar: profileData.profile?.avatar || "👤",
          role: profileData.profile?.role || "New User",
          location: profileData.profile?.location || "Not specified",
          joinDate: new Date(
            userData.user.createdAt || Date.now(),
          ).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
          bio:
            profileData.profile?.bio ||
            "No bio yet. Click Edit Profile to add one!",

          stats: statsData.stats, // ← Use calculated stats from backend!

          education: profileData.profile?.education || [],
          experience: profileData.profile?.experience || [],
          topSkills: topSkills,
          recentAchievements: [],
          socialLinks: profileData.profile?.socialLinks || {
            github: "",
            linkedin: "",
            twitter: "",
            portfolio: "",
          },
          preferences: profileData.profile?.preferences || {
            learningGoal: "",
            targetRole: "",
            availability: "",
            preferredWorkMode: "",
          },
        });

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Helper function
  const getRandomColor = () => {
    const colors = [
      "bg-red-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-orange-500",
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // ← NEW: Logout handler
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("http://localhost:4000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      toast.success("Logged out successfully!");
      router.push("/login"); // ← Redirect to login
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-500">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              My Profile
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your personal information and preferences
            </p>
          </div>
          {/* ← CHANGED: Added logout button */}
          <div className="flex gap-3">
            <Link href="/profile/edit">
              <Button>
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                  Logging out...
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Profile Header Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card className="overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

          <CardContent className="relative pt-0">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-16">
                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-6xl border-4 border-white dark:border-gray-900 shadow-xl">
                  {user.avatar}
                </div>
                <div className="pb-2">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {user.name}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {user.role}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{user.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Joined {user.joinDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Badge variant="secondary" className="text-sm">
                  Level {user.stats.level}
                </Badge>
                <Badge variant="secondary" className="text-sm">
                  {user.stats.points} Points
                </Badge>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-gray-700 dark:text-gray-300">{user.bio}</p>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              {user.socialLinks.github && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={`https://${user.socialLinks.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="w-4 h-4 mr-2" />
                    GitHub
                  </a>
                </Button>
              )}
              {user.socialLinks.linkedin && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={`https://${user.socialLinks.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin className="w-4 h-4 mr-2" />
                    LinkedIn
                  </a>
                </Button>
              )}
              {user.socialLinks.twitter && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={`https://${user.socialLinks.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Twitter className="w-4 h-4 mr-2" />
                    Twitter
                  </a>
                </Button>
              )}
              {user.socialLinks.portfolio && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={`https://${user.socialLinks.portfolio}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    Portfolio
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold">{user.stats.level}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Level
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <Star className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
              <div className="text-2xl font-bold">{user.stats.points}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Points
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold">{user.stats.streak}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Day Streak
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold">
                {user.stats.coursesCompleted}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Courses
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold">
                {user.stats.skillsMastered}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Skills
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card>
            <CardContent className="pt-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-pink-500" />
              <div className="text-2xl font-bold">
                {user.stats.hoursLearned}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Hours
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Main Content Tabs - Rest stays the same */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {user.education.length > 0 ? (
                    user.education.map((edu, index) => (
                      <div
                        key={index}
                        className="border-l-2 border-blue-500 pl-4"
                      >
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {edu.degree}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {edu.school}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {edu.year}
                          </Badge>
                          {edu.current && (
                            <Badge className="text-xs bg-green-500">
                              Current
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No education added yet
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    Experience
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {user.experience.length > 0 ? (
                    user.experience.map((exp, index) => (
                      <div
                        key={index}
                        className="border-l-2 border-purple-500 pl-4"
                      >
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {exp.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {exp.company}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {exp.period}
                          </Badge>
                          {exp.current && (
                            <Badge className="text-xs bg-green-500">
                              Current
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">
                      No experience added yet
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="skills">
            <Card>
              <CardHeader>
                <CardTitle>Top Skills</CardTitle>
                <CardDescription>Your most proficient skills</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {user.topSkills.length > 0 ? (
                  <>
                    {user.topSkills.map((skill, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{skill.name}</span>
                          <span className="text-sm font-bold">
                            {skill.level}%
                          </span>
                        </div>
                        <Progress value={skill.level} className="h-2" />
                      </div>
                    ))}
                    <Link href="/skills">
                      <Button variant="outline" className="w-full mt-4">
                        View All Skills
                      </Button>
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">
                    No skills added yet. Click Edit Profile to add some!
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle>All Achievements</CardTitle>
                <CardDescription>
                  Your earned badges and milestones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">
                  Achievements feature coming soon!
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle>Career Preferences</CardTitle>
                <CardDescription>
                  Your goals and job preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Learning Goal
                    </label>
                    <p className="text-gray-900 dark:text-white mt-1">
                      {user.preferences.learningGoal || "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Target Role
                    </label>
                    <p className="text-gray-900 dark:text-white mt-1">
                      {user.preferences.targetRole || "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Availability
                    </label>
                    <p className="text-gray-900 dark:text-white mt-1">
                      {user.preferences.availability || "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Work Mode
                    </label>
                    <p className="text-gray-900 dark:text-white mt-1">
                      {user.preferences.preferredWorkMode || "Not set"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
