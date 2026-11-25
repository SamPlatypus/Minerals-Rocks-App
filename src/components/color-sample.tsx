import { useState, type PointerEvent } from "react";
import { containPoint, sampleImageAt } from "@/fieldkit/color";
import { COLOR_LABEL } from "@/fieldkit/labels";
import type { ColorToken, PhotoRef } from "@/fieldkit/types";

/**
 * Eyedropper for one reference photo. A failed read leaves manual colour entry alone.
 */
export function ColorSample({
  photo,
  onApply,
  onClose,
}: {
  photo: PhotoRef;
  onApply: (face: "fresh" | "weathered", token: ColorToken) => void;
  onClose: () => void;
}) {
  const [token, setToken] = useState<ColorToken | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function pick(event: PointerEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    const rect = image.getBoundingClientRect();
    const natural = { width: image.naturalWidth, height: image.naturalHeight };
    const spot = containPoint(
      { width: rect.width, height: rect.height },
      natural,
      { x: event.clientX - rect.left, y: event.clientY - rect.top },
    );
    if (!spot || natural.width < 1 || natural.height < 1) return;
    const scale = Math.min(rect.width / natural.width, rect.height / natural.height);
    const drawnW = natural.width * scale;
    const drawnH = natural.height * scale;
    const offsetX = (rect.width - drawnW) / 2;
    const offsetY = (rect.height - drawnH) / 2;
    setPoint({
      x: (offsetX + spot.x * drawnW) / rect.width,
      y: (offsetY + spot.y * drawnH) / rect.height,
    });
    const sampled = sampleImageAt(image, spot.x, spot.y);
    if (!sampled) {
      setToken(null);
      setMessage("This photo could not be sampled. Choose the colour by hand.");
      return;
    }
    setToken(sampled);
    setMessage(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <img
          src={photo.uri}
          alt="Reference photo. Tap a spot to sample its colour."
          draggable={false}
          onPointerDown={pick}
          className="aspect-[4/3] w-full rounded-2xl bg-surface object-contain"
        />
        {point ? (
          <span
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
            style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
          />
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-muted" aria-live="polite">
        {message ?? (token ? COLOR_LABEL[token] : "Tap a spot on the photo.")}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!token}
          onClick={() => token && onApply("fresh", token)}
          className="min-h-11 flex-1 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary disabled:opacity-60"
        >
          Fresh face
        </button>
        <button
          type="button"
          disabled={!token}
          onClick={() => token && onApply("weathered", token)}
          className="min-h-11 flex-1 rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg disabled:opacity-60"
        >
          Weathered face
        </button>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="min-h-11 rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg"
      >
        Close
      </button>
    </div>
  );
}
