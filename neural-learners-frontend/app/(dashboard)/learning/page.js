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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Brain,
  BookOpen,
  Plus,
  Play,
  Clock,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Video,
  FileText,
  Target,
  Zap,
  BarChart3,
  Award,
  Search,
  Filter,
  ChevronRight,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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

export default function LearningPage() {
  const motion = useMotion();

  // State management
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    inProgress: 0,
    completed: 0,
    totalHours: 0,
  });

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form state
  const [courseForm, setCourseForm] = useState({
    name: "",
    description: "",
    category: "programming",
    difficulty: "beginner",
    chapters: 5,
    includeVideo: true,
  });

  // Fetch courses and stats on mount
  useEffect(() => {
    fetchCourses();
    fetchStats();
  }, []);

  // Fetch courses from backend
  const fetchCourses = async () => {
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== "all") params.append("category", categoryFilter);
      if (searchQuery) params.append("search", searchQuery);

      const response = await fetch(
        `http://localhost:4000/api/courses?${params.toString()}`,
        { credentials: "include" },
      );
      const data = await response.json();

      setCourses(data.courses);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      toast.error("Failed to load courses");
      setLoading(false);
    }
  };

  // Fetch stats from backend
  const fetchStats = async () => {
    try {
      const response = await fetch(
        "http://localhost:4000/api/courses/user/stats",
        {
          credentials: "include",
        },
      );
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  // Refetch when filters change
  useEffect(() => {
    if (!loading) {
      fetchCourses();
    }
  }, [categoryFilter, searchQuery]);

  // Handle course generation with real backend
  const handleGenerateCourse = async () => {
    if (!courseForm.name.trim()) {
      toast.error("Please enter a course name");
      return;
    }

    setIsGenerating(true);
    toast.info(
      "🤖 AI is generating your course... This may take 30-60 seconds",
    );

    try {
      const response = await fetch(
        "http://localhost:4000/api/courses/generate",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: courseForm.name,
            description: courseForm.description,
            category: courseForm.category,
            difficulty: courseForm.difficulty,
            chapters: courseForm.chapters,
            includeVideo: courseForm.includeVideo,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate course");
      }

      toast.success("🎉 Course generated successfully!");
      setIsCreateDialogOpen(false);
      setCourseForm({
        name: "",
        description: "",
        category: "programming",
        difficulty: "beginner",
        chapters: 5,
        includeVideo: true,
      });

      // Refresh courses and stats
      fetchCourses();
      fetchStats();
    } catch (error) {
      console.error("Course generation error:", error);
      toast.error(error.message || "Failed to generate course");
    } finally {
      setIsGenerating(false);
    }
  };

  // Filter courses (client-side for better UX)
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Categorize courses
  const myCourses = filteredCourses.filter((c) => c.createdBy === "You");
  const inProgressCourses = filteredCourses.filter(
    (c) => c.status === "in-progress",
  );
  const completedCourses = filteredCourses.filter(
    (c) => c.status === "completed",
  );

  // Get difficulty badge
  const getDifficultyBadge = (difficulty) => {
    const badges = {
      beginner: { variant: "secondary", color: "text-green-600" },
      intermediate: { variant: "default", color: "text-blue-600" },
      advanced: { variant: "destructive", color: "text-purple-600" },
    };
    return badges[difficulty] || badges.beginner;
  };

  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return {
          label: "Completed",
          icon: CheckCircle2,
          color:
            "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
        };
      case "in-progress":
        return {
          label: "In Progress",
          icon: Play,
          color:
            "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
        };
      default:
        return {
          label: "Not Started",
          icon: BookOpen,
          color:
            "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        };
    }
  };

  // Handle delete course
  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/courses/${courseToDelete.id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete course");
      }

      toast.success(`"${courseToDelete.name}" deleted successfully`);
      setIsDeleteDialogOpen(false);
      setCourseToDelete(null);

      // Refresh courses and stats
      fetchCourses();
      fetchStats();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Open delete confirmation
  const openDeleteDialog = (course, event) => {
    event.preventDefault(); // Prevent navigation
    event.stopPropagation();
    setCourseToDelete(course);
    setIsDeleteDialogOpen(true);
  };

  // Course Card Component
  const CourseCard = ({ course }) => {
    console.log("Course:", course.name, "CreatedBy:", course.createdBy);

    const difficultyBadge = getDifficultyBadge(course.difficulty);
    const statusBadge = getStatusBadge(course.status);
    const StatusIcon = statusBadge.icon;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="hover:shadow-xl transition-shadow h-full relative">
          {/* ← NEW: Delete button (only for user's courses) */}
          {course.createdBy === "You" && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 z-10"
              onClick={(e) => openDeleteDialog(course, e)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}

          <Link href={`/learning/${course.id}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-3xl">
                  {course.thumbnail}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg line-clamp-1 pr-8">
                    {course.name}
                  </CardTitle>
                  <CardDescription className="text-xs mt-1 line-clamp-2">
                    {course.description}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <Badge
                      variant={difficultyBadge.variant}
                      className="text-xs capitalize"
                    >
                      {course.difficulty}
                    </Badge>
                    <Badge className={`text-xs ${statusBadge.color}`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusBadge.label}
                    </Badge>
                    {course.hasVideo && (
                      <Badge variant="outline" className="text-xs">
                        <Video className="w-3 h-3 mr-1" />
                        Video
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  <span>{course.chapters} chapters</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{course.duration}</span>
                </div>
              </div>

              {course.progress > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 dark:text-gray-400">
                      Progress
                    </span>
                    <span className="font-semibold">{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} className="h-2" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {course.completedChapters}/{course.chapters} chapters
                    completed
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button className="flex-1" size="sm">
                  {course.status === "completed"
                    ? "Review"
                    : course.status === "in-progress"
                      ? "Continue"
                      : "Start Learning"}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Link>
        </Card>
      </motion.div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading courses...</p>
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
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Brain className="w-8 h-8 text-purple-600" />
              AI Learning
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Generate personalized courses with AI and track your learning
              progress
            </p>
          </div>
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Sparkles className="w-4 h-4" />
                Generate New Course
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  Create AI-Generated Course
                </DialogTitle>
                <DialogDescription>
                  AI will generate a complete course with chapters, topics, and
                  content based on your requirements
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="course-name">Course Topic *</Label>
                  <Input
                    id="course-name"
                    placeholder="e.g., React Native, Machine Learning, UI/UX Design"
                    value={courseForm.name}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Add more details about what you want to learn..."
                    rows={3}
                    value={courseForm.description}
                    onChange={(e) =>
                      setCourseForm({
                        ...courseForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={courseForm.category}
                      onValueChange={(value) =>
                        setCourseForm({ ...courseForm, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="programming">
                          💻 Programming
                        </SelectItem>
                        <SelectItem value="design">🎨 Design</SelectItem>
                        <SelectItem value="data-science">
                          📊 Data Science
                        </SelectItem>
                        <SelectItem value="business">💼 Business</SelectItem>
                        <SelectItem value="marketing">📈 Marketing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="difficulty">Difficulty Level</Label>
                    <Select
                      value={courseForm.difficulty}
                      onValueChange={(value) =>
                        setCourseForm({ ...courseForm, difficulty: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="chapters">Number of Chapters</Label>
                    <Select
                      value={courseForm.chapters.toString()}
                      onValueChange={(value) =>
                        setCourseForm({
                          ...courseForm,
                          chapters: parseInt(value),
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 Chapters</SelectItem>
                        <SelectItem value="5">5 Chapters</SelectItem>
                        <SelectItem value="8">8 Chapters</SelectItem>
                        <SelectItem value="10">10 Chapters</SelectItem>
                        <SelectItem value="12">12 Chapters</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="video">Include Video Tutorials</Label>
                    <Select
                      value={courseForm.includeVideo.toString()}
                      onValueChange={(value) =>
                        setCourseForm({
                          ...courseForm,
                          includeVideo: value === "true",
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes, with videos</SelectItem>
                        <SelectItem value="false">No videos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Card className="bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        <p className="font-semibold mb-1">AI will generate:</p>
                        <ul className="list-disc list-inside space-y-1 text-xs">
                          <li>
                            Complete course outline with {courseForm.chapters}{" "}
                            chapters
                          </li>
                          <li>Detailed topics for each chapter</li>
                          <li>AI-generated content and explanations</li>
                          {courseForm.includeVideo && (
                            <li>
                              YouTube video recommendations for each topic
                            </li>
                          )}
                          <li>Personalized learning path</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                  disabled={isGenerating}
                >
                  Cancel
                </Button>
                <Button onClick={handleGenerateCourse} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <Zap className="w-4 h-4 mr-2 animate-pulse" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Course
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
              <CardDescription>Total Courses</CardDescription>
              <CardTitle className="text-3xl">{stats.totalCourses}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <BookOpen className="w-4 h-4" />
                <span>Enrolled courses</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-blue-600 dark:text-blue-400">
                {stats.inProgress}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span>Currently learning</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                {stats.completed}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Finished courses</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader className="pb-3">
              <CardDescription>Learning Hours</CardDescription>
              <CardTitle className="text-3xl text-purple-600 dark:text-purple-400">
                {stats.totalHours}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4 text-purple-500" />
                <span>Total content</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Search and Filter */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search courses..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="programming">💻 Programming</SelectItem>
                  <SelectItem value="design">🎨 Design</SelectItem>
                  <SelectItem value="data-science">📊 Data Science</SelectItem>
                  <SelectItem value="business">💼 Business</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Courses Tabs */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.2 }}
      >
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="all">
              All ({filteredCourses.length})
            </TabsTrigger>
            <TabsTrigger value="mine">
              <Brain className="w-4 h-4 mr-1" />
              My Courses ({myCourses.length})
            </TabsTrigger>
            <TabsTrigger value="progress">
              <TrendingUp className="w-4 h-4 mr-1" />
              In Progress ({inProgressCourses.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              <Award className="w-4 h-4 mr-1" />
              Completed ({completedCourses.length})
            </TabsTrigger>
          </TabsList>

          {/* All Courses */}
          <TabsContent value="all">
            <AnimatePresence mode="popLayout">
              {filteredCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="mb-4">
                      No courses found. Generate your first AI course!
                    </p>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Course
                    </Button>
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* My Courses */}
          <TabsContent value="mine">
            <AnimatePresence mode="popLayout">
              {myCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No courses generated yet. Create your first AI-powered
                    course!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* In Progress */}
          <TabsContent value="progress">
            <AnimatePresence mode="popLayout">
              {inProgressCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {inProgressCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No courses in progress. Start learning!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Completed */}
          <TabsContent value="completed">
            <AnimatePresence mode="popLayout">
              {completedCourses.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No completed courses yet. Keep learning!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* DELETE DIALOG */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              {/* ← FIX: Use <div> instead of <p> */}
              <div>
                Are you sure you want to delete{" "}
                <strong>{courseToDelete?.name}</strong>?
                <br />
                <br />
                This will permanently delete:
                <ul className="list-disc list-inside mt-2 text-sm">
                  <li>All {courseToDelete?.chapters} chapters</li>
                  <li>Your progress ({courseToDelete?.progress}%)</li>
                  <li>All AI-generated content</li>
                </ul>
                <br />
                <span className="text-red-600 dark:text-red-400 font-semibold">
                  This action cannot be undone.
                </span>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              disabled={isDeleting}
              className="bg-red-500 hover:bg-red-600"
            >
              {isDeleting ? "Deleting..." : "Delete Course"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
