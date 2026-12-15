"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/data";
import CourseCard from "@/components/CourseCard";
import AIRecommenderModal from "@/components/AIRecommenderModal";
import { GraduationCap, Zap, Star, ArrowRight, Play, Users, BookOpen, Award, Sparkles, Compass } from "lucide-react";

const STATS = [
  { label: "Active Learners", value: "125K+", icon: Users, color: "text-blue-600" },
  { label: "Expert Courses", value: "200+", icon: BookOpen, color: "text-purple-600" },
  { label: "Certificates Issued", value: "48K+", icon: Award, color: "text-amber-600" },
  { label: "Avg. Rating", value: "4.8★", icon: Star, color: "text-emerald-600" },
];

export default function HomePage() {
  const { courses, openAiTutor } = useApp();
  const [showRecommender, setShowRecommender] = useState(false);

  const featuredCourses = courses.filter(c => c.featured);
  const popularCourses = [...courses].sort((a, b) => b.students - a.students).slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 text-white">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-sm font-medium mb-6">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>AI-Powered Learning Platform for Tech Professionals</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] mb-6">
              Learn Without{" "}
              <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                Limits
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-indigo-200 max-w-2xl mx-auto leading-relaxed mb-10">
              Master in-demand skills with world-class instructors and your personal 24/7 AI Study Tutor.
              Join 125,000+ learners advancing their careers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/courses"
                className="group inline-flex items-center justify-center gap-2 bg-white text-indigo-700 font-bold px-8 py-4 rounded-2xl hover:bg-indigo-50 transition-all shadow-xl shadow-indigo-900/30 text-base"
              >
                Explore Courses
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => setShowRecommender(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500/90 to-fuchsia-500/90 border border-white/25 text-white font-bold px-8 py-4 rounded-2xl hover:from-violet-500 hover:to-fuchsia-500 transition-all shadow-xl text-base cursor-pointer"
              >
                <Compass className="w-5 h-5" />
                AI Learning Path
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/20 transition-all text-base"
              >
                <Play className="w-5 h-5" />
                Dashboard
              </Link>
            </div>

            {/* Instructor avatars */}
            <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
              <div className="flex -space-x-2">
                {["SC", "MR", "AJ", "EW", "JP"].map((av, i) => (
                  <div key={i} className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 border-2 border-white/30 flex items-center justify-center text-white text-xs font-bold">
                    {av}
                  </div>
                ))}
              </div>
              <p className="text-sm text-indigo-300">
                <span className="font-semibold text-white">125,000+</span> learners already enrolled
              </p>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 40C1200 80 900 0 720 20C540 40 240 80 0 40L0 80Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map((stat, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 text-center hover:shadow-lg hover:shadow-slate-100 transition-shadow">
                <stat.icon className={`w-7 h-7 mx-auto mb-2 ${stat.color}`} />
                <div className="text-3xl font-black text-slate-900">{stat.value}</div>
                <div className="text-sm text-slate-500 mt-0.5 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Feature Banner */}
      <section className="py-4 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-200/60 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-6 h-6 text-yellow-300" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-100">NEW · EDUFLOW AI SUITE</span>
                <h2 className="text-xl sm:text-2xl font-black mt-0.5">AI Study Tutor, Custom Quizzes & Course Generator</h2>
                <p className="text-indigo-100 text-sm mt-1 max-w-2xl">
                  Get instant concept explanations, generate flashcards inside lessons, build custom roadmaps, or auto-author courses in Admin.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 flex-shrink-0">
              <button
                onClick={() => openAiTutor()}
                className="px-5 py-3 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                Open AI Tutor
              </button>
              <button
                onClick={() => setShowRecommender(true)}
                className="px-5 py-3 rounded-xl bg-white/15 border border-white/25 text-white font-bold text-sm hover:bg-white/25 transition-colors cursor-pointer"
              >
                Find My Path
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-indigo-600 text-sm font-semibold mb-1">HANDPICKED FOR YOU</p>
              <h2 className="text-3xl font-black text-slate-900">Featured Courses</h2>
            </div>
            <Link href="/courses" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCourses.map(course => (
              <CourseCard key={course.id} course={course} showProgress />
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-indigo-600 text-sm font-semibold mb-1">BROWSE BY TOPIC</p>
            <h2 className="text-3xl font-black text-slate-900">All Categories</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {CATEGORIES.filter(c => c !== "All").map((cat, i) => {
              const icons = ["🌐", "📊", "🎨", "💼", "📣", "📱", "✨"];
              const colors = [
                "from-blue-500 to-indigo-600",
                "from-purple-500 to-pink-600",
                "from-orange-500 to-red-600",
                "from-yellow-500 to-orange-600",
                "from-green-500 to-teal-600",
                "from-cyan-500 to-blue-600",
                "from-violet-500 to-purple-600",
              ];
              return (
                <Link
                  key={cat}
                  href={`/courses?category=${encodeURIComponent(cat)}`}
                  className="group flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 transition-all hover:-translate-y-0.5"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[i]} flex items-center justify-center text-2xl shadow-md`}>
                    {icons[i]}
                  </div>
                  <span className="text-xs font-semibold text-slate-600 group-hover:text-indigo-700 text-center leading-tight">{cat}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-indigo-600 text-sm font-semibold mb-1">TRENDING NOW</p>
              <h2 className="text-3xl font-black text-slate-900">Most Popular</h2>
            </div>
            <Link href="/courses" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              See all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCourses.map(course => (
              <CourseCard key={course.id} course={course} showProgress />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <GraduationCap className="w-14 h-14 mx-auto mb-4 text-indigo-200" />
          <h2 className="text-4xl font-black mb-4">Ready to Accelerate Your Career?</h2>
          <p className="text-indigo-200 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who&apos;ve transformed their careers with EduFlow.
            Start learning today — your next opportunity awaits.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 bg-white text-indigo-700 font-bold px-8 py-4 rounded-2xl hover:bg-indigo-50 transition-all shadow-xl"
            >
              Browse All Courses <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg">EduFlow</span>
            </div>
            <p className="text-sm">© 2026 EduFlow. AI-Powered Learning Platform. All rights reserved.</p>
            <div className="flex gap-6 text-sm">
              <Link href="/courses" className="hover:text-white transition-colors">Courses</Link>
              <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
              <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
            </div>
          </div>
        </div>
      </footer>

      {showRecommender && <AIRecommenderModal onClose={() => setShowRecommender(false)} />}
    </div>
  );
}
