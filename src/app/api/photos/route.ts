import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { uploadFile } from "@/lib/storage";
import { processImage } from "@/lib/image";

export async function GET(request: NextRequest) {
  try {
    await requireUser();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "30");

    const where: Record<string, unknown> = {};
    if (projectId) where.projectId = projectId;

    const [photos, total] = await Promise.all([
      prisma.photo.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, avatarUrl: true } },
          project: { select: { id: true, name: true } },
          tags: { include: { tag: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.photo.count({ where }),
    ]);

    return NextResponse.json({ photos, total, page, limit });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const projectId = formData.get("projectId") as string;
    const caption = formData.get("caption") as string | null;
    const latitude = formData.get("latitude")
      ? parseFloat(formData.get("latitude") as string)
      : undefined;
    const longitude = formData.get("longitude")
      ? parseFloat(formData.get("longitude") as string)
      : undefined;

    if (!file || !projectId) {
      return NextResponse.json(
        { error: "File and projectId are required" },
        { status: 400 }
      );
    }

    // Verify project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { original, thumbnail, metadata } = await processImage(buffer);

    // Upload original and thumbnail
    const [mainUpload, thumbUpload] = await Promise.all([
      uploadFile(original, file.type, `photos/${projectId}`),
      uploadFile(thumbnail, "image/jpeg", `thumbnails/${projectId}`),
    ]);

    const photo = await prisma.photo.create({
      data: {
        url: mainUpload.url,
        thumbnailUrl: thumbUpload.url,
        key: mainUpload.key,
        filename: file.name,
        mimeType: file.type,
        size: original.length,
        width: metadata.width,
        height: metadata.height,
        latitude: latitude || metadata.latitude,
        longitude: longitude || metadata.longitude,
        takenAt: metadata.takenAt,
        caption,
        projectId,
        userId: user.id,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        project: { select: { id: true, name: true } },
      },
    });

    // Update project timestamp
    await prisma.project.update({
      where: { id: projectId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
