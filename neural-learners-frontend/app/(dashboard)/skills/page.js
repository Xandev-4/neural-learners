"use client";

import { useState, useEffect } from "react"; // ← Added useEffect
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
  Target,
  TrendingUp,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  Plus,
  Search,
  Edit,
  Trash2,
  Filter,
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

// Skill icons library
const skillIcons = {
  JavaScript: "⚡",
  Python: "🐍",
  React: "⚛️",
  "Node.js": "🟢",
  "HTML/CSS": "🎨",
  TypeScript: "📘",
  Git: "📦",
  Docker: "🐳",
  AWS: "☁️",
  Communication: "💬",
  Leadership: "👑",
  "Problem Solving": "🧩",
  default: "📚",
};

// ========================================
// RECOMMENDED LEARNING PATHS COMPONENT
// Purpose: Fetch and display learning paths with user progress
// ========================================
function RecommendedLearningPaths() {
  const motion = useMotion();
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch learning paths on mount
  useEffect(() => {
    fetchPaths();
  }, []);

  const fetchPaths = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/learning-paths", {
        credentials: "include",
      });
      const data = await response.json();

      // Get top 3 paths (most popular or user's enrolled paths)
      const topPaths = data.paths.slice(0, 3);
      setPaths(topPaths);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch paths:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Recommended Learning Paths
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Structured roadmaps to achieve your career goals
          </p>
        </div>
        <Link href="/skills/learning-paths">
          <Button variant="outline">
            View All Paths <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {paths.map((path) => (
          <motion.div
            key={path.id}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="h-full hover:shadow-xl transition-shadow overflow-hidden">
              <div className={`h-2 bg-gradient-to-r ${path.color}`}></div>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-3xl">{path.icon}</div>
                  <div>
                    <CardTitle className="text-lg">{path.name}</CardTitle>
                    <CardDescription>{path.duration}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      {path.isEnrolled ? "Your Progress" : "Match Score"}
                    </span>
                    <span className="font-bold">{path.currentProgress}%</span>
                  </div>
                  <Progress value={path.currentProgress} className="h-2" />
                  {path.isEnrolled && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Milestone {path.currentMilestone} of{" "}
                      {path.milestonesCount}
                    </p>
                  )}
                </div>

                {/* Key Skills */}
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Key Skills:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {path.skills.slice(0, 4).map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs"
                      >
                        {skill.name}
                      </Badge>
                    ))}
                    {path.skills.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{path.skills.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {path.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    {path.metrics.estimatedSalary}
                  </span>
                </div>

                {/* Action Button */}
                <Link href={`/skills/learning-paths?path=${path.id}`}>
                  <Button className="w-full">
                    {path.isEnrolled ? (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Continue Learning
                      </>
                    ) : (
                      <>
                        <Target className="w-4 h-4 mr-2" />
                        View Path
                      </>
                    )}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {paths.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">
              No Learning Paths Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Explore our structured learning paths to achieve your career goals
            </p>
            <Link href="/skills/learning-paths">
              <Button>
                Browse All Paths <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </>
  );
}

export default function SkillsPage() {
  const motion = useMotion();

  // ← CHANGED: State for real data
  const [skills, setSkills] = useState([]);
  const [stats, setStats] = useState({
    totalSkills: 0,
    masteredSkills: 0,
    inProgressSkills: 0,
    totalHours: 0,
  });
  const [loading, setLoading] = useState(true); // ← NEW: Loading state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [saving, setSaving] = useState(false); // ← NEW: Saving state

  // Form state for add/edit
  const [formData, setFormData] = useState({
    name: "",
    category: "technical",
    level: 0,
    hours: 0,
  });

  // ← NEW: Fetch skills on mount
  useEffect(() => {
    fetchSkills();
    fetchStats();
  }, []);

  // ← NEW: Fetch skills from backend
  const fetchSkills = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/skills", {
        credentials: "include",
      });
      const data = await response.json();

      // Add UI properties (icon, color) to each skill
      const skillsWithUI = data.skills.map((skill) => ({
        ...skill,
        icon: getSkillIcon(skill.name),
        color: getRandomColor(),
      }));

      setSkills(skillsWithUI);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch skills:", error);
      toast.error("Failed to load skills");
      setLoading(false);
    }
  };

  // ← NEW: Fetch stats from backend
  const fetchStats = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/skills/stats", {
        credentials: "include",
      });
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  // Get skill icon
  const getSkillIcon = (name) => skillIcons[name] || skillIcons.default;

  // Get random color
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

  // Filter and search skills (client-side)
  const filteredSkills = skills.filter((skill) => {
    const matchesSearch = skill.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || skill.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Categorize skills
  const masteredSkills = filteredSkills.filter((s) => s.level >= 80);
  const inProgressSkills = filteredSkills.filter(
    (s) => s.level > 0 && s.level < 80,
  );
  const toLearnSkills = filteredSkills.filter((s) => s.level === 0);

  // ← CHANGED: Handle Add Skill with backend
  const handleAddSkill = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a skill name");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("http://localhost:4000/api/skills", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category,
          level: parseInt(formData.level),
          hours: parseInt(formData.hours),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to add skill");
      }

      toast.success(`${formData.name} added successfully!`);
      setIsAddDialogOpen(false);
      setFormData({ name: "", category: "technical", level: 0, hours: 0 });

      // Refresh data
      fetchSkills();
      fetchStats();
    } catch (error) {
      console.error("Add skill error:", error);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  // ← CHANGED: Handle Edit Skill with backend
  const handleEditSkill = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter a skill name");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:4000/api/skills/${selectedSkill._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            category: formData.category,
            level: parseInt(formData.level),
            hours: parseInt(formData.hours),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update skill");
      }

      toast.success("Skill updated successfully!");
      setIsEditDialogOpen(false);
      setSelectedSkill(null);
      setFormData({ name: "", category: "technical", level: 0, hours: 0 });

      // Refresh data
      fetchSkills();
      fetchStats();
    } catch (error) {
      console.error("Update skill error:", error);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  // ← CHANGED: Handle Delete Skill with backend
  const handleDeleteSkill = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/skills/${selectedSkill._id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete skill");
      }

      toast.success("Skill deleted successfully!");
      setIsDeleteDialogOpen(false);
      setSelectedSkill(null);

      // Refresh data
      fetchSkills();
      fetchStats();
    } catch (error) {
      console.error("Delete skill error:", error);
      toast.error(error.message);
    }
  };

  // Open edit dialog
  const openEditDialog = (skill) => {
    setSelectedSkill(skill);
    setFormData({
      name: skill.name,
      category: skill.category,
      level: skill.level,
      hours: skill.hours,
    });
    setIsEditDialogOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (skill) => {
    setSelectedSkill(skill);
    setIsDeleteDialogOpen(true);
  };

  // Skill Card Component
  const SkillCard = ({ skill }) => {
    const statusBadge =
      skill.level >= 80
        ? {
            label: "Mastered",
            variant: "default",
            color: "border-green-200 dark:border-green-800",
          }
        : skill.level > 0
          ? {
              label: "In Progress",
              variant: "secondary",
              color: "border-blue-200 dark:border-blue-800",
            }
          : { label: "Not Started", variant: "outline", color: "" };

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
          className={`hover:shadow-lg transition-shadow ${statusBadge.color}`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg ${skill.color} flex items-center justify-center text-2xl ${skill.level === 0 ? "opacity-50" : ""}`}
                >
                  {skill.icon}
                </div>
                <div>
                  <CardTitle className="text-base">{skill.name}</CardTitle>
                  <Badge variant={statusBadge.variant} className="mt-1 text-xs">
                    {statusBadge.label}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={() => openEditDialog(skill)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                  onClick={() => openDeleteDialog(skill)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {skill.level > 0 && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">
                    {skill.level >= 80 ? "Proficiency" : "Progress"}
                  </span>
                  <span className="font-bold">{skill.level}%</span>
                </div>
                <Progress value={skill.level} className="h-2" />
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{skill.hours} hours</span>
              </div>
              {skill.level > 0 && skill.level < 100 && (
                <Button size="sm" variant="ghost" className="h-7 text-xs">
                  Continue
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  // ← NEW: Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading skills...</p>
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
              Your Skills
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Track your progress and identify areas for growth
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/skills/gap-analysis">
              <Button variant="outline">
                <Target className="w-4 h-4 mr-2" />
                Gap Analysis
              </Button>
            </Link>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Skill
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Skill</DialogTitle>
                  <DialogDescription>
                    Add a skill to track your learning progress
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Skill Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g., Python, Leadership"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="soft">Soft Skills</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="level">Proficiency Level (0-100%)</Label>
                    <Input
                      id="level"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.level}
                      onChange={(e) =>
                        setFormData({ ...formData, level: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hours">Hours Invested</Label>
                    <Input
                      id="hours"
                      type="number"
                      min="0"
                      value={formData.hours}
                      onChange={(e) =>
                        setFormData({ ...formData, hours: e.target.value })
                      }
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                  {/* ← CHANGED: Show saving state */}
                  <Button onClick={handleAddSkill} disabled={saving}>
                    {saving ? "Adding..." : "Add Skill"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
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
                  placeholder="Search skills..."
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
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="soft">Soft Skills</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(searchQuery || categoryFilter !== "all") && (
              <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                Found {filteredSkills.length} skill
                {filteredSkills.length !== 1 ? "s" : ""}
                {searchQuery && ` matching "${searchQuery}"`}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Cards - Using REAL backend data */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Skills</CardDescription>
              <CardTitle className="text-3xl">{stats.totalSkills}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <BookOpen className="w-4 h-4" />
                <span>Across all categories</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="pb-3">
              <CardDescription>Mastered</CardDescription>
              <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                {stats.masteredSkills}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>80%+ proficiency</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-blue-600 dark:text-blue-400">
                {stats.inProgressSkills}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span>Actively learning</span>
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
                <span>Time invested</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Skills Tabs */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="all">All ({filteredSkills.length})</TabsTrigger>
            <TabsTrigger value="mastered" className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              Mastered ({masteredSkills.length})
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Progress ({inProgressSkills.length})
            </TabsTrigger>
            <TabsTrigger value="learn" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              To Learn ({toLearnSkills.length})
            </TabsTrigger>
          </TabsList>

          {/* All Skills */}
          <TabsContent value="all">
            <AnimatePresence mode="popLayout">
              {filteredSkills.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSkills.map((skill) => (
                    <SkillCard key={skill._id} skill={skill} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    {skills.length === 0
                      ? 'No skills yet. Click "Add Skill" to get started!'
                      : "No skills found. Try adjusting your filters."}
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Mastered Skills */}
          <TabsContent value="mastered">
            <AnimatePresence mode="popLayout">
              {masteredSkills.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {masteredSkills.map((skill) => (
                    <SkillCard key={skill._id} skill={skill} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No mastered skills yet. Keep learning!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* In Progress Skills */}
          <TabsContent value="progress">
            <AnimatePresence mode="popLayout">
              {inProgressSkills.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {inProgressSkills.map((skill) => (
                    <SkillCard key={skill._id} skill={skill} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No skills in progress. Start learning something new!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* To Learn Skills */}
          <TabsContent value="learn">
            <AnimatePresence mode="popLayout">
              {toLearnSkills.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {toLearnSkills.map((skill) => (
                    <SkillCard key={skill._id} skill={skill} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    All skills started! Add new skills to expand your learning.
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Skill</DialogTitle>
            <DialogDescription>Update your skill information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Skill Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="soft">Soft Skills</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-level">Proficiency Level (0-100%)</Label>
              <Input
                id="edit-level"
                type="number"
                min="0"
                max="100"
                value={formData.level}
                onChange={(e) =>
                  setFormData({ ...formData, level: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-hours">Hours Invested</Label>
              <Input
                id="edit-hours"
                type="number"
                min="0"
                value={formData.hours}
                onChange={(e) =>
                  setFormData({ ...formData, hours: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            {/* ← CHANGED: Show saving state */}
            <Button onClick={handleEditSkill} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <strong>{selectedSkill?.name}</strong> from your skills list. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSkill}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Recommended Learning Paths */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.4 }}
      >
        <RecommendedLearningPaths />
      </motion.div>
    </div>
  );
}
