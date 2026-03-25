import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { z } from "zod";

const createChecklistSchema = z.object({
  title: z.string().min(1).max(200),
  projectId: z.string(),
  items: z.array(z.object({ text: z.string() })).optional(),
});

const updateItemSchema = z.object({
  itemId: z.string(),
  completed: z.boolean().optional(),
  text: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await requireUser();
    const body = await request.json();
    const data = createChecklistSchema.parse(body);

    const checklist = await prisma.checklist.create({
      data: {
        title: data.title,
        projectId: data.projectId,
        items: data.items
          ? {
              create: data.items.map((item, i) => ({
                text: item.text,
                order: i,
              })),
            }
          : undefined,
      },
      include: { items: { orderBy: { order: "asc" } } },
    });

    return NextResponse.json(checklist, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireUser();
    const body = await request.json();
    const data = updateItemSchema.parse(body);

    const item = await prisma.checklistItem.update({
      where: { id: data.itemId },
      data: {
        completed: data.completed,
        text: data.text,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
