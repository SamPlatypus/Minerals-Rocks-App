import type { Observation, PhotoRef } from "./types.ts";
import {
  AUSTRALIAN_REGIONS,
  CLEAVAGE_CLASSES,
  COLOR_TOKENS,
  CRYSTAL_HABITS,
  DENSITY_CLASSES,
  FRACTURE_CLASSES,
  HARDNESS_BRACKETS,
  LUSTER_TOKENS,
  MAGNETIC_RESPONSES,
  PHOTO_LIGHTS,
  STREAK_TOKENS,
} from "./types.ts";

/**
 * Local field log — Pass 6.
 *
 * A saved entry is the observation the engine already scored, plus the time
 * and an optional note. Photos are copied in as data URLs so they outlive
 * the session. IndexedDB is the on-device store. Nothing leaves the device.
 * A failed write returns null and leaves identification alone.
 */

const DB_NAME = "fieldkit-log";
const STORE = "entries";
const NOTES_LIMIT = 400;

export interface FieldLogEntry {
  id: string;
  savedAt: number;
  notes: string;
  observation: Observation;
}

export interface FieldLogSummary {
  id: string;
  savedAt: number;
  notes: string;
  photoCount: number;
  magnetic?: Observation["magnetic"];
  streak?: Observation["streak"];
  region?: Observation["region"];
  color?: Observation["color"];
  colorFresh?: Observation["colorFresh"];
  colorWeathered?: Observation["colorWeathered"];
}

export interface FieldLog {
  list(): Promise<FieldLogSummary[]>;
  read(id: string): Promise<FieldLogEntry | null>;
  save(observation: Observation, notes: string, savedAt?: number): Promise<FieldLogEntry>;
  remove(id: string): Promise<void>;
}

export function createEntry(
  observation: Observation,
  notes: string,
  savedAt = Date.now(),
  id = newId(),
): FieldLogEntry {
  return {
    id,
    savedAt,
    notes: cleanNotes(notes),
    observation: copyObservation(observation),
  };
}

/** Drops a record that is not a field entry. Bad photos are skipped, not fatal. */
export function parseEntry(value: unknown): FieldLogEntry | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id.trim() : "";
  if (id.length < 1 || id.length > 80) return null;
  const savedAt = record.savedAt;
  if (typeof savedAt !== "number" || !Number.isFinite(savedAt)) return null;
  if (!record.observation || typeof record.observation !== "object") return null;
  return {
    id,
    savedAt,
    notes: cleanNotes(typeof record.notes === "string" ? record.notes : ""),
    observation: parseObservation(record.observation as Record<string, unknown>),
  };
}

export function summarize(entry: FieldLogEntry): FieldLogSummary {
  return {
    id: entry.id,
    savedAt: entry.savedAt,
    notes: entry.notes,
    photoCount: entry.observation.photos?.length ?? 0,
    magnetic: entry.observation.magnetic,
    streak: entry.observation.streak,
    region: entry.observation.region,
    color: entry.observation.color,
    colorFresh: entry.observation.colorFresh,
    colorWeathered: entry.observation.colorWeathered,
  };
}

/** Null when the store throws. The caller keeps identifying. */
export async function rememberObservation(
  log: FieldLog,
  observation: Observation,
  notes: string,
): Promise<FieldLogEntry | null> {
  try {
    return await log.save(observation, notes);
  } catch {
    return null;
  }
}

export function createMemoryLog(): FieldLog {
  const rows = new Map<string, FieldLogEntry>();
  return {
    async list() {
      return [...rows.values()]
        .sort((a, b) => b.savedAt - a.savedAt || a.id.localeCompare(b.id))
        .map(summarize);
    },
    async read(id) {
      const row = rows.get(id);
      return row ? parseEntry(row) : null;
    },
    async save(observation, notes, savedAt) {
      const entry = parseEntry(createEntry(observation, notes, savedAt));
      if (!entry) throw new Error("field log");
      rows.set(entry.id, entry);
      return entry;
    },
    async remove(id) {
      rows.delete(id);
    },
  };
}

