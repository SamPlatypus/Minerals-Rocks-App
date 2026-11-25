import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ColorSample } from "@/components/color-sample";
import { CrystalForm } from "@/components/crystal-form";
import { FieldLogPanel } from "@/components/field-log";
import { MagnetRead } from "@/components/magnet-read";
import { PhotoCapture } from "@/components/photo-capture";
import { clsx } from "clsx";
import { createChemistryBridge, crystalSystemFrom, formulaFrom, structureFrom } from "@/fieldkit/chemistry";
import { observationHasEvidence, openingTest } from "@/fieldkit/engine";
import {
  COLOR_LABEL,
  DENSITY_LABEL,
  formatMohs,
  HARDNESS_PRESETS,
  LUSTER_LABEL,
  MAGNETIC_LABEL,
  MOHS_STEPS,
  REGION_ORDER,
  STREAK_LABEL,
} from "@/fieldkit/labels";
import type { FieldLogEntry } from "@/fieldkit/log";
import { MineralRepository } from "@/fieldkit/repository";
import type {
  AustralianRegion,
  CleavageClass,
  ColorToken,
  CrystalHabit,
  DensityClass,
  FractureClass,
  HardnessBracket,
  Luster,
  MagneticResponse,
  MatchResult,
  Mineral,
  Observation,
  PhotoRef,
  Streak,
} from "@/fieldkit/types";
import {
  CLEAVAGE_CLASSES,
  COLOR_TOKENS,
  CRYSTAL_HABITS,
  DENSITY_CLASSES,
  FRACTURE_CLASSES,
  HARDNESS_BRACKETS,
  LUSTER_TOKENS,
  MAGNETIC_RESPONSES,
  STREAK_TOKENS,
} from "@/fieldkit/types";

const repository = MineralRepository.loadEmbedded();
const engine = repository.createEngine();
const chemistry = createChemistryBridge(repository);
const STORAGE_KEY = "fieldkit.bench.v1";

type Kind = "any" | "mineral" | "rock";
type Mode = "identify" | "catalog";

interface BenchState {
  region?: AustralianRegion;
  magnetic?: MagneticResponse;
  hardnessMin?: number;
  hardnessMax?: number;
  /** Kept when a saved entry had a bracket and no numeric bound. */
  hardnessBracket?: HardnessBracket;
  streak?: Streak;
  luster?: Luster;
  cleavage?: CleavageClass;
  fracture?: FractureClass;
  habit?: CrystalHabit;
  densityClass?: DensityClass;
  color?: ColorToken;
  /** Set from a photo sample. Clears when a colour chip is used instead. */
  colorFresh?: ColorToken;
  colorWeathered?: ColorToken;
  weathered: boolean;
  kind: Kind;
  mode: Mode;
  query: string;
  notes: string;
}

const INITIAL: BenchState = {
  weathered: false,
  kind: "any",
  mode: "identify",
  query: "",
  notes: "",
};

const EXAMPLES: readonly { label: string; patch: Partial<BenchState> }[] = [
  {
    label: "Leaps to a magnet",
    patch: {
      magnetic: "Strongly",
      streak: "black",
      densityClass: "Very heavy",
      color: "black",
      luster: "metallic",
      kind: "mineral",
    },
  },
  {
    label: "Red streak, no pull",
    patch: {
      magnetic: "None",
      streak: "red-brown",
      densityClass: "Very heavy",
      color: "grey",
      luster: "metallic",
      kind: "mineral",
    },
  },
  {
    label: "Fingernail, light",
    patch: {
      hardnessMin: 1,
      hardnessMax: 2.5,
      densityClass: "Light",
      color: "white",
      streak: "white",
      luster: "pearly",
      kind: "mineral",
    },
  },
  {
    label: "Harder than quartz",
    patch: {
      hardnessMin: 7,
      hardnessMax: 10,
      luster: "vitreous",
      color: "colorless",
      streak: "white",
      magnetic: "None",
      kind: "mineral",
    },
  },
];

