import { MOCK_COURSES } from "@/lib/data";

let courses = [...MOCK_COURSES];

export async function GET(request, { params }) {
  const { id } = await params;
  const course = courses.find(c => c.id === id);
  if (!course) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ course });
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  const idx = courses.findIndex(c => c.id === id);
  if (idx === -1) return Response.json({ error: "Not found" }, { status: 404 });
  courses[idx] = { ...courses[idx], ...body };
  return Response.json({ course: courses[idx], message: "Updated" });
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const idx = courses.findIndex(c => c.id === id);
  if (idx === -1) return Response.json({ error: "Not found" }, { status: 404 });
  courses = courses.filter(c => c.id !== id);
  return Response.json({ message: "Deleted" });
}
