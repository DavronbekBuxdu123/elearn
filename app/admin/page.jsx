"use client";
import { useState } from "react";
import Link from "next/link";
import { MOCK_USERS, CATEGORIES } from "@/lib/data";
import { useApp } from "@/lib/store";
import { Plus, Pencil, Trash2, Search, X, BookOpen, Users, Star, BarChart2, Sparkles, Loader2 } from "lucide-react";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

function CourseFormModal({ course, onSave, onClose }) {
  const { geminiApiKey, addToast } = useApp();
  const [form, setForm] = useState(course || {
    title: "", description: "", category: "Web Development", level: "Beginner",
    price: "", duration: "", instructor: "u2", instructorName: "Sarah Chen",
    image: "🚀", color: "from-blue-500 to-indigo-600", rating: 4.5, students: 0,
    totalLessons: 5, tags: [], featured: false, lessons: [], quiz: [],
    longDescription: ""
  });
  const [tag, setTag] = useState("");
  const [errors, setErrors] = useState({});
  const [aiTopic, setAiTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.description.trim()) errs.description = "Description is required";
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) errs.price = "Valid price required";
    if (!form.duration.trim()) errs.duration = "Duration is required";
    return errs;
  };

  const handleAiGenerate = async () => {
    const topic = (aiTopic || form.title).trim();
    if (!topic) {
      addToast("Enter a topic first for AI Course Builder", "info");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "outline",
          topic,
          category: form.category,
          level: form.level,
          apiKey: geminiApiKey,
        }),
      });
      const json = await res.json();
      const d = json.data;
      if (d?.title) {
        setForm(f => ({
          ...f,
          title: d.title || f.title,
          description: d.description || f.description,
          longDescription: d.longDescription || f.longDescription,
          category: d.category || f.category,
          level: d.level || f.level,
          duration: d.duration || f.duration,
          price: d.price ?? f.price,
          image: d.image || f.image,
          color: d.color || f.color,
          tags: Array.isArray(d.tags) ? d.tags : f.tags,
          lessons: Array.isArray(d.lessons) ? d.lessons : f.lessons,
          totalLessons: Array.isArray(d.lessons) ? d.lessons.length : f.totalLessons,
        }));
        setErrors({});
        addToast("AI Course Blueprint generated! ✨", "success");
      }
    } catch {
      addToast("AI generation failed", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const instructorUser = MOCK_USERS.find(u => u.id === form.instructor);
    onSave({
      ...form,
      id: course?.id || `c${Date.now()}`,
      price: parseFloat(form.price),
      totalLessons: form.lessons?.length ? form.lessons.length : (parseInt(form.totalLessons) || 5),
      instructorName: instructorUser?.name || form.instructorName,
      lessons: form.lessons?.length ? form.lessons : Array.from({ length: parseInt(form.totalLessons) || 5 }, (_, i) => ({
        id: `l${i + 1}`, title: `Lesson ${i + 1}`, duration: "30 min", type: "video", free: i === 0, description: "Lesson content"
      })),
      quiz: form.quiz?.length ? form.quiz : [],
    });
  };

  const addTag = () => {
    if (tag.trim() && !form.tags.includes(tag.trim())) {
      setForm(f => ({ ...f, tags: [...f.tags, tag.trim()] }));
      setTag("");
    }
  };

  const EMOJIS = ["🚀", "🤖", "🎨", "📈", "📱", "💼", "✨", "⚙️", "🔥", "💡", "🌐", "📊"];
  const COLORS = [
    "from-blue-500 to-indigo-600", "from-purple-500 to-pink-600",
    "from-orange-500 to-red-600", "from-green-500 to-teal-600",
    "from-cyan-500 to-blue-600", "from-yellow-500 to-orange-600",
    "from-violet-500 to-purple-600", "from-emerald-500 to-green-600",
  ];
  const instructors = MOCK_USERS.filter(u => u.role === "instructor" || u.role === "admin");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
          <h2 className="text-xl font-black text-slate-900">{course ? "Edit Course" : "Create New Course"}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* AI Course Auto-Generator */}
          {!course && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-800 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>AI Course Blueprint Generator</span>
              </div>
              <div className="flex gap-2">
                <input
                  value={aiTopic}
                  onChange={e => setAiTopic(e.target.value)}
                  placeholder="Enter any topic (e.g. Docker & Kubernetes, TypeScript Pro)..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-indigo-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <button
                  type="button"
                  onClick={handleAiGenerate}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 cursor-pointer"
                >
                  {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Auto-Fill
                </button>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Course Title *</label>
            <input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.title ? "border-red-400" : "border-slate-200"}`}
              placeholder="e.g. Complete React Developer"
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Short Description *</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={2}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none ${errors.description ? "border-red-400" : "border-slate-200"}`}
              placeholder="Brief course description..."
            />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
          </div>

          {/* Row: Category + Level */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {CATEGORIES.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Level</label>
              <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Row: Price + Duration + Lessons */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Price ($) *</label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.price ? "border-red-400" : "border-slate-200"}`}
                placeholder="79.99" />
              {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Duration *</label>
              <input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 ${errors.duration ? "border-red-400" : "border-slate-200"}`}
                placeholder="20 hours" />
              {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Lessons</label>
              <input type="number" min="1" value={form.totalLessons} onChange={e => setForm(f => ({ ...f, totalLessons: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
          </div>

          {/* Instructor */}
          <div>
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Instructor</label>
            <select value={form.instructor} onChange={e => setForm(f => ({ ...f, instructor: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300">
              {instructors.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
            </select>
          </div>

          {/* Emoji + Color */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Course Icon</label>
              <div className="flex flex-wrap gap-1.5">
                {EMOJIS.map(e => (
                  <button key={e} type="button" onClick={() => setForm(f => ({ ...f, image: e }))}
                    className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all cursor-pointer ${form.image === e ? "bg-indigo-100 ring-2 ring-indigo-500" : "bg-slate-100 hover:bg-slate-200"}`}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Card Color</label>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                    className={`w-9 h-9 rounded-lg bg-gradient-to-br ${c} transition-all cursor-pointer ${form.color === c ? "ring-2 ring-offset-2 ring-indigo-500 scale-110" : "hover:scale-105"}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-1.5">Tags</label>
            <div className="flex gap-2 mb-2">
              <input value={tag} onChange={e => setTag(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder="Add tag..." />
              <button type="button" onClick={addTag} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.tags.map(t => (
                <span key={t} className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full">
                  {t}
                  <button type="button" onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }))} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>

          {/* Featured */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, featured: !f.featured }))}
              className={`w-12 h-6 rounded-full transition-colors ${form.featured ? "bg-indigo-600" : "bg-slate-200"} relative cursor-pointer`}
            >
              <span className={`absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.featured ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
            <span className="text-sm font-medium text-slate-700">Featured course</span>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 cursor-pointer">
              {course ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { currentUser, courses, addCourse, updateCourse, deleteCourse, addToast } = useApp();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [editCourse, setEditCourse] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [activeTab, setActiveTab] = useState("courses");

  if (currentUser?.role !== "admin" && currentUser?.role !== "instructor") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Access Restricted</h2>
          <p className="text-slate-500 mb-6">You need Admin or Instructor access to view this page.</p>
          <Link href="/" className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-colors">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const filtered = courses.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.instructorName.toLowerCase().includes(q);
    const matchCat = categoryFilter === "All" || c.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const handleSave = (courseData) => {
    if (editCourse) {
      updateCourse(courseData);
      addToast("Course updated successfully! ✅", "success");
    } else {
      addCourse(courseData);
      addToast("Course created successfully! 🎉", "success");
    }
    setShowForm(false);
    setEditCourse(null);
  };

  const handleDelete = (id) => {
    deleteCourse(id);
    setDeleteId(null);
    addToast("Course deleted", "error");
  };

  const totalStudents = courses.reduce((s, c) => s + c.students, 0);
  const totalRevenue = courses.reduce((s, c) => s + c.students * c.price, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black">Admin Panel</h1>
              <p className="text-slate-400 mt-1">Manage courses, AI course generation, and platform users</p>
            </div>
            <button
              onClick={() => { setEditCourse(null); setShowForm(true); }}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-5 py-3 rounded-2xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-900/30 cursor-pointer"
            >
              <Plus className="w-5 h-5" /> New Course (with AI)
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            {[
              { label: "Courses", value: courses.length, icon: BookOpen },
              { label: "Total Students", value: totalStudents.toLocaleString(), icon: Users },
              { label: "Avg Rating", value: (courses.length ? (courses.reduce((s, c) => s + c.rating, 0) / courses.length).toFixed(1) : "0.0") + "★", icon: Star },
              { label: "Revenue", value: `$${(totalRevenue / 1000).toFixed(0)}K`, icon: BarChart2 },
            ].map((s, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                <s.icon className="w-5 h-5 text-slate-400 mb-2" />
                <div className="text-2xl font-black text-white">{s.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 mb-6 w-fit">
          {["courses", "users"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold capitalize transition-all cursor-pointer ${activeTab === t ? "bg-indigo-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              {t === "courses" ? `Courses (${courses.length})` : `Users (${MOCK_USERS.length})`}
            </button>
          ))}
        </div>

        {activeTab === "courses" && (
          <>
            {/* Search + Filter */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50" />
              </div>
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <div className="flex items-center text-sm text-slate-500">
                <span className="font-semibold text-slate-900">{filtered.length}</span>&nbsp;courses
              </div>
            </div>

            {/* Courses Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Course</th>
                      <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">Category</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Price</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden sm:table-cell">Students</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden lg:table-cell">Rating</th>
                      <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-xl flex-shrink-0`}>{c.image}</div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900 line-clamp-1 max-w-xs">{c.title}</p>
                              <p className="text-xs text-slate-500">{c.instructorName} · {c.level}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">{c.category}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className="text-sm font-bold text-slate-900">${c.price}</span>
                        </td>
                        <td className="px-5 py-4 text-right hidden sm:table-cell">
                          <span className="text-sm text-slate-600">{c.students.toLocaleString()}</span>
                        </td>
                        <td className="px-5 py-4 text-right hidden lg:table-cell">
                          <span className="text-sm font-semibold text-amber-600">★ {c.rating}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/courses/${c.id}`} className="text-xs font-semibold text-slate-500 hover:text-indigo-700 px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors">
                              View
                            </Link>
                            <button
                              onClick={() => { setEditCourse(c); setShowForm(true); }}
                              className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteId(c.id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-16">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">No courses found</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === "users" && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">User</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Email</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5">Role</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">Bio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MOCK_USERS.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.avatar}
                          </div>
                          <span className="text-sm font-semibold text-slate-900">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">{u.email}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${
                          u.role === "admin" ? "bg-red-50 text-red-700" :
                          u.role === "instructor" ? "bg-amber-50 text-amber-700" :
                          "bg-emerald-50 text-emerald-700"
                        }`}>{u.role}</span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 hidden md:table-cell max-w-xs">
                        <p className="truncate">{u.bio}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Course Form Modal */}
      {showForm && (
        <CourseFormModal
          course={editCourse}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditCourse(null); }}
        />
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center" onClick={e => e.stopPropagation()}>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2">Delete Course?</h2>
            <p className="text-slate-500 text-sm mb-6">This action cannot be undone. The course will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-3 rounded-2xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