function toObservation(state: BenchState): Observation {
  const sampled = state.colorFresh != null || state.colorWeathered != null;
  return {
    region: state.region,
    magnetic: state.magnetic,
    hardnessMin: state.hardnessMin,
    hardnessMax: state.hardnessMax,
    hardnessBracket:
      state.hardnessMin == null && state.hardnessMax == null ? state.hardnessBracket : undefined,
    streak: state.streak,
    luster: state.luster,
    cleavage: state.cleavage,
    fracture: state.fracture,
    habit: state.habit,
    densityClass: state.densityClass,
    color: sampled ? undefined : state.color,
    colorFresh: state.colorFresh,
    colorWeathered: state.colorWeathered,
    weathered: sampled ? undefined : state.weathered ? true : undefined,
    isRock: state.kind === "any" ? undefined : state.kind === "rock",
  };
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

function readStored(): BenchState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return INITIAL;
    const record = data as Record<string, unknown>;
    const kind = oneOf(record.kind, ["any", "mineral", "rock"] as const) ?? "any";
    const mode = oneOf(record.mode, ["identify", "catalog"] as const) ?? "identify";
    return {
      region: oneOf(record.region, REGION_ORDER),
      magnetic: oneOf(record.magnetic, MAGNETIC_RESPONSES),
      hardnessMin: oneNumber(record.hardnessMin),
      hardnessMax: oneNumber(record.hardnessMax),
      hardnessBracket: oneOf(record.hardnessBracket, HARDNESS_BRACKETS),
      streak: oneOf(record.streak, STREAK_TOKENS),
      luster: oneOf(record.luster, LUSTER_TOKENS),
      cleavage: oneOf(record.cleavage, CLEAVAGE_CLASSES),
      fracture: oneOf(record.fracture, FRACTURE_CLASSES),
      habit: oneOf(record.habit, CRYSTAL_HABITS),
      densityClass: oneOf(record.densityClass, DENSITY_CLASSES),
      color: oneOf(record.color, COLOR_TOKENS),
      colorFresh: oneOf(record.colorFresh, COLOR_TOKENS),
      colorWeathered: oneOf(record.colorWeathered, COLOR_TOKENS),
      weathered: record.weathered === true,
      kind,
      mode,
      query: typeof record.query === "string" ? record.query.slice(0, 80) : "",
      notes: typeof record.notes === "string" ? record.notes.slice(0, 400) : "",
    };
  } catch {
    return INITIAL;
  }
}

function band(score: number): string {
  if (score >= 75) return "Strong";
  if (score >= 50) return "Fair";
  return "Open";
}

