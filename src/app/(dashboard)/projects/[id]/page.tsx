"use client";

import { use, useState } from "react";
import { useApi, apiPost, apiPatch } from "@/hooks/useApi";
import PhotoUpload from "@/components/photos/PhotoUpload";
import PhotoGrid from "@/components/photos/PhotoGrid";
import EmptyState from "@/components/ui/EmptyState";
import {
  ArrowLeft,
  Camera,
  MapPin,
  MessageCircle,
  CheckSquare,
  FileText,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface ProjectDetail {
  id: string;
  name: string;
  description?: string;
  address?: string;
  customerName?: string;
  status: string;
  createdAt: string;
  photos: {
    id: string;
    url: string;
    thumbnailUrl?: string;
    caption?: string;
    latitude?: number;
    longitude?: number;
    createdAt: string;
    user: { id: string; name: string; avatarUrl?: string };
    tags: { tag: { id: string; name: string; color: string } }[];
  }[];
  tags: { tag: { id: string; name: string; color: string } }[];
  checklists: {
    id: string;
    title: string;
    items: {
      id: string;
      text: string;
      completed: boolean;
    }[];
  }[];
  comments: {
    id: string;
    text: string;
    createdAt: string;
    user: { id: string; name: string; avatarUrl?: string };
  }[];
  _count: { photos: number; comments: number };
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: project, loading, refetch } = useApi<ProjectDetail>(
    `/api/projects/${id}`
  );
  const [tab, setTab] = useState<"photos" | "comments" | "checklists">(
    "photos"
  );
  const [newComment, setNewComment] = useState("");
  const [newChecklistTitle, setNewChecklistTitle] = useState("");

  const handleComment = async () => {
    if (!newComment.trim()) return;
    await apiPost("/api/comments", { text: newComment, projectId: id });
    setNewComment("");
    refetch();
  };

  const handleCreateChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    await apiPost("/api/checklists", {
      title: newChecklistTitle,
      projectId: id,
    });
    setNewChecklistTitle("");
    refetch();
  };

  const handleToggleItem = async (itemId: string, completed: boolean) => {
    await apiPatch("/api/checklists", { itemId, completed: !completed });
    refetch();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Project not found</p>
      </div>
    );
  }

  const tabs = [
    { id: "photos" as const, label: "Photos", icon: Camera, count: project._count.photos },
    { id: "comments" as const, label: "Comments", icon: MessageCircle, count: project._count.comments },
    { id: "checklists" as const, label: "Checklists", icon: CheckSquare, count: project.checklists.length },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/projects"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            {project.address && (
              <p className="text-gray-500 flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" /> {project.address}
              </p>
            )}
            {project.customerName && (
              <p className="text-gray-500 mt-0.5">{project.customerName}</p>
            )}
            {project.description && (
              <p className="text-gray-600 mt-2">{project.description}</p>
            )}
          </div>
          <a
            href={`/api/reports?projectId=${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            Report
          </a>
        </div>

        {project.tags.length > 0 && (
          <div className="flex gap-2 mt-3">
            {project.tags.map((t) => (
              <span
                key={t.tag.id}
                className="px-2 py-1 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: t.tag.color }}
              >
                {t.tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Photo Upload */}
      <div className="card p-4 mb-6">
        <PhotoUpload projectId={id} onUploaded={refetch} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? "border-brand-600 text-brand-700"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "photos" &&
        (project.photos.length === 0 ? (
          <EmptyState
            icon={Camera}
            title="No photos yet"
            description="Take or upload your first photo for this project."
          />
        ) : (
          <PhotoGrid photos={project.photos} />
        ))}

      {tab === "comments" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="input flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
            />
            <button onClick={handleComment} className="btn-primary">
              Post
            </button>
          </div>
          {project.comments.map((comment) => (
            <div key={comment.id} className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-medium">
                  {comment.user.name.charAt(0)}
                </div>
                <div>
                  <span className="font-medium text-sm">
                    {comment.user.name}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">
                    {formatDistanceToNow(new Date(comment.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
              <p className="text-gray-700 text-sm">{comment.text}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "checklists" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newChecklistTitle}
              onChange={(e) => setNewChecklistTitle(e.target.value)}
              placeholder="New checklist title..."
              className="input flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleCreateChecklist()}
            />
            <button onClick={handleCreateChecklist} className="btn-primary flex items-center gap-1">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          {project.checklists.map((checklist) => (
            <div key={checklist.id} className="card p-4">
              <h3 className="font-semibold mb-3">{checklist.title}</h3>
              {checklist.items.length === 0 ? (
                <p className="text-gray-400 text-sm">No items yet</p>
              ) : (
                <div className="space-y-2">
                  {checklist.items.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() =>
                          handleToggleItem(item.id, item.completed)
                        }
                        className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span
                        className={`text-sm ${item.completed ? "line-through text-gray-400" : "text-gray-700"}`}
                      >
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
