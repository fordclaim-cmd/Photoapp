import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser, requireAdmin } from "@/lib/auth";
import { z } from "zod";

const updateUserSchema = z.object({
  name: z.string().optional(),
  role: z.enum(["ADMIN", "OFFICE", "CREW"]).optional(),
  teamId: z.string().nullable().optional(),
  active: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const where: Record<string, unknown> = {};
    if (user.role !== "ADMIN" && user.teamId) {
      where.teamId = user.teamId;
    }

    const users = await prisma.user.findMany({
      where,
      include: { team: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { userId, ...updateData } = body;
    const data = updateUserSchema.parse(updateData);

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      include: { team: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status =
      message === "Unauthorized"
        ? 401
        : message.includes("Forbidden")
          ? 403
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