export function createBrowserLog(): FieldLog {
  return {
    async list() {
      const db = await openDb();
      try {
        const rows = await getAll(db);
        return rows
          .flatMap((row) => {
            const entry = parseEntry(row);
            return entry ? [summarize(entry)] : [];
          })
          .sort((a, b) => b.savedAt - a.savedAt || a.id.localeCompare(b.id));
      } finally {
        db.close();
      }
    },
    async read(id) {
      const db = await openDb();
      try {
        const row = await getOne(db, id);
        return parseEntry(row);
      } finally {
        db.close();
      }
    },
    async save(observation, notes, savedAt) {
      const entry = parseEntry(createEntry(observation, notes, savedAt));
      if (!entry) throw new Error("field log");
      const db = await openDb();
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(entry);
        await transactionDone(tx);
        return entry;
      } finally {
        db.close();
      }
    },
    async remove(id) {
      const db = await openDb();
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(id);
        await transactionDone(tx);
      } finally {
        db.close();
      }
    },
  };
}

function copyObservation(observation: Observation): Observation {
  const photos = observation.photos?.map((photo) => ({ ...photo }));
  return {
    ...observation,
    photos: photos && photos.length > 0 ? photos : undefined,
  };
}

function parseObservation(record: Record<string, unknown>): Observation {
  const hardnessMin = oneNumber(record.hardnessMin);
  const hardnessMax = oneNumber(record.hardnessMax);
  return {
    magnetic: oneOf(record.magnetic, MAGNETIC_RESPONSES),
    hardnessMin,
    hardnessMax,
    hardnessBracket:
      hardnessMin == null && hardnessMax == null
        ? oneOf(record.hardnessBracket, HARDNESS_BRACKETS)
        : undefined,
    streak: oneOf(record.streak, STREAK_TOKENS),
    luster: oneOf(record.luster, LUSTER_TOKENS),
    cleavage: oneOf(record.cleavage, CLEAVAGE_CLASSES),
    fracture: oneOf(record.fracture, FRACTURE_CLASSES),
    densityClass: oneOf(record.densityClass, DENSITY_CLASSES),
    color: oneOf(record.color, COLOR_TOKENS),
    colorFresh: oneOf(record.colorFresh, COLOR_TOKENS),
    colorWeathered: oneOf(record.colorWeathered, COLOR_TOKENS),
    weathered: record.weathered === true ? true : undefined,
    habit: oneOf(record.habit, CRYSTAL_HABITS),
    region: oneOf(record.region, AUSTRALIAN_REGIONS),
    isRock: record.isRock === true ? true : record.isRock === false ? false : undefined,
    photos: parsePhotos(record.photos),
  };
}

function parsePhotos(value: unknown): readonly PhotoRef[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const photos: PhotoRef[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const photo = item as Record<string, unknown>;
    const id = typeof photo.id === "string" ? photo.id.trim() : "";
    const uri = typeof photo.uri === "string" ? photo.uri : "";
    const light = oneOf(photo.light, PHOTO_LIGHTS);
    const takenAt = photo.takenAt;
    if (id.length < 1 || id.length > 80) continue;
    if (!uri.startsWith("data:image/") || uri.length > 8_000_000) continue;
    if (!light) continue;
    if (typeof takenAt !== "number" || !Number.isFinite(takenAt)) continue;
    photos.push({ id, uri, light, takenAt });
  }
  return photos.length > 0 ? photos : undefined;
}

function cleanNotes(notes: string): string {
  return notes.trim().slice(0, NOTES_LIMIT);
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

function oneNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 10
    ? value
    : undefined;
}

function newId(): string {
  const random = globalThis.crypto?.randomUUID?.();
  if (random) return random;
  return `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("field log"));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("field log"));
  });
}

function getAll(db: IDBDatabase): Promise<unknown[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).getAll();
    request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
    request.onerror = () => reject(request.error ?? new Error("field log"));
  });
}

function getOne(db: IDBDatabase, id: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("field log"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("field log"));
    tx.onabort = () => reject(tx.error ?? new Error("field log"));
  });
}
