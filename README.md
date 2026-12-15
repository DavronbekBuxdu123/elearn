# EduFlow — AI-Powered E-Learning Platform

Modern, competition-grade LMS built with **Next.js App Router**, **JavaScript/JSX**, **Tailwind CSS**, **lucide-react**, and **EduFlow AI Suite** (Google Gemini 2.5 integration + Built-in Smart AI Fallback).

## Key Features
- **Instant Demo Role Switcher:** Switch seamlessly between Student, Instructor, and Admin in the navbar.
- **Course Catalog (`/courses`):** Search, category & level filters, 5 sorting options, and localStorage bookmarks.
- **Interactive Lesson Player (`/learn/[courseId]/[lessonId]`):** Progress tracking, completion certificates, and **AI Study Companion** (key takeaways & interactive flip flashcards).
- **AI Study Tutor Drawer:** Context-aware mentor available across all pages (supports optional user/env Gemini API key or built-in Smart Mode).
- **AI Learning Path Advisor:** Recommends a personalized 3-step course roadmap from user goals.
- **Quiz Modal + AI Quiz Generator:** Built-in quizzes plus 1-click AI question generation with explanations.
- **Admin CRUD & AI Course Blueprint Generator (`/admin`):** Create, edit, and delete courses, or auto-generate full course outlines with AI.

## Getting Started

```bash
npm install
npm run dev
```

Optional: copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` for live Gemini responses (or enter a key directly in the in-app AI Tutor Settings).

## Deploy on Vercel
Push this repository to GitHub and import it on [Vercel](https://vercel.com/new). Optionally add `GEMINI_API_KEY` in Project Environment Variables.
