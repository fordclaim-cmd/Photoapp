"use client";

import Link from "next/link";
import { MessageCircle, MapPin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Photo {
  id: string;
  url: string;
  thumbnailUrl?: string;
  caption?: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string };
  project?: { id: string; name: string };
  tags?: { tag: { id: string; name: string; color: string } }[];
  _count?: { comments: number };
}

interface PhotoGridProps {
  photos: Photo[];
  showProject?: boolean;
}

export default function PhotoGrid({
  photos,
  showProject = false,
}: PhotoGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {photos.map((photo) => (
        <Link
          key={photo.id}
          href={`/photos/${photo.id}`}
          className="card group relative aspect-square"
        >
          <img
            src={photo.thumbnailUrl || photo.url}
            alt={photo.caption || "Photo"}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1 text-white text-xs">
              <span className="font-medium truncate">{photo.user.name}</span>
              <span className="text-white/70">
                {formatDistanceToNow(new Date(photo.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
            {showProject && photo.project && (
              <div className="text-white/80 text-xs truncate">
                {photo.project.name}
              </div>
            )}
            <div className="flex items-center gap-2 mt-1">
              {photo.latitude && (
                <MapPin className="h-3 w-3 text-white/70" />
              )}
              {photo._count && photo._count.comments > 0 && (
                <span className="flex items-center gap-0.5 text-white/70 text-xs">
                  <MessageCircle className="h-3 w-3" />
                  {photo._count.comments}
                </span>
              )}
            </div>
          </div>
          {photo.tags && photo.tags.length > 0 && (
            <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
              {photo.tags.slice(0, 3).map((t) => (
                <span
                  key={t.tag.id}
                  className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white"
                  style={{ backgroundColor: t.tag.color }}
                >
                  {t.tag.name}
                </span>
              ))}
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}
