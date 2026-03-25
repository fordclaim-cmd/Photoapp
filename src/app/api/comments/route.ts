import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { z } from "zod";

const createCommentSchema = z.object({
  text: z.string().min(1).max(2000),
  photoId: z.string().optional(),
  projectId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const data = createCommentSchema.parse(body);

    if (!data.photoId && !data.projectId) {
      return NextResponse.json(
        { error: "photoId or projectId required" },
        { status: 400 }
      );
    }

    const comment = await prisma.comment.create({
      data: {
        text: data.text,
        photoId: data.photoId,
        projectId: data.projectId,
        userId: user.id,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
