"use client";
import { useState, useRef, useEffect } from "react";
import { useApp } from "@/lib/store";
import { Sparkles, X, Send, Bot, User, Settings, Key, Trash2, Check, Loader2 } from "lucide-react";

function FormattedMessage({ text }) {
  const lines = (text || "").split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return <h4 key={i} className="font-bold text-slate-900 text-sm pt-1">{trimmed.replace(/^###\s+/, "").replace(/\*\*/g, "")}</h4>;
        }
        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          const clean = trimmed.replace(/\*\*(.*?)\*\*/g, "$1");
          return <p key={i} className="pl-2 text-slate-700">{clean}</p>;
        }
        return <p key={i} className="text-slate-700">{trimmed.replace(/\*\*(.*?)\*\*/g, "$1")}</p>;
      })}
    </div>
  );
}

export default function AITutorDrawer() {
  const {
    aiTutorOpen, setAiTutorOpen, aiContext, setAiContext,
    geminiApiKey, setGeminiApiKey, addToast, currentUser,
  } = useApp();

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm **EduFlow AI Tutor** ✨ Ask me to explain concepts, share practical examples, or build a custom study plan.",
      mode: "ready",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showKeySettings, setShowKeySettings] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    setKeyInput(geminiApiKey || "");
  }, [geminiApiKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg = { id: Date.now(), role: "user", text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "tutor",
          message: query,
          apiKey: geminiApiKey,
          course: aiContext?.course || null,
          lesson: aiContext?.lesson || null,
          history: messages.slice(-6),
        }),
      });
      const json = await res.json();
      const reply = json?.data?.reply || "I'm ready to help — try asking about a specific course or concept!";
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", text: reply, mode: json.mode },
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", text: "Sorry, something went wrong. Please try again.", mode: "error" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Explain this concept simply",
    "Give me a practical code example",
    "Create a 7-day study plan",
  ];

  const saveApiKey = () => {
    setGeminiApiKey(keyInput.trim());
    setShowKeySettings(false);
    addToast(keyInput.trim() ? "Gemini API key saved! Live AI enabled ✨" : "Switched to Built-in Smart AI mode", "success");
  };

  return (
    <>
      {/* Floating Button */}
      {!aiTutorOpen && (
        <button
          onClick={() => setAiTutorOpen(true)}
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 text-white px-4 py-3 rounded-2xl shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold leading-none">AI Study Tutor</p>
            <p className="text-[10px] text-indigo-100 mt-0.5">{geminiApiKey ? "Live Gemini" : "Smart Mode"}</p>
          </div>
        </button>
      )}

      {/* Drawer */}
      {aiTutorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]" onClick={() => setAiTutorOpen(false)}>
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right-full"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm">EduFlow AI Tutor</h3>
                    <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
                      {geminiApiKey ? "Gemini Live" : "Smart AI"}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-100 truncate">
                    {aiContext?.lesson
                      ? `Lesson: ${aiContext.lesson.title}`
                      : aiContext?.course
                      ? `Course: ${aiContext.course.title}`
                      : `Assisting ${currentUser?.name?.split(" ")[0] || "Learner"}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowKeySettings(!showKeySettings)}
                  title="AI API Settings"
                  className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMessages([messages[0]])}
                  title="Clear chat"
                  className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setAiTutorOpen(false)}
                  className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Context Pill */}
            {aiContext?.course && (
              <div className="px-4 py-2 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between text-xs">
                <span className="text-indigo-700 font-medium truncate">
                  Context: <strong>{aiContext.course.title}</strong>
                  {aiContext.lesson ? ` → ${aiContext.lesson.title}` : ""}
                </span>
                <button onClick={() => setAiContext(null)} className="text-indigo-500 hover:text-indigo-700 ml-2 flex-shrink-0 cursor-pointer">
                  Clear
                </button>
              </div>
            )}

            {/* API Key Settings Panel */}
            {showKeySettings && (
              <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Key className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Optional: Connect Google Gemini API Key</span>
                </div>
                <p className="text-xs text-slate-500">
                  EduFlow AI works automatically without a key. Paste a Gemini API key below if you want live Gemini 2.5 responses.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={keyInput}
                    onChange={e => setKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  <button
                    onClick={saveApiKey}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-gradient-to-br from-purple-500 to-indigo-600 text-white"
                  }`}>
                    {msg.role === "user" ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`max-w-[82%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white text-sm"
                      : "bg-white border border-slate-200 shadow-sm"
                  }`}>
                    {msg.role === "user" ? (
                      <p className="text-sm">{msg.text}</p>
                    ) : (
                      <FormattedMessage text={msg.text} />
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500">
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-4 py-2 border-t border-slate-100 bg-white flex gap-1.5 overflow-x-auto">
              {quickPrompts.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
              className="p-3 border-t border-slate-200 bg-white flex gap-2"
            >
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask AI Tutor anything..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
