"use client";

import { useRef, useState, useCallback } from "react";
import { Camera, ImagePlus, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface PhotoUploadProps {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  maxPhotos?: number;
  label?: string;
  disabled?: boolean;
}

export function PhotoUpload({
  photos,
  onPhotosChange,
  maxPhotos = 300,
  label = "Upload student papers",
  disabled = false,
}: PhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [processProgress, setProcessProgress] = useState({ done: 0, total: 0 });

  const processFiles = useCallback(
    async (files: FileList) => {
      setLoading(true);
      const toProcess: File[] = [];

      for (let i = 0; i < files.length && photos.length + toProcess.length < maxPhotos; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/") && !isHeic(file)) continue;
        toProcess.push(file);
      }

      if (toProcess.length === 0) {
        setLoading(false);
        return;
      }

      setProcessProgress({ done: 0, total: toProcess.length });
      const allResults: string[] = [];
      const BATCH_SIZE = 4;

      for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
        const batch = toProcess.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(batch.map((f) => processImage(f, 1600)));
        allResults.push(...results);
        setProcessProgress({ done: Math.min(i + BATCH_SIZE, toProcess.length), total: toProcess.length });
      }

      onPhotosChange([...photos, ...allResults]);
      setLoading(false);
      setProcessProgress({ done: 0, total: 0 });
    },
    [photos, onPhotosChange, maxPhotos]
  );

  const removePhoto = (index: number) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700">{label}</label>

      {loading && processProgress.total > 0 && (
        <div className="space-y-1.5">
          <Progress
            value={Math.round((processProgress.done / processProgress.total) * 100)}
            className="h-2"
          />
          <p className="text-xs text-gray-500 text-center">
            Processing {processProgress.done}/{processProgress.total} photos...
          </p>
        </div>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo, i) => (
            <div key={i} className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-100">
              <img
                src={photo}
                alt={`Paper ${i + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => removePhoto(i)}
                className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white shadow-md"
                disabled={disabled}
              >
                <X className="h-3 w-3" />
              </button>
              <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      )}

      {photos.length < maxPhotos && !loading && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-20 flex-col gap-1 border-dashed border-2"
            onClick={() => cameraInputRef.current?.click()}
            disabled={disabled}
          >
            <Camera className="h-6 w-6 text-emerald-600" />
            <span className="text-xs">Take Photo</span>
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-20 flex-col gap-1 border-dashed border-2"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
          >
            <ImagePlus className="h-6 w-6 text-blue-600" />
            <span className="text-xs">Gallery</span>
          </Button>
        </div>
      )}

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) processFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) processFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <p className="text-xs text-gray-500 text-center">
        {photos.length} photo{photos.length !== 1 ? "s" : ""} &middot; One photo per page
      </p>
    </div>
  );
}

function isHeic(file: File): boolean {
  const name = file.name.toLowerCase();
  return name.endsWith(".heic") || name.endsWith(".heif") || file.type === "image/heic" || file.type === "image/heif";
}

async function convertHeicToJpeg(file: File): Promise<Blob> {
  const heic2any = (await import("heic2any")).default;
  const result = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.85 });
  return Array.isArray(result) ? result[0] : result;
}

async function processImage(file: File, maxDim: number): Promise<string> {
  let imageFile: File | Blob = file;

  if (isHeic(file)) {
    imageFile = await convertHeicToJpeg(file);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${file.name}`));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
    reader.readAsDataURL(imageFile);
  });
}
