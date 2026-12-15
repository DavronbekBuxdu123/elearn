"use client";
import { useState, use, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useApp } from "@/lib/store";
import QuizModal from "@/components/QuizModal";
import { Star, Clock, Users, BookOpen, Play, Lock, CheckCircle, Heart, ChevronLeft, Zap, Sparkles } from "lucide-react";

function CourseDetailContent({ params }) {
  const resolvedParams = use(params);
  const id = resolvedParams?.id;
  const { courses, isEnrolled, enroll, unenroll, isBookmarked, toggleBookmark, getCourseProgress, getLessonDone, openAiTutor } = useApp();

  const course = courses.find(c => c.id === id);
  if (!course) notFound();

  const enrolled = isEnrolled(course.id);
  const bookmarked = isBookmarked(course.id);
  const progressPct = getCourseProgress(course.id, course.totalLessons);
  const [showQuiz, setShowQuiz] = useState(false);
  const [activeTab, setActiveTab] = useState("curriculum");
  const [showEnrollConfirm, setShowEnrollConfirm] = useState(false);

  const handleEnroll = () => {
    enroll(course.id);
    setShowEnrollConfirm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <div className={`bg-gradient-to-br ${course.color} text-white`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link href="/courses" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-6 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Courses
          </Link>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">{course.category}</span>
                <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">{course.level}</span>
                {course.featured && <span className="text-xs font-bold bg-yellow-500 px-3 py-1 rounded-full">⭐ Featured</span>}
              </div>

              <h1 className="text-3xl lg:text-4xl font-black mb-4 leading-tight">{course.title}</h1>
              <p className="text-white/80 text-lg leading-relaxed mb-6">{course.longDescription || course.description}</p>

              <div className="flex flex-wrap gap-5 text-sm">
                <div className="flex items-center gap-1.5"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /><span className="font-bold">{course.rating}</span><span className="text-white/60">rating</span></div>
                <div className="flex items-center gap-1.5"><Users className="w-4 h-4 text-white/60" /><span className="font-bold">{course.students.toLocaleString()}</span><span className="text-white/60">students</span></div>
                <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-white/60" /><span className="font-bold">{course.duration}</span></div>
                <div className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-white/60" /><span className="font-bold">{course.totalLessons}</span><span className="text-white/60">lessons</span></div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center font-bold text-sm">
                    {course.instructorName.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Instructor</p>
                    <p className="font-semibold">{course.instructorName}</p>
                  </div>
                </div>
                <button
                  onClick={() => openAiTutor({ course })}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  Ask AI about this course
                </button>
              </div>
            </div>

            {/* Sticky Card */}
            <div className="lg:sticky lg:top-20">
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="h-36 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative">
                  <span className="text-7xl">{course.image}</span>
                  {enrolled && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-white/70 text-xs mb-1">Your Progress</p>
                        <p className="text-white font-black text-3xl">{progressPct}%</p>
                      </div>
                    </div>
                  )}
                </div>

                {enrolled && (
                  <div className="h-1.5 bg-slate-100">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-black text-slate-900">${course.price}</span>
                    <button onClick={() => toggleBookmark(course.id)} className="w-10 h-10 rounded-xl border-2 border-slate-200 flex items-center justify-center hover:border-rose-300 transition-colors cursor-pointer">
                      <Heart className={`w-5 h-5 ${bookmarked ? "fill-rose-500 text-rose-500" : "text-slate-400"}`} />
                    </button>
                  </div>

                  {enrolled ? (
                    <div className="flex flex-col gap-3">
                      <Link
                        href={`/learn/${course.id}/${course.lessons[0]?.id || "l1"}`}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3.5 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200"
                      >
                        <Play className="w-5 h-5" />
                        {progressPct > 0 ? "Continue Learning" : "Start Learning"}
                      </Link>
                      <button
                        onClick={() => setShowQuiz(true)}
                        className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 border-2 border-amber-200 font-semibold py-3 rounded-2xl hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        <Zap className="w-5 h-5" /> Take Quiz / AI Quiz
                      </button>
                      <button
                        onClick={() => unenroll(course.id)}
                        className="w-full text-center text-xs text-slate-400 hover:text-red-500 transition-colors py-1 cursor-pointer"
                      >
                        Unenroll from course
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowEnrollConfirm(true)}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3.5 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 cursor-pointer"
                    >
                      Enroll Now — ${course.price}
                    </button>
                  )}

                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" />{course.totalLessons} video lessons</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" />AI Study Tutor & Flashcards</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" />Certificate of completion</div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" />Lifetime access</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            {/* Tab Nav */}
            <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl p-1 mb-6 w-fit">
              {["curriculum", "about", "tags"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 rounded-xl text-sm font-semibold capitalize transition-all cursor-pointer ${
                    activeTab === tab
                      ? "bg-indigo-600 text-white shadow-md"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab === "curriculum" ? "Curriculum" : tab === "about" ? "About" : "Tags"}
                </button>
              ))}
            </div>

            {/* Curriculum Tab */}
            {activeTab === "curriculum" && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900">Course Curriculum</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{course.totalLessons} lessons · {course.duration}</p>
                </div>
                <div className="divide-y divide-slate-100">
                  {course.lessons.map((lesson, idx) => {
                    const done = getLessonDone(course.id, lesson.id);
                    return (
                      <div key={lesson.id} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold ${done ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                          {done ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-medium ${done ? "text-emerald-700" : "text-slate-800"}`}>{lesson.title}</p>
                            {lesson.free && <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">Free</span>}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{lesson.description}</p>
                          <p className="text-xs text-slate-400 mt-1">⏱ {lesson.duration}</p>
                        </div>
                        <div className="flex-shrink-0">
                          {enrolled || lesson.free ? (
                            <Link
                              href={`/learn/${course.id}/${lesson.id}`}
                              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                            >
                              <Play className="w-3.5 h-3.5" /> Watch
                            </Link>
                          ) : (
                            <Lock className="w-4 h-4 text-slate-300" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* About Tab */}
            {activeTab === "about" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-3">About This Course</h3>
                <p className="text-slate-600 leading-relaxed">{course.longDescription || course.description}</p>
                <h4 className="font-bold text-slate-900 mt-6 mb-3">About the Instructor</h4>
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {course.instructorName.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{course.instructorName}</p>
                    <p className="text-sm text-indigo-600 mb-2">Expert Instructor</p>
                    <p className="text-sm text-slate-600">A world-class instructor with years of industry experience and a passion for teaching. Their courses have helped thousands of students worldwide advance their careers.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tags Tab */}
            {activeTab === "tags" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-900 mb-4">Course Tags & Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {course.tags.map(tag => (
                    <span key={tag} className="px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-semibold">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden lg:block" />
        </div>
      </div>

      {/* Quiz Modal */}
      {showQuiz && <QuizModal course={course} onClose={() => setShowQuiz(false)} />}

      {/* Enroll Confirm Modal */}
      {showEnrollConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowEnrollConfirm(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8" onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <span className="text-5xl">{course.image}</span>
              <h2 className="text-2xl font-black text-slate-900 mt-4">Enroll in this Course?</h2>
              <p className="text-slate-600 mt-2 text-sm">{course.title}</p>
              <div className="text-3xl font-black text-indigo-600 mt-3">${course.price}</div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowEnrollConfirm(false)} className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer">
                Cancel
              </button>
              <button onClick={handleEnroll} className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 cursor-pointer">
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CourseDetailPage(props) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>}>
      <CourseDetailContent {...props} />
    </Suspense>
  );
}
