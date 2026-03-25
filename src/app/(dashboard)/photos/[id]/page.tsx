"use client";

import { use, useState } from "react";
import { useApi, apiPost, apiPatch } from "@/hooks/useApi";
import {
  ArrowLeft,
  MapPin,
  MessageCircle,
  Clock,
  User,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

interface PhotoDetail {
  id: string;
  url: string;
  caption?: string;
  latitude?: number;
  longitude?: number;
  takenAt?: string;
  width?: number;
  height?: number;
  size: number;
  filename: string;
  annotations?: unknown;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string };
  project: { id: string; name: string };
  tags: { tag: { id: string; name: string; color: string } }[];
  comments: {
    id: string;
    text: string;
    createdAt: string;
    user: { id: string; name: string; avatarUrl?: string };
  }[];
}

export default function PhotoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: photo, loading, refetch } = useApi<PhotoDetail>(
    `/api/photos/${id}`
  );
  const [newComment, setNewComment] = useState("");
  const [editCaption, setEditCaption] = useState(false);
  const [caption, setCaption] = useState("");

  const handleComment = async () => {
    if (!newComment.trim()) return;
    await apiPost("/api/comments", { text: newComment, photoId: id });
    setNewComment("");
    refetch();
  };

  const handleSaveCaption = async () => {
    await apiPatch(`/api/photos/${id}`, { caption });
    setEditCaption(false);
    refetch();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-96 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!photo) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Photo not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link
        href={`/projects/${photo.project.id}`}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> {photo.project.name}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photo */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <img
              src={photo.url}
              alt={photo.caption || "Photo"}
              className="w-full"
            />
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4">
          {/* Caption */}
          <div className="card p-4">
            {editCaption ? (
              <div className="space-y-2">
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="input"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button onClick={handleSaveCaption} className="btn-primary text-sm">
                    Save
                  </button>
                  <button
                    onClick={() => setEditCaption(false)}
                    className="btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p
                className="text-gray-700 cursor-pointer hover:bg-gray-50 p-1 rounded"
                onClick={() => {
                  setCaption(photo.caption || "");
                  setEditCaption(true);
                }}
              >
                {photo.caption || (
                  <span className="text-gray-400 italic">
                    Click to add caption...
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Metadata */}
          <div className="card p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="h-4 w-4" />
              {photo.user.name}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              {format(new Date(photo.takenAt || photo.createdAt), "PPp")}
            </div>
            {photo.latitude && photo.longitude && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                {photo.latitude.toFixed(6)}, {photo.longitude.toFixed(6)}
              </div>
            )}
            <div className="text-xs text-gray-400">
              {photo.width}x{photo.height} &bull;{" "}
              {(photo.size / 1024 / 1024).toFixed(1)}MB &bull; {photo.filename}
            </div>
          </div>

          {/* Tags */}
          {photo.tags.length > 0 && (
            <div className="card p-4">
              <div className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-2">
                <Tag className="h-4 w-4" /> Tags
              </div>
              <div className="flex flex-wrap gap-1">
                {photo.tags.map((t) => (
                  <span
                    key={t.tag.id}
                    className="px-2 py-1 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: t.tag.color }}
                  >
                    {t.tag.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="card p-4">
            <div className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-3">
              <MessageCircle className="h-4 w-4" /> Comments
            </div>
            <div className="space-y-3 mb-3">
              {photo.comments.map((comment) => (
                <div key={comment.id} className="text-sm">
                  <span className="font-medium">{comment.user.name}</span>{" "}
                  <span className="text-gray-600">{comment.text}</span>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {format(new Date(comment.createdAt), "PPp")}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add comment..."
                className="input text-sm flex-1"
                onKeyDown={(e) => e.key === "Enter" && handleComment()}
              />
              <button onClick={handleComment} className="btn-primary text-sm">
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
