"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  Send,
  Loader2,
  Trophy,
  TrendingUp,
  AlertCircle,
  Target,
  Brain,
  Lightbulb,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

export default function InterviewSessionPage() {
  const params = useParams();
  const router = useRouter();
  const interviewId = params.id;

  // State
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  // Timer state
  const [elapsedTime, setElapsedTime] = useState(0);

  // Fetch interview
  useEffect(() => {
    if (interviewId) {
      fetchInterview();
    }
  }, [interviewId]);

  // Timer effect
  useEffect(() => {
    if (interview && interview.status === "in-progress" && !showResults) {
      const timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [interview, showResults]);

  const fetchInterview = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/interviews/${interviewId}`,
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch interview");
      }

      const fetchedInterview = data.data.interview;
      setInterview(fetchedInterview);

      // If completed, show results
      if (fetchedInterview.status === "completed") {
        setShowResults(true);
      } else if (fetchedInterview.status === "pending") {
        // Start interview automatically
        await startInterview();
      } else {
        // Find first unanswered question
        const firstUnanswered = fetchedInterview.questions.findIndex(
          (q) => !q.userAnswer,
        );
        if (firstUnanswered !== -1) {
          setCurrentQuestionIndex(firstUnanswered);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch interview:", error);
      toast.error("Failed to load interview");
      router.push("/mock-interview");
    }
  };

  const startInterview = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/interviews/${interviewId}/start`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (response.ok) {
        const data = await response.json();
        setInterview(data.data.interview);
        setQuestionStartTime(Date.now());
      }
    } catch (error) {
      console.error("Failed to start interview:", error);
      toast.error("Failed to start interview");
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.error("Please enter an answer");
      return;
    }

    setSubmitting(true);

    try {
      const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);

      const response = await fetch(
        `http://localhost:4000/api/interviews/${interviewId}/answer/${currentQuestionIndex}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            answer: answer.trim(),
            timeTaken,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit answer");
      }

      toast.success(
        `Answer submitted! Score: ${data.data.evaluation.score}/10`,
      );

      // Update local state
      const updatedInterview = { ...interview };
      updatedInterview.questions[currentQuestionIndex].userAnswer = answer;
      updatedInterview.questions[currentQuestionIndex].score =
        data.data.evaluation.score;
      updatedInterview.questions[currentQuestionIndex].feedback =
        data.data.evaluation.feedback;
      setInterview(updatedInterview);

      // Clear answer
      setAnswer("");

      // Move to next question or complete
      if (currentQuestionIndex < interview.questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setQuestionStartTime(Date.now());
      } else {
        // All questions answered, complete interview
        await completeInterview();
      }
    } catch (error) {
      console.error("Submit answer error:", error);
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const completeInterview = async () => {
    setCompleting(true);

    try {
      const response = await fetch(
        `http://localhost:4000/api/interviews/${interviewId}/complete`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to complete interview");
      }

      toast.success("Interview completed! 🎉");
      setInterview(data.data.interview);
      setShowResults(true);
    } catch (error) {
      console.error("Complete interview error:", error);
      toast.error(error.message);
    } finally {
      setCompleting(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setAnswer(interview.questions[currentQuestionIndex - 1].userAnswer || "");
      setQuestionStartTime(Date.now());
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getScoreColor = (score) => {
    if (score >= 8) return "text-green-600 dark:text-green-400";
    if (score >= 6) return "text-blue-600 dark:text-blue-400";
    if (score >= 4) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading interview...
          </p>
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Interview not found
          </p>
          <Button onClick={() => router.push("/mock-interview")}>
            Back to Interviews
          </Button>
        </div>
      </div>
    );
  }

  // Results View
  if (showResults) {
    const answeredQuestions = interview.questions.filter((q) => q.userAnswer);
    const avgScore =
      answeredQuestions.length > 0
        ? (
            answeredQuestions.reduce((sum, q) => sum + q.score, 0) /
            answeredQuestions.length
          ).toFixed(1)
        : 0;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.push("/mock-interview")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Interviews
          </Button>
        </div>

        {/* Results Header */}
        <Card className="bg-gradient-to-br from-blue-500 to-purple-500 text-white border-none">
          <CardContent className="pt-8 pb-8 text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Interview Complete! 🎉</h1>
            <p className="text-blue-100 mb-6">
              {interview.type.charAt(0).toUpperCase() + interview.type.slice(1)}{" "}
              Interview
              {interview.targetJobTitle && ` - ${interview.targetJobTitle}`}
            </p>
            <div className="flex items-center justify-center gap-8">
              <div>
                <div className="text-4xl font-bold">
                  {interview.totalScore}%
                </div>
                <div className="text-sm text-blue-100 mt-1">Overall Score</div>
              </div>
              <div className="h-12 w-px bg-blue-300"></div>
              <div>
                <div className="text-4xl font-bold">{avgScore}</div>
                <div className="text-sm text-blue-100 mt-1">
                  Avg per Question
                </div>
              </div>
              <div className="h-12 w-px bg-blue-300"></div>
              <div>
                <div className="text-4xl font-bold">
                  {answeredQuestions.length}
                </div>
                <div className="text-sm text-blue-100 mt-1">
                  Questions Answered
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overall Feedback */}
        {interview.overallFeedback && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Overall Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                {interview.overallFeedback}
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Strengths */}
                {interview.strengths && interview.strengths.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-green-600 dark:text-green-400 mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      Strengths
                    </h3>
                    <ul className="space-y-2">
                      {interview.strengths.map((strength, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm"
                        >
                          <ChevronRight className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Improvements */}
                {interview.improvements &&
                  interview.improvements.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-orange-600 dark:text-orange-400 mb-3 flex items-center gap-2">
                        <Lightbulb className="w-5 h-5" />
                        Areas for Improvement
                      </h3>
                      <ul className="space-y-2">
                        {interview.improvements.map((improvement, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm"
                          >
                            <ChevronRight className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                            <span>{improvement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question-by-Question Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Question Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {interview.questions.map((question, index) => (
                <div
                  key={index}
                  className="border-b pb-6 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          Question {index + 1}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {question.category}
                        </Badge>
                      </div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {question.question}
                      </h4>
                    </div>
                    {question.userAnswer && (
                      <div
                        className={`text-2xl font-bold ${getScoreColor(question.score)}`}
                      >
                        {question.score}/10
                      </div>
                    )}
                  </div>

                  {question.userAnswer && (
                    <>
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Your Answer:
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                          {question.userAnswer}
                        </p>
                      </div>

                      {question.feedback && (
                        <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
                          <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
                            AI Feedback:
                          </p>
                          <p className="text-sm text-blue-600 dark:text-blue-400">
                            {question.feedback}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {!question.userAnswer && (
                    <p className="text-sm text-gray-500 italic">Not answered</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => router.push("/mock-interview")}
            variant="outline"
          >
            Back to Interviews
          </Button>
          <Button onClick={() => router.push("/mock-interview")}>
            Start Another Interview
          </Button>
        </div>
      </div>
    );
  }

  // Interview In Progress View
  const currentQuestion = interview.questions[currentQuestionIndex];
  const progress =
    ((currentQuestionIndex + 1) / interview.questions.length) * 100;
  const answeredCount = interview.questions.filter((q) => q.userAnswer).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/mock-interview")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Exit
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {interview.type.charAt(0).toUpperCase() + interview.type.slice(1)}{" "}
              Interview
            </h1>
            {interview.targetJobTitle && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                For: {interview.targetJobTitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {formatTime(elapsedTime)}
            </div>
            <div className="text-xs text-gray-500">Elapsed Time</div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Question {currentQuestionIndex + 1} of{" "}
              {interview.questions.length}
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {answeredCount} answered
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Current Question */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                Question {currentQuestionIndex + 1}
              </Badge>
              <Badge variant="secondary">{currentQuestion.category}</Badge>
              <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300">
                {currentQuestion.difficulty}
              </Badge>
            </div>
            {currentQuestion.userAnswer && (
              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Answered
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              {currentQuestion.question}
            </h2>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Your Answer:
            </label>
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              rows={8}
              className="resize-none"
            />
            <p className="text-xs text-gray-500 mt-2">
              Take your time and provide a detailed answer. Use the STAR method
              for behavioral questions.
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <Button
              onClick={handleSubmitAnswer}
              disabled={submitting || !answer.trim()}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : currentQuestionIndex === interview.questions.length - 1 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Submit & Finish
                </>
              ) : (
                <>
                  Submit & Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tips Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-none">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm mb-1">Pro Tip</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                For behavioral questions, structure your answer using the STAR
                method:
                <span className="font-medium">
                  {" "}
                  Situation, Task, Action, Result
                </span>
                . This helps you provide comprehensive and compelling answers.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
