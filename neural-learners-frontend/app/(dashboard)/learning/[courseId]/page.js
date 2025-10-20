"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Circle,
  PlayCircle,
  Clock,
  BookOpen,
  Award,
  ChevronRight,
  Youtube,
  ArrowLeft,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/atom-one-dark.css";

export default function CourseContentPage() {
  const params = useParams();
  const router = useRouter();
  const { courseId } = params;

  const [selectedChapter, setSelectedChapter] = useState(0);
  const [courseData, setCourseData] = useState(null);
  const [progress, setProgress] = useState(null);
  const [currentChapterContent, setCurrentChapterContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completingCourse, setCompletingCourse] = useState(false); // NEW: For complete course button

  useEffect(() => {
    if (courseData && progress) {
      console.log("🔍 Course Progress Check:");
      console.log("Total chapters:", courseData?.totalChapters);
      console.log("Completed:", getCompletedCount());
      console.log("Progress %:", calculateProgress());
      console.log("Is completed?:", courseData?.isCompleted);
    }
  }, [courseData, progress]);

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  useEffect(() => {
    if (courseData && selectedChapter >= 0) {
      fetchChapterContent(selectedChapter + 1);
    }
  }, [selectedChapter, courseData]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:4000/api/courses/${courseId}`,
        { credentials: "include" },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch course");
      }

      const data = await response.json();
      setCourseData(data.course);
      setProgress(data.progress);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch course:", error);
      toast.error("Failed to load course");
      setLoading(false);
    }
  };

  const fetchChapterContent = async (chapterOrder) => {
    try {
      setLoadingContent(true);
      const response = await fetch(
        `http://localhost:4000/api/courses/${courseId}/chapters/${chapterOrder}`,
        { credentials: "include" },
      );

      if (!response.ok) {
        throw new Error("Failed to fetch chapter");
      }

      const data = await response.json();
      setCurrentChapterContent(data.chapter);
      setLoadingContent(false);
    } catch (error) {
      console.error("Failed to fetch chapter:", error);
      toast.error("Failed to load chapter content");
      setLoadingContent(false);
    }
  };

  const handleCompleteChapter = async () => {
    try {
      setCompleting(true);
      const chapterOrder = selectedChapter + 1;

      const response = await fetch(
        `http://localhost:4000/api/courses/${courseId}/chapters/${chapterOrder}/complete`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Failed to complete chapter");
      }

      const data = await response.json();
      toast.success(data.message);
      await fetchCourseDetails();

      if (data.progress.certificateEarned) {
        toast.success("🎉 Congratulations! You earned a certificate!", {
          duration: 5000,
        });
      }

      // Auto-navigate to next chapter if available
      if (
        data.nextChapter &&
        selectedChapter < courseData.chapters.length - 1
      ) {
        setTimeout(() => {
          setSelectedChapter(selectedChapter + 1);
          toast.info(`Moving to: ${data.nextChapter.title}`);
        }, 1500);
      }

      setCompleting(false);
    } catch (error) {
      console.error("Failed to complete chapter:", error);
      toast.error("Failed to mark chapter as complete");
      setCompleting(false);
    }
  };

  // NEW: Complete entire course and update skills
  const handleCompleteCourse = async () => {
    try {
      setCompletingCourse(true);

      const response = await fetch(
        `http://localhost:4000/api/course-skills/complete/${courseId}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to complete course");
      }

      const data = await response.json();

      // Show success message with skill updates
      const skillNames = data.data.skillsUpdated.map((s) => s.name).join(", ");
      toast.success(`🎉 Course Completed! Skills updated: ${skillNames}`, {
        duration: 6000,
      });

      // Show detailed stats
      if (data.data.statistics.newSkillsCreated > 0) {
        toast.info(
          `✨ ${data.data.statistics.newSkillsCreated} new skill(s) added to your profile!`,
          { duration: 4000 },
        );
      }

      // Refresh course data
      await fetchCourseDetails();

      setCompletingCourse(false);
    } catch (error) {
      console.error("Failed to complete course:", error);
      toast.error(error.message || "Failed to complete course");
      setCompletingCourse(false);
    }
  };

  const isChapterCompleted = (chapterOrder) => {
    if (!progress || !Array.isArray(progress.completedChapters)) {
      return false;
    }
    return progress.completedChapters.some(
      (c) => c.chapterOrder === chapterOrder,
    );
  };

  const calculateProgress = () => {
    if (!progress) return 0;
    return progress.overallProgress || 0;
  };

  const getCompletedCount = () => {
    if (!progress || !Array.isArray(progress.completedChapters)) {
      return 0;
    }
    return progress.completedChapters.length;
  };

  // Check if course is fully completed (all chapters done)
  const isCourseFullyCompleted = () => {
    return calculateProgress() === 100;
  };

  // Check if course was already marked complete (from backend)
  const isCourseMarkedComplete = () => {
    return courseData?.isCompleted === true;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            Loading course content...
          </p>
        </div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-muted-foreground">Course not found</p>
          <Link href="/learning">
            <Button className="mt-4">Back to Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentChapter = courseData.chapters[selectedChapter];
  const isCurrentCompleted = currentChapter
    ? isChapterCompleted(currentChapter.order)
    : false;

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/learning">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Courses
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">{courseData.name}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {courseData.description}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline">{courseData.difficulty}</Badge>
              <Badge variant="secondary">{courseData.category}</Badge>
              {/* NEW: Complete Course button in header */}
              {isCourseFullyCompleted() && !isCourseMarkedComplete() && (
                <Button
                  onClick={handleCompleteCourse}
                  disabled={completingCourse}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {completingCourse ? (
                    <>Updating Skills...</>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Complete Course & Update Skills
                    </>
                  )}
                </Button>
              )}
              {isCourseMarkedComplete() && (
                <Badge variant="default" className="bg-green-600">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Course Completed
                </Badge>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Course Progress</span>
              <span className="font-semibold">{calculateProgress()}%</span>
            </div>
            <Progress value={calculateProgress()} className="h-2" />
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                {getCompletedCount()} / {courseData.totalChapters} Chapters
                Completed
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {courseData.totalDuration}
              </span>
              {progress?.certificateEarned && (
                <span className="flex items-center gap-1 text-green-600">
                  <Award className="w-3 h-3" />
                  Certificate Earned
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Chapters */}
        <div className="w-80 border-r bg-muted/10">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-2">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Course Content
              </h3>

              {courseData.chapters.map((chapter, chapterIdx) => {
                const completed = isChapterCompleted(chapter.order);
                const isActive = selectedChapter === chapterIdx;
                const isCurrent = progress?.currentChapter === chapter.order;

                return (
                  <button
                    key={chapter.id}
                    onClick={() => setSelectedChapter(chapterIdx)}
                    className={`w-full p-4 flex items-start gap-3 rounded-lg hover:bg-muted/50 transition-colors text-left ${
                      isActive
                        ? "bg-primary/10 border-2 border-primary"
                        : "border-2 border-transparent"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">
                          Chapter {chapter.order}
                        </span>
                        {isCurrent && !completed && (
                          <Badge variant="outline" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                      <p
                        className={`text-sm ${isActive ? "font-semibold" : ""}`}
                      >
                        {chapter.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {chapter.duration}
                      </p>
                    </div>
                    {isActive && (
                      <PlayCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6 max-w-5xl mx-auto">
              {loadingContent ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : currentChapterContent ? (
                <>
                  {/* Video Player */}
                  {currentChapterContent.videoUrl && (
                    <Card className="mb-6 overflow-hidden">
                      <CardContent className="p-0">
                        <div className="aspect-video bg-black relative">
                          <iframe
                            src={currentChapterContent.videoUrl.replace(
                              "watch?v=",
                              "embed/",
                            )}
                            title={currentChapterContent.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        </div>
                        <div className="p-4 bg-muted/30 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Youtube className="w-4 h-4" />
                            <span>Video Tutorial</span>
                          </div>
                          <Button
                            onClick={handleCompleteChapter}
                            variant={
                              isCurrentCompleted ? "secondary" : "default"
                            }
                            size="sm"
                            disabled={completing || isCurrentCompleted}
                          >
                            {completing ? (
                              <>Marking Complete...</>
                            ) : isCurrentCompleted ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Completed
                              </>
                            ) : (
                              <>
                                <Circle className="w-4 h-4 mr-2" />
                                Mark as Complete
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Chapter Content */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                            <span>Chapter {currentChapter.order}</span>
                            <ChevronRight className="w-3 h-3" />
                            <span>{currentChapterContent.duration}</span>
                          </div>
                          <CardTitle className="text-2xl">
                            {currentChapterContent.title}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {currentChapterContent.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <Separator />

                    <CardContent className="pt-6">
                      <div className="prose prose-slate dark:prose-invert max-w-none">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight]}
                          components={{
                            h1: ({ node, ...props }) => (
                              <h1
                                className="text-3xl font-bold mt-8 mb-4 text-foreground"
                                {...props}
                              />
                            ),
                            h2: ({ node, ...props }) => (
                              <h2
                                className="text-2xl font-bold mt-6 mb-3 text-foreground"
                                {...props}
                              />
                            ),
                            h3: ({ node, ...props }) => (
                              <h3
                                className="text-xl font-semibold mt-5 mb-2 text-foreground"
                                {...props}
                              />
                            ),
                            p: ({ node, ...props }) => (
                              <p
                                className="text-muted-foreground leading-relaxed mb-4"
                                {...props}
                              />
                            ),
                            ul: ({ node, ...props }) => (
                              <ul
                                className="list-disc list-inside space-y-2 mb-4 ml-4"
                                {...props}
                              />
                            ),
                            ol: ({ node, ...props }) => (
                              <ol
                                className="list-decimal list-inside space-y-2 mb-4 ml-4"
                                {...props}
                              />
                            ),
                            li: ({ node, ...props }) => (
                              <li
                                className="text-muted-foreground"
                                {...props}
                              />
                            ),
                            code: ({
                              node,
                              inline,
                              className,
                              children,
                              ...props
                            }) => {
                              if (inline) {
                                return (
                                  <code
                                    className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground"
                                    {...props}
                                  >
                                    {children}
                                  </code>
                                );
                              }
                              return (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              );
                            },
                            pre: ({ node, ...props }) => (
                              <pre
                                className="bg-gray-900 dark:bg-gray-950 p-4 rounded-lg overflow-x-auto mb-4 border border-gray-700"
                                {...props}
                              />
                            ),
                            blockquote: ({ node, ...props }) => (
                              <blockquote
                                className="border-l-4 border-primary bg-primary/5 pl-4 py-2 italic my-4 text-muted-foreground rounded-r"
                                {...props}
                              />
                            ),
                            strong: ({ node, ...props }) => (
                              <strong
                                className="font-semibold text-foreground"
                                {...props}
                              />
                            ),
                            em: ({ node, ...props }) => (
                              <em
                                className="italic text-muted-foreground"
                                {...props}
                              />
                            ),
                            a: ({ node, ...props }) => (
                              <a
                                className="text-primary hover:underline font-medium"
                                target="_blank"
                                rel="noopener noreferrer"
                                {...props}
                              />
                            ),
                            hr: ({ node, ...props }) => (
                              <hr className="my-8 border-border" {...props} />
                            ),
                          }}
                        >
                          {currentChapterContent.content}
                        </ReactMarkdown>

                        {currentChapterContent.topics &&
                          currentChapterContent.topics.length > 0 && (
                            <>
                              <h3 className="mt-6">Topics Covered</h3>
                              <ul className="space-y-2">
                                {currentChapterContent.topics.map(
                                  (topic, idx) => (
                                    <li key={idx}>{topic}</li>
                                  ),
                                )}
                              </ul>
                            </>
                          )}

                        {currentChapterContent.resources &&
                          currentChapterContent.resources.length > 0 && (
                            <>
                              <h3 className="mt-6">Additional Resources</h3>
                              <ul className="space-y-2">
                                {currentChapterContent.resources.map(
                                  (resource, idx) => (
                                    <li key={idx}>
                                      <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline"
                                      >
                                        {resource.title}
                                      </a>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </>
                          )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-between mt-6">
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (selectedChapter > 0) {
                          setSelectedChapter(selectedChapter - 1);
                        }
                      }}
                      disabled={selectedChapter === 0}
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Previous Chapter
                    </Button>

                    {/* NEW: Complete Course button at bottom (when all chapters done) */}
                    {isCourseFullyCompleted() && !isCourseMarkedComplete() && (
                      <Button
                        onClick={handleCompleteCourse}
                        disabled={completingCourse}
                        className="bg-green-600 hover:bg-green-700"
                        size="lg"
                      >
                        {completingCourse ? (
                          <>Updating Your Skills...</>
                        ) : (
                          <>
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Complete Course & Level Up Skills!
                          </>
                        )}
                      </Button>
                    )}

                    <Button
                      onClick={() => {
                        if (selectedChapter < courseData.chapters.length - 1) {
                          setSelectedChapter(selectedChapter + 1);
                        }
                      }}
                      disabled={
                        selectedChapter === courseData.chapters.length - 1
                      }
                    >
                      Next Chapter
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  No content available
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
