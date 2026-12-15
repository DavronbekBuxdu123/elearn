"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/store";
import { MOCK_USERS } from "@/lib/data";
import { BookOpen, LayoutDashboard, Menu, X, ChevronDown, Award, Sparkles } from "lucide-react";

export default function Navbar() {
  const { currentUser, switchRole, openAiTutor } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/courses", label: "Courses" },
    { href: "/dashboard", label: "Dashboard" },
    ...(currentUser?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const roleColors = {
    admin: "bg-red-100 text-red-700 border border-red-200",
    instructor: "bg-amber-100 text-amber-700 border border-amber-200",
    student: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200 group-hover:shadow-indigo-300 transition-shadow">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">EduFlow</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-violet-100 to-indigo-100 text-indigo-700 border border-indigo-200/80 px-2 py-0.5 rounded-full">
              <Sparkles className="w-2.5 h-2.5" /> AI
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  pathname === link.href
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2.5">
            {/* AI Tutor Trigger */}
            <button
              onClick={() => openAiTutor()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-semibold shadow-md shadow-indigo-200 hover:from-indigo-700 hover:to-purple-700 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Tutor</span>
            </button>

            {/* Role Badge */}
            <span className={`hidden sm:inline-flex text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${roleColors[currentUser?.role]}`}>
              {currentUser?.role}
            </span>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                  {currentUser?.avatar}
                </div>
                <span className="hidden sm:block text-sm font-medium text-slate-700">{currentUser?.name?.split(" ")[0]}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 z-20 overflow-hidden">
                    <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold">
                          {currentUser?.avatar}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{currentUser?.name}</p>
                          <p className="text-xs text-slate-500">{currentUser?.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 py-1.5">Switch Role (Demo)</p>
                      {MOCK_USERS.map(user => (
                        <button
                          key={user.id}
                          onClick={() => { switchRole(user.id); setUserMenuOpen(false); }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors cursor-pointer ${currentUser?.id === user.id ? "bg-indigo-50" : ""}`}
                        >
                          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user.avatar}
                          </div>
                          <div className="text-left flex-1 min-w-0">
                            <p className="font-medium text-slate-700 text-xs truncate">{user.name}</p>
                            <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                          </div>
                          {currentUser?.id === user.id && (
                            <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="p-2 border-t border-slate-100">
                      <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                        <LayoutDashboard className="w-4 h-4" /> Dashboard
                      </Link>
                      <Link href="/courses" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                        <Award className="w-4 h-4" /> My Courses
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 flex flex-col gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
