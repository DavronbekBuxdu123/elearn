"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { MOCK_USERS, MOCK_ANNOUNCEMENTS } from "@/lib/data";
import AIRecommenderModal from "@/components/AIRecommenderModal";
import { BookOpen, TrendingUp, Award, Play, Heart, Bell, Users, Star, CheckCircle, ArrowRight, Sparkles, Compass } from "lucide-react";

function StudentDashboard({ courses, enrollments, progress, bookmarks, getCourseProgress, openRecommender, openAiTutor }) {
  const enrolledCourses = courses.filter(c => enrollments[c.id]);
  const bookmarkedCourses = courses.filter(c => bookmarks.includes(c.id));
  const completedCount = enrolledCourses.filter(c => getCourseProgress(c.id, c.totalLessons) === 100).length;
  const totalLessonsCompleted = Object.values(progress).reduce((sum, p) => sum + (p.completed?.length || 0), 0);

  const stats = [
    { label: "Enrolled Courses", value: enrolledCourses.length, icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Lessons Completed", value: totalLessonsCompleted, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Courses Finished", value: completedCount, icon: Award, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Bookmarked", value: bookmarks.length, icon: Heart, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:shadow-slate-100 transition-shadow">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="text-3xl font-black text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500 mt-0.5 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {/* AI Study Coach Banner */}
      <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-violet-50 border border-indigo-200/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">AI Career & Study Coach</h3>
            <p className="text-xs text-slate-600 mt-0.5">Generate a tailored learning roadmap or chat with your 24/7 AI Tutor.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={openRecommender}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" /> AI Path Finder
          </button>
          <button
            onClick={() => openAiTutor()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Ask AI Tutor
          </button>
        </div>
      </div>

      {/* My Courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">My Courses</h2>
          <Link href="/courses" className="text-sm text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1">
            Browse More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {enrolledCourses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700 mb-1">No courses yet</h3>
            <p className="text-slate-500 text-sm mb-4">Start learning by enrolling in a course</p>
            <Link href="/courses" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrolledCourses.map(course => {
              const pct = getCourseProgress(course.id, course.totalLessons);
              return (
                <div key={course.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow group">
                  <div className={`h-28 bg-gradient-to-br ${course.color} flex items-center justify-center`}>
                    <span className="text-5xl">{course.image}</span>
                  </div>
                  <div className="p-4">
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">{course.category}</span>
                    <h3 className="font-bold text-slate-900 text-sm mt-2 mb-1 line-clamp-2 group-hover:text-indigo-700 transition-colors">{course.title}</h3>
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500">Progress</span>
                        <span className="font-semibold text-indigo-600">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <Link href={`/learn/${course.id}/${course.lessons[0]?.id || "l1"}`} className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors">
                      <Play className="w-3.5 h-3.5" /> {pct > 0 ? "Continue" : "Start"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bookmarks */}
      {bookmarkedCourses.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Saved Courses</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookmarkedCourses.map(course => (
              <Link key={course.id} href={`/courses/${course.id}`} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 hover:shadow-md hover:border-indigo-200 transition-all group">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center text-2xl flex-shrink-0`}>{course.image}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-indigo-700">{course.title}</p>
                  <p className="text-xs text-slate-500">${course.price} · {course.level}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InstructorDashboard({ user, courses }) {
  const myCourses = courses.filter(c => c.instructor === user.id);
  const totalStudents = myCourses.reduce((s, c) => s + c.students, 0);
  const avgRating = myCourses.length ? (myCourses.reduce((s, c) => s + c.rating, 0) / myCourses.length).toFixed(1) : 0;
  const totalRevenue = myCourses.reduce((s, c) => s + c.students * c.price * 0.7, 0).toFixed(0);

  const stats = [
    { label: "My Courses", value: myCourses.length, icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Total Students", value: totalStudents.toLocaleString(), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Avg. Rating", value: `${avgRating}★`, icon: Star, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Est. Revenue", value: `$${Number(totalRevenue).toLocaleString()}`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-shadow">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="text-3xl font-black text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500 mt-0.5 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">My Courses</h2>
          <Link href="/admin" className="text-sm text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1">
            Manage <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Course</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Students</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">Rating</th>
                  <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Revenue</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myCourses.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-lg flex-shrink-0`}>{c.image}</div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 line-clamp-1">{c.title}</p>
                          <p className="text-xs text-slate-500">{c.category} · {c.level}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-slate-700">{c.students.toLocaleString()}</td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-semibold text-amber-600">★ {c.rating}</span>
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-emerald-600 hidden sm:table-cell">
                      ${(c.students * c.price * 0.7).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/courses/${c.id}`} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">View →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ courses }) {
  const totalStudents = MOCK_USERS.filter(u => u.role === "student").length;
  const totalInstructors = MOCK_USERS.filter(u => u.role === "instructor").length;
  const totalRevenue = courses.reduce((s, c) => s + c.students * c.price, 0);

  const stats = [
    { label: "Total Courses", value: courses.length, icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Instructors", value: totalInstructors, icon: Award, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Platform Revenue", value: `$${(totalRevenue / 1000).toFixed(0)}K`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-shadow">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="text-3xl font-black text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500 mt-0.5 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Courses */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Top Courses</h3>
            <Link href="/admin" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Manage All →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {[...courses].sort((a, b) => b.students - a.students).slice(0, 4).map((c, i) => (
              <div key={c.id} className="flex items-center gap-3 px-5 py-3">
                <span className="text-xs font-black text-slate-400 w-4">#{i + 1}</span>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${c.color} flex items-center justify-center text-base flex-shrink-0`}>{c.image}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.students.toLocaleString()} students</p>
                </div>
                <span className="text-sm font-bold text-amber-600">★{c.rating}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-900">Announcements</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_ANNOUNCEMENTS.map(a => (
              <div key={a.id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.type === "new_course" ? "bg-indigo-500" : a.type === "feature" ? "bg-emerald-500" : "bg-amber-500"}`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{a.message}</p>
                    <p className="text-xs text-slate-400 mt-1">{a.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { currentUser, courses, enrollments, progress, bookmarks, getCourseProgress, openAiTutor } = useApp();
  const [showRecommender, setShowRecommender] = useState(false);

  const roleLabel = { admin: "Admin", instructor: "Instructor", student: "Student" };
  const roleColor = { admin: "from-red-500 to-rose-600", instructor: "from-amber-500 to-orange-600", student: "from-indigo-500 to-purple-600" };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className={`bg-gradient-to-br ${roleColor[currentUser?.role] || "from-indigo-900 to-purple-900"} text-white py-10`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-black border border-white/30">
              {currentUser?.avatar}
            </div>
            <div>
              <p className="text-white/70 text-sm">Welcome back,</p>
              <h1 className="text-2xl font-black">{currentUser?.name}</h1>
              <span className="inline-block mt-1 text-xs font-semibold bg-white/20 backdrop-blur-sm border border-white/20 px-2.5 py-0.5 rounded-full capitalize">
                {roleLabel[currentUser?.role]}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser?.role === "student" && (
          <StudentDashboard
            courses={courses}
            enrollments={enrollments}
            progress={progress}
            bookmarks={bookmarks}
            getCourseProgress={getCourseProgress}
            openRecommender={() => setShowRecommender(true)}
            openAiTutor={openAiTutor}
          />
        )}
        {currentUser?.role === "instructor" && <InstructorDashboard user={currentUser} courses={courses} />}
        {currentUser?.role === "admin" && <AdminDashboard courses={courses} />}
      </div>

      {showRecommender && <AIRecommenderModal onClose={() => setShowRecommender(false)} />}
    </div>
  );
}
