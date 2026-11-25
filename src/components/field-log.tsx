import { useEffect, useState } from "react";
import { createBrowserLog, rememberObservation, type FieldLogEntry, type FieldLogSummary } from "@/fieldkit/log";
import { COLOR_LABEL, MAGNETIC_LABEL, STREAK_LABEL } from "@/fieldkit/labels";
import type { Observation } from "@/fieldkit/types";

const fieldLog = createBrowserLog();

/**
 * Save and reopen observations already on this device.
 * A storage failure is a message. Identification is left running.
 */
export function FieldLogPanel({
  observation,
  notes,
  onNotes,
  onOpen,
}: {
  observation: Observation;
  notes: string;
  onNotes: (notes: string) => void;
  onOpen: (entry: FieldLogEntry) => void;
}) {
  const [entries, setEntries] = useState<FieldLogSummary[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  async function refresh() {
    try {
      setEntries(await fieldLog.list());
    } catch {
      setMessage("The field log could not be read. Identification still works.");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function save() {
    if (busy) return;
    setBusy(true);
    const saved = await rememberObservation(fieldLog, observation, notes);
    if (!saved) {
      setMessage("The field log could not be saved. Identification still works.");
      setBusy(false);
      return;
    }
    try {
      setEntries(await fieldLog.list());
      setMessage("Saved on this device.");
    } catch {
      setMessage("Saved, but the list could not be refreshed.");
    }
    setBusy(false);
  }

  async function open(id: string) {
    try {
      const entry = await fieldLog.read(id);
      if (!entry) {
        setMessage("That entry is no longer on this device.");
        await refresh();
        return;
      }
      onOpen(entry);
      setMessage(null);
    } catch {
      setMessage("That entry could not be opened. Identification still works.");
    }
  }

  async function remove(id: string) {
    try {
      await fieldLog.remove(id);
      setPendingDelete(null);
      await refresh();
    } catch {
      setMessage("That entry could not be deleted. Identification still works.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-2">
        <span className="text-sm text-muted">Notes</span>
        <textarea
          value={notes}
          maxLength={400}
          rows={3}
          onChange={(event) => onNotes(event.target.value)}
          placeholder="Optional. Creek bank, north side."
          className="min-h-11 w-full resize-y rounded-2xl border border-line bg-surface px-3 py-2 text-sm text-fg"
        />
      </label>
      <button
        type="button"
        onClick={() => void save()}
        disabled={busy}
        className="min-h-11 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save to field log"}
      </button>
      {message ? (
        <p className="text-sm leading-relaxed text-muted" aria-live="polite">
          {message}
        </p>
      ) : null}
      {entries.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted">Nothing saved yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-2xl border border-line bg-surface px-3 py-3">
              <p className="text-sm text-fg">{formatSaved(entry.savedAt)}</p>
              <p className="mt-1 text-sm leading-relaxed break-words text-muted">{summaryLine(entry)}</p>
              {entry.notes ? (
                <p className="mt-1 text-sm leading-relaxed break-words text-fg">{entry.notes}</p>
              ) : null}
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => void open(entry.id)}
                  className="min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg"
                >
                  Open
                </button>
                {pendingDelete === entry.id ? (
                  <button
                    type="button"
                    onClick={() => void remove(entry.id)}
                    className="min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg"
                  >
                    Confirm delete
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDelete(entry.id)}
                    className="min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg"
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function summaryLine(entry: FieldLogSummary): string {
  const parts: string[] = [];
  if (entry.magnetic) parts.push(MAGNETIC_LABEL[entry.magnetic]);
  if (entry.streak) parts.push(`${STREAK_LABEL[entry.streak]} streak`);
  if (entry.colorFresh) parts.push(COLOR_LABEL[entry.colorFresh]);
  else if (entry.color) parts.push(COLOR_LABEL[entry.color]);
  if (entry.colorWeathered && entry.colorWeathered !== entry.colorFresh) {
    parts.push(`Weathered face · ${COLOR_LABEL[entry.colorWeathered]}`);
  }
  if (entry.region) parts.push(entry.region);
  if (entry.photoCount === 1) parts.push("1 photo");
  else if (entry.photoCount > 1) parts.push(`${entry.photoCount} photos`);
  return parts.join(" · ") || "No tests recorded";
}

function formatSaved(savedAt: number): string {
  return new Date(savedAt).toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
