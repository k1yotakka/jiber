"use client";

import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

type Props = {
  onUploaded: (url: string) => void;
  variant?: "avatar" | "default";
};

export default function ImageUploader({
  onUploaded,
  variant = "default",
}: Props) {
  return (
    <UploadButton<OurFileRouter, "imageUploader">
      endpoint="imageUploader"
      appearance={{
        button:
          variant === "avatar"
            ? "bg-zinc-700 hover:bg-zinc-600 w-8 h-8 rounded-full text-xs flex items-center justify-center"
            : "bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-lg text-sm",
        container: "flex items-center",
      }}
      onClientUploadComplete={(res) => {
        if (res?.[0]?.url) {
          onUploaded(res[0].url);
        }
      }}
      onUploadError={(error) => {
        alert(`Upload failed: ${error.message}`);
      }}
    />
  );
}
