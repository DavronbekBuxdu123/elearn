"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { X, CheckCircle, XCircle, Award, Sparkles, Loader2 } from "lucide-react";

export default function QuizModal({ course, onClose }) {
  const [quiz, setQuiz] = useState(course.quiz || []);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [done, setDone] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiMode, setAiMode] = useState(false);
  const { addToast, geminiApiKey } = useApp();

  const q = quiz[current];

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    const newAnswers = [...answers, idx];
    setTimeout(() => {
      if (current + 1 < quiz.length) {
        setCurrent(current + 1);
        setSelected(null);
        setAnswers(newAnswers);
      } else {
        setAnswers(newAnswers);
        setDone(true);
        const score = newAnswers.filter((a, i) => a === quiz[i].answer).length;
        if (score === quiz.length) {
          addToast("Perfect score! 🎉 Certificate unlocked!", "success");
        } else {
          addToast(`Quiz complete! ${score}/${quiz.length} correct`, "info");
        }
      }
    }, 900);
  };

  const handleGenerateAiQuiz = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quiz",
          apiKey: geminiApiKey,
          course: {
            title: course.title,
            category: course.category,
            level: course.level,
            tags: course.tags,
            lessons: course.lessons?.slice(0, 5),
          },
        }),
      });
      const json = await res.json();
      const questions = json?.data?.questions;
      if (Array.isArray(questions) && questions.length > 0) {
        setQuiz(questions);
        setCurrent(0);
        setSelected(null);
        setAnswers([]);
        setDone(false);
        setAiMode(true);
        addToast(
          json.mode === "gemini"
            ? "Fresh Gemini AI Quiz generated! ✨"
            : "Fresh AI Practice Quiz generated! ✨",
          "success"
        );
      }
    } catch {
      addToast("Could not generate AI quiz right now", "error");
    } finally {
      setGenerating(false);
    }
  };

  const score = answers.filter((a, i) => a === quiz[i]?.answer).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-indigo-200 text-sm font-medium">Quiz</p>
                {aiMode && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3" /> AI Generated
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold mt-0.5">{course.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateAiQuiz}
                disabled={generating}
                title="Generate new questions with AI"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>New AI Quiz</span>
              </button>
              <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {!done && quiz.length > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-indigo-200 mb-1.5">
                <span>Question {current + 1} of {quiz.length}</span>
                <span>{Math.round((current / quiz.length) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-300"
                  style={{ width: `${(current / quiz.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6">
          {quiz.length === 0 ? (
            <div className="text-center py-8">
              <Sparkles className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
              <p className="text-slate-700 font-semibold mb-2">No default quiz yet for this course</p>
              <p className="text-slate-500 text-sm mb-5">Let EduFlow AI craft custom practice questions for you!</p>
              <button
                onClick={handleGenerateAiQuiz}
                disabled={generating}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 cursor-pointer"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Generate AI Quiz
              </button>
            </div>
          ) : !done ? (
            <>
              <h3 className="text-lg font-semibold text-slate-900 mb-5">{q?.q}</h3>
              <div className="flex flex-col gap-3">
                {q?.options.map((opt, idx) => {
                  let cls = "border-2 border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50";
                  if (selected !== null) {
                    if (idx === q.answer) cls = "border-2 border-emerald-500 bg-emerald-50 text-emerald-700";
                    else if (idx === selected) cls = "border-2 border-red-400 bg-red-50 text-red-600";
                    else cls = "border-2 border-slate-100 text-slate-400";
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      className={`w-full px-4 py-3 rounded-xl text-sm font-medium text-left transition-all ${cls} flex items-center gap-3 cursor-pointer`}
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {selected !== null && idx === q.answer && <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0" />}
                      {selected !== null && idx === selected && idx !== q.answer && <XCircle className="w-4 h-4 text-red-500 ml-auto flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {selected !== null && q?.explanation && (
                <div className="mt-4 p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800">
                  <span className="font-bold">AI Explanation: </span>{q.explanation}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${score === quiz.length ? "bg-emerald-100" : "bg-amber-100"}`}>
                <Award className={`w-10 h-10 ${score === quiz.length ? "text-emerald-600" : "text-amber-600"}`} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Quiz Complete!</h3>
              <p className="text-slate-500 mt-1">You scored</p>
              <div className="text-5xl font-black text-indigo-600 my-3">{score}/{quiz.length}</div>
              <p className="text-slate-600 text-sm mb-6">
                {score === quiz.length ? "🎉 Perfect! You mastered this topic!" :
                  score >= quiz.length / 2 ? "👍 Good job! Keep learning!" :
                  "📚 Keep studying, you'll get it next time!"}
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={() => { setCurrent(0); setSelected(null); setAnswers([]); setDone(false); }}
                  className="px-4 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold text-sm hover:border-indigo-300 transition-colors cursor-pointer"
                >
                  Retry Quiz
                </button>
                <button
                  onClick={handleGenerateAiQuiz}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-50 border-2 border-purple-200 text-purple-700 font-semibold text-sm hover:bg-purple-100 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Fresh AI Quiz
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
