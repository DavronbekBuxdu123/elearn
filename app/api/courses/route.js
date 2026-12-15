import { MOCK_COURSES } from "@/lib/data";

// In-memory store (resets on server restart)
let courses = [...MOCK_COURSES];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  let result = courses;
  if (category && category !== "All") result = result.filter(c => c.category === category);
  if (search) result = result.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  return Response.json({ courses: result, total: result.length });
}

export async function POST(request) {
  const body = await request.json();
  const newCourse = {
    ...body,
    id: `c${Date.now()}`,
    students: 0,
    rating: 4.5,
    lessons: body.lessons || [],
    quiz: body.quiz || [],
  };
  courses = [newCourse, ...courses];
  return Response.json({ course: newCourse, message: "Course created" }, { status: 201 });
}
