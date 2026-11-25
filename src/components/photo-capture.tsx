import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import {
  PHOTO_LIGHT_LABEL,
  openCamera,
  takePhoto,
  type CameraSession,
} from "@/fieldkit/camera";
import { PHOTO_LIGHTS, type PhotoLight, type PhotoRef } from "@/fieldkit/types";

/**
 * Minimal capture trigger. Photos already taken stay if the user closes
 * the preview; closing before the shutter changes nothing.
 */
export function PhotoCapture({
  photos,
  onChange,
  onSample,
}: {
  photos: readonly PhotoRef[];
  onChange: (photos: readonly PhotoRef[]) => void;
  onSample?: (photo: PhotoRef) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<CameraSession | null>(null);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [light, setLight] = useState<PhotoLight>("ambient");
  const [message, setMessage] = useState<string | null>(null);
  const [flashNote, setFlashNote] = useState<string | null>(null);

  useEffect(() => {
    return () => sessionRef.current?.stop();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const session = sessionRef.current;
    if (!live || !video || !session) return;
    video.srcObject = session.stream;
    void video.play().catch(() => {
      setMessage("The preview did not start. You can close this and keep working.");
    });
    return () => {
      video.srcObject = null;
    };
  }, [live]);

  async function start() {
    if (busy || live) return;
    setBusy(true);
    setMessage(null);
    const opened = await openCamera();
    setBusy(false);
    if (opened === "denied") {
      setMessage("Camera permission was denied. The rest of the kit still works.");
      return;
    }
    if (opened === "unavailable") {
      setMessage("No camera is available on this device. The rest of the kit still works.");
      return;
    }
    sessionRef.current = opened;
    setLight("ambient");
    setFlashNote(null);
    setLive(true);
  }

  async function chooseLight(next: PhotoLight) {
    setLight(next);
    const session = sessionRef.current;
    if (!session) return;
    if (next !== "flash") {
      await session.setFlash(false);
      setFlashNote(null);
      return;
    }
    const on = await session.setFlash(true);
    setFlashNote(on ? "Flashlight is on." : "This camera has no flashlight. The photo is still tagged flashlight.");
  }

  function shutter() {
    const video = videoRef.current;
    if (!video) return;
    try {
      const photo = takePhoto(video, light);
      if (!photo) {
        setMessage("The camera has no picture yet. Hold still and try again.");
        return;
      }
      setMessage(null);
      onChange([...photos, photo]);
    } catch {
      setMessage("That photo was not saved. The ones already taken are still here.");
    }
  }

  function cancel() {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setLive(false);
    setFlashNote(null);
  }

  return (
    <div className="flex flex-col gap-3">
      {live ? (
        <div className="flex flex-col gap-3">
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className="aspect-[4/3] w-full rounded-2xl bg-black object-cover"
          />
          <div className="flex flex-wrap gap-2">
            {PHOTO_LIGHTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={light === value}
                onClick={() => void chooseLight(value)}
                className={clsx(
                  "min-h-11 rounded-full border px-3 text-sm font-medium transition-colors duration-200",
                  light === value
                    ? "border-primary-deep bg-primary-deep text-on-primary"
                    : "border-line bg-surface text-fg",
                )}
              >
                {PHOTO_LIGHT_LABEL[value]}
              </button>
            ))}
          </div>
          {flashNote ? <p className="text-sm leading-relaxed text-muted">{flashNote}</p> : null}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={shutter}
              className="min-h-11 flex-1 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary"
            >
              Take photo
            </button>
            <button
              type="button"
              onClick={cancel}
              className="min-h-11 rounded-2xl border border-line bg-surface px-4 text-sm font-medium text-fg"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void start()}
          disabled={busy}
          className="flex min-h-11 w-full items-center justify-center rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg disabled:opacity-60"
        >
          {busy ? "Asking for the camera…" : "Add a photo"}
        </button>
      )}
      {message ? (
        <p className="text-sm leading-relaxed text-muted" aria-live="polite">
          {message}
        </p>
      ) : null}
      {photos.length > 0 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <li key={photo.id} className="w-16 shrink-0">
              <img
                src={photo.uri}
                alt={`${PHOTO_LIGHT_LABEL[photo.light]} reference ${index + 1}`}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <span className="mt-1 block text-xs text-muted">{PHOTO_LIGHT_LABEL[photo.light]}</span>
              {onSample ? (
                <button
                  type="button"
                  onClick={() => onSample(photo)}
                  className="mt-1 min-h-11 w-full text-xs font-medium text-fg"
                >
                  Sample
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
