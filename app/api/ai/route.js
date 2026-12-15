import { MOCK_COURSES } from "@/lib/data";

async function callGemini(prompt, apiKey, expectJson = false) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) return null;

  const model = "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      ...(expectJson ? { responseMimeType: "application/json" } : {}),
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response from Gemini API");
  return text;
}

function buildSmartFallback(action, payload) {
  const { message, course, lesson, goal, level, topic, category, coursesList } = payload;
  const availableCourses = coursesList?.length ? coursesList : MOCK_COURSES;

  if (action === "tutor") {
    const q = (message || "").toLowerCase();
    const topicTitle = lesson?.title || course?.title || "Modern Tech & Software Engineering";
    const tags = course?.tags?.join(", ") || "best practices, architecture, hands-on projects";

    if (q.includes("example") || q.includes("code") || q.includes("misol")) {
      return `### 💡 Practical Example for **${topicTitle}**\n\nHere is a clean mental model & practical pattern you can apply right away:\n\n- **Core Concept:** Break the problem into small, testable units using **${course?.tags?.[0] || "modular design"}**.\n- **Step 1:** Define clear inputs and state transitions before writing implementation logic.\n- **Step 2:** Validate edge cases early (empty states, loading states, error boundaries).\n- **Step 3:** Connect it to real user feedback (progress bars, toast alerts, or analytics).\n\n**Pro Tip:** Try opening the next lesson in *${course?.title || "your course"}* and building a mini-demo around **${tags}**!`;
    }

    if (q.includes("plan") || q.includes("roadmap") || q.includes("reja") || q.includes("study")) {
      const lessonSample = course?.lessons?.slice(0, 4).map((l, i) => `${i + 1}. **${l.title}** (${l.duration})`).join("\n") || "1. Foundations & Core Concepts\n2. Guided Hands-on Practice\n3. Mini-Project & Quiz Review";
      return `### 🗓️ Personalized Study Plan — ${course?.title || "EduFlow Track"}\n\nTo master **${topicTitle}** efficiently:\n\n${lessonSample}\n\n- **Daily Habit:** Spend 35–45 mins watching one lesson + 15 mins summarizing key takeaways.\n- **Check Mastery:** Take the interactive **AI Quiz** right after completing 3 lessons to lock in retention!`;
    }

    if (q.includes("summary") || q.includes("explain") || q.includes("tushuntir") || q.includes("simple")) {
      return `### ✨ Simple Breakdown: **${topicTitle}**\n\n${lesson?.description || course?.description || "Let's simplify this concept step by step."}\n\n**3 Key Takeaways:**\n1. **Why it matters:** Mastering ${topicTitle} unlocks scalable real-world workflows in **${course?.category || "this field"}**.\n2. **How it works:** Focus on combining core fundamentals (${tags}) rather than memorizing syntax.\n3. **Next action:** Mark this lesson complete once you can explain the main idea in 2 sentences, then test yourself with the course quiz!`;
    }

    return `### 🤖 EduFlow AI Tutor — **${topicTitle}**\n\nGreat question! Here is how to think about **"${message}"** in the context of **${course?.title || "your learning journey"}**:\n\n- **Core Insight:** ${lesson?.description || course?.longDescription || "Focus on building strong foundations and applying concepts through practical exercises."}\n- **Key Focus Areas:** ${tags}.\n- **Recommended Next Step:** Review **${lesson?.title || course?.lessons?.[0]?.title || "the current module"}** and try answering a quick practice question in the Quiz modal.\n\n*Tip: Connect your Gemini API key in ⚙️ AI Settings anytime for unlimited live LLM responses!*`;
  }

  if (action === "quiz") {
    const title = course?.title || topic || "Software & Product Mastery";
    const tags = course?.tags?.length ? course.tags : ["Architecture", "Best Practices", "Workflow"];
    const firstLesson = course?.lessons?.[0]?.title || "Core Fundamentals";
    const secondLesson = course?.lessons?.[1]?.title || "Advanced Patterns";

    return {
      questions: [
        {
          q: `In "${title}", which approach best supports long-term scalability and maintainability?`,
          options: [
            `Modularizing components and applying ${tags[0]} best practices`,
            "Writing all logic inside a single monolithic file",
            "Skipping validation and error handling",
            "Hardcoding environment secrets into client code",
          ],
          answer: 0,
          explanation: `Modular architecture combined with ${tags[0]} keeps code maintainable, testable, and easy to scale.`,
        },
        {
          q: `When transitioning from "${firstLesson}" to "${secondLesson}", what should you verify first?`,
          options: [
            "Only visual colors without checking functionality",
            "Core data flow, edge cases, and state consistency",
            "Removing all reusable helpers",
            "Disabling automated checks",
          ],
          answer: 1,
          explanation: "Verifying data flow and edge cases early prevents cascading bugs in advanced modules.",
        },
        {
          q: `Which skill combination is most central to mastering ${course?.category || "this track"}?`,
          options: [
            tags.slice(0, 3).join(" + "),
            "Manual copy-pasting without testing",
            "Ignoring user feedback and metrics",
            "Avoiding documentation completely",
          ],
          answer: 0,
          explanation: `${tags.slice(0, 3).join(", ")} are the core pillars highlighted throughout this curriculum.`,
        },
        {
          q: `What is the fastest way to retain concepts learned in "${title}"?`,
          options: [
            "Passively re-reading titles without building anything",
            "Applying each lesson in a small hands-on project and reviewing with active recall quizzes",
            "Skipping directly to the certificate without practicing",
            "Memorizing syntax without understanding why it works",
          ],
          answer: 1,
          explanation: "Active recall paired with hands-on building boosts long-term retention significantly.",
        },
      ],
    };
  }

  if (action === "recommend") {
    const g = (goal || "").toLowerCase();
    const scored = availableCourses.map(c => {
      let score = 0;
      const text = `${c.title} ${c.description} ${c.category} ${c.tags?.join(" ")}`.toLowerCase();
      g.split(/\s+/).filter(w => w.length > 2).forEach(word => {
        if (text.includes(word)) score += 3;
      });
      if (level && level !== "Any" && c.level.toLowerCase() === level.toLowerCase()) score += 2;
      if (c.featured) score += 1;
      return { course: c, score };
    }).sort((a, b) => b.score - a.score);

    const top = scored.slice(0, 3).map((item, idx) => ({
      courseId: item.course.id,
      step: idx + 1,
      reason: idx === 0
        ? `Best primary match for your goal ("${goal || "career growth"}") — builds core ${item.course.category} mastery.`
        : idx === 1
        ? `Strengthens your toolkit with ${item.course.tags?.slice(0, 2).join(" & ")} (${item.course.duration}).`
        : `Rounds out your profile with ${item.course.level.toLowerCase()}-level applied skills.`,
    }));

    return {
      summary: `Based on your goal${goal ? ` ("${goal}")` : ""} and ${level || "flexible"} level, here is your optimal 3-step EduFlow learning roadmap:`,
      estimatedWeeks: 6,
      roadmap: top,
    };
  }

  if (action === "outline") {
    const cleanTopic = (topic || "Modern Full-Stack Engineering").trim();
    const chosenCat = category && category !== "All" ? category : "Web Development";
    const slugTag = cleanTopic.split(/\s+/).slice(0, 2);

    return {
      title: `${cleanTopic}: Complete Practical Bootcamp`,
      description: `Master ${cleanTopic} from core principles to real-world production projects with hands-on exercises and guided workflows.`,
      longDescription: `This comprehensive ${cleanTopic} curriculum guides learners through foundational theory, architecture patterns, real-world tooling, performance optimization, and a complete capstone project.`,
      category: chosenCat,
      level: level || "Intermediate",
      duration: "34 hours",
      price: 84.99,
      image: chosenCat === "AI & ML" ? "✨" : chosenCat === "Design" ? "🎨" : chosenCat === "Data Science" ? "🤖" : "🚀",
      color: "from-indigo-500 to-purple-600",
      tags: [...new Set([...slugTag, chosenCat.split(" ")[0], "Projects"])].slice(0, 4),
      lessons: [
        { id: "l1", title: `${cleanTopic} Foundations & Setup`, duration: "35 min", type: "video", free: true, description: `Understand the core ecosystem and set up your ${cleanTopic} workspace.` },
        { id: "l2", title: `Core Concepts & Mental Models`, duration: "50 min", type: "video", free: true, description: `Deep dive into the essential building blocks of ${cleanTopic}.` },
        { id: "l3", title: `Building Your First Real Component`, duration: "60 min", type: "video", free: false, description: `Apply fundamentals in a guided hands-on mini-project.` },
        { id: "l4", title: `Data Flow & State Architecture`, duration: "55 min", type: "video", free: false, description: `Design clean, scalable workflows and manage complex state.` },
        { id: "l5", title: `Performance, Security & Testing`, duration: "50 min", type: "video", free: false, description: `Audit quality, prevent common pitfalls, and optimize speed.` },
        { id: "l6", title: `Capstone Project & Production Launch`, duration: "85 min", type: "video", free: false, description: `Ship an end-to-end portfolio project from scratch.` },
      ],
    };
  }

  if (action === "summarize") {
    const title = lesson?.title || course?.title || "Current Lesson";
    const desc = lesson?.description || course?.description || "";
    return {
      takeaways: [
        `${title} focuses on: ${desc || "turning core theory into repeatable production habits."}`,
        `Combine ${course?.tags?.slice(0, 2).join(" and ") || "clean architecture and testing"} to avoid common beginner mistakes.`,
        `Practice immediately by modifying one part of the lesson workflow and verifying the output.`,
      ],
      flashcards: [
        {
          front: `What is the main objective of "${title}"?`,
          back: desc || `To understand and apply the core workflow taught in ${title}.`,
        },
        {
          front: `Which key technologies or concepts connect to this lesson?`,
          back: course?.tags?.join(", ") || "Structured problem solving, clean design, and verification.",
        },
        {
          front: `How do you know you've mastered "${title}"?`,
          back: "When you can explain the concept simply, apply it in a mini-project, and pass the module quiz.",
        },
      ],
    };
  }

  return { reply: "EduFlow AI is ready to assist you!" };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action = "tutor", apiKey, ...payload } = body;
    const hasKey = Boolean(apiKey || process.env.GEMINI_API_KEY);

    if (hasKey) {
      try {
        let prompt = "";
        let expectJson = false;

        if (action === "tutor") {
          const historyText = (payload.history || [])
            .slice(-6)
            .map(m => `${m.role === "user" ? "Student" : "Tutor"}: ${m.text}`)
            .join("\n");
          prompt = `You are EduFlow AI Tutor, a friendly, concise, expert mentor on an e-learning platform.
Context:
- Course: ${payload.course?.title || "General Platform"} (${payload.course?.category || "Tech"}, ${payload.course?.level || "All Levels"})
- Lesson: ${payload.lesson?.title || "N/A"} — ${payload.lesson?.description || ""}
- Tags: ${payload.course?.tags?.join(", ") || "N/A"}
Recent conversation:
${historyText}

Student question: ${payload.message}

Respond clearly in markdown with bullet points, practical examples, and encouragement. Keep under 220 words.`;
        } else if (action === "quiz") {
          expectJson = true;
          prompt = `Generate 4 fresh, high-quality multiple-choice quiz questions for the online course "${payload.course?.title || payload.topic}" (Category: ${payload.course?.category || "Tech"}, Level: ${payload.course?.level || "Intermediate"}, Tags: ${payload.course?.tags?.join(", ") || ""}).
Return strictly valid JSON matching this schema:
{
  "questions": [
    {
      "q": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Short explanation of why the answer is correct"
    }
  ]
}`;
        } else if (action === "recommend") {
          expectJson = true;
          const catalogSummary = (payload.coursesList || MOCK_COURSES).map(c => ({
            id: c.id,
            title: c.title,
            category: c.category,
            level: c.level,
            duration: c.duration,
            tags: c.tags,
          }));
          prompt = `You are an academic advisor for EduFlow. A learner says their goal is: "${payload.goal}" and preferred level is "${payload.level || "Any"}".
Choose the 3 best matching courses ONLY from this catalog: ${JSON.stringify(catalogSummary)}.
Return strictly valid JSON:
{
  "summary": "2-sentence personalized overview",
  "estimatedWeeks": 6,
  "roadmap": [
    { "courseId": "c1", "step": 1, "reason": "Why this course comes first" }
  ]
}`;
        } else if (action === "outline") {
          expectJson = true;
          prompt = `Create a structured online course blueprint for topic: "${payload.topic}" (Category: ${payload.category || "Web Development"}, Level: ${payload.level || "Intermediate"}).
Return strictly valid JSON:
{
  "title": "Compelling course title",
  "description": "1-2 sentence summary",
  "longDescription": "Detailed 3-sentence course overview",
  "category": "${payload.category && payload.category !== "All" ? payload.category : "Web Development"}",
  "level": "${payload.level || "Intermediate"}",
  "duration": "32 hours",
  "price": 79.99,
  "image": "🚀",
  "color": "from-indigo-500 to-purple-600",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "lessons": [
    { "id": "l1", "title": "Lesson 1 title", "duration": "40 min", "type": "video", "free": true, "description": "Short lesson description" }
  ]
}
Include 6 realistic lessons.`;
        } else if (action === "summarize") {
          expectJson = true;
          prompt = `Create 3 concise study takeaways and 3 Q&A flashcards for the lesson "${payload.lesson?.title}" (${payload.lesson?.description}) in the course "${payload.course?.title}".
Return strictly valid JSON:
{
  "takeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "flashcards": [
    { "front": "Question", "back": "Concise answer" }
  ]
}`;
        }

        const raw = await callGemini(prompt, apiKey, expectJson);
        if (raw) {
          if (expectJson) {
            const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
            const parsed = JSON.parse(cleaned);
            return Response.json({ mode: "gemini", data: parsed });
          }
          return Response.json({ mode: "gemini", data: { reply: raw } });
        }
      } catch (aiErr) {
        console.warn("Gemini call failed, falling back to Smart AI mode:", aiErr.message);
        const fallback = buildSmartFallback(action, payload);
        return Response.json({
          mode: "smart-fallback",
          warning: aiErr.message,
          data: typeof fallback === "string" ? { reply: fallback } : fallback,
        });
      }
    }

    const fallback = buildSmartFallback(action, payload);
    return Response.json({
      mode: "smart-fallback",
      data: typeof fallback === "string" ? { reply: fallback } : fallback,
    });
  } catch (err) {
    return Response.json({ error: err.message || "AI request failed" }, { status: 400 });
  }
}
