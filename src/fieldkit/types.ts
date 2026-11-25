/** Mineral & rock field-kit models. Offline. No network types. */

export const AUSTRALIAN_REGIONS = [
  "WA",
  "SA",
  "QLD",
  "NT",
  "VIC",
  "TAS",
  "NSW",
  "ACT",
] as const;
export type AustralianRegion = (typeof AUSTRALIAN_REGIONS)[number];

export const MAGNETIC_RESPONSES = ["Strongly", "Weakly", "None"] as const;
export type MagneticResponse = (typeof MAGNETIC_RESPONSES)[number];

/** Field heft, not a measured specific gravity. */
export const DENSITY_CLASSES = ["Light", "Average", "Heavy", "Very heavy"] as const;
export type DensityClass = (typeof DENSITY_CLASSES)[number];

export const COLOR_TOKENS = [
  "colorless",
  "white",
  "grey",
  "black",
  "brown",
  "red",
  "pink",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "brass",
  "gold",
  "silver",
  "copper",
] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

export const STREAK_TOKENS = [
  "white",
  "colorless",
  "grey",
  "black",
  "red",
  "red-brown",
  "brown",
  "yellow-brown",
  "pale-brown",
  "greenish-black",
  "pale-green",
  "blue",
  "lead-grey",
  "copper",
  "gold",
] as const;
export type Streak = (typeof STREAK_TOKENS)[number];

export const LUSTER_TOKENS = [
  "vitreous",
  "resinous",
  "metallic",
  "adamantine",
  "pearly",
  "silky",
  "dull",
  "earthy",
  "waxy",
  "greasy",
  "submetallic",
] as const;
export type Luster = (typeof LUSTER_TOKENS)[number];

/** Named field brackets. Numeric Mohs bounds, when set, take priority. */
export const HARDNESS_BRACKETS = ["fingernail", "copper", "steel", "glass", "quartz"] as const;
export type HardnessBracket = (typeof HARDNESS_BRACKETS)[number];

/** Inclusive Mohs window each bracket stands for. Endpoints count as overlap. */
export const HARDNESS_BRACKET_BOUNDS: Record<
  HardnessBracket,
  { readonly min: number; readonly max: number }
> = {
  fingernail: { min: 1, max: 2.5 },
  copper: { min: 2.5, max: 3.5 },
  steel: { min: 3.5, max: 5.5 },
  glass: { min: 5.5, max: 7 },
  quartz: { min: 7, max: 10 },
};

/**
 * What a hand specimen actually shows. "Cubic" covers a blocky three-way break
 * (galena, halite, anhydrite). It is not a claim about the crystal system.
 */
export const CLEAVAGE_CLASSES = [
  "none",
  "poor",
  "one",
  "two-right",
  "two-oblique",
  "cubic",
  "rhombic",
  "octahedral",
] as const;
export type CleavageClass = (typeof CLEAVAGE_CLASSES)[number];

export const FRACTURE_CLASSES = [
  "conchoidal",
  "uneven",
  "splintery",
  "earthy",
  "hackly",
  "granular",
] as const;
export type FractureClass = (typeof FRACTURE_CLASSES)[number];

export const CRYSTAL_HABITS = [
  "massive",
  "granular",
  "prismatic",
  "bladed",
  "platy",
  "fibrous",
  "cubic",
  "botryoidal",
  "earthy",
  "dendritic",
  "banded",
] as const;
export type CrystalHabit = (typeof CRYSTAL_HABITS)[number];

/**
 * Practical field order. Location is last on purpose: it only reorders,
 * and it never removes a candidate. Fracture is asked with cleavage.
 */
export const OBSERVATION_FLOW = [
  "magnetic",
  "hardness",
  "streak",
  "luster",
  "cleavage",
  "density",
  "color",
  "habit",
  "location",
] as const;
export type FlowStep = (typeof OBSERVATION_FLOW)[number];

export const FIELD_TESTS = [
  "magnetic",
  "hardness",
  "streak",
  "luster",
  "cleavage",
  "fracture",
  "density",
  "color",
  "habit",
  "location",
] as const;
export type FieldTest = (typeof FIELD_TESTS)[number];

