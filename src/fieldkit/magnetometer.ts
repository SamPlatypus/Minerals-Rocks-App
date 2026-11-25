import type { MagneticResponse } from "./types.ts";

/**
 * Magnetometer mapping — Pass 3.
 *
 * The Android sensor is TYPE_MAGNETIC_FIELD. It reports a vector in
 * microteslas. The browser Magnetometer API is the same vector in the same
 * units, and this module speaks only that. No location, camera, or network
 * permission is involved. TYPE_MAGNETIC_FIELD needs none.
 *
 * A reading is two short windows, not a live stream:
 *   1. Baseline — phone held still, specimen away (~0.7 s).
 *   2. Specimen — rock touching the top of the phone, held still (~0.7 s).
 * Each window is averaged. If the magnitude swings more than the noise limit
 * inside a window, the sample is thrown out and nothing is written.
 *
 * Turning the phone changes the vector and not the magnitude, so the map
 * uses magnitude only. Earth's field is about 25–65 µT. Deviation is the
 * absolute difference of the two averaged magnitudes:
 *   under 12 µT   None      ordinary noise, walking, a small tilt
 *   12 up to 65   Weakly    a noticeable tug
 *   65 µT and up  Strongly  a clear leap
 * Those three words are the Observation values the engine already filters on.
 * The kit shows them as Leaps, tugs, and no pull. The thresholds above are
 * not a score, and a missing sensor leaves the manual chips in charge.
 */

export interface MagneticVector {
  x: number;
  y: number;
  z: number;
}

export interface MagnetometerPort {
  available(): boolean;
  /**
   * Start delivering samples. `onError` means the sensor stopped or was
   * refused. The returned function stops the sensor.
   */
  listen(onReading: (vector: MagneticVector) => void, onError?: () => void): () => void;
}

export interface ClassifiedReading {
  response: MagneticResponse;
  /** Absolute change in field magnitude, microteslas. */
  deviationUt: number;
  baselineUt: number;
  sampleUt: number;
}

/** Half-second-plus windows. Long enough to average, short enough to hold still. */
export const BASELINE_WINDOW_MS = 700;
export const SPECIMEN_WINDOW_MS = 700;

/** Below this many samples the window is treated as a silent sensor. */
export const MIN_SAMPLES = 4;

/**
 * Maximum peak-to-peak magnitude inside one window.
 * A larger swing means the rock, or the phone, was still moving.
 */
export const NOISE_LIMIT_UT = 40;

/** Inclusive lower bounds. 12 is Weakly, 65 is Strongly. */
export const WEAK_DEVIATION_UT = 12;
export const STRONG_DEVIATION_UT = 65;

export function magnitudeUt(vector: MagneticVector): number {
  return Math.hypot(vector.x, vector.y, vector.z);
}

export function mapMagneticDeviation(deviationUt: number): MagneticResponse {
  if (!Number.isFinite(deviationUt)) return "None";
  const deviation = Math.abs(deviationUt);
  if (deviation >= STRONG_DEVIATION_UT) return "Strongly";
  if (deviation >= WEAK_DEVIATION_UT) return "Weakly";
  return "None";
}

export function classifyMagneticWindows(
  baseline: readonly MagneticVector[],
  sample: readonly MagneticVector[],
): { ok: true; reading: ClassifiedReading } | { ok: false; reason: "empty" | "noisy" } {
  const baselineProblem = windowProblem(baseline);
  const sampleProblem = windowProblem(sample);
  const problem = baselineProblem ?? sampleProblem;
  if (problem) return { ok: false, reason: problem };
  const baselineUt = meanMagnitude(baseline);
  const sampleUt = meanMagnitude(sample);
  const deviationUt = Math.abs(sampleUt - baselineUt);
  return {
    ok: true,
    reading: {
      response: mapMagneticDeviation(deviationUt),
      deviationUt,
      baselineUt,
      sampleUt,
    },
  };
}

