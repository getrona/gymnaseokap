"use client";

import { useState, useCallback } from "react";
import { upload } from "@vercel/blob/client";
import { X, Upload as UploadIcon, Film, Image as ImageIcon, AlertCircle } from "lucide-react";
import Button from "@/components/ui/Button";

interface UploadedFile {
  id: string;
  url: string;
  thumbnailUrl?: string;
  type: "photo" | "video";
  caption: { fr: string; ht: string; en: string };
  file: File;
  progress: number;
  error?: string;
  status: "pending" | "uploading" | "processing" | "done" | "error";
}

interface MediaUploaderProps {
  departmentId?: string;
  projectId?: string;
  album?: string;
  onUploadComplete: (files: Array<{
    url: string;
    thumbnailUrl?: string;
    type: "photo" | "video";
    caption: { fr: string; ht: string; en: string };
  }>) => Promise<void>;
}

export default function MediaUploader({
  departmentId,
  projectId,
  album,
  onUploadComplete,
}: MediaUploaderProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const resizeImage = async (file: File, maxWidth: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to convert canvas to blob"));
            }
          },
          "image/webp",
          0.9
        );
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = URL.createObjectURL(file);
    });
  };

  const generateVideoThumbnail = async (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        video.currentTime = 1; // Capture frame at 1 second
      };
      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = (video.videoHeight / video.videoWidth) * 400;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to generate video thumbnail"));
            }
          },
          "image/webp",
          0.8
        );

        URL.revokeObjectURL(video.src);
      };
      video.onerror = () => {
        URL.revokeObjectURL(video.src);
        reject(new Error("Failed to load video"));
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const uploadFile = async (fileData: UploadedFile) => {
    const id = fileData.id;

    try {
      // Update status
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: "uploading" as const, progress: 0 } : f
        )
      );

      const isVideo = fileData.type === "video";
      const isImage = fileData.type === "photo";

      let mainBlob: Blob = fileData.file;
      let thumbnailBlob: Blob | null = null;

      // Process images: resize main + create thumbnail
      if (isImage) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, status: "processing" as const } : f
          )
        );

        mainBlob = await resizeImage(fileData.file, 2000);
        thumbnailBlob = await resizeImage(fileData.file, 400);
      }

      // Process videos: generate thumbnail
      if (isVideo) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, status: "processing" as const } : f
          )
        );

        thumbnailBlob = await generateVideoThumbnail(fileData.file);
      }

      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: "uploading" as const, progress: 10 } : f
        )
      );

      // Upload main file
      const mainFile = new File([mainBlob], fileData.file.name, {
        type: isImage ? "image/webp" : fileData.file.type,
      });

      const mainUpload = await upload(mainFile.name, mainFile, {
        access: "public",
        handleUploadUrl: "/api/upload/token",
        clientPayload: JSON.stringify({ departmentId }),
      });

      setFiles((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, url: mainUpload.url, progress: 50 } : f
        )
      );

      // Upload thumbnail if exists
      let thumbnailUrl: string | undefined;
      if (thumbnailBlob) {
        const thumbFile = new File(
          [thumbnailBlob],
          `thumb_${fileData.file.name}`,
          { type: "image/webp" }
        );

        const thumbUpload = await upload(thumbFile.name, thumbFile, {
          access: "public",
          handleUploadUrl: "/api/upload/token",
          clientPayload: JSON.stringify({ departmentId }),
        });

        thumbnailUrl = thumbUpload.url;
      }

      setFiles((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                url: mainUpload.url,
                thumbnailUrl,
                status: "done" as const,
                progress: 100,
              }
            : f
        )
      );
    } catch (error) {
      console.error("Upload error:", error);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                status: "error" as const,
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : f
        )
      );
    }
  };

  const handleFileSelect = useCallback(
    async (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;

      const newFiles: UploadedFile[] = Array.from(selectedFiles).map((file) => {
        const isVideo = file.type.startsWith("video/");
        return {
          id: `${Date.now()}-${Math.random()}`,
          url: "",
          type: isVideo ? ("video" as const) : ("photo" as const),
          caption: { fr: "", ht: "", en: "" },
          file,
          progress: 0,
          status: "pending" as const,
        };
      });

      setFiles((prev) => [...prev, ...newFiles]);

      // Start uploads
      for (const fileData of newFiles) {
        uploadFile(fileData);
      }
    },
    [departmentId]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const updateCaption = (
    id: string,
    lang: "fr" | "ht" | "en",
    value: string
  ) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? { ...f, caption: { ...f.caption, [lang]: value } }
          : f
      )
    );
  };

  const handleSaveAll = async () => {
    const completed = files.filter((f) => f.status === "done");
    if (completed.length === 0) return;

    await onUploadComplete(
      completed.map((f) => ({
        url: f.url,
        thumbnailUrl: f.thumbnailUrl,
        type: f.type,
        caption: f.caption,
      }))
    );

    setFiles([]);
  };

  const allDone = files.length > 0 && files.every((f) => f.status === "done");
  const hasErrors = files.some((f) => f.status === "error");

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
          isDragging
            ? "border-gold bg-gold/5"
            : "border-line hover:border-gold/50"
        }`}
      >
        <UploadIcon className="w-12 h-12 text-chalk/40 mx-auto mb-4" />
        <p className="text-chalk/80 mb-2">
          Glissez et déposez des fichiers ici
        </p>
        <p className="text-chalk/50 text-sm mb-4">
          Images: max 2000px · Vidéos: max 50 MB (suggérez YouTube pour plus long)
        </p>
        <input
          type="file"
          multiple
          accept="image/*,video/mp4,video/quicktime"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          id="file-input"
        />
        <label htmlFor="file-input">
          <div className="inline-flex items-center justify-center px-6 py-3 bg-gold text-night rounded-lg font-semibold hover:bg-gold/90 transition-colors cursor-pointer">
            Sélectionner des fichiers
          </div>
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="bg-court rounded-xl p-4 border border-line"
            >
              <div className="flex items-start gap-4">
                {/* Preview */}
                <div className="w-20 h-20 rounded-lg bg-night flex items-center justify-center flex-shrink-0">
                  {file.type === "video" ? (
                    <Film className="w-8 h-8 text-chalk/40" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-chalk/40" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-chalk font-medium truncate">
                        {file.file.name}
                      </p>
                      <p className="text-chalk/50 text-sm">
                        {(file.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-chalk/40 hover:text-chalk transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Progress */}
                  {(file.status === "uploading" ||
                    file.status === "processing") && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-chalk/60">
                          {file.status === "processing"
                            ? "Traitement..."
                            : "Téléchargement..."}
                        </span>
                        <span className="text-gold">{file.progress}%</span>
                      </div>
                      <div className="h-1 bg-night rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gold transition-all duration-300"
                          style={{ width: `${file.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {file.status === "error" && (
                    <div className="flex items-center gap-2 text-haiti-red text-sm mb-3">
                      <AlertCircle className="w-4 h-4" />
                      <span>{file.error}</span>
                    </div>
                  )}

                  {/* Captions (only when done) */}
                  {file.status === "done" && (
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Légende FR"
                        value={file.caption.fr}
                        onChange={(e) =>
                          updateCaption(file.id, "fr", e.target.value)
                        }
                        className="px-3 py-2 bg-night border border-line rounded-lg text-chalk text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Légende HT"
                        value={file.caption.ht}
                        onChange={(e) =>
                          updateCaption(file.id, "ht", e.target.value)
                        }
                        className="px-3 py-2 bg-night border border-line rounded-lg text-chalk text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Légende EN"
                        value={file.caption.en}
                        onChange={(e) =>
                          updateCaption(file.id, "en", e.target.value)
                        }
                        className="px-3 py-2 bg-night border border-line rounded-lg text-chalk text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Save Button */}
          {allDone && (
            <Button
              onClick={handleSaveAll}
              disabled={hasErrors}
              className="w-full"
            >
              Enregistrer tous les fichiers ({files.length})
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
