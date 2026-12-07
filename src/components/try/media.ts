"use client";

/** A photo, or a video reduced to a few frames. Frames are base64 JPEG without the data: prefix. */
export type MediaItem = { id: string; kind: "image" | "video"; preview: string; frames: string[] };

export const MAX_FRAMES = 3;
const MAX_SIDE = 1280; // enough detail to read a nameplate, small enough to upload on mobile data
const QUALITY = 0.82;

function drawToJpeg(source: CanvasImageSource, width: number, height: number): string {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", QUALITY);
}

async function imageToJpeg(file: File): Promise<string> {
  // createImageBitmap applies EXIF rotation, so phone photos are not sideways
  if ("createImageBitmap" in window) {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      const out = drawToJpeg(bitmap, bitmap.width, bitmap.height);
      bitmap.close();
      return out;
    } catch {
      /* fall through: e.g. HEIC in browsers without a decoder */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return drawToJpeg(img, img.naturalWidth, img.naturalHeight);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function videoToFrames(file: File, count: number): Promise<string[]> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("video decode failed"));
      setTimeout(() => reject(new Error("video timeout")), 15000);
    });
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
    const points = count === 1 ? [0.5] : count === 2 ? [0.3, 0.7] : [0.15, 0.5, 0.85];
    const frames: string[] = [];
    for (const p of points) {
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
        video.currentTime = Math.min(duration - 0.05, duration * p);
      });
      frames.push(drawToJpeg(video, video.videoWidth, video.videoHeight));
    }
    return frames;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const strip = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(",") + 1);

/** Turns picked files into media items without exceeding MAX_FRAMES frames in total. */
export async function processFiles(files: File[], framesLeft: number): Promise<{ items: MediaItem[]; failed: boolean; overflow: boolean }> {
  const items: MediaItem[] = [];
  let failed = false;
  let left = framesLeft;
  for (const file of files) {
    if (left <= 0) return { items, failed, overflow: true };
    try {
      if (file.type.startsWith("video/")) {
        const dataUrls = await videoToFrames(file, Math.min(MAX_FRAMES, left));
        items.push({ id: crypto.randomUUID(), kind: "video", preview: dataUrls[0], frames: dataUrls.map(strip) });
        left -= dataUrls.length;
      } else {
        const dataUrl = await imageToJpeg(file);
        items.push({ id: crypto.randomUUID(), kind: "image", preview: dataUrl, frames: [strip(dataUrl)] });
        left -= 1;
      }
    } catch {
      failed = true;
    }
  }
  return { items, failed, overflow: false };
}
