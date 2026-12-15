"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { Star, Clock, Users, Heart, BookOpen } from "lucide-react";

export default function CourseCard({ course, showProgress = false }) {
  const { isEnrolled, isBookmarked, toggleBookmark, getCourseProgress } = useApp();
  const enrolled = isEnrolled(course.id);
  const bookmarked = isBookmarked(course.id);
  const progressPct = getCourseProgress(course.id, course.totalLessons);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-slate-200/60 hover:-translate-y-1 transition-all duration-300">
      {/* Card Header with Gradient */}
      <div className={`relative h-40 bg-gradient-to-br ${course.color} flex items-center justify-center`}>
        <span className="text-6xl filter drop-shadow-lg">{course.image}</span>
        {/* Bookmark Button */}
        <button
          onClick={(e) => { e.preventDefault(); toggleBookmark(course.id); }}
          className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${bookmarked ? "fill-white text-white" : "text-white"}`} />
        </button>
        {/* Level Badge */}
        <div className="absolute bottom-3 left-3">
          <span className="text-xs font-semibold text-white bg-black/25 backdrop-blur-sm px-2.5 py-1 rounded-full">
            {course.level}
          </span>
        </div>
        {/* Featured Badge */}
        {course.featured && (
          <div className="absolute top-3 left-3">
            <span className="text-xs font-bold text-white bg-yellow-500 px-2.5 py-1 rounded-full">
              ⭐ Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-5">
        {/* Category */}
        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
          {course.category}
        </span>

        {/* Title */}
        <h3 className="mt-3 font-bold text-slate-900 text-base leading-snug group-hover:text-indigo-700 transition-colors line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        <p className="mt-1.5 text-sm text-slate-500 line-clamp-2 leading-relaxed">{course.description}</p>

        {/* Instructor */}
        <div className="mt-3 flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {course.instructorName?.split(" ").map(n => n[0]).join("")}
          </div>
          <span className="text-xs text-slate-500 font-medium">{course.instructorName}</span>
        </div>

        {/* Stats Row */}
        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-700">{course.rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{course.students.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{course.totalLessons} lessons</span>
          </div>
        </div>

        {/* Progress Bar (if enrolled) */}
        {enrolled && showProgress && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-500">Progress</span>
              <span className="text-xs font-semibold text-indigo-600">{progressPct}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="font-bold text-slate-900 text-lg">${course.price}</span>
          </div>
          <Link
            href={`/courses/${course.id}`}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              enrolled
                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200"
                : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
            }`}
          >
            {enrolled ? "Continue →" : "View Course"}
          </Link>
        </div>
      </div>
    </div>
  );
}
