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
  FileText,
  Download,
  Eye,
  Edit,
  Trash2,
  Plus,
  Sparkles,
  Copy,
  Share2,
  Save,
  FileUp,
  Palette,
  Layout,
  Type,
  CheckCircle2,
  Clock,
  Target,
  Briefcase,
  RefreshCw,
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

export default function ResumeBuilderPage() {
  const motion = useMotion();
  const router = useRouter();

  // State for real data
  const [resumes, setResumes] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Resume templates
  const templates = [
    {
      id: "modern",
      name: "Modern",
      description: "Clean and contemporary design with accent colors",
      preview: "📄",
      color: "from-blue-500 to-cyan-500",
      popular: true,
    },
    {
      id: "professional",
      name: "Professional",
      description: "Classic layout perfect for corporate positions",
      preview: "📋",
      color: "from-gray-600 to-gray-800",
      popular: true,
    },
    {
      id: "minimal",
      name: "Minimal",
      description: "Simple and elegant with focus on content",
      preview: "📃",
      color: "from-green-500 to-emerald-500",
      popular: false,
    },
    {
      id: "creative",
      name: "Creative",
      description: "Bold design for creative professionals",
      preview: "🎨",
      color: "from-purple-500 to-pink-500",
      popular: false,
    },
    {
      id: "executive",
      name: "Executive",
      description: "Premium design for senior positions",
      preview: "👔",
      color: "from-amber-600 to-orange-600",
      popular: false,
    },
    {
      id: "tech",
      name: "Tech",
      description: "Perfect for developers and engineers",
      preview: "💻",
      color: "from-indigo-500 to-blue-500",
      popular: true,
    },
  ];

  // State management
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedJobForAI, setSelectedJobForAI] = useState(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAIGenerateDialogOpen, setIsAIGenerateDialogOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [newResumeName, setNewResumeName] = useState("");
  const [targetJobTitle, setTargetJobTitle] = useState("");

  // Fetch resumes on mount
  useEffect(() => {
    fetchResumes();
    fetchSavedJobs();
  }, []);

  // Fetch resumes from backend
  const fetchResumes = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/resumes", {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch resumes");
      }

      setResumes(data.data.resumes);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch resumes:", error);
      toast.error("Failed to load resumes");
      setLoading(false);
    }
  };

  // Fetch saved jobs for AI generation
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

  // Stats
  const stats = {
    totalResumes: resumes.length,
    completed: resumes.filter((r) => r.status === "complete").length,
    drafts: resumes.filter((r) => r.status === "draft").length,
    avgMatchScore:
      resumes.filter((r) => r.matchScore).length > 0
        ? Math.round(
            resumes
              .filter((r) => r.matchScore)
              .reduce((sum, r) => sum + r.matchScore, 0) /
              resumes.filter((r) => r.matchScore).length,
          )
        : 0,
  };

  // Handle create resume from template
  const handleCreateResume = async () => {
    if (!newResumeName.trim()) {
      toast.error("Please enter a resume name");
      return;
    }

    if (!selectedTemplate) {
      toast.error("Please select a template");
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/api/resumes", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newResumeName,
          template: selectedTemplate,
          targetJobTitle: targetJobTitle || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create resume");
      }

      toast.success("Resume created successfully!");
      setIsCreateDialogOpen(false);
      setNewResumeName("");
      setTargetJobTitle("");
      setSelectedTemplate(null);

      // Redirect to editor
      router.push(`/resume/editor/${data.data.resume._id}`);
    } catch (error) {
      console.error("Create resume error:", error);
      toast.error(error.message);
    }
  };

  // Handle AI generate resume
  const handleAIGenerateResume = async () => {
    if (!selectedJobForAI) {
      toast.error("Please select a target job");
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch(
        "http://localhost:4000/api/resumes/generate",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${selectedJobForAI.title} Resume`,
            template: "modern",
            targetJobId: selectedJobForAI.id,
            targetJobTitle: selectedJobForAI.title,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate resume");
      }

      toast.success("Resume generated with AI!");
      setIsAIGenerateDialogOpen(false);
      setSelectedJobForAI(null);

      // Redirect to editor
      router.push(`/resume/editor/${data.data.resume._id}`);
    } catch (error) {
      console.error("AI generate error:", error);
      toast.error(error.message);
    } finally {
      setGenerating(false);
    }
  };

  // Handle delete resume
  const handleDeleteResume = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${selectedResume._id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to delete resume");
      }

      toast.success("Resume deleted successfully!");
      setIsDeleteDialogOpen(false);
      setSelectedResume(null);
      fetchResumes(); // Refresh list
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete resume");
    }
  };

  // Handle duplicate resume
  const handleDuplicateResume = async (resume) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${resume._id}/duplicate`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to duplicate resume");
      }

      toast.success("Resume duplicated successfully!");
      fetchResumes(); // Refresh list
    } catch (error) {
      console.error("Duplicate error:", error);
      toast.error("Failed to duplicate resume");
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    if (status === "complete") {
      return {
        label: "Complete",
        variant: "default",
        color:
          "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
      };
    }
    return {
      label: "Draft",
      variant: "secondary",
      color:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    };
  };

  // Resume Card Component
  const ResumeCard = ({ resume }) => {
    const statusBadge = getStatusBadge(resume.status);
    const template = templates.find((t) => t.id === resume.template);

    // Format last modified
    const lastModified = new Date(resume.updatedAt).toLocaleDateString();

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div
                  className={`w-12 h-16 rounded-lg bg-gradient-to-br ${template?.color || "from-gray-400 to-gray-600"} flex items-center justify-center text-3xl shadow-md`}
                >
                  {template?.preview || "📄"}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">{resume.name}</CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`text-xs ${statusBadge.color}`}>
                      {statusBadge.label}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {template?.name} Template
                    </span>
                  </div>
                  {resume.targetJobTitle && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-600 dark:text-gray-400">
                      <Target className="w-3 h-3" />
                      <span>For: {resume.targetJobTitle}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {resume.matchScore && (
              <div className="flex items-center justify-between p-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  Match Score
                </span>
                <Badge variant="default" className="bg-blue-600">
                  {resume.matchScore}%
                </Badge>
              </div>
            )}

            {resume.targetCompany && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Briefcase className="w-4 h-4" />
                <span>Tailored for {resume.targetCompany}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>Modified {lastModified}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link href={`/resume/editor/${resume._id}`}>
                <Button className="w-full" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </Link>
              <Button variant="outline" size="sm" className="w-full">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => handleDuplicateResume(resume)}
              >
                <Copy className="w-3 h-3 mr-1" />
                Duplicate
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 text-xs">
                <Download className="w-3 h-3 mr-1" />
                Download
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-red-500 hover:text-red-600"
                onClick={() => {
                  setSelectedResume(resume);
                  setIsDeleteDialogOpen(true);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading resumes...</p>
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
              Resume Builder
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Create tailored resumes for every job application
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsTemplateDialogOpen(true)}
            >
              <Layout className="w-4 h-4 mr-2" />
              Browse Templates
            </Button>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Resume
            </Button>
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
              <CardDescription>Total Resumes</CardDescription>
              <CardTitle className="text-3xl">{stats.totalResumes}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <FileText className="w-4 h-4" />
                <span>All versions</span>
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
                <span>Ready to use</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-yellow-200 dark:border-yellow-800">
            <CardHeader className="pb-3">
              <CardDescription>Drafts</CardDescription>
              <CardTitle className="text-3xl text-yellow-600 dark:text-yellow-400">
                {stats.drafts}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Edit className="w-4 h-4 text-yellow-500" />
                <span>In progress</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardDescription>Avg Match Score</CardDescription>
              <CardTitle className="text-3xl text-blue-600 dark:text-blue-400">
                {stats.avgMatchScore || 0}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Target className="w-4 h-4 text-blue-500" />
                <span>Job compatibility</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-2 border-dashed border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
          <CardContent className="py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                    AI-Powered Resume Generation
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Let AI create a tailored resume based on your skills and
                    target job
                  </p>
                </div>
              </div>
              <Button
                size="lg"
                className="shrink-0"
                onClick={() => setIsAIGenerateDialogOpen(true)}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate with AI
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Resumes Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Your Resumes
          </h2>
          <Link href="/skills">
            <Button variant="outline" size="sm">
              <Target className="w-4 h-4 mr-2" />
              Update Skills
            </Button>
          </Link>
        </div>

        <AnimatePresence mode="popLayout">
          {resumes.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume) => (
                <ResumeCard key={resume._id} resume={resume} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg mb-2">No resumes yet</p>
                <p className="text-sm mb-4">
                  Create your first resume to get started!
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Resume
                </Button>
              </CardContent>
            </Card>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Resume Templates Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Popular Templates
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Choose from professionally designed templates
            </p>
          </div>
          <Button variant="ghost" onClick={() => setIsTemplateDialogOpen(true)}>
            View All
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {templates
            .filter((t) => t.popular)
            .map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => {
                    setSelectedTemplate(template.id);
                    setIsCreateDialogOpen(true);
                  }}
                >
                  <CardContent className="p-4 text-center">
                    <div
                      className={`w-full aspect-[3/4] rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center text-4xl mb-3 shadow-md`}
                    >
                      {template.preview}
                    </div>
                    <p className="font-medium text-sm">{template.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {template.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
        </div>
      </motion.div>

      {/* Create Resume Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Resume</DialogTitle>
            <DialogDescription>
              Start building your professional resume
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="resume-name">Resume Name *</Label>
              <Input
                id="resume-name"
                placeholder="e.g., Software Engineer Resume"
                value={newResumeName}
                onChange={(e) => setNewResumeName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="target-job">Target Job Title (Optional)</Label>
              <Input
                id="target-job"
                placeholder="e.g., Frontend Developer"
                value={targetJobTitle}
                onChange={(e) => setTargetJobTitle(e.target.value)}
              />
              <p className="text-xs text-gray-500">
                Help AI tailor your resume for this specific role
              </p>
            </div>

            <div className="space-y-3">
              <Label>Select Template *</Label>
              <div className="grid grid-cols-3 gap-3">
                {templates
                  .sort((a, b) => {
                    if (a.popular && !b.popular) return -1;
                    if (!a.popular && b.popular) return 1;
                    return 0;
                  })
                  .map((template) => (
                    <div
                      key={template.id}
                      className={`cursor-pointer rounded-lg border-2 transition-all ${
                        selectedTemplate === template.id
                          ? "border-blue-500 shadow-lg"
                          : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="p-3 text-center">
                        <div
                          className={`w-full aspect-[3/4] rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center text-3xl mb-2 shadow-md`}
                        >
                          {template.preview}
                        </div>
                        <p className="font-medium text-xs">{template.name}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setNewResumeName("");
                setTargetJobTitle("");
                setSelectedTemplate(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateResume}>Create Resume</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generate Dialog */}
      <Dialog
        open={isAIGenerateDialogOpen}
        onOpenChange={setIsAIGenerateDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Resume with AI</DialogTitle>
            <DialogDescription>
              Select a target job and let AI create a tailored resume
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {savedJobs.length > 0 ? (
              <div className="space-y-2">
                <Label>Select Target Job</Label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {savedJobs.map((job) => (
                    <Card
                      key={job.id}
                      className={`cursor-pointer transition-all ${
                        selectedJobForAI?.id === job.id
                          ? "border-blue-500 shadow-md"
                          : "hover:border-blue-300"
                      }`}
                      onClick={() => setSelectedJobForAI(job)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{job.title}</p>
                            <p className="text-sm text-gray-500">
                              {job.company}
                            </p>
                            {job.matchPercentage && (
                              <Badge
                                variant="secondary"
                                className="mt-1 text-xs"
                              >
                                {job.matchPercentage}% Match
                              </Badge>
                            )}
                          </div>
                          {selectedJobForAI?.id === job.id && (
                            <CheckCircle2 className="w-5 h-5 text-blue-500" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  No saved jobs
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Save jobs you're interested in to generate tailored resumes
                </p>
                <Link href="/jobs">
                  <Button variant="outline" size="sm">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAIGenerateDialogOpen(false);
                setSelectedJobForAI(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAIGenerateResume}
              disabled={!selectedJobForAI || generating}
            >
              {generating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Resume
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Browse Templates Dialog */}
      <Dialog
        open={isTemplateDialogOpen}
        onOpenChange={setIsTemplateDialogOpen}
      >
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choose a Template</DialogTitle>
            <DialogDescription>
              Select from our collection of professional resume templates
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4">
            {templates.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => {
                    setSelectedTemplate(template.id);
                    setIsTemplateDialogOpen(false);
                    setIsCreateDialogOpen(true);
                  }}
                >
                  <CardContent className="p-4">
                    <div
                      className={`w-full aspect-[3/4] rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center text-4xl mb-3 shadow-md`}
                    >
                      {template.preview}
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">{template.name}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {template.description}
                      </p>
                      {template.popular && (
                        <Badge variant="secondary" className="mt-2 text-xs">
                          Popular
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resume?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{selectedResume?.name}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteResume}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
