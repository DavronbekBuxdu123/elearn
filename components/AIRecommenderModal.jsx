"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Sparkles, X, ArrowRight, Loader2, Compass, CheckCircle } from "lucide-react";

export default function AIRecommenderModal({ onClose }) {
  const { courses, geminiApiKey, enroll, isEnrolled } = useApp();
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const presets = [
    "Become a Full-Stack React & Node.js Developer",
    "Break into Generative AI & Machine Learning",
    "Design modern SaaS products in Figma",
    "Launch and scale a tech startup",
  ];

  const handleRecommend = async (e) => {
    e?.preventDefault();
    if (!goal.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recommend",
          goal,
          level,
          apiKey: geminiApiKey,
          coursesList: courses.map(c => ({
            id: c.id, title: c.title, description: c.description,
            category: c.category, level: c.level, duration: c.duration, tags: c.tags, featured: c.featured,
          })),
        }),
      });
      const json = await res.json();
      setResult(json.data);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black">AI Learning Path Advisor</h2>
              <p className="text-indigo-100 text-xs mt-0.5">Tell AI your career goal and get a personalized roadmap</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center hover:bg-white/30 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleRecommend} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-1.5">Your Learning Goal</label>
              <input
                value={goal}
                onChange={e => setGoal(e.target.value)}
                placeholder="e.g. Build AI-powered web apps in 2 months..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {presets.map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setGoal(p)}
                    className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-1.5">Current Experience</label>
                <select
                  value={level}
                  onChange={e => setLevel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={!goal.trim() || loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 shadow-lg shadow-indigo-200 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Generate Path
                </button>
              </div>
            </div>
          </form>

          {/* Results */}
          {result && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
                <p className="text-sm text-indigo-900 font-medium">{result.summary}</p>
                {result.estimatedWeeks && (
                  <p className="text-xs text-indigo-600 font-semibold mt-1">Estimated timeline: ~{result.estimatedWeeks} weeks</p>
                )}
              </div>

              <div className="space-y-3">
                {result.roadmap?.map((item, idx) => {
                  const course = courses.find(c => c.id === item.courseId);
                  if (!course) return null;
                  const enrolled = isEnrolled(course.id);
                  return (
                    <div key={course.id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black flex-shrink-0">
                          {item.step || idx + 1}
                        </div>
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center text-2xl flex-shrink-0`}>
                          {course.image}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/courses/${course.id}`} onClick={onClose} className="font-bold text-sm text-slate-900 hover:text-indigo-700 truncate block">
                            {course.title}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5">{item.reason}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {enrolled ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                            <CheckCircle className="w-3.5 h-3.5" /> Enrolled
                          </span>
                        ) : (
                          <button
                            onClick={() => enroll(course.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                          >
                            Enroll
                          </button>
                        )}
                        <Link
                          href={`/courses/${course.id}`}
                          onClick={onClose}
                          className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