export function collectMagneticWindow(
  port: MagnetometerPort,
  durationMs: number,
  signal?: AbortSignal,
): Promise<MagneticVector[]> {
  if (signal?.aborted) return Promise.reject(abortError());
  if (!port.available()) return Promise.reject(new Error("unavailable"));

  return new Promise((resolve, reject) => {
    const samples: MagneticVector[] = [];
    let settled = false;
    let stop = () => {};
    const close = () => {
      signal?.removeEventListener("abort", onAbort);
      stop();
    };
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      close();
      fn();
    };
    const onAbort = () => finish(() => reject(abortError()));
    const timer = setTimeout(() => finish(() => resolve(samples)), durationMs);
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      stop = port.listen(
        (vector) => {
          if (!finiteVector(vector)) return;
          samples.push(vector);
        },
        () => finish(() => reject(new Error("unavailable"))),
      );
    } catch {
      finish(() => reject(new Error("unavailable")));
    }
  });
}

interface MagnetometerSensor {
  x: number | null;
  y: number | null;
  z: number | null;
  start(): void;
  stop(): void;
  addEventListener(type: "reading" | "error", listener: () => void): void;
  removeEventListener(type: "reading" | "error", listener: () => void): void;
}

type MagnetometerConstructor = new (options: { frequency: number }) => MagnetometerSensor;

/**
 * Live device sensor. Returns an unavailable port when the runtime has no
 * Magnetometer, including a non-secure page or a browser that never shipped it.
 */
export function createBrowserMagnetometer(): MagnetometerPort {
  const Ctor = readMagnetometerConstructor();
  return {
    available() {
      return Ctor != null;
    },
    listen(onReading, onError) {
      if (!Ctor) return () => {};
      let sensor: MagnetometerSensor;
      try {
        sensor = new Ctor({ frequency: 20 });
      } catch {
        onError?.();
        return () => {};
      }
      const onReadingEvent = () => {
        if (sensor.x == null || sensor.y == null || sensor.z == null) return;
        onReading({ x: sensor.x, y: sensor.y, z: sensor.z });
      };
      const onSensorError = () => {
        try {
          sensor.stop();
        } catch {
          /* already stopped */
        }
        onError?.();
      };
      sensor.addEventListener("reading", onReadingEvent);
      sensor.addEventListener("error", onSensorError);
      try {
        sensor.start();
      } catch {
        sensor.removeEventListener("reading", onReadingEvent);
        sensor.removeEventListener("error", onSensorError);
        onError?.();
        return () => {};
      }
      return () => {
        sensor.removeEventListener("reading", onReadingEvent);
        sensor.removeEventListener("error", onSensorError);
        try {
          sensor.stop();
        } catch {
          /* already stopped */
        }
      };
    },
  };
}

function readMagnetometerConstructor(): MagnetometerConstructor | null {
  const host = globalThis as unknown as { Magnetometer?: MagnetometerConstructor };
  return typeof host.Magnetometer === "function" ? host.Magnetometer : null;
}

function windowProblem(samples: readonly MagneticVector[]): "empty" | "noisy" | null {
  if (samples.length < MIN_SAMPLES) return "empty";
  if (magnitudeSpread(samples) > NOISE_LIMIT_UT) return "noisy";
  return null;
}

function meanMagnitude(samples: readonly MagneticVector[]): number {
  const total = samples.reduce((sum, vector) => sum + magnitudeUt(vector), 0);
  return total / samples.length;
}

function magnitudeSpread(samples: readonly MagneticVector[]): number {
  const magnitudes = samples.map(magnitudeUt);
  return Math.max(...magnitudes) - Math.min(...magnitudes);
}

function finiteVector(vector: MagneticVector): boolean {
  return Number.isFinite(vector.x) && Number.isFinite(vector.y) && Number.isFinite(vector.z);
}

function abortError(): Error {
  return new DOMException("The magnetometer sample was cancelled.", "AbortError");
}
