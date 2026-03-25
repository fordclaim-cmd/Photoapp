"use client";

import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { FolderOpen, Plus, Search, Camera, MapPin } from "lucide-react";
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import { formatDistanceToNow } from "date-fns";

interface Project {
  id: string;
  name: string;
  address?: string;
  customerName?: string;
  status: string;
  photos: { id: string; thumbnailUrl?: string; url: string }[];
  _count: { photos: number; comments: number };
  updatedAt: string;
}

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const { data, loading, refetch } = useApi<{
    projects: Project[];
    total: number;
  }>(`/api/projects?search=${encodeURIComponent(search)}`);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-40 bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : data?.projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects yet"
          description="Create your first project to start documenting job sites with photos."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Project
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`} className="card hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-100 relative overflow-hidden">
                {project.photos.length > 0 ? (
                  <div className="grid grid-cols-2 h-full">
                    {project.photos.slice(0, 4).map((photo, i) => (
                      <img
                        key={photo.id}
                        src={photo.thumbnailUrl || photo.url}
                        alt=""
                        className={`w-full h-full object-cover ${project.photos.length === 1 ? "col-span-2" : ""} ${i === 0 && project.photos.length === 3 ? "row-span-2" : ""}`}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Camera className="h-12 w-12 text-gray-300" />
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  <Camera className="h-3 w-3" />
                  {project._count.photos}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 truncate">
                  {project.name}
                </h3>
                {project.address && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1 truncate">
                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                    {project.address}
                  </p>
                )}
                {project.customerName && (
                  <p className="text-sm text-gray-500 mt-0.5 truncate">
                    {project.customerName}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  Updated{" "}
                  {formatDistanceToNow(new Date(project.updatedAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <CreateProjectModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={refetch}
      />
    </div>
  );
}