/** The one test that would split whoever is still in play. */
export interface NextTest {
  id: FieldTest;
  prompt: string;
}

/** Reference photo only. Not sampled for colour, and not used in scoring. */
export const PHOTO_LIGHTS = ["ambient", "shade", "flash"] as const;
export type PhotoLight = (typeof PHOTO_LIGHTS)[number];

/**
 * A photo kept with the observation. `uri` is a local data URL.
 * The session holds it in memory. A field-log save copies it onto the device.
 */
export interface PhotoRef {
  id: string;
  uri: string;
  light: PhotoLight;
  takenAt: number;
}

export interface RuledOutLookalike {
  id: string;
  name: string;
  reason: "magnetism" | "hardness" | "specimen kind";
}

export interface Mineral {
  id: string;
  name: string;
  formula: string;
  crystalSystem: string;
  hardnessMin: number;
  hardnessMax: number;
  /** Characteristic streak. */
  streak: Streak;
  /** Additional streaks that still count as an exact match. */
  streaks?: readonly Streak[];
  cleavage: string;
  fracture: string;
  luster: Luster;
  /** Additional lustres that still count as an exact match. */
  lusters?: readonly Luster[];
  magnetic: MagneticResponse;
  densityClass: DensityClass;
  colorFresh: readonly ColorToken[];
  colorWeathered: readonly ColorToken[];
  associations: readonly string[];
  /** Occurrence hints. Not an exhaustive range, and never an exclusion. */
  australianRegions: readonly AustralianRegion[];
  confirmNote: string;
  isRock: boolean;
  /** Ids of classic confusion partners. Order is priority. */
  confusions: readonly string[];
}

/** Properties recorded so far. Every field is optional. */
export interface Observation {
  magnetic?: MagneticResponse;
  /**
   * Inclusive Mohs lower bound. Omit when unknown.
   * When both numeric bounds are empty, `hardnessBracket` is expanded instead.
   */
  hardnessMin?: number;
  /** Inclusive Mohs upper bound. Omit when unknown. */
  hardnessMax?: number;
  /** Fingernail, copper, steel, glass, or quartz. Ignored if a numeric bound is set. */
  hardnessBracket?: HardnessBracket;
  streak?: Streak;
  luster?: Luster;
  cleavage?: CleavageClass;
  fracture?: FractureClass;
  densityClass?: DensityClass;
  /**
   * Single colour. Read as the fresh face unless `weathered` is set.
   * Prefer `colorFresh` and `colorWeathered` when both faces were seen.
   */
  color?: ColorToken;
  colorFresh?: ColorToken;
  colorWeathered?: ColorToken;
  /** When true, `color` is read as a weathered face. */
  weathered?: boolean;
  habit?: CrystalHabit;
  /** Australian state or territory. A bonus only — never a filter. */
  region?: AustralianRegion;
  /** When set, rocks or minerals are removed before scoring. */
  isRock?: boolean;
  /**
   * Reference photos for this observation.
   * Ignored by the engine. Empty and absent rank the same.
   */
  photos?: readonly PhotoRef[];
}

export interface MatchResult {
  mineral: Mineral;
  /** Rank score from 0 to 100. Not a probability. */
  score: number;
  /** Properties that agreed. Ruled-out names are not listed here. */
  matchedProperties: string[];
  /** Classic lookalikes already removed by a hard filter. */
  ruledOut: RuledOutLookalike[];
  /** Lookalikes still in the running, and why they are still open. */
  remainingAmbiguities: string[];
  /** Same recommendation on every row of a report. Null when nothing left splits the field. */
  nextTest: NextTest | null;
}

/**
 * Optional seam for a Chemistry Bench.
 * The Field Kit runs without one: the embedded dataset and the local
 * crystal-form drawings answer every call. A supplied bench is preferred
 * per call, and a null or thrown answer falls back to the embedded value.
 */
export interface ChemistryBridge {
  getFormula(mineralId: string): string | null;
  getCrystalSystem(mineralId: string): string | null;
  /**
   * Crystal-system name to draw, or null to keep the embedded form.
   * The local bridge returns the dataset's system so the existing drawing is used.
   */
  openStructureViewer(mineralId: string): string | null;
}
