"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
// import { motion } from "framer-motion";
import { useMotion } from '@/components/motion-wrapper'
import { PerformanceToggle } from "@/components/performance-toggle";

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
};

const slideInRight = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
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

// Button hover animation
const buttonHover = {
  scale: 1.05,
  transition: {
    duration: 0.2,
    ease: "easeInOut",
  },
};

const buttonTap = {
  scale: 0.95,
};

export default function Home() {
  const motion = useMotion();
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
      {/* Navigation Bar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b bg-white/50 dark:bg-gray-950/50 backdrop-blur-sm sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo - Responsive sizing */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <span className="text-lg sm:text-xl md:text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                Neural Learners
              </span>
              <Badge
                variant="secondary"
                className="hidden xs:inline-flex text-xs"
              >
                AI-Powered
              </Badge>
            </div>

            {/* Right side actions - Responsive */}
            <div className="flex items-center gap-1 sm:gap-2">
              <PerformanceToggle />
              <ThemeToggle />

              {/* Hide Login on very small screens */}
              <Link href="/login" className="hidden sm:inline-block">
                <motion.div whileHover={buttonHover} whileTap={buttonTap}>
                  <Button variant="ghost" size="sm" className="sm:size-default">
                    Login
                  </Button>
                </motion.div>
              </Link>

              <Link href="/register">
                <motion.div whileHover={buttonHover} whileTap={buttonTap}>
                  <Button size="sm" className="sm:size-default">
                    <span className="hidden xs:inline">Get Started</span>
                    <span className="xs:hidden">Sign Up</span>
                  </Button>
                </motion.div>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-purple-950 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            variants={fadeInUp}
          >
            <Badge className="mb-4" variant="outline">
              ✨ Launch Your Dream Career
            </Badge>
          </motion.div>

          <motion.h1
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            variants={fadeInUp}
            className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white mb-6"
          >
            AI-Powered Career & <br />
            <span className="text-indigo-600 dark:text-indigo-400">
              Learning Platform
            </span>
          </motion.h1>

          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            variants={fadeInUp}
            className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
          >
            Personalized learning paths, AI-driven career guidance, and
            job-ready skills tailored just for you. Built for students in
            underserved regions.
          </motion.p>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/register">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button size="lg" className="w-full sm:w-auto shadow-lg">
                  Start Learning Free
                </Button>
              </motion.div>
            </Link>
            <Link href="/learning">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Explore AI Learning
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.8 }}
            variants={fadeIn}
            className="text-sm text-gray-500 dark:text-gray-400 mt-4"
          >
            Works offline • Low-bandwidth friendly • 100% Free
          </motion.p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              From learning to landing your dream job
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {/* Feature 1 - AI Learning Assistant */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 border-2 border-indigo-200 dark:border-indigo-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">🧠</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="dark:text-white">
                      AI Learning Assistant
                    </CardTitle>
                    <Badge variant="default" className="text-xs">
                      Featured
                    </Badge>
                  </div>
                  <CardDescription className="dark:text-gray-400">
                    Personalized education that adapts to your learning pace,
                    identifies knowledge gaps, and provides real-time feedback.
                    Works offline for low-bandwidth areas.
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">🎯</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Smart Career Dashboard
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Track your skill level, job readiness score, and daily goals
                    in one place
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    AI Career Advisor
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Get personalized career guidance, roadmaps, and learning
                    paths from our AI mentor
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">📄</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    AI Resume Builder
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Create ATS-friendly resumes with AI suggestions to improve
                    every line
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 5 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">🔍</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Job Matching
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    AI matches you with perfect jobs based on skills, interests,
                    and background
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 6 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">📚</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Skill Gap Analysis
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Identify missing skills and get personalized learning paths
                    to fill the gaps
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 7 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">🎤</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Mock Interviews
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Practice with AI-driven interviews and get real-time
                    feedback on your answers
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 8 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">📱</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Offline Learning
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Download content and learn anywhere, even without internet
                    connection
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            {/* Feature 9 */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <Card className="dark:bg-gray-900 dark:border-gray-800 hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-2xl">💼</span>
                  </div>
                  <CardTitle className="dark:text-white">
                    Project & Internship Hub
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">
                    Real-world projects and internships to build your portfolio
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Learning Assistant Highlight Section */}
      <section className="py-20 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              variants={slideInLeft}
            >
              <Badge className="mb-4">AI-Powered Education</Badge>
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Personalized Learning That Adapts to You
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                Our AI Learning Assistant understands your unique learning pace,
                identifies knowledge gaps, and delivers adaptive content
                recommendations in real-time.
              </p>
              <div className="space-y-4">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  variants={fadeInUp}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-indigo-600 dark:text-indigo-400 text-sm">
                      ✓
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Adaptive Learning Paths
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Content adjusts based on your progress and comprehension
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  variants={fadeInUp}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-indigo-600 dark:text-indigo-400 text-sm">
                      ✓
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Real-Time Feedback
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Instant corrections and explanations as you learn
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  variants={fadeInUp}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-indigo-600 dark:text-indigo-400 text-sm">
                      ✓
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Low-Bandwidth Compatible
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Works seamlessly even in areas with poor connectivity
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  variants={fadeInUp}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-indigo-600 dark:text-indigo-400 text-sm">
                      ✓
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Scalable for Thousands
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Built to support entire classrooms and communities
                    </p>
                  </div>
                </motion.div>
              </div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.6 }}
                variants={fadeInUp}
                className="mt-8"
              >
                <Link href="/learning">
                  <motion.div
                    whileHover={{ x: 10 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Button size="lg">
                      <span>Start Learning Now →</span>
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              variants={slideInRight}
              className="relative"
            >
              <motion.div
                whileHover={{ scale: 1.02, y: -5 }}
                transition={{ duration: 0.3 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-12 shadow-2xl border dark:border-gray-800 text-center"
              >
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Your Personalized Dashboard Awaits
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Sign up to see your real-time progress, AI recommendations,
                  and personalized learning path
                </p>
                <Link href="/register">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button size="lg">Create Account to Get Started</Button>
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        variants={fadeInUp}
        className="bg-black dark:bg-gray-950 border-t border-gray-800 py-16"
      >
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Career?
          </h2>
          <p className="text-gray-400 dark:text-gray-500 text-lg mb-8">
            Join thousands of students already building their dream careers
          </p>
          <Link href="/register">
            <motion.div
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button size="lg" variant="secondary">
                Create Free Account
              </Button>
            </motion.div>
          </Link>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
          <p>
            &copy; 2025 Neural Learners. Built with ❤️ for students everywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}
