import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "30");

    const teamFilter: Record<string, unknown> = {};
    if (user.teamId) {
      teamFilter.project = { teamId: user.teamId };
    }

    const photos = await prisma.photo.findMany({
      where: teamFilter,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        project: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        _count: { select: { comments: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    const feed = photos.map((photo) => ({
      id: photo.id,
      type: "photo" as const,
      photo,
      project: photo.project,
      createdAt: photo.createdAt.toISOString(),
    }));

    return NextResponse.json({ feed, page, limit });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