export function FieldBench() {
  const [state, setState] = useState<BenchState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<readonly PhotoRef[]>([]);
  const [photoEpoch, setPhotoEpoch] = useState(0);
  const [samplePhotoId, setSamplePhotoId] = useState<string | null>(null);
  const matchesRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setState(readStored());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // A full disk must not stop identification.
    }
  }, [state, hydrated]);

  const observation = useMemo(() => {
    const base = toObservation(state);
    return photos.length > 0 ? { ...base, photos } : base;
  }, [state, photos]);
  const evidence = observationHasEvidence(observation);
  const report = useMemo(
    () => (evidence ? engine.report(observation) : null),
    [evidence, observation],
  );

  const catalog = useMemo(() => {
    const query = state.query.trim().toLowerCase();
    const rows = repository.all().filter((mineral) => {
      if (!query) return true;
      const hay = [
        mineral.name,
        mineral.formula,
        mineral.id,
        mineral.confirmNote,
        mineral.crystalSystem,
        ...mineral.associations,
        ...mineral.australianRegions,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });
    return [...rows].sort((a, b) => Number(a.isRock) - Number(b.isRock) || a.name.localeCompare(b.name));
  }, [state.query]);

  const activePreset = HARDNESS_PRESETS.find(
    (preset) => preset.min === state.hardnessMin && preset.max === state.hardnessMax,
  )?.id;

  function patch(partial: Partial<BenchState>) {
    setState((current) => ({ ...current, ...partial }));
  }

  function applyExample(patchValue: Partial<BenchState>) {
    setState((current) => ({
      ...INITIAL,
      mode: current.mode,
      query: current.query,
      ...patchValue,
    }));
    setOpenId(null);
    setPhotos([]);
    setPhotoEpoch((epoch) => epoch + 1);
    setSamplePhotoId(null);
    requestAnimationFrame(() => {
      const node = matchesRef.current;
      if (!node) return;
      if (node.getBoundingClientRect().top < window.innerHeight * 0.7) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }

  function reset() {
    setState((current) => ({ ...INITIAL, mode: current.mode }));
    setOpenId(null);
    setPhotos([]);
    setPhotoEpoch((epoch) => epoch + 1);
    setSamplePhotoId(null);
  }

  function applySample(face: "fresh" | "weathered", token: ColorToken) {
    if (face === "fresh") patch({ colorFresh: token, color: token, weathered: false });
    else patch({ colorWeathered: token, color: token, weathered: true });
  }

  function openEntry(entry: FieldLogEntry) {
    const observed = entry.observation;
    const sampled = observed.colorFresh != null || observed.colorWeathered != null;
    setState((current) => ({
      ...INITIAL,
      mode: current.mode,
      query: current.query,
      notes: entry.notes,
      region: observed.region,
      magnetic: observed.magnetic,
      hardnessMin: observed.hardnessMin,
      hardnessMax: observed.hardnessMax,
      hardnessBracket:
        observed.hardnessMin == null && observed.hardnessMax == null
          ? observed.hardnessBracket
          : undefined,
      streak: observed.streak,
      luster: observed.luster,
      cleavage: observed.cleavage,
      fracture: observed.fracture,
      habit: observed.habit,
      densityClass: observed.densityClass,
      color: sampled ? (observed.colorFresh ?? observed.colorWeathered) : observed.color,
      colorFresh: observed.colorFresh,
      colorWeathered: observed.colorWeathered,
      weathered: sampled ? false : observed.weathered === true,
      kind: observed.isRock == null ? "any" : observed.isRock ? "rock" : "mineral",
    }));
    setPhotos(observed.photos?.map((item) => ({ ...item })) ?? []);
    setPhotoEpoch((epoch) => epoch + 1);
    setSamplePhotoId(null);
    setOpenId(null);
    requestAnimationFrame(() => {
      const node = matchesRef.current;
      if (!node) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }

  const leading = report?.matches[0];
  const samplePhoto = photos.find((photo) => photo.id === samplePhotoId) ?? null;

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-10 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-widest text-primary uppercase">Offline</p>
            <h1 className="font-display text-3xl leading-none text-fg">Field Kit</h1>
          </div>
          <div className="flex shrink-0 rounded-full border border-line p-1">
            <ModeButton
              pressed={state.mode === "identify"}
              onClick={() => patch({ mode: "identify" })}
            >
              Identify
            </ModeButton>
            <ModeButton
              pressed={state.mode === "catalog"}
              onClick={() => patch({ mode: "catalog" })}
            >
              Catalog
            </ModeButton>
          </div>
        </div>
        {leading ? (
          <p className="border-t border-line px-4 py-2 text-sm text-fg lg:hidden">
            Leading · {leading.mineral.name}
            <span className="text-primary tabular-nums"> · {leading.score}</span>
          </p>
        ) : null}
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 pb-24">
        {state.mode === "identify" ? (
          <>
            <section className="flex flex-col gap-3">
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-display text-xl text-fg">Tests</h2>
                <button
                  type="button"
                  onClick={reset}
                  className="min-h-11 px-2 text-sm font-medium text-primary"
                >
                  Reset
                </button>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-muted">
                {leading
                  ? `Leading match is ${leading.mineral.name}.`
                  : evidence
                    ? "Nothing in the kit survives those filters."
                    : "Enter what you can see and scratch. Empty tests are ignored."}
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {EXAMPLES.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => applyExample(example.patch)}
                    className="min-h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-sm font-medium text-fg"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </section>

            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
              <form
                className="flex flex-col gap-8"
                onSubmit={(event) => event.preventDefault()}
              >
                <Section title="Place" hint="A match here is only a bonus, never a penalty.">
                  <div className="flex flex-wrap gap-2">
                    {REGION_ORDER.map((region) => (
                      <Chip
                        key={region}
                        pressed={state.region === region}
                        onClick={() =>
                          patch({ region: state.region === region ? undefined : region })
                        }
                      >
                        {region}
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Section title="Kind">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["any", "Either"],
                        ["mineral", "Mineral"],
                        ["rock", "Rock"],
                      ] as const
                    ).map(([kind, label]) => (
                      <Chip key={kind} pressed={state.kind === kind} onClick={() => patch({ kind })}>
                        {label}
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Section title="Magnet" hint="A fridge magnet is enough. Leaps, tugs, or no pull — or read it with the phone.">
                  <div className="flex flex-wrap gap-2">
                    {MAGNETIC_RESPONSES.map((value) => (
                      <Chip
                        key={value}
                        pressed={state.magnetic === value}
                        onClick={() =>
                          patch({ magnetic: state.magnetic === value ? undefined : value })
                        }
                      >
                        {MAGNETIC_LABEL[value]}
                      </Chip>
                    ))}
                  </div>
                  <MagnetRead
                    value={state.magnetic}
                    onReading={(magnetic) => patch({ magnetic })}
                  />
                </Section>

                <Section
                  title="Hardness"
                  hint="Fingernail about 2.5, a knife about 5.5, quartz 7."
                >
                  <div className="flex flex-col gap-2">
                    {HARDNESS_PRESETS.map((preset) => {
                      const selected = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            patch(
                              selected
                                ? {
                                    hardnessMin: undefined,
                                    hardnessMax: undefined,
                                    hardnessBracket: undefined,
                                  }
                                : {
                                    hardnessMin: preset.min,
                                    hardnessMax: preset.max,
                                    hardnessBracket: undefined,
                                  },
                            )
                          }
                          className={clsx(
                            "flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border px-3 text-left text-sm transition-colors duration-200",
                            selected
                              ? "border-primary-deep bg-primary-deep text-on-primary"
                              : "border-line bg-surface text-fg",
                          )}
                        >
                          <span>{preset.label}</span>
                          <span
                            className={clsx(
                              "shrink-0 tabular-nums",
                              selected ? "text-on-primary" : "text-muted",
                            )}
                          >
                            {preset.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <BoundSelect
                      label="Mohs at least"
                      value={state.hardnessMin}
                      onChange={(hardnessMin) => patch({ hardnessMin, hardnessBracket: undefined })}
                    />
                    <BoundSelect
                      label="Mohs at most"
                      value={state.hardnessMax}
                      onChange={(hardnessMax) => patch({ hardnessMax, hardnessBracket: undefined })}
                    />
                  </div>
                </Section>

                <Section title="Heft" hint="Compared with a similar-sized piece of quartz.">
                  <div className="flex flex-wrap gap-2">
                    {DENSITY_CLASSES.map((value) => (
                      <Chip
                        key={value}
                        pressed={state.densityClass === value}
                        onClick={() =>
                          patch({
                            densityClass: state.densityClass === value ? undefined : value,
                          })
                        }
                      >
                        {DENSITY_LABEL[value]}
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Section title="Streak" hint="The powder colour on unglazed porcelain.">
                  <div className="flex flex-wrap gap-2">
                    {STREAK_TOKENS.map((value) => (
                      <Chip
                        key={value}
                        pressed={state.streak === value}
                        onClick={() => patch({ streak: state.streak === value ? undefined : value })}
                      >
                        {STREAK_LABEL[value]}
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Section title="Lustre">
                  <div className="flex flex-wrap gap-2">
                    {LUSTER_TOKENS.map((value) => (
                      <Chip
                        key={value}
                        pressed={state.luster === value}
                        onClick={() => patch({ luster: state.luster === value ? undefined : value })}
                      >
                        {LUSTER_LABEL[value]}
                      </Chip>
                    ))}
                  </div>
                </Section>

                <Section title="Colour" hint="A chip is the fresh face, unless Weathered face is on.">
                  <div className="flex flex-wrap gap-2">
                    {COLOR_TOKENS.map((value) => (
                      <Chip
                        key={value}
                        pressed={state.color === value}
                        onClick={() =>
                          patch({
                            color: state.color === value ? undefined : value,
                            colorFresh: undefined,
                            colorWeathered: undefined,
                          })
                        }
                      >
                        {COLOR_LABEL[value]}
                      </Chip>
                    ))}
                    <Chip
                      pressed={state.weathered}
                      onClick={() =>
                        patch({
                          weathered: !state.weathered,
                          colorFresh: undefined,
                          colorWeathered: undefined,
                        })
                      }
                    >
                      Weathered face
                    </Chip>
                  </div>
                </Section>

                <Section title="Photos" hint="Reference only. Sample a spot if you want that colour scored.">
                  <PhotoCapture
                    key={photoEpoch}
                    photos={photos}
                    onChange={setPhotos}
                    onSample={(photo) => setSamplePhotoId(photo.id)}
                  />
                  {state.colorFresh || state.colorWeathered ? (
                    <p className="text-sm leading-relaxed text-muted">
                      {state.colorFresh ? `Fresh face · ${COLOR_LABEL[state.colorFresh]}` : null}
                      {state.colorFresh && state.colorWeathered ? " · " : null}
                      {state.colorWeathered ? `Weathered face · ${COLOR_LABEL[state.colorWeathered]}` : null}
                      . A colour chip replaces this.
                    </p>
                  ) : null}
                  {samplePhoto ? (
                    <ColorSample
                      key={samplePhoto.id}
                      photo={samplePhoto}
                      onApply={applySample}
                      onClose={() => setSamplePhotoId(null)}
                    />
                  ) : null}
                </Section>

                <Section title="Field log" hint="Each save stays on this device. Nothing is sent.">
                  <FieldLogPanel
                    observation={observation}
                    notes={state.notes}
                    onNotes={(notes) => patch({ notes })}
                    onOpen={openEntry}
                  />
                </Section>
              </form>

              <section
                ref={matchesRef}
                className="flex scroll-mt-28 flex-col gap-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto"
              >
                <div className="flex items-end justify-between gap-3">
                  <h2 className="font-display text-xl">Matches</h2>
                  <p className="text-right text-sm text-muted tabular-nums">
                    {report
                      ? `${report.matches.length} of ${report.passedHardFilters}`
                      : `${repository.all().length} entries`}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  Scores only order the list. They are not a probability.
                </p>
                {report?.nextTest ? (
                  <div className="rounded-2xl border border-line bg-surface px-4 py-3">
                    <p className="text-xs font-medium tracking-widest text-muted uppercase">Next test</p>
                    <p className="mt-1 text-sm leading-relaxed text-fg">{report.nextTest.prompt}</p>
                  </div>
                ) : report && report.matches.length > 0 ? (
                  <p className="text-sm leading-relaxed text-muted">
                    No remaining test splits these names.
                  </p>
                ) : null}
                {!report ? (
                  <div className="rounded-2xl border border-line bg-surface px-4 py-3">
                    <p className="text-xs font-medium tracking-widest text-muted uppercase">Next test</p>
                    <p className="mt-1 text-sm leading-relaxed text-fg">{openingTest().prompt}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      A hardness bracket is the other way to start. Nothing is ranked until one of
                      those is set.
                    </p>
                  </div>
                ) : report.matches.length === 0 ? (
                  <p className="rounded-2xl border border-line bg-surface px-4 py-5 text-sm leading-relaxed text-fg">
                    No entry survives. Loosen the magnet result or the hardness bracket.
                  </p>
                ) : (
                  <ol className="flex flex-col">
                    {report.matches.map((match, index) => (
                      <MatchRow
                        key={match.mineral.id}
                        index={index + 1}
                        match={match}
                        open={openId === match.mineral.id}
                        onToggle={() =>
                          setOpenId((current) =>
                            current === match.mineral.id ? null : match.mineral.id,
                          )
                        }
                      />
                    ))}
                  </ol>
                )}
              </section>
            </div>
          </>
        ) : (
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-xl">Catalog</h2>
              <p className="text-sm text-muted tabular-nums">{catalog.length} shown</p>
            </div>
            <input
              type="search"
              value={state.query}
              onChange={(event) => patch({ query: event.target.value })}
              placeholder="Search name or formula"
              className="min-h-11 w-full rounded-2xl border border-line bg-surface px-4 text-base text-fg placeholder:text-muted"
            />
            {catalog.length === 0 ? (
              <p className="text-sm text-muted">Nothing under that name.</p>
            ) : (
              <ol className="flex flex-col">
                {catalog.map((mineral) => (
                  <CatalogRow
                    key={mineral.id}
                    mineral={mineral}
                    open={openId === mineral.id}
                    onToggle={() =>
                      setOpenId((current) => (current === mineral.id ? null : mineral.id))
                    }
                  />
                ))}
              </ol>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function ModeButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(
        "min-h-11 rounded-full px-4 text-sm font-medium transition-colors duration-200",
        pressed ? "bg-primary-deep text-on-primary" : "text-muted",
      )}
    >
      {children}
    </button>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-3 border-t border-line pt-5">
      <legend className="text-xs font-medium tracking-widest text-muted uppercase">{title}</legend>
      {hint ? <p className="text-sm leading-relaxed text-muted">{hint}</p> : null}
      {children}
    </fieldset>
  );
}

function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(
        "min-h-11 rounded-full border px-3 text-sm font-medium transition-colors duration-200",
        pressed
          ? "border-primary-deep bg-primary-deep text-on-primary"
          : "border-line bg-raised text-fg",
      )}
    >
      {children}
    </button>
  );
}

function BoundSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <select
        value={value ?? ""}
        onChange={(event) =>
          onChange(event.target.value === "" ? undefined : Number(event.target.value))
        }
        className="min-h-11 rounded-2xl border border-line bg-surface px-3 text-base text-fg"
      >
        <option value="">Any</option>
        {MOHS_STEPS.map((step) => (
          <option key={step} value={step}>
            {step}
          </option>
        ))}
      </select>
    </label>
  );
}

function MatchRow({
  index,
  match,
  open,
  onToggle,
}: {
  index: number;
  match: MatchResult;
  open: boolean;
  onToggle: () => void;
}) {
  const mineral = match.mineral;
  const formula = formulaFrom(chemistry, mineral);
  const system = crystalSystemFrom(chemistry, mineral);
  return (
    <li className="border-t border-line py-4">
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full text-left">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight text-fg">
            <span className="mr-2 text-muted tabular-nums">{String(index).padStart(2, "0")}</span>
            {mineral.name}
          </h3>
          <span className="font-display text-3xl text-primary tabular-nums">{match.score}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <p className="min-w-0 text-sm break-words text-muted">
            {[formula, system].filter(Boolean).join(" · ")}
          </p>
          <p className="shrink-0 text-sm text-muted">{band(match.score)}</p>
        </div>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-raised"
          role="meter"
          aria-valuenow={match.score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${mineral.name} score`}
        >
          <div className="h-full bg-primary-deep" style={{ width: `${match.score}%` }} />
        </div>
        <p className="mt-3 text-xs font-medium tracking-widest text-muted uppercase">
          {open ? "Hide details" : "Details"}
        </p>
      </button>
      {match.matchedProperties.length > 0 ? (
        <div className="mt-3">
          <p className="text-xs font-medium tracking-widest text-muted uppercase">Agreed</p>
          <ul className="mt-1">
            {match.matchedProperties.map((line) => (
              <li key={line} className="text-sm leading-relaxed text-fg">
                {line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {match.ruledOut.length > 0 ? (
        <div className="mt-3">
          <p className="text-xs font-medium tracking-widest text-muted uppercase">Ruled out</p>
          <ul className="mt-1">
            {match.ruledOut.map((item) => (
              <li key={item.id} className="text-sm leading-relaxed text-fg">
                {item.name}
                <span className="text-muted"> · {item.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {match.remainingAmbiguities.length > 0 ? (
        <div className="mt-3">
          <p className="text-xs font-medium tracking-widest text-muted uppercase">Still open</p>
          <ul className="mt-1 flex flex-col gap-2">
            {match.remainingAmbiguities.map((line) => (
              <li key={line} className="border-l-2 border-primary pl-3 text-sm leading-relaxed text-fg">
                {line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {open ? <Detail mineral={mineral} /> : null}
    </li>
  );
}

function CatalogRow({
  mineral,
  open,
  onToggle,
}: {
  mineral: Mineral;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="border-t border-line py-4">
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full text-left">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl text-fg">{mineral.name}</h3>
          <span className="text-xs font-medium tracking-widest text-muted uppercase">
            {mineral.isRock ? "Rock" : "Mineral"}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">{formulaFrom(chemistry, mineral)}</p>
      </button>
      {open ? <Detail mineral={mineral} /> : null}
    </li>
  );
}

function Detail({ mineral }: { mineral: Mineral }) {
  const fresh = mineral.colorFresh ?? [];
  const weatheredColors = mineral.colorWeathered ?? [];
  const withNames = mineral.associations ?? [];
  const regions = mineral.australianRegions ?? [];
  const rows: [string, string][] = [
    ["Crystal system", crystalSystemFrom(chemistry, mineral) || "—"],
    ["Mohs", Number.isFinite(mineral.hardnessMin) && Number.isFinite(mineral.hardnessMax) ? formatMohs(mineral.hardnessMin, mineral.hardnessMax) : "—"],
    [
      "Streak",
      [mineral.streak, ...(mineral.streaks ?? [])]
        .filter(Boolean)
        .map((item) => STREAK_LABEL[item] ?? item)
        .join(", ") || "—",
    ],
    ["Cleavage", mineral.cleavage || "—"],
    ["Fracture", mineral.fracture || "—"],
    ["Lustre", (mineral.luster && LUSTER_LABEL[mineral.luster]) || "—"],
    ["Magnet", (mineral.magnetic && MAGNETIC_LABEL[mineral.magnetic]) || "—"],
    ["Heft", (mineral.densityClass && DENSITY_LABEL[mineral.densityClass]) || "—"],
    ["Fresh face", fresh.map((color) => COLOR_LABEL[color] ?? color).join(", ") || "—"],
    ["Weathered face", weatheredColors.map((color) => COLOR_LABEL[color] ?? color).join(", ") || "—"],
    ["With", withNames.join(", ") || "—"],
    ["Regions", regions.join(" · ") || "—"],
  ];
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div>
        <p className="text-xs font-medium tracking-widest text-muted uppercase">Form</p>
        <div className="mt-2">
          <CrystalForm system={structureFrom(chemistry, mineral) || mineral.crystalSystem || ""} />
        </div>
      </div>
      <div>
        <p className="text-xs font-medium tracking-widest text-muted uppercase">Confirm</p>
        <p className="mt-1 text-sm leading-relaxed text-fg">{mineral.confirmNote || "—"}</p>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-medium tracking-widest text-muted uppercase">{label}</dt>
            <dd className="mt-1 text-sm leading-relaxed break-words text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
