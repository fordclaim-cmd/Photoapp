import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await requireUser();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId required" },
        { status: 400 }
      );
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        photos: {
          include: {
            user: { select: { id: true, name: true } },
            tags: { include: { tag: true } },
          },
          orderBy: { createdAt: "asc" },
        },
        checklists: {
          include: { items: { orderBy: { order: "asc" } } },
        },
        _count: { select: { photos: true, comments: true } },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    // Generate a simple HTML report
    const photoRows = project.photos
      .map(
        (p) => `
      <div style="break-inside: avoid; margin-bottom: 24px;">
        <img src="${p.url}" style="max-width: 100%; border-radius: 8px;" />
        <p style="margin: 4px 0; font-size: 14px; color: #666;">
          ${p.caption || ""} &mdash; ${p.user.name}, ${new Date(p.createdAt).toLocaleDateString()}
          ${p.tags.map((t) => `<span style="background: ${t.tag.color}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; margin-left: 4px;">${t.tag.name}</span>`).join("")}
        </p>
      </div>
    `
      )
      .join("");

    const checklistHtml = project.checklists
      .map(
        (cl) => `
      <h3>${cl.title}</h3>
      <ul>
        ${cl.items.map((i) => `<li style="${i.completed ? "text-decoration: line-through; color: #999;" : ""}">${i.text}</li>`).join("")}
      </ul>
    `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head><title>${project.name} - Photo Report</title>
      <style>body { font-family: -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }</style>
      </head>
      <body>
        <h1>${project.name}</h1>
        <p>${project.address || ""} ${project.customerName ? `&mdash; ${project.customerName}` : ""}</p>
        <p>${project.photos.length} photos &bull; Generated ${new Date().toLocaleDateString()}</p>
        <hr/>
        ${photoRows}
        ${checklistHtml ? `<hr/><h2>Checklists</h2>${checklistHtml}` : ""}
      </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `inline; filename="${project.name}-report.html"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
