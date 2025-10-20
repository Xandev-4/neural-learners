"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Save,
  Download,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Sparkles,
  ArrowLeft,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Code,
  Mail,
  Phone,
  MapPin,
  Link as LinkIcon,
  Calendar,
  Building2,
  RefreshCw,
  Target,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function ResumeEditorPage() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id;

  // State
  const [resume, setResume] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoFilling, setAutoFilling] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [enhancing, setEnhancing] = useState(false);

  const [showPreview, setShowPreview] = useState(true);
  const [isAutoFillDialogOpen, setIsAutoFillDialogOpen] = useState(false);
  const [isTailorDialogOpen, setIsTailorDialogOpen] = useState(false);
  const [isDeleteSectionDialogOpen, setIsDeleteSectionDialogOpen] =
    useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Fetch resume data
  useEffect(() => {
    if (resumeId) {
      fetchResume();
      fetchSavedJobs();
    }
  }, [resumeId]);

  const fetchResume = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${resumeId}`,
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch resume");
      }

      setResume(data.data.resume);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch resume:", error);
      toast.error("Failed to load resume");
      router.push("/resume/builder");
    }
  };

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

  // Save resume
  const handleSaveResume = async () => {
    setSaving(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${resumeId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(resume),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save resume");
      }

      toast.success("Resume saved successfully!");
      setResume(data.data.resume);
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Auto-fill from profile
  const handleAutoFill = async () => {
    setAutoFilling(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${resumeId}/auto-fill`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to auto-fill resume");
      }

      toast.success("Resume auto-filled from your profile!");
      setResume(data.data.resume);
      setIsAutoFillDialogOpen(false);
    } catch (error) {
      console.error("Auto-fill error:", error);
      toast.error(error.message);
    } finally {
      setAutoFilling(false);
    }
  };

  // Tailor for job
  const handleTailorForJob = async () => {
    if (!selectedJob) {
      toast.error("Please select a job");
      return;
    }

    setTailoring(true);
    try {
      const response = await fetch(
        `http://localhost:4000/api/resumes/${resumeId}/tailor/${selectedJob.id}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to tailor resume");
      }

      toast.success(
        `Resume tailored for ${selectedJob.title}! Match: ${data.data.suggestions.matchScore}%`,
      );
      setResume(data.data.resume);
      setIsTailorDialogOpen(false);
      setSelectedJob(null);

      // Show suggestions
      if (data.data.suggestions.skillsToAdd.length > 0) {
        toast.info(
          `Suggested skills to add: ${data.data.suggestions.skillsToAdd.join(", ")}`,
        );
      }
    } catch (error) {
      console.error("Tailor error:", error);
      toast.error(error.message);
    } finally {
      setTailoring(false);
    }
  };

  // Enhance experience with AI
  const handleEnhanceExperience = async (index) => {
    console.log("🟢 handleEnhanceExperience called with index:", index);
    console.log("🟢 Experience data:", resume.experience[index]);

    // Validation FIRST
    if (!resume.experience || !resume.experience[index]) {
      console.log("❌ Experience not found");
      toast.error("Experience not found. Please add experience first.");
      return;
    }

    const exp = resume.experience[index];

    console.log("🟡 Validating position:", exp.position);
    if (!exp.position || exp.position.trim() === "") {
      console.log("❌ Position is empty");
      toast.error("Please enter a position title before enhancing");
      return;
    }

    console.log("🟡 Validating company:", exp.company);
    if (!exp.company || exp.company.trim() === "") {
      console.log("❌ Company is empty");
      toast.error("Please enter a company name before enhancing");
      return;
    }

    console.log("✅ Validation passed, calling API...");
    setEnhancing(true);

    try {
      console.log("🤖 Enhancing experience:", exp.position);

      const response = await fetch(
        `http://localhost:4000/api/resumes/${resumeId}/enhance-experience/${index}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();
      console.log("📥 API Response:", data);

      if (!response.ok) {
        console.log("❌ API returned error:", data.message);
        toast.error(data.message || "Failed to enhance experience");
        return;
      }

      console.log("✅ Experience enhanced successfully!");
      toast.success("Experience enhanced with AI! ✨");

      // Update local state
      const updatedResume = { ...resume };
      updatedResume.experience[index] = data.data.experience;
      setResume(updatedResume);
    } catch (error) {
      console.error("❌ Enhance error:", error);
      toast.error("Failed to enhance experience. Please try again.");
    } finally {
      setEnhancing(false);
    }
  };

  // // Enhance experience with AI
  // const handleEnhanceExperience = async (index) => {
  //   // Validation FIRST
  //   if (!resume.experience || !resume.experience[index]) {
  //     toast.error("Experience not found. Please add experience first.");
  //     return;
  //   }
  //
  //   const exp = resume.experience[index];
  //
  //   if (!exp.position || !exp.position.trim()) {
  //     toast.error("Please enter a position title before enhancing");
  //     return;
  //   }
  //
  //   if (!exp.company || !exp.company.trim()) {
  //     toast.error("Please enter a company name before enhancing");
  //     return;
  //   }
  //
  //   setEnhancing(true);
  //
  //   try {
  //     console.log("🤖 Enhancing experience:", exp.position);
  //
  //     const response = await fetch(
  //       `http://localhost:4000/api/resumes/${resumeId}/enhance-experience/${index}`,
  //       {
  //         method: "POST",
  //         credentials: "include",
  //       },
  //     );
  //
  //     const data = await response.json();
  //     console.log("Response:", data);
  //
  //     if (!response.ok) {
  //       // Show the error message from backend
  //       toast.error(data.message || "Failed to enhance experience");
  //       return;
  //     }
  //
  //     toast.success("Experience enhanced with AI! ✨");
  //
  //     // Update local state
  //     const updatedResume = { ...resume };
  //     updatedResume.experience[index] = data.data.experience;
  //     setResume(updatedResume);
  //   } catch (error) {
  //     console.error("❌ Enhance error:", error);
  //     toast.error("Failed to enhance experience. Please try again.");
  //   } finally {
  //     setEnhancing(false);
  //   }
  // };

  // Update personal info
  const updatePersonalInfo = (field, value) => {
    setResume({
      ...resume,
      personalInfo: {
        ...resume.personalInfo,
        [field]: value,
      },
    });
  };

  // Add experience
  const addExperience = () => {
    setResume({
      ...resume,
      experience: [
        ...resume.experience,
        {
          position: "",
          company: "",
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          description: "",
          isAIGenerated: false,
        },
      ],
    });
  };

  // Update experience
  const updateExperience = (index, field, value) => {
    const updatedExperience = [...resume.experience];
    updatedExperience[index][field] = value;
    setResume({ ...resume, experience: updatedExperience });
  };

  // Delete experience
  const deleteExperience = (index) => {
    const updatedExperience = resume.experience.filter((_, i) => i !== index);
    setResume({ ...resume, experience: updatedExperience });
  };

  // Add education
  const addEducation = () => {
    setResume({
      ...resume,
      education: [
        ...resume.education,
        {
          degree: "",
          institution: "",
          location: "",
          graduationDate: "",
          gpa: "",
        },
      ],
    });
  };

  // Update education
  const updateEducation = (index, field, value) => {
    const updatedEducation = [...resume.education];
    updatedEducation[index][field] = value;
    setResume({ ...resume, education: updatedEducation });
  };

  // Delete education
  const deleteEducation = (index) => {
    const updatedEducation = resume.education.filter((_, i) => i !== index);
    setResume({ ...resume, education: updatedEducation });
  };

  // Add project
  const addProject = () => {
    setResume({
      ...resume,
      projects: [
        ...(resume.projects || []),
        {
          name: "",
          description: "",
          technologies: [],
          link: "",
        },
      ],
    });
  };

  // Update project
  const updateProject = (index, field, value) => {
    const updatedProjects = [...(resume.projects || [])];
    updatedProjects[index][field] = value;
    setResume({ ...resume, projects: updatedProjects });
  };

  // Delete project
  const deleteProject = (index) => {
    const updatedProjects = (resume.projects || []).filter(
      (_, i) => i !== index,
    );
    setResume({ ...resume, projects: updatedProjects });
  };

  // Add certification
  const addCertification = () => {
    setResume({
      ...resume,
      certifications: [
        ...(resume.certifications || []),
        {
          name: "",
          issuer: "",
          date: "",
          credentialId: "",
        },
      ],
    });
  };

  // Update certification
  const updateCertification = (index, field, value) => {
    const updatedCertifications = [...(resume.certifications || [])];
    updatedCertifications[index][field] = value;
    setResume({ ...resume, certifications: updatedCertifications });
  };

  // Delete certification
  const deleteCertification = (index) => {
    const updatedCertifications = (resume.certifications || []).filter(
      (_, i) => i !== index,
    );
    setResume({ ...resume, certifications: updatedCertifications });
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">Loading resume...</p>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Resume not found
          </p>
          <Button onClick={() => router.push("/resume/builder")}>
            Back to Builder
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/resume/builder")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{resume.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {resume.template} Template
              </Badge>
              {resume.matchScore && (
                <Badge variant="default" className="text-xs">
                  {resume.matchScore}% Match
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? (
              <EyeOff className="w-4 h-4 mr-2" />
            ) : (
              <Eye className="w-4 h-4 mr-2" />
            )}
            {showPreview ? "Hide" : "Show"} Preview
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAutoFillDialogOpen(true)}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Auto-fill
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTailorDialogOpen(true)}
          >
            <Target className="w-4 h-4 mr-2" />
            Tailor for Job
          </Button>
          <Button onClick={handleSaveResume} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                toast.info("Generating PDF...");

                const response = await fetch(
                  `http://localhost:4000/api/resumes/${resumeId}/export/pdf`,
                  {
                    credentials: "include",
                  },
                );

                if (!response.ok) {
                  throw new Error("Failed to generate PDF");
                }

                // Create download link
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${resume.name}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                toast.success("PDF downloaded successfully!");
              } catch (error) {
                console.error("PDF export error:", error);
                toast.error("Failed to export PDF");
              }
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div
        className={`grid gap-6 ${showPreview ? "lg:grid-cols-2" : "lg:grid-cols-1"}`}
      >
        {/* Left Panel - Editor */}
        <div className="space-y-6">
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="personal">
                <User className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="experience">
                <Briefcase className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="education">
                <GraduationCap className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="skills">
                <Code className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="projects">
                <FileText className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="certifications">
                <Award className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>

            {/* Personal Info */}
            <TabsContent value="personal" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input
                        placeholder="John Doe"
                        value={resume.personalInfo?.fullName || ""}
                        onChange={(e) =>
                          updatePersonalInfo("fullName", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        placeholder="john@example.com"
                        value={resume.personalInfo?.email || ""}
                        onChange={(e) =>
                          updatePersonalInfo("email", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input
                        placeholder="+1 (555) 000-0000"
                        value={resume.personalInfo?.phone || ""}
                        onChange={(e) =>
                          updatePersonalInfo("phone", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input
                        placeholder="City, Country"
                        value={resume.personalInfo?.location || ""}
                        onChange={(e) =>
                          updatePersonalInfo("location", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>LinkedIn</Label>
                      <Input
                        placeholder="linkedin.com/in/username"
                        value={resume.personalInfo?.linkedin || ""}
                        onChange={(e) =>
                          updatePersonalInfo("linkedin", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>GitHub</Label>
                      <Input
                        placeholder="github.com/username"
                        value={resume.personalInfo?.github || ""}
                        onChange={(e) =>
                          updatePersonalInfo("github", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Portfolio</Label>
                    <Input
                      placeholder="yourportfolio.com"
                      value={resume.personalInfo?.portfolio || ""}
                      onChange={(e) =>
                        updatePersonalInfo("portfolio", e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Professional Summary</Label>
                    <Textarea
                      placeholder="Write a brief professional summary..."
                      rows={4}
                      value={resume.personalInfo?.summary || ""}
                      onChange={(e) =>
                        updatePersonalInfo("summary", e.target.value)
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Experience */}
            <TabsContent value="experience" className="space-y-4">
              {resume.experience.map((exp, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Experience #{index + 1}
                        {exp.isAIGenerated && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI Enhanced
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            console.log("🔴 BUTTON CLICKED! Index:", index);
                            console.log(
                              "🔴 Experience:",
                              resume.experience[index],
                            );
                            handleEnhanceExperience(index);
                          }}
                          // onClick={() => handleEnhanceExperience(index)}
                          disabled={enhancing}
                        >
                          {enhancing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 mr-1" />
                              Enhance
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteExperience(index)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Position</Label>
                        <Input
                          placeholder="Software Engineer"
                          value={exp.position}
                          onChange={(e) =>
                            updateExperience(index, "position", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          placeholder="Company Name"
                          value={exp.company}
                          onChange={(e) =>
                            updateExperience(index, "company", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          placeholder="Jan 2022"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateExperience(index, "startDate", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          placeholder="Present"
                          value={exp.endDate}
                          onChange={(e) =>
                            updateExperience(index, "endDate", e.target.value)
                          }
                          disabled={exp.current}
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => {
                              updateExperience(
                                index,
                                "current",
                                e.target.checked,
                              );
                              if (e.target.checked) {
                                updateExperience(index, "endDate", "Present");
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-sm">Current</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        placeholder="• Developed features using React and Node.js&#10;• Improved performance by 40%"
                        rows={4}
                        value={exp.description}
                        onChange={(e) =>
                          updateExperience(index, "description", e.target.value)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={addExperience}
                variant="outline"
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Experience
              </Button>
            </TabsContent>

            {/* Education */}
            <TabsContent value="education" className="space-y-4">
              {resume.education.map((edu, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Education #{index + 1}
                      </CardTitle>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteEducation(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          placeholder="Bachelor of Science"
                          value={edu.degree}
                          onChange={(e) =>
                            updateEducation(index, "degree", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Institution</Label>
                        <Input
                          placeholder="University Name"
                          value={edu.institution}
                          onChange={(e) =>
                            updateEducation(
                              index,
                              "institution",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Graduation Date</Label>
                        <Input
                          placeholder="May 2022"
                          value={edu.graduationDate}
                          onChange={(e) =>
                            updateEducation(
                              index,
                              "graduationDate",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>GPA (Optional)</Label>
                        <Input
                          placeholder="3.8/4.0"
                          value={edu.gpa}
                          onChange={(e) =>
                            updateEducation(index, "gpa", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={addEducation}
                variant="outline"
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Education
              </Button>
            </TabsContent>

            {/* Skills */}
            <TabsContent value="skills" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {resume.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill.name}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500">
                    Skills are imported from your Skills page. Go to Skills to
                    add more.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Projects */}
            <TabsContent value="projects" className="space-y-4">
              {(resume.projects || []).map((project, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Project #{index + 1}
                      </CardTitle>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteProject(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Project Name</Label>
                      <Input
                        placeholder="E-commerce Platform"
                        value={project.name}
                        onChange={(e) =>
                          updateProject(index, "name", e.target.value)
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        placeholder="Built a full-stack e-commerce platform..."
                        rows={3}
                        value={project.description}
                        onChange={(e) =>
                          updateProject(index, "description", e.target.value)
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Technologies (comma-separated)</Label>
                      <Input
                        placeholder="React, Node.js, MongoDB"
                        value={project.technologies?.join(", ") || ""}
                        onChange={(e) =>
                          updateProject(
                            index,
                            "technologies",
                            e.target.value.split(",").map((t) => t.trim()),
                          )
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Link (Optional)</Label>
                      <Input
                        placeholder="github.com/username/project"
                        value={project.link}
                        onChange={(e) =>
                          updateProject(index, "link", e.target.value)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button onClick={addProject} variant="outline" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </TabsContent>

            {/* Certifications */}
            <TabsContent value="certifications" className="space-y-4">
              {(resume.certifications || []).map((cert, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Certification #{index + 1}
                      </CardTitle>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteCertification(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Certification Name</Label>
                      <Input
                        placeholder="AWS Certified Developer"
                        value={cert.name}
                        onChange={(e) =>
                          updateCertification(index, "name", e.target.value)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Issuer</Label>
                        <Input
                          placeholder="Amazon Web Services"
                          value={cert.issuer}
                          onChange={(e) =>
                            updateCertification(index, "issuer", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input
                          placeholder="Jan 2023"
                          value={cert.date}
                          onChange={(e) =>
                            updateCertification(index, "date", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Credential ID (Optional)</Label>
                      <Input
                        placeholder="ABC123XYZ"
                        value={cert.credentialId}
                        onChange={(e) =>
                          updateCertification(
                            index,
                            "credentialId",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                onClick={addCertification}
                variant="outline"
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Certification
              </Button>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Live Preview */}
        {showPreview && (
          <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-8rem)]">
            <Card className="h-full overflow-hidden">
              <CardHeader className="border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 overflow-y-auto h-[calc(100%-5rem)]">
                {/* Modern Template Preview */}
                <div
                  className="bg-white text-black p-8 rounded-lg shadow-inner"
                  style={{ minHeight: "800px" }}
                >
                  {/* Header */}
                  <div className="text-center border-b-2 border-blue-600 pb-4 mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">
                      {resume.personalInfo?.fullName || "Your Name"}
                    </h1>
                    <div className="flex flex-wrap justify-center gap-3 mt-2 text-sm text-gray-600">
                      {resume.personalInfo?.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {resume.personalInfo.email}
                        </span>
                      )}
                      {resume.personalInfo?.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {resume.personalInfo.phone}
                        </span>
                      )}
                      {resume.personalInfo?.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {resume.personalInfo.location}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap justify-center gap-3 mt-2 text-sm text-blue-600">
                      {resume.personalInfo?.linkedin && (
                        <a
                          href={`https://${resume.personalInfo.linkedin}`}
                          className="hover:underline"
                        >
                          LinkedIn
                        </a>
                      )}
                      {resume.personalInfo?.github && (
                        <a
                          href={`https://${resume.personalInfo.github}`}
                          className="hover:underline"
                        >
                          GitHub
                        </a>
                      )}
                      {resume.personalInfo?.portfolio && (
                        <a
                          href={`https://${resume.personalInfo.portfolio}`}
                          className="hover:underline"
                        >
                          Portfolio
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  {resume.personalInfo?.summary && (
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-2">
                        Professional Summary
                      </h2>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {resume.personalInfo.summary}
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  {resume.experience.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-3">
                        Experience
                      </h2>
                      {resume.experience.map((exp, index) => (
                        <div key={index} className="mb-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {exp.position || "Position"}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {exp.company || "Company"}{" "}
                                {exp.location && `• ${exp.location}`}
                              </p>
                            </div>
                            <p className="text-sm text-gray-500">
                              {exp.startDate} - {exp.endDate || "Present"}
                            </p>
                          </div>
                          {exp.description && (
                            <div className="mt-2 text-sm text-gray-700 whitespace-pre-line">
                              {exp.description}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {resume.education.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-3">
                        Education
                      </h2>
                      {resume.education.map((edu, index) => (
                        <div key={index} className="mb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-gray-900">
                                {edu.degree || "Degree"}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {edu.institution || "Institution"}
                              </p>
                            </div>
                            <div className="text-right text-sm text-gray-500">
                              {edu.graduationDate && (
                                <p>{edu.graduationDate}</p>
                              )}
                              {edu.gpa && <p>GPA: {edu.gpa}</p>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Skills */}
                  {resume.skills.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-3">
                        Skills
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {resume.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Projects */}
                  {resume.projects && resume.projects.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-3">
                        Projects
                      </h2>
                      {resume.projects.map((project, index) => (
                        <div key={index} className="mb-4">
                          <h3 className="font-semibold text-gray-900">
                            {project.name || "Project Name"}
                            {project.link && (
                              <a
                                href={`https://${project.link}`}
                                className="text-blue-600 text-sm ml-2 hover:underline"
                              >
                                Link
                              </a>
                            )}
                          </h3>
                          {project.description && (
                            <p className="text-sm text-gray-700 mt-1">
                              {project.description}
                            </p>
                          )}
                          {project.technologies &&
                            project.technologies.length > 0 && (
                              <p className="text-sm text-gray-600 mt-1">
                                <span className="font-medium">
                                  Technologies:
                                </span>{" "}
                                {project.technologies.join(", ")}
                              </p>
                            )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Certifications */}
                  {resume.certifications &&
                    resume.certifications.length > 0 && (
                      <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-3">
                          Certifications
                        </h2>
                        {resume.certifications.map((cert, index) => (
                          <div key={index} className="mb-3">
                            <h3 className="font-semibold text-gray-900">
                              {cert.name || "Certification"}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {cert.issuer || "Issuer"}{" "}
                              {cert.date && `• ${cert.date}`}
                            </p>
                            {cert.credentialId && (
                              <p className="text-sm text-gray-500">
                                Credential ID: {cert.credentialId}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Auto-Fill Dialog */}
      <Dialog
        open={isAutoFillDialogOpen}
        onOpenChange={setIsAutoFillDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Auto-Fill from Profile</DialogTitle>
            <DialogDescription>
              This will fill your resume with data from your profile. Any
              existing data will be replaced.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAutoFillDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleAutoFill} disabled={autoFilling}>
              {autoFilling ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Auto-filling...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Auto-Fill
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tailor for Job Dialog */}
      <Dialog open={isTailorDialogOpen} onOpenChange={setIsTailorDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Tailor Resume for Job</DialogTitle>
            <DialogDescription>
              Select a job to optimize your resume with AI-powered suggestions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
            {savedJobs.length > 0 ? (
              savedJobs.map((job) => (
                <Card
                  key={job.id}
                  className={`cursor-pointer transition-all ${
                    selectedJob?.id === job.id
                      ? "border-blue-500 shadow-md"
                      : "hover:border-blue-300"
                  }`}
                  onClick={() => setSelectedJob(job)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{job.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">
                          {job.company}
                        </p>
                        {job.matchPercentage && (
                          <Badge variant="secondary" className="mt-2 text-xs">
                            {job.matchPercentage}% Current Match
                          </Badge>
                        )}
                      </div>
                      {selectedJob?.id === job.id && (
                        <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  No saved jobs
                </p>
                <p className="text-sm text-gray-500">
                  Save jobs to tailor your resume
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsTailorDialogOpen(false);
                setSelectedJob(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTailorForJob}
              disabled={!selectedJob || tailoring}
            >
              {tailoring ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Tailoring...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 mr-2" />
                  Tailor Resume
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
