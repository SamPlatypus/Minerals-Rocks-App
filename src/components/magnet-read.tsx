import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import {
  BASELINE_WINDOW_MS,
  classifyMagneticWindows,
  collectMagneticWindow,
  createBrowserMagnetometer,
  SPECIMEN_WINDOW_MS,
  type MagneticVector,
} from "@/fieldkit/magnetometer";
import { MAGNETIC_LABEL } from "@/fieldkit/labels";
import type { MagneticResponse } from "@/fieldkit/types";

type Phase = "idle" | "baseline" | "ready" | "sample" | "noisy" | "unavailable" | "done";

/**
 * Minimum trigger for a magnetometer sample. The result is written into the
 * same Observation field the chips already set. Manual choice still wins if
 * the sensor is missing or the user overrides it.
 */
export function MagnetRead({
  value,
  onReading,
}: {
  value: MagneticResponse | undefined;
  onReading: (response: MagneticResponse) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [detail, setDetail] = useState<string | null>(null);
  const baselineRef = useRef<MagneticVector[]>([]);
  const committedRef = useRef<MagneticResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (phase === "done" && value !== committedRef.current) {
      setPhase("idle");
      setDetail(null);
    }
  }, [phase, value]);

  async function begin() {
    abortRef.current?.abort();
    const port = createBrowserMagnetometer();
    if (!port.available()) {
      setPhase("unavailable");
      setDetail("No magnetometer on this device. Use Leaps, tugs, or no pull.");
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("baseline");
    setDetail("Hold the phone still, with the rock away from it.");
    try {
      const baseline = await collectMagneticWindow(port, BASELINE_WINDOW_MS, controller.signal);
      if (controller.signal.aborted) return;
      const verdict = classifyMagneticWindows(baseline, baseline);
      if (!verdict.ok) {
        failWindow(verdict.reason);
        return;
      }
      baselineRef.current = baseline;
      setPhase("ready");
      setDetail("Touch the rock to the top of the phone, then take the reading.");
    } catch (error) {
      if (isAbort(error)) return;
      setPhase("unavailable");
      setDetail("No magnetometer on this device. Use Leaps, tugs, or no pull.");
    }
  }

  async function sampleNow() {
    const port = createBrowserMagnetometer();
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    setPhase("sample");
    setDetail("Keep the rock against the phone.");
    try {
      const sample = await collectMagneticWindow(port, SPECIMEN_WINDOW_MS, controller.signal);
      if (controller.signal.aborted) return;
      const verdict = classifyMagneticWindows(baselineRef.current, sample);
      if (!verdict.ok) {
        failWindow(verdict.reason);
        return;
      }
      committedRef.current = verdict.reading.response;
      onReading(verdict.reading.response);
      setPhase("done");
      setDetail(
        `${MAGNETIC_LABEL[verdict.reading.response]} · ${Math.round(verdict.reading.deviationUt)} µT above the background`,
      );
    } catch (error) {
      if (isAbort(error)) return;
      setPhase("unavailable");
      setDetail("No magnetometer on this device. Use Leaps, tugs, or no pull.");
    }
  }

  function failWindow(reason: "empty" | "noisy") {
    if (reason === "noisy") {
      setPhase("noisy");
      setDetail("That reading jumped around. Hold still and try again.");
      return;
    }
    setPhase("unavailable");
    setDetail("No magnetometer on this device. Use Leaps, tugs, or no pull.");
  }

  const busy = phase === "baseline" || phase === "sample";
  const label =
    phase === "baseline"
      ? "Reading the background…"
      : phase === "ready"
        ? "Take reading"
        : phase === "sample"
          ? "Hold it there…"
          : "Read with the phone";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={phase === "ready" ? () => void sampleNow() : () => void begin()}
        disabled={busy}
        className={clsx(
          "flex min-h-11 w-full items-center justify-center rounded-2xl border px-3 text-sm font-medium transition-colors duration-200 disabled:opacity-60",
          phase === "ready"
            ? "border-primary-deep bg-primary-deep text-on-primary"
            : "border-line bg-surface text-fg",
        )}
      >
        {label}
      </button>
      {detail ? (
        <p className="text-sm leading-relaxed text-muted" aria-live="polite">
          {detail}
        </p>
      ) : null}
    </div>
  );
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
