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
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  BookmarkCheck,
  Search,
  Filter,
  TrendingUp,
  Building2,
  ExternalLink,
  Target,
  Star,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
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

export default function JobsPage() {
  const motion = useMotion();

  // State for real data
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchingNew, setFetchingNew] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState(null);
  const [isJobDetailsOpen, setIsJobDetailsOpen] = useState(false);

  // Fetch jobs on mount
  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch jobs from backend
  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams({
        search: searchQuery,
        location: locationFilter,
        jobType: typeFilter,
        experienceLevel: experienceFilter,
      });

      const response = await fetch(`http://localhost:4000/api/jobs?${params}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch jobs");
      }

      setJobs(data.data.jobs);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
      toast.error("Failed to load jobs");
      setLoading(false);
    }
  };

  // Fetch fresh jobs from JSearch API
  const fetchFreshJobs = async () => {
    setFetchingNew(true);
    try {
      const response = await fetch("http://localhost:4000/api/jobs/fetch", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery || "software developer",
          location: locationFilter === "all" ? "United States" : locationFilter,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch new jobs");
      }

      toast.success(`Fetched ${data.data.count} new jobs!`);
      fetchJobs(); // Refresh the list
    } catch (error) {
      console.error("Failed to fetch fresh jobs:", error);
      toast.error(error.message);
    } finally {
      setFetchingNew(false);
    }
  };

  // Toggle save job
  const toggleSaveJob = async (job) => {
    try {
      if (job.saved) {
        // Unsave
        const response = await fetch(
          `http://localhost:4000/api/jobs/${job.id}/save`,
          {
            method: "DELETE",
            credentials: "include",
          },
        );

        if (!response.ok) throw new Error("Failed to unsave job");

        toast.success("Job removed from saved");
        setJobs(
          jobs.map((j) => (j.id === job.id ? { ...j, saved: false } : j)),
        );
      } else {
        // Save
        const response = await fetch(
          `http://localhost:4000/api/jobs/${job.id}/save`,
          {
            method: "POST",
            credentials: "include",
          },
        );

        if (!response.ok) throw new Error("Failed to save job");

        toast.success("Job saved successfully!");
        setJobs(jobs.map((j) => (j.id === job.id ? { ...j, saved: true } : j)));
      }
    } catch (error) {
      console.error("Toggle save error:", error);
      toast.error(error.message);
    }
  };

  // Apply to job
  const handleApplyJob = async (jobId) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/jobs/${jobId}/apply`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to apply to job");
      }

      toast.success("Application submitted successfully!");

      // Update local state
      setJobs(
        jobs.map((j) =>
          j.id === jobId
            ? { ...j, applied: true, applicationStatus: "applied" }
            : j,
        ),
      );

      // Open apply URL in new tab
      if (data.data.applyUrl) {
        window.open(data.data.applyUrl, "_blank");
      }

      setIsJobDetailsOpen(false);
    } catch (error) {
      console.error("Apply error:", error);
      toast.error(error.message);
    }
  };

  // Open job details
  const openJobDetails = async (job) => {
    try {
      const response = await fetch(`http://localhost:4000/api/jobs/${job.id}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to load job details");
      }

      setSelectedJob({
        ...data.data.job,
        matchPercentage: data.data.match.matchPercentage,
        matchedSkills: data.data.match.matchedSkills,
        missingSkills: data.data.match.missingSkills,
        weakSkills: data.data.match.weakSkills,
        saved: data.data.saved,
        applied: data.data.applied,
        applicationStatus: data.data.applicationStatus,
      });
      setIsJobDetailsOpen(true);
    } catch (error) {
      console.error("Failed to load job details:", error);
      toast.error("Failed to load job details");
    }
  };

  // Filter jobs client-side (already filtered by backend, but adding search)
  const filteredJobs = jobs;

  // Categorize jobs
  const recommendedJobs = filteredJobs.filter((j) => j.matchPercentage >= 70);
  const savedJobs = filteredJobs.filter((j) => j.saved);
  const appliedJobs = filteredJobs.filter((j) => j.applied);

  // Stats
  const stats = {
    totalJobs: jobs.length,
    saved: savedJobs.length,
    applied: appliedJobs.length,
    interviews: appliedJobs.filter((j) => j.applicationStatus === "interview")
      .length,
  };

  // Get match color
  const getMatchColor = (percentage) => {
    if (percentage >= 80) return "text-green-600 dark:text-green-400";
    if (percentage >= 60) return "text-blue-600 dark:text-blue-400";
    if (percentage >= 40) return "text-yellow-600 dark:text-yellow-400";
    return "text-gray-600 dark:text-gray-400";
  };

  // Get match badge
  const getMatchBadge = (percentage) => {
    if (percentage >= 80) return { label: "Great Match", variant: "default" };
    if (percentage >= 60) return { label: "Good Match", variant: "secondary" };
    return { label: "Fair Match", variant: "outline" };
  };

  // Get application status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case "applied":
        return {
          label: "Applied",
          icon: CheckCircle2,
          color:
            "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
        };
      case "interview":
        return {
          label: "Interview",
          icon: Star,
          color:
            "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
        };
      case "rejected":
        return {
          label: "Rejected",
          icon: XCircle,
          color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
        };
      default:
        return {
          label: "Not Applied",
          icon: AlertCircle,
          color:
            "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        };
    }
  };

  // Job Card Component
  const JobCard = ({ job }) => {
    const matchBadge = getMatchBadge(job.matchPercentage);
    const statusBadge = getStatusBadge(job.applicationStatus);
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
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-2xl overflow-hidden">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={job.company}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-6 h-6 text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle
                        className="text-lg hover:text-blue-600 cursor-pointer"
                        onClick={() => openJobDetails(job)}
                      >
                        {job.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {job.company}
                        </span>
                        {job.applied && (
                          <Badge className={`text-xs ${statusBadge.color}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusBadge.label}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      <span>{job.jobType}</span>
                    </div>
                    {job.experienceLevel && (
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>{job.experienceLevel}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={() => toggleSaveJob(job)}
              >
                {job.saved ? (
                  <BookmarkCheck className="w-4 h-4 text-blue-600" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">{job.salary}</span>
              </div>
              <Badge variant={matchBadge.variant} className="text-xs">
                {job.matchPercentage}% Match
              </Badge>
            </div>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Skills Match:
              </p>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.slice(0, 4).map((skill, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {job.requiredSkills.length > 4 && (
                  <Badge variant="outline" className="text-xs">
                    +{job.requiredSkills.length - 4} more
                  </Badge>
                )}
              </div>
            </div>

            {job.missingSkills && job.missingSkills.length > 0 && (
              <div className="text-xs text-orange-600 dark:text-orange-400">
                Missing: {job.missingSkills.slice(0, 2).join(", ")}
                {job.missingSkills.length > 2 &&
                  ` +${job.missingSkills.length - 2} more`}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                className="flex-1"
                size="sm"
                onClick={() => openJobDetails(job)}
              >
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
              {!job.applied && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleApplyJob(job.id)}
                >
                  Quick Apply
                </Button>
              )}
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
          <p className="text-gray-600 dark:text-gray-400">Loading jobs...</p>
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
              Job Opportunities
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Discover roles matched to your skills and career goals
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/skills">
              <Button variant="outline">
                <Target className="w-4 h-4 mr-2" />
                Update Skills
              </Button>
            </Link>
            <Button onClick={fetchFreshJobs} disabled={fetchingNew}>
              <RefreshCw
                className={`w-4 h-4 mr-2 ${fetchingNew ? "animate-spin" : ""}`}
              />
              {fetchingNew ? "Fetching..." : "Fetch Jobs"}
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
              <CardDescription>Available Jobs</CardDescription>
              <CardTitle className="text-3xl">{stats.totalJobs}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Briefcase className="w-4 h-4" />
                <span>Total opportunities</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-blue-200 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardDescription>Saved Jobs</CardDescription>
              <CardTitle className="text-3xl text-blue-600 dark:text-blue-400">
                {stats.saved}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <BookmarkCheck className="w-4 h-4 text-blue-500" />
                <span>Bookmarked for later</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-green-200 dark:border-green-800">
            <CardHeader className="pb-3">
              <CardDescription>Applications</CardDescription>
              <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                {stats.applied}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Submitted applications</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-purple-200 dark:border-purple-800">
            <CardHeader className="pb-3">
              <CardDescription>Interviews</CardDescription>
              <CardTitle className="text-3xl text-purple-600 dark:text-purple-400">
                {stats.interviews}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Star className="w-4 h-4 text-purple-500" />
                <span>Active interviews</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search jobs, companies, skills..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger>
                  <MapPin className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <Briefcase className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={experienceFilter}
                onValueChange={setExperienceFilter}
              >
                <SelectTrigger>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="Entry">Entry-level</SelectItem>
                  <SelectItem value="Mid">Mid-level</SelectItem>
                  <SelectItem value="Senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={fetchJobs} size="sm">
                Apply Filters
              </Button>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setLocationFilter("all");
                  setTypeFilter("all");
                  setExperienceFilter("all");
                }}
                variant="outline"
                size="sm"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Jobs Tabs */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ delay: 0.3 }}
      >
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="all">All ({filteredJobs.length})</TabsTrigger>
            <TabsTrigger
              value="recommended"
              className="flex items-center gap-2"
            >
              <Star className="w-4 h-4" />
              Recommended ({recommendedJobs.length})
            </TabsTrigger>
            <TabsTrigger value="saved" className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4" />
              Saved ({savedJobs.length})
            </TabsTrigger>
            <TabsTrigger value="applied" className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Applied ({appliedJobs.length})
            </TabsTrigger>
          </TabsList>

          {/* All Jobs */}
          <TabsContent value="all">
            <AnimatePresence mode="popLayout">
              {filteredJobs.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No jobs found. Click "Fetch Jobs" to load fresh
                    opportunities!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Recommended Jobs */}
          <TabsContent value="recommended">
            <AnimatePresence mode="popLayout">
              {recommendedJobs.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {recommendedJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No recommended jobs yet. Update your skills to get better
                    matches!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Saved Jobs */}
          <TabsContent value="saved">
            <AnimatePresence mode="popLayout">
              {savedJobs.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {savedJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No saved jobs yet. Bookmark jobs to view them here!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>

          {/* Applied Jobs */}
          <TabsContent value="applied">
            <AnimatePresence mode="popLayout">
              {appliedJobs.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {appliedJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-gray-500">
                    No applications yet. Start applying to jobs!
                  </CardContent>
                </Card>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Job Details Dialog */}
      <Dialog open={isJobDetailsOpen} onOpenChange={setIsJobDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedJob && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-3xl overflow-hidden">
                    {selectedJob.companyLogo ? (
                      <img
                        src={selectedJob.companyLogo}
                        alt={selectedJob.company}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <DialogTitle className="text-2xl">
                      {selectedJob.title}
                    </DialogTitle>
                    <DialogDescription className="text-base mt-1">
                      {selectedJob.company} • {selectedJob.location}
                    </DialogDescription>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge variant="secondary">{selectedJob.jobType}</Badge>
                      {selectedJob.experienceLevel && (
                        <Badge variant="secondary">
                          {selectedJob.experienceLevel}
                        </Badge>
                      )}
                      <Badge
                        className={getMatchColor(selectedJob.matchPercentage)}
                      >
                        {selectedJob.matchPercentage}% Match
                      </Badge>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {selectedJob.salaryMin && selectedJob.salaryMax && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Salary Range</h3>
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="text-lg">
                        ${Math.round(selectedJob.salaryMin / 1000)}k - $
                        {Math.round(selectedJob.salaryMax / 1000)}k
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-lg mb-2">
                    Job Description
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">
                    Required Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.requiredSkills.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm py-1"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-lg mb-3">
                    Skill Match Analysis
                  </h3>
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">
                            Match Score
                          </span>
                          <span
                            className={`text-lg font-bold ${getMatchColor(selectedJob.matchPercentage)}`}
                          >
                            {selectedJob.matchPercentage}%
                          </span>
                        </div>
                        <Progress
                          value={selectedJob.matchPercentage}
                          className="h-3"
                        />
                      </div>

                      {selectedJob.matchedSkills &&
                        selectedJob.matchedSkills.length > 0 && (
                          <div>
                            <h4 className="font-medium text-sm mb-2 text-green-600">
                              ✅ Skills You Have:
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {selectedJob.matchedSkills.map((skill, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {skill.name} ({skill.userLevel}%)
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                      {selectedJob.missingSkills &&
                        selectedJob.missingSkills.length > 0 && (
                          <div>
                            <h4 className="font-medium text-sm mb-2 text-orange-600">
                              ⚠️ Missing Skills:
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {selectedJob.missingSkills.map((skill, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="text-xs text-orange-600"
                                >
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                      {selectedJob.weakSkills &&
                        selectedJob.weakSkills.length > 0 && (
                          <div>
                            <h4 className="font-medium text-sm mb-2 text-blue-600">
                              📈 Skills to Improve:
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {selectedJob.weakSkills.map((skill, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="text-xs text-blue-600"
                                >
                                  {skill.name} (Current: {skill.currentLevel}%,
                                  Target: {skill.targetLevel}%)
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                    </CardContent>
                  </Card>
                </div>

                {selectedJob.postedDate && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Posted{" "}
                      {new Date(selectedJob.postedDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <DialogFooter className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    toggleSaveJob({
                      id: selectedJob.id,
                      saved: selectedJob.saved,
                    })
                  }
                  className="flex-1"
                >
                  {selectedJob.saved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 mr-2" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 mr-2" />
                      Save Job
                    </>
                  )}
                </Button>
                {!selectedJob.applied ? (
                  <Button
                    onClick={() => handleApplyJob(selectedJob.id)}
                    className="flex-1"
                  >
                    Apply Now
                  </Button>
                ) : (
                  <Button variant="secondary" className="flex-1" disabled>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Already Applied
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
