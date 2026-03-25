import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { z } from "zod";

const createTagSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().optional(),
});

const assignTagSchema = z.object({
  tagId: z.string(),
  photoId: z.string().optional(),
  projectId: z.string().optional(),
});

export async function GET() {
  try {
    await requireUser();
    const tags = await prisma.tag.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json(tags);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireUser();
    const body = await request.json();

    // Create a new tag
    if (body.name) {
      const data = createTagSchema.parse(body);
      const tag = await prisma.tag.create({ data });
      return NextResponse.json(tag, { status: 201 });
    }

    // Assign a tag
    const data = assignTagSchema.parse(body);
    if (data.photoId) {
      await prisma.photoTag.create({
        data: { photoId: data.photoId, tagId: data.tagId },
      });
    } else if (data.projectId) {
      await prisma.projectTag.create({
        data: { projectId: data.projectId, tagId: data.tagId },
      });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
