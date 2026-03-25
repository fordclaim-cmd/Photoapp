"use client";

import { useApi } from "@/hooks/useApi";
import PhotoGrid from "@/components/photos/PhotoGrid";
import EmptyState from "@/components/ui/EmptyState";
import { Camera } from "lucide-react";

interface PhotosResponse {
  photos: {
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
  }[];
  total: number;
}

export default function PhotosPage() {
  const { data, loading } = useApi<PhotosResponse>("/api/photos");

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">All Photos</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="card animate-pulse aspect-square bg-gray-200"
            />
          ))}
        </div>
      ) : !data?.photos.length ? (
        <EmptyState
          icon={Camera}
          title="No photos yet"
          description="Photos will appear here as they're uploaded to projects."
        />
      ) : (
        <PhotoGrid photos={data.photos} showProject />
      )}
    </div>
  );
}
