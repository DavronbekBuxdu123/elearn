"use client";
import { useState, use, Suspense } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { notFound } from "next/navigation";
import { CheckCircle, ChevronLeft, ChevronRight, Play, List, CheckSquare, BookOpen, Award, X, Sparkles, Loader2, RotateCw } from "lucide-react";

function LessonContent({ params }) {
  const resolved = use(params);
  const courseId = resolved?.courseId;
  const lessonId = resolved?.lessonId;
  const { courses, isEnrolled, markLesson, getLessonDone, getCourseProgress, addToast, openAiTutor, geminiApiKey } = useApp();

  const course = courses.find(c => c.id === courseId);
  if (!course) notFound();

  const lesson = course.lessons.find(l => l.id === lessonId);
  if (!lesson) notFound();

  const enrolled = isEnrolled(courseId);
  const done = getLessonDone(courseId, lessonId);
  const progress = getCourseProgress(courseId, course.totalLessons);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);

  // AI Study Companion state
  const [aiNotes, setAiNotes] = useState(null);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});

  const currentIdx = course.lessons.findIndex(l => l.id === lessonId);
  const prevLesson = course.lessons[currentIdx - 1];
  const nextLesson = course.lessons[currentIdx + 1];

  const handleMarkDone = () => {
    markLesson(courseId, lessonId, course.totalLessons);
    if (!done) {
      addToast("Lesson marked as complete! ✅", "success");
      const completedAfter = course.lessons.filter(l => getLessonDone(courseId, l.id) || l.id === lessonId).length;
      if (completedAfter === course.totalLessons) {
        setTimeout(() => setShowCertModal(true), 500);
      }
    }
  };

  const handleGenerateNotes = async () => {
    setLoadingNotes(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "summarize",
          apiKey: geminiApiKey,
          course: { title: course.title, tags: course.tags },
          lesson: { title: lesson.title, description: lesson.description },
        }),
      });
      const json = await res.json();
      setAiNotes(json.data);
      setFlippedCards({});
      addToast("AI Takeaways & Flashcards ready! ✨", "success");
    } catch {
      addToast("Failed to generate AI notes", "error");
    } finally {
      setLoadingNotes(false);
    }
  };

  if (!enrolled && !lesson.free) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Enroll to Access</h2>
          <p className="text-slate-500 mb-6">You need to enroll in this course to access this lesson.</p>
          <Link href={`/courses/${courseId}`} className="inline-flex items-center gap-2 bg-indigo-600 text-white font-bold px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-colors">
            View Course & Enroll
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center gap-4">
        <Link href={`/courses/${courseId}`} className="text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400 truncate">{course.title}</p>
          <p className="text-sm font-semibold text-white truncate">{lesson.title}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-28 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-slate-400 font-medium">{progress}%</span>
          </div>
          <button
            onClick={() => openAiTutor({ course, lesson })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/50 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs font-medium cursor-pointer"
          >
            <List className="w-4 h-4" />
            <span className="hidden sm:inline">Curriculum</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col">
          {/* Video Placeholder */}
          <div className={`bg-gradient-to-br ${course.color} relative aspect-video w-full max-h-[58vh] flex items-center justify-center`}>
            <div className="text-center px-4">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 hover:bg-white/30 transition-colors cursor-pointer">
                <Play className="w-9 h-9 text-white ml-1" />
              </div>
              <p className="text-white text-xl font-bold">{lesson.title}</p>
              <p className="text-white/70 text-sm mt-1">{lesson.duration}</p>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2">
              <div className="flex-1 h-1 bg-white/20 rounded-full">
                <div className="h-full w-1/3 bg-white rounded-full" />
              </div>
              <span className="text-white/70 text-xs">{lesson.duration}</span>
            </div>
          </div>

          {/* Lesson Info + AI Companion */}
          <div className="bg-slate-900 flex-1 p-6">
            <div className="max-w-4xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-indigo-400 font-semibold">LESSON {currentIdx + 1} OF {course.totalLessons}</span>
                    {lesson.free && <span className="text-xs bg-emerald-900/50 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full">Free Preview</span>}
                  </div>
                  <h1 className="text-xl font-bold text-white">{lesson.title}</h1>
                </div>
                <button
                  onClick={handleMarkDone}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex-shrink-0 cursor-pointer ${
                    done
                      ? "bg-emerald-900/50 text-emerald-400 border border-emerald-800"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  <CheckSquare className="w-4 h-4" />
                  {done ? "Completed ✓" : "Mark as Done"}
                </button>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{lesson.description}</p>

              {/* AI Study Companion Card */}
              <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">AI Study Companion</h3>
                      <p className="text-xs text-slate-400">Instant key takeaways & interactive flashcards for this lesson</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleGenerateNotes}
                      disabled={loadingNotes}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {loadingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      {aiNotes ? "Regenerate Notes" : "Generate Takeaways"}
                    </button>
                    <button
                      onClick={() => openAiTutor({ course, lesson })}
                      className="px-4 py-2 rounded-xl bg-slate-700 text-slate-200 text-xs font-semibold hover:bg-slate-600 transition-colors cursor-pointer"
                    >
                      Ask Tutor
                    </button>
                  </div>
                </div>

                {aiNotes && (
                  <div className="space-y-4 pt-2 border-t border-slate-700/80">
                    <div>
                      <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">Key Takeaways</p>
                      <ul className="space-y-1.5">
                        {aiNotes.takeaways?.map((t, i) => (
                          <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-indigo-400 font-bold">•</span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {aiNotes.flashcards?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">Interactive Flashcards (Click to flip)</p>
                        <div className="grid sm:grid-cols-3 gap-3">
                          {aiNotes.flashcards.map((card, i) => {
                            const flipped = !!flippedCards[i];
                            return (
                              <button
                                key={i}
                                onClick={() => setFlippedCards(prev => ({ ...prev, [i]: !prev[i] }))}
                                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer min-h-[100px] flex flex-col justify-between ${
                                  flipped
                                    ? "bg-indigo-950/80 border-indigo-500/60 text-indigo-100"
                                    : "bg-slate-900/90 border-slate-700 text-slate-200 hover:border-indigo-400/50"
                                }`}
                              >
                                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                                  <span>{flipped ? "Answer" : `Card ${i + 1}`}</span>
                                  <RotateCw className="w-3 h-3" />
                                </div>
                                <p className="text-xs font-medium leading-snug">{flipped ? card.back : card.front}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                {prevLesson ? (
                  <Link href={`/learn/${courseId}/${prevLesson.id}`} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium">
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Link>
                ) : <div />}
                {nextLesson ? (
                  <Link href={`/learn/${courseId}/${nextLesson.id}`} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors">
                    Next Lesson <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    onClick={() => setShowCertModal(true)}
                    className="flex items-center gap-2 bg-amber-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4" /> Get Certificate
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col overflow-y-auto absolute right-0 top-0 bottom-0 z-10 lg:relative lg:z-auto shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Curriculum</h3>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {course.lessons.map((l, idx) => {
                const isActive = l.id === lessonId;
                const isDone = getLessonDone(courseId, l.id);
                return (
                  <Link
                    key={l.id}
                    href={enrolled || l.free ? `/learn/${courseId}/${l.id}` : `/courses/${courseId}`}
                    className={`flex items-start gap-3 p-3.5 border-b border-slate-800 hover:bg-slate-800/50 transition-colors ${isActive ? "bg-indigo-900/50" : ""}`}
                  >
                    <div className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold ${isDone ? "bg-emerald-600" : isActive ? "bg-indigo-600" : "bg-slate-700"}`}>
                      {isDone ? <CheckCircle className="w-3.5 h-3.5 text-white" /> : <span className="text-white">{idx + 1}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium leading-snug truncate ${isActive ? "text-indigo-300" : isDone ? "text-emerald-400" : "text-slate-300"}`}>
                        {l.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{l.duration}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowCertModal(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center" onClick={e => e.stopPropagation()}>
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-200">
              <Award className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Congratulations! 🎉</h2>
            <p className="text-slate-600 mb-1">You&apos;ve completed</p>
            <p className="font-bold text-indigo-700 text-lg mb-4">{course.title}</p>
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-dashed border-indigo-200 rounded-2xl p-6 mb-6">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Certificate of Completion</p>
              <p className="text-xl font-black text-slate-900">EduFlow</p>
              <p className="text-sm text-slate-600 mt-2">Awarded with distinction</p>
              <p className="text-xs text-slate-400 mt-1">{new Date().toLocaleDateString()}</p>
            </div>
            <button
              onClick={() => setShowCertModal(false)}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg cursor-pointer"
            >
              Claim Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LessonPage(props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div></div>}>
      <LessonContent {...props} />
    </Suspense>
  );
}
