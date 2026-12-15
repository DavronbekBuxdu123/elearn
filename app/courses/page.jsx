"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/data";
import CourseCard from "@/components/CourseCard";
import AIRecommenderModal from "@/components/AIRecommenderModal";
import { Search, SlidersHorizontal, X, BookOpen, Compass } from "lucide-react";

const LEVELS = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const SORT_OPTIONS = [
  { label: "Most Popular", value: "students" },
  { label: "Highest Rated", value: "rating" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

function CoursesContent() {
  const searchParams = useSearchParams();
  const { bookmarks, courses } = useApp();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [level, setLevel] = useState("All Levels");
  const [sort, setSort] = useState("students");
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showRecommender, setShowRecommender] = useState(false);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setCategory(cat);
  }, [searchParams]);

  let filtered = [...courses];

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some(t => t.toLowerCase().includes(q)) ||
      c.instructorName.toLowerCase().includes(q)
    );
  }

  if (category !== "All") {
    filtered = filtered.filter(c => c.category === category);
  }

  if (level !== "All Levels") {
    filtered = filtered.filter(c => c.level === level);
  }

  if (showBookmarksOnly) {
    filtered = filtered.filter(c => bookmarks.includes(c.id));
  }

  filtered.sort((a, b) => {
    if (sort === "students") return b.students - a.students;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    return b.id.localeCompare(a.id);
  });

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setLevel("All Levels");
    setSort("students");
    setShowBookmarksOnly(false);
  };

  const hasFilters = search || category !== "All" || level !== "All Levels" || showBookmarksOnly;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <div className="bg-gradient-to-br from-indigo-900 to-purple-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-black mb-3">All Courses</h1>
          <p className="text-indigo-200 text-lg mb-5">Explore {courses.length} expert-led courses across all categories</p>
          <button
            onClick={() => setShowRecommender(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Compass className="w-4 h-4 text-yellow-300" />
            Not sure where to start? Try AI Learning Path
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search courses, topics, instructors..."
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-slate-50"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>

            {/* Sort */}
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 min-w-[160px]"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>

            {/* Filter toggle for mobile */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>

            {/* Bookmarks Filter */}
            <button
              onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
              className={`hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                showBookmarksOnly
                  ? "bg-rose-50 border-rose-200 text-rose-700"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              ❤️ Bookmarks {bookmarks.length > 0 && `(${bookmarks.length})`}
            </button>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className={`mt-3 ${filtersOpen ? "block" : "hidden lg:block"}`}>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    category === cat
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
              <div className="w-px h-6 bg-slate-200 self-center mx-1" />
              {LEVELS.map(lv => (
                <button
                  key={lv}
                  onClick={() => setLevel(lv)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    level === lv
                      ? "bg-purple-600 text-white shadow-md shadow-purple-200"
                      : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-800">{filtered.length}</span> courses
            {category !== "All" && <span> in <span className="text-indigo-600 font-semibold">{category}</span></span>}
          </p>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map(course => (
              <CourseCard key={course.id} course={course} showProgress />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <BookOpen className="w-14 h-14 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No courses found</h3>
            <p className="text-slate-500 mb-5">Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors cursor-pointer">
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {showRecommender && <AIRecommenderModal onClose={() => setShowRecommender(false)} />}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>}>
      <CoursesContent />
    </Suspense>
  );
}
