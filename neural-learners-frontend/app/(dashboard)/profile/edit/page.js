"use client";

import { useState, useEffect } from "react"; // ← Added useEffect
import { useRouter } from "next/navigation";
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
  User,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Save,
  X,
  Plus,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function ProfileEditPage() {
  const motion = useMotion();
  const router = useRouter();

  // ← CHANGED: Initialize with empty data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    location: "",
    bio: "",
    github: "",
    linkedin: "",
    twitter: "",
    portfolio: "",
    learningGoal: "",
    targetRole: "",
    availability: "open",
    workMode: "remote",
    education: [],
    experience: [],
  });

  // ← NEW: Loading and save states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ← NEW: Fetch current profile data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Fetch user data
        const userRes = await fetch("http://localhost:4000/api/auth/me", {
          credentials: "include",
        });
        const userData = await userRes.json();

        // Fetch profile data
        const profileRes = await fetch("http://localhost:4000/api/profile", {
          credentials: "include",
        });
        const profileData = await profileRes.json();

        // ← Populate form with current data
        setFormData({
          name: userData.user.name || "",
          email: userData.user.email || "",
          role: profileData.profile?.role || "",
          location: profileData.profile?.location || "",
          bio: profileData.profile?.bio || "",
          github: profileData.profile?.socialLinks?.github || "",
          linkedin: profileData.profile?.socialLinks?.linkedin || "",
          twitter: profileData.profile?.socialLinks?.twitter || "",
          portfolio: profileData.profile?.socialLinks?.portfolio || "",
          learningGoal: profileData.profile?.preferences?.learningGoal || "",
          targetRole: profileData.profile?.preferences?.targetRole || "",
          availability:
            profileData.profile?.preferences?.availability || "open",
          workMode:
            profileData.profile?.preferences?.preferredWorkMode || "remote",
          education: profileData.profile?.education || [],
          experience: profileData.profile?.experience || [],
        });

        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        toast.error("Failed to load profile");
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleEducationChange = (id, field, value) => {
    setFormData({
      ...formData,
      education: formData.education.map((edu) =>
        edu._id === id || edu.id === id ? { ...edu, [field]: value } : edu,
      ),
    });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        {
          id: Date.now(),
          degree: "",
          school: "",
          year: "",
          current: false,
        },
      ],
    });
  };

  const removeEducation = (id) => {
    setFormData({
      ...formData,
      education: formData.education.filter(
        (edu) => edu._id !== id && edu.id !== id,
      ),
    });
  };

  const handleExperienceChange = (id, field, value) => {
    setFormData({
      ...formData,
      experience: formData.experience.map((exp) =>
        exp._id === id || exp.id === id ? { ...exp, [field]: value } : exp,
      ),
    });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [
        ...formData.experience,
        {
          id: Date.now(),
          title: "",
          company: "",
          period: "",
          current: false,
        },
      ],
    });
  };

  const removeExperience = (id) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter(
        (exp) => exp._id !== id && exp.id !== id,
      ),
    });
  };

  // ← CHANGED: Real save to backend
  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setSaving(true);

    try {
      // ← Update User (name, email)
      await fetch("http://localhost:4000/api/auth/me", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
        }),
      });

      // ← Update Profile (everything else)
      const response = await fetch("http://localhost:4000/api/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: formData.role,
          location: formData.location,
          bio: formData.bio,
          socialLinks: {
            github: formData.github,
            linkedin: formData.linkedin,
            twitter: formData.twitter,
            portfolio: formData.portfolio,
          },
          preferences: {
            learningGoal: formData.learningGoal,
            targetRole: formData.targetRole,
            availability: formData.availability,
            preferredWorkMode: formData.workMode,
          },
          education: formData.education,
          experience: formData.experience,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      toast.success("Profile updated successfully!");
      router.push("/profile");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push("/profile");
  };

  // ← NEW: Loading state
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

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <div className="flex items-center gap-4 mb-4">
          <Link href="/profile">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            Edit Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Update your personal information and preferences
          </p>
        </div>
      </motion.div>

      {/* Basic Information */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Basic Information
            </CardTitle>
            <CardDescription>Your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Current Role</Label>
                <Input
                  id="role"
                  placeholder="e.g., Full Stack Developer"
                  value={formData.role}
                  onChange={(e) => handleChange("role", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="City, Country"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell us about yourself..."
                rows={4}
                value={formData.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Social Links */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Social Links
            </CardTitle>
            <CardDescription>Connect your social profiles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="github" className="flex items-center gap-2">
                  <Github className="w-4 h-4" />
                  GitHub
                </Label>
                <Input
                  id="github"
                  placeholder="github.com/username"
                  value={formData.github}
                  onChange={(e) => handleChange("github", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin" className="flex items-center gap-2">
                  <Linkedin className="w-4 h-4" />
                  LinkedIn
                </Label>
                <Input
                  id="linkedin"
                  placeholder="linkedin.com/in/username"
                  value={formData.linkedin}
                  onChange={(e) => handleChange("linkedin", e.target.value)}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="twitter" className="flex items-center gap-2">
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Label>
                <Input
                  id="twitter"
                  placeholder="twitter.com/username"
                  value={formData.twitter}
                  onChange={(e) => handleChange("twitter", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio" className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Portfolio Website
                </Label>
                <Input
                  id="portfolio"
                  placeholder="yourwebsite.com"
                  value={formData.portfolio}
                  onChange={(e) => handleChange("portfolio", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Education */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Education
                </CardTitle>
                <CardDescription>Your educational background</CardDescription>
              </div>
              <Button size="sm" onClick={addEducation}>
                <Plus className="w-4 h-4 mr-2" />
                Add Education
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ← CHANGED: Handle both _id (MongoDB) and id (temp) */}
            {formData.education.map((edu, index) => (
              <div
                key={edu._id || edu.id}
                className="p-4 border rounded-lg space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Education {index + 1}</h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeEducation(edu._id || edu.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Degree</Label>
                    <Input
                      placeholder="e.g., Bachelor of Computer Science"
                      value={edu.degree}
                      onChange={(e) =>
                        handleEducationChange(
                          edu._id || edu.id,
                          "degree",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>School/University</Label>
                    <Input
                      placeholder="e.g., Stanford University"
                      value={edu.school}
                      onChange={(e) =>
                        handleEducationChange(
                          edu._id || edu.id,
                          "school",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Input
                    placeholder="e.g., 2020 - 2024"
                    value={edu.year}
                    onChange={(e) =>
                      handleEducationChange(
                        edu._id || edu.id,
                        "year",
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Experience */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Work Experience
                </CardTitle>
                <CardDescription>Your professional experience</CardDescription>
              </div>
              <Button size="sm" onClick={addExperience}>
                <Plus className="w-4 h-4 mr-2" />
                Add Experience
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ← CHANGED: Handle both _id and id */}
            {formData.experience.map((exp, index) => (
              <div
                key={exp._id || exp.id}
                className="p-4 border rounded-lg space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Experience {index + 1}</h4>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeExperience(exp._id || exp.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Job Title</Label>
                    <Input
                      placeholder="e.g., Junior Developer"
                      value={exp.title}
                      onChange={(e) =>
                        handleExperienceChange(
                          exp._id || exp.id,
                          "title",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input
                      placeholder="e.g., Tech Startup Inc"
                      value={exp.company}
                      onChange={(e) =>
                        handleExperienceChange(
                          exp._id || exp.id,
                          "company",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Period</Label>
                  <Input
                    placeholder="e.g., Jan 2024 - Present"
                    value={exp.period}
                    onChange={(e) =>
                      handleExperienceChange(
                        exp._id || exp.id,
                        "period",
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Career Preferences */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Career Preferences
            </CardTitle>
            <CardDescription>Your career goals and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="learningGoal">Learning Goal</Label>
                <Input
                  id="learningGoal"
                  placeholder="e.g., Become a Senior Developer"
                  value={formData.learningGoal}
                  onChange={(e) => handleChange("learningGoal", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetRole">Target Role</Label>
                <Input
                  id="targetRole"
                  placeholder="e.g., Senior Developer"
                  value={formData.targetRole}
                  onChange={(e) => handleChange("targetRole", e.target.value)}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="availability">Availability</Label>
                <Select
                  value={formData.availability}
                  onValueChange={(value) => handleChange("availability", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open to opportunities</SelectItem>
                    <SelectItem value="passive">Passively looking</SelectItem>
                    <SelectItem value="not-looking">Not looking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="workMode">Preferred Work Mode</Label>
                <Select
                  value={formData.workMode}
                  onValueChange={(value) => handleChange("workMode", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                    <SelectItem value="flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.6 }}
        className="flex gap-4 justify-end sticky bottom-4 bg-white dark:bg-gray-900 p-4 rounded-lg border shadow-lg"
      >
        <Button variant="outline" onClick={handleCancel} disabled={saving}>
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        {/* ← CHANGED: Show loading state */}
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}
