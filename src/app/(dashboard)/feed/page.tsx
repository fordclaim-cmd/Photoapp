"use client";

import { useApi } from "@/hooks/useApi";
import PhotoGrid from "@/components/photos/PhotoGrid";
import EmptyState from "@/components/ui/EmptyState";
import { Rss } from "lucide-react";

interface FeedResponse {
  feed: {
    id: string;
    type: string;
    photo: {
      id: string;
      url: string;
      thumbnailUrl?: string;
      caption?: string;
      latitude?: number;
      longitude?: number;
      createdAt: string;
      user: { id: string; name: string; avatarUrl?: string };
      project: { id: string; name: string };
      tags: { tag: { id: string; name: string; color: string } }[];
      _count: { comments: number };
    };
  }[];
}

export default function FeedPage() {
  const { data, loading } = useApi<FeedResponse>("/api/feed");

  const photos = data?.feed.map((item) => item.photo) || [];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Activity Feed</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="card animate-pulse aspect-square bg-gray-200"
            />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="No activity yet"
          description="Photos from your team will appear here as they're uploaded."
        />
      ) : (
        <PhotoGrid photos={photos} showProject />
      )}
    </div>
  );
}
