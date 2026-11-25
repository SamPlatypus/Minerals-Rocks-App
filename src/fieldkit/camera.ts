import type { Observation, PhotoLight, PhotoRef } from "./types.ts";

/**
 * Reference photos — Pass 4.
 *
 * Capture stores a still with the observation. The pixels are not sampled
 * and they do not change rank, magnetism, hardness, streak, or the next test.
 * Lighting is a tag the user picks: ambient, shade, or phone flashlight.
 * Flashlight asks the camera track for torch; if the device has none, the
 * photo can still be saved under that tag.
 *
 * The URI is a local JPEG data URL. This pass keeps the list in memory only.
 * Permission is the camera, and only when the user asks to take a photo.
 * No network.
 */

export type CameraFailure = "denied" | "unavailable";

export interface CameraSession {
  stream: MediaStream;
  stop(): void;
  /** Turns the torch on or off. Returns false when this camera has no flashlight. */
  setFlash(on: boolean): Promise<boolean>;
}

export const PHOTO_LIGHT_LABEL: Record<PhotoLight, string> = {
  ambient: "Ambient",
  shade: "Shade",
  flash: "Flashlight",
};

const MAX_EDGE = 960;

export function cameraFailure(error: unknown): CameraFailure {
  if (error instanceof DOMException) {
    if (
      error.name === "NotAllowedError" ||
      error.name === "PermissionDeniedError" ||
      error.name === "SecurityError"
    ) {
      return "denied";
    }
  }
  return "unavailable";
}

export async function openCamera(): Promise<CameraSession | CameraFailure> {
  const media = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  if (!media?.getUserMedia) return "unavailable";
  try {
    return sessionFrom(await media.getUserMedia(environmentConstraints()));
  } catch (error) {
    if (cameraFailure(error) === "denied") return "denied";
    try {
      return sessionFrom(await media.getUserMedia({ video: true, audio: false }));
    } catch (retry) {
      return cameraFailure(retry);
    }
  }
}

/** Draws the current frame. Returns null if the preview has no picture yet. */
export function takePhoto(video: HTMLVideoElement, light: PhotoLight, now = Date.now()): PhotoRef | null {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (width < 2 || height < 2) return null;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const uri = canvas.toDataURL("image/jpeg", 0.72);
  if (!uri.startsWith("data:image/jpeg")) return null;
  return { id: photoId(), uri, light, takenAt: now };
}

/** Appends a reference photo. Does not touch any field the engine reads. */
export function attachPhoto(observation: Observation, photo: PhotoRef): Observation {
  return { ...observation, photos: [...(observation.photos ?? []), photo] };
}

function environmentConstraints(): MediaStreamConstraints {
  return {
    audio: false,
    video: { facingMode: { ideal: "environment" } },
  };
}

function sessionFrom(stream: MediaStream): CameraSession {
  const track = stream.getVideoTracks()[0];
  return {
    stream,
    stop() {
      for (const item of stream.getTracks()) item.stop();
    },
    async setFlash(on: boolean) {
      if (!track) return false;
      const caps = track.getCapabilities?.() as { torch?: boolean } | undefined;
      if (!caps?.torch) return false;
      try {
        await track.applyConstraints({
          advanced: [{ torch: on } as MediaTrackConstraintSet],
        });
        return true;
      } catch {
        return false;
      }
    },
  };
}

function photoId(): string {
  const random = globalThis.crypto?.randomUUID?.();
  if (random) return random;
  return `photo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
