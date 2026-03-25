"use client";

import { useState, useRef } from "react";
import { Camera, Upload, X } from "lucide-react";

interface PhotoUploadProps {
  projectId: string;
  onUploaded: () => void;
}

export default function PhotoUpload({
  projectId,
  onUploaded,
}: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Try to get GPS location
      let latitude: number | undefined;
      let longitude: number | undefined;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
          })
        );
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch {
        // GPS not available, that's ok
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("projectId", projectId);
      if (caption) formData.append("caption", caption);
      if (latitude) formData.append("latitude", latitude.toString());
      if (longitude) formData.append("longitude", longitude.toString());

      const res = await fetch("/api/photos", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      setPreview(null);
      setCaption("");
      if (fileRef.current) fileRef.current.value = "";
      onUploaded();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview ? (
        <div className="relative">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-64 object-cover rounded-lg"
          />
          <button
            onClick={() => {
              setPreview(null);
              if (fileRef.current) fileRef.current.value = "";
            }}
            className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
          <input
            type="text"
            placeholder="Add a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="input mt-2"
          />
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-primary w-full mt-2"
          >
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-primary flex items-center gap-2 flex-1"
          >
            <Camera className="h-5 w-5" />
            Take Photo
          </button>
          <button
            onClick={() => {
              if (fileRef.current) {
                fileRef.current.removeAttribute("capture");
                fileRef.current.click();
                fileRef.current.setAttribute("capture", "environment");
              }
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <Upload className="h-5 w-5" />
            Upload
          </button>
        </div>
      )}
    </div>
  );
}
