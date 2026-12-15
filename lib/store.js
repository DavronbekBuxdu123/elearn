"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { MOCK_USERS, MOCK_COURSES } from "./data";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(MOCK_USERS[3]); // student by default
  const [enrollments, setEnrollments] = useState({});
  const [progress, setProgress] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [courses, setCourses] = useState(MOCK_COURSES);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  const [aiContext, setAiContext] = useState(null); // { course, lesson }

  useEffect(() => {
    try {
      const saved = localStorage.getItem("eduflow_state");
      if (saved) {
        const state = JSON.parse(saved);
        if (state.enrollments) setEnrollments(state.enrollments);
        if (state.progress) setProgress(state.progress);
        if (state.bookmarks) setBookmarks(state.bookmarks);
        if (state.courses && Array.isArray(state.courses) && state.courses.length > 0) {
          setCourses(state.courses);
        }
        if (state.geminiApiKey) setGeminiApiKey(state.geminiApiKey);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "eduflow_state",
        JSON.stringify({ enrollments, progress, bookmarks, courses, geminiApiKey })
      );
    } catch {}
  }, [enrollments, progress, bookmarks, courses, geminiApiKey]);

  const addToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  const enroll = (courseId) => {
    setEnrollments(prev => ({ ...prev, [courseId]: { enrolledAt: new Date().toISOString(), courseId } }));
    addToast("Successfully enrolled in course! 🎉", "success");
  };

  const unenroll = (courseId) => {
    setEnrollments(prev => { const n = { ...prev }; delete n[courseId]; return n; });
    addToast("Unenrolled from course", "info");
  };

  const isEnrolled = (courseId) => !!enrollments[courseId];

  const markLesson = (courseId, lessonId) => {
    setProgress(prev => {
      const courseProg = prev[courseId] || { completed: [] };
      const alreadyDone = courseProg.completed.includes(lessonId);
      const completed = alreadyDone
        ? courseProg.completed.filter(l => l !== lessonId)
        : [...courseProg.completed, lessonId];
      return { ...prev, [courseId]: { completed } };
    });
  };

  const getLessonDone = (courseId, lessonId) => {
    return (progress[courseId]?.completed || []).includes(lessonId);
  };

  const getCourseProgress = (courseId, totalLessons) => {
    const done = (progress[courseId]?.completed || []).length;
    return totalLessons ? Math.round((done / totalLessons) * 100) : 0;
  };

  const toggleBookmark = (courseId) => {
    if (bookmarks.includes(courseId)) {
      setBookmarks(prev => prev.filter(b => b !== courseId));
      addToast("Removed from bookmarks", "info");
    } else {
      setBookmarks(prev => [...prev, courseId]);
      addToast("Added to bookmarks ❤️", "success");
    }
  };

  const isBookmarked = (courseId) => bookmarks.includes(courseId);

  const switchRole = (userId) => {
    const user = MOCK_USERS.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      addToast(`Switched to ${user.role}: ${user.name}`, "success");
    }
  };

  const addCourse = (courseData) => {
    setCourses(prev => [courseData, ...prev]);
  };

  const updateCourse = (courseData) => {
    setCourses(prev => prev.map(c => (c.id === courseData.id ? courseData : c)));
  };

  const deleteCourse = (id) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  const openAiTutor = (context = null) => {
    if (context) setAiContext(context);
    setAiTutorOpen(true);
  };

  return (
    <AppContext.Provider value={{
      currentUser, switchRole,
      enrollments, enroll, unenroll, isEnrolled,
      progress, markLesson, getLessonDone, getCourseProgress,
      bookmarks, toggleBookmark, isBookmarked,
      toasts, addToast,
      courses, setCourses, addCourse, updateCourse, deleteCourse,
      geminiApiKey, setGeminiApiKey,
      aiTutorOpen, setAiTutorOpen, aiContext, setAiContext, openAiTutor,
    }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-4 left-4 sm:left-auto sm:right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-white text-sm font-medium animate-in slide-in-from-right-full max-w-xs
              ${toast.type === "success" ? "bg-gradient-to-r from-emerald-500 to-teal-600" :
                toast.type === "error" ? "bg-gradient-to-r from-red-500 to-rose-600" :
                "bg-gradient-to-r from-blue-500 to-indigo-600"}`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
