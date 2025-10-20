'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme-toggle';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 flex">
      {/* Left Side - Branding & Info */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 to-purple-700 dark:from-indigo-900 dark:to-purple-900 p-12 flex-col justify-between relative overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
            <span className="text-3xl font-bold">CareerCompass</span>
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              AI-Powered
            </Badge>
          </Link>
        </div>

        {/* Center Content */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Transform Your Career Journey
            </h2>
            <p className="text-xl text-indigo-100 mb-8 max-w-md">
              Join thousands of students already building their dream careers with AI-powered personalized learning.
            </p>

            {/* Features List */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-indigo-100">Personalized AI learning paths</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-indigo-100">Real-time career guidance</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-indigo-100">100% Free - Works offline</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Quote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="relative z-10"
        >
          <blockquote className="text-indigo-100 italic">
            "The best investment you can make is in yourself."
          </blockquote>
          <p className="text-white font-semibold mt-2">— Start your journey today</p>
        </motion.div>
      </motion.div>

      {/* Right Side - Form Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar with Theme Toggle and Back Link */}
        <div className="flex justify-between items-center p-6">
          <Link 
            href="/" 
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-2"
          >
            ← Back to Home
          </Link>
          <ThemeToggle />
        </div>

        {/* Form Content (Login or Register) */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            {children}
          </motion.div>
        </div>

        {/* Mobile Branding (visible on small screens) */}
        <div className="lg:hidden text-center pb-8 px-6">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              Neural Learners
            </span>
            <Badge variant="secondary">AI-Powered</Badge>
          </Link>
        </div>
      </div>
    </div>
  );
}
