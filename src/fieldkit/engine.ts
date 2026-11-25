import { cleavageNear, cleavageOf, fractureNear, fractureOf, habitNear, habitsOf } from "./traits.ts";
import type {
  ColorToken,
  DensityClass,
  FieldTest,
  Luster,
  MagneticResponse,
  MatchResult,
  Mineral,
  NextTest,
  Observation,
  RuledOutLookalike,
  Streak,
} from "./types.ts";
import {
  AUSTRALIAN_REGIONS,
  CLEAVAGE_CLASSES,
  COLOR_TOKENS,
  CRYSTAL_HABITS,
  DENSITY_CLASSES,
  FRACTURE_CLASSES,
  HARDNESS_BRACKET_BOUNDS,
  HARDNESS_BRACKETS,
  LUSTER_TOKENS,
  MAGNETIC_RESPONSES,
  OBSERVATION_FLOW,
  STREAK_TOKENS,
} from "./types.ts";

/**
 * Scoring and next-test rules — Pass 2.
 *
 * 1. Hard filters. A miss removes the candidate before any score is given.
 *    Only three tests are allowed to do this:
 *    - Magnetic response, when set, must match exactly: Strongly, Weakly, or None.
 *    - Hardness must overlap the mineral's Mohs range. A named bracket
 *      (fingernail, copper, steel, glass, quartz) expands to its window when
 *      no numeric bound was set. Numeric bounds win when both are present.
 *      A missing lower bound is treated as 1 and a missing upper bound as 10.
 *      Bounds are swapped if they arrive reversed. Endpoints count as overlap.
 *    - Specimen kind (mineral vs rock), when set, must match isRock.
 *    Cleavage, fracture, streak, lustre, heft, colour, habit, and location
 *    never eliminate a name. A wrong call on those only lowers the rank.
 *
 * 2. Soft score, only over the properties the caller actually set. Each
 *    property scores 0–1, then the weights below are renormalised over the
 *    properties present so an unused test does not dilute the ones you made:
 *      streak     0.24   exact = 1, same hue family = 0.45, else 0
 *      colour     0.18   fresh and weathered faces are scored separately
 *                         when both were recorded, then averaged
 *      heft       0.16   same class = 1, neighbouring class = 0.35, else 0
 *      lustre     0.14   exact = 1, related group = 0.5, else 0
 *      cleavage   0.12   class present in the catalog text = 1, neighbour = 0.45
 *      habit      0.10   listed habit = 1, related habit = 0.45, else 0
 *      fracture   0.06   same reading = 1, neighbour = 0.45, else 0
 *    The weighted mean is scaled to 0.92, leaving headroom for place.
 *
 * 3. Location bias. If the caller's state or territory is one of the
 *    mineral's Australian tags, add 0.08. No penalty when it is absent —
 *    the tags are occurrence hints, not a range map. Clamp to 1.
 *    Adding a state reorders by at most those 8 points. It never removes.
 *
 * 4. If the caller set only hard filters, every survivor shares a baseline
 *    of 0.40 (plus location). That reads as "still possible", not as a
 *    confident match. The reported score is 0–100, rounded. It is a rank
 *    score, not a probability.
 *
 * 5. Results are the survivors sorted by score, then name, capped at the
 *    engine limit (8). Each row carries:
 *    - the properties that agreed
 *    - classic lookalikes already removed, and which hard filter did it
 *    - the lookalikes still inside 15 points, with the field contrast
 *    - one next test, the same on every row
 *
 * 6. Next test. Walk the field order and return the first test that is still
 *    blank and that does not give every survivor the same reading:
 *      magnetic → hardness → streak → lustre → cleavage / fracture →
 *      heft → colour → habit → location.
 *    Location is offered only when nothing earlier still splits the field,
 *    and the prompt says it will not drop a name. If one name is left, or
 *    no blank test can separate the survivors, the recommendation is null.
 *
 * An observation with no evidence returns an empty list and asks for a magnet.
 * A state on its own is not evidence. A value outside the field vocabularies
 * is treated as unset.
 */

const STREAK_WEIGHT = 0.24;
const COLOR_WEIGHT = 0.18;
const DENSITY_WEIGHT = 0.16;
const LUSTER_WEIGHT = 0.14;
const CLEAVAGE_WEIGHT = 0.12;
const HABIT_WEIGHT = 0.1;
const FRACTURE_WEIGHT = 0.06;
const SOFT_CAP = 0.92;
const LOCATION_BONUS = 0.08;
const HARD_ONLY_BASELINE = 0.4;
const AMBIGUITY_WINDOW = 15;

const TEST_PROMPTS: Record<FieldTest, string> = {
  magnetic: "Try a magnet. Leaps, tugs, or no pull will split this group.",
  hardness: "Bracket the hardness — fingernail, copper, steel, glass, or quartz.",
  streak: "Streak the powder on unglazed porcelain.",
  luster: "Read the lustre of a fresh face.",
  cleavage: "Look for cleavage: none, one direction, two, or a blocky break.",
  fracture: "If it does not cleave, note the fracture.",
  density: "Heft it against a similar piece of quartz.",
  color: "Note the fresh colour, and the weathered colour if the outside differs.",
  habit: "Note the crystal habit if one is showing.",
  location: "A state or territory only nudges the order. It will not drop a name.",
};

const STREAK_FAMILY: Record<Streak, string> = {
  white: "light",
  colorless: "light",
  "pale-brown": "light",
  "pale-green": "light",
  blue: "blue",
  grey: "grey",
  "lead-grey": "grey",
  black: "dark",
  "greenish-black": "dark",
  red: "red",
  "red-brown": "red",
  brown: "brown",
  "yellow-brown": "brown",
  copper: "metal",
  gold: "metal",
};

const COLOR_FAMILY: Record<ColorToken, string> = {
  colorless: "pale",
  white: "pale",
  grey: "grey",
  black: "dark",
  brown: "brown",
  red: "red",
  pink: "red",
  orange: "brown",
  yellow: "yellow",
  green: "green",
  blue: "blue",
  purple: "purple",
  brass: "yellow",
  gold: "yellow",
  silver: "grey",
  copper: "red",
};

const LUSTER_GROUPS: readonly (readonly Luster[])[] = [
  ["metallic", "submetallic"],
  ["vitreous", "greasy", "waxy"],
  ["earthy", "dull"],
  ["pearly", "silky"],
  ["resinous", "adamantine"],
  ["adamantine", "vitreous"],
];

const DENSITY_INDEX: Record<DensityClass, number> = {
  Light: 0,
  Average: 1,
  Heavy: 2,
  "Very heavy": 3,
};

/** Classic pairs. Key is the two ids sorted and joined with "|". */
const PAIR_NOTES: Record<string, string> = {
  "anhydrite|gypsum":
    "Gypsum is scratched by a fingernail. Anhydrite is Mohs 3–3.5 and is not.",
  "augite|hornblende":
    "Augite (pyroxene) cleaves close to 90°. Hornblende (amphibole) cleaves near 60° and 120° and splinters.",
  "azurite|malachite":
    "Azurite is deep blue with a light-blue streak. Malachite is banded green with a pale-green streak.",
  "barite|calcite":
    "Barite is conspicuously heavy and does not fizz. Calcite fizzes in cold dilute acid and has an ordinary heft.",
  "barite|cerussite":
    "Both can be pale and heavy. Cerussite is adamantine and fizzes. Barite does not fizz.",
  "basalt|dolerite":
    "Basalt is too fine-grained to pick out crystals. Dolerite shows visible plagioclase and pyroxene.",
  "basalt|gabbro":
    "Gabbro is coarse, with crystals several millimetres across. Basalt is fine-grained.",
  "basalt|magnetite":
    "Magnetite is a black metallic mineral that leaps to a magnet. Basalt is a fine-grained rock and usually only tugs.",
  "bif|hematite":
    "Banded iron-formation is a banded rock of iron oxide and chert. A single metallic piece with a red-brown streak is hematite.",
  "bif|magnetite":
    "Magnetite leaps to a magnet and streaks black. Hematitic banded iron-formation is layered with chert and does not leap.",
  "biotite|chlorite":
    "Biotite sheets spring back when bent. Chlorite flakes are green and stay bent.",
  "biotite|hornblende":
    "Biotite peels into elastic sheets. Hornblende is splintery, with two cleavages near 60° and 120°.",
  "biotite|pyrite":
    "Weathered biotite can look brassy, but it peels. Pyrite is brittle, about Mohs 6–6.5, and streaks greenish black.",
  "bauxite|goethite":
    "Bauxite is an earthy, often pisolitic aluminium rock and feels light. Goethite is heavier and streaks yellow-brown.",
  "calcite|dolomite":
    "Calcite is Mohs 3 and fizzes freely in cold dilute acid. Dolomite is about 3.5–4 and barely reacts unless powdered.",
  "anhydrite|calcite":
    "Both can sit at Mohs 3, white and vitreous. Calcite fizzes in cold dilute acid and cleaves into rhombs. Anhydrite does not fizz.",
  "calcite|limestone":
    "Calcite is the mineral, with rhombohedral cleavage. Limestone is the rock — usually bedded or fossiliferous. Both fizz.",
  "calcite|gypsum":
    "Gypsum is scratched by a fingernail and feels light. Calcite is Mohs 3 and fizzes in cold dilute acid.",
  "calcite|quartz":
    "Quartz is Mohs 7, has no cleavage, and does not fizz. Calcite is Mohs 3, cleaves into rhombs, and fizzes.",
  "calcite|siderite":
    "Siderite is tan to brown and heavier, and cold acid is sluggish. Calcite is paler and fizzes at once.",
  "cassiterite|sphalerite":
    "Cassiterite is hard (Mohs 6–7) and very heavy. Sphalerite is scratched by a knife.",
  "cassiterite|wolframite":
    "Wolframite is bladed, has one perfect cleavage, and often tugs a magnet. Cassiterite does not.",
  "chalcedony|chert":
    "Chert is the bedded rock. Chalcedony is the waxy vein or cavity silica. Same mineralogy, different setting.",
  "chalcedony|opal":
    "Opal is lighter than quartz and usually softer (about 5.5–6.5). Chalcedony has the hardness and heft of quartz.",
  "chalcedony|quartz":
    "Quartz shows crystals or a glassy face. Chalcedony is waxy and microcrystalline, with no grains you can see.",
  "chalcopyrite|gold":
    "Gold streaks yellow and flattens under a pin. Chalcopyrite streaks greenish black and shatters.",
  "chalcopyrite|pyrite":
    "Pyrite is harder than a knife and pale brass. Chalcopyrite is scratched by a knife, deeper yellow, and often tarnished.",
  "chert|limestone":
    "Chert is Mohs 7, conchoidal, and does not fizz. Limestone is soft and fizzes in cold dilute acid.",
  "chromite|magnetite":
    "Chromite only tugs a magnet and streaks brown. Magnetite leaps and streaks black.",
  "coltan|wolframite":
    "Both are very heavy and black. Wolframite is softer (about 4–4.5) and bladed. Columbite–tantalite is about Mohs 6–6.5.",
  "cuprite|hematite":
    "Cuprite is a softer red copper oxide (about Mohs 4) beside copper minerals. Hematite is harder and has no copper crust.",
  "galena|sphalerite":
    "Galena streaks lead-grey and cleaves into cubes. Sphalerite streaks pale and looks resinous rather than fully metallic.",
  "galena|stibnite":
    "Galena is very heavy and breaks into cubes. Stibnite is bladed, with one cleavage, and a little less heavy.",
  "gneiss|granite":
    "Granite is massive. Gneiss shows light and dark compositional bands.",
  "gneiss|schist":
    "Schist is mica-rich and splits along the foliation. Gneiss is banded and breaks across the bands more stubbornly.",
  "gold|pyrite":
    "Gold is soft, malleable, and streaks yellow. Pyrite is hard, brittle, and streaks greenish black.",
  "goethite|hematite":
    "Hematite streaks red-brown. Goethite streaks yellow-brown to brown.",
  "graphite|molybdenite":
    "Graphite is light and marks paper black. Molybdenite is much heavier and its mark is bluish grey.",
  "hematite|magnetite":
    "Magnetite leaps to a magnet and streaks black. Hematite is not magnetic and streaks red-brown.",
  "ilmenite|magnetite":
    "Ilmenite only tugs a magnet. Magnetite leaps, and its streak is black rather than brownish.",
  "lepidolite|muscovite":
    "Lepidolite is the lilac mica of pegmatites. Muscovite is colourless to pale and much more widespread.",
  "limestone|marble":
    "Both fizz if they are calcitic. Marble is recrystallised and sugary. Limestone is usually finer, bedded, or fossiliferous.",
  "magnetite|pyrrhotite":
    "Both can leap to a magnet. Pyrrhotite is a bronze sulfide about Mohs 4. Magnetite is black, harder, and heavier.",
  "marble|quartzite":
    "Marble is Mohs 3–4, and calcitic marble fizzes. Quartzite is Mohs 7 and does not fizz.",
  "orthoclase|plagioclase":
    "Plagioclase often shows fine parallel striations on a cleavage face. Orthoclase does not, and it is commonly pink.",
  "orthoclase|quartz":
    "Quartz has no cleavage and is Mohs 7. Orthoclase cleaves in two directions near 90° and is Mohs 6–6.5.",
  "granite|pegmatite":
    "Pegmatite is granite grown very coarse — crystals centimetres across or larger.",
  "plagioclase|quartz":
    "Quartz has no cleavage. Plagioclase cleaves near 90°, and a fresh face often carries fine twinning striations.",
  "pyrite|pyrrhotite":
    "Pyrrhotite is magnetic and bronze. Pyrite is non-magnetic, paler brass, and harder.",
  "quartzite|sandstone":
    "Quartzite breaks through the grains. Sandstone breaks around them and feels gritty.",
  "shale|slate":
    "Shale splits along soft bedding. Slate splits on a harder rock cleavage and rings slightly when struck.",
};

export interface IdentificationReport {
  matches: MatchResult[];
  passedHardFilters: number;
  catalogSize: number;
  nextTest: NextTest | null;
}

interface Scored {
  mineral: Mineral;
  score: number;
  matched: string[];
  ruledOut: RuledOutLookalike[];
}

export function observationHasEvidence(observation: Observation): boolean {
  // Photos, a weathered flag, and a state on its own are not a test of the specimen.
  return (
    observation.magnetic != null ||
    observation.hardnessMin != null ||
    observation.hardnessMax != null ||
    observation.hardnessBracket != null ||
    observation.streak != null ||
    observation.luster != null ||
    observation.cleavage != null ||
    observation.fracture != null ||
    observation.densityClass != null ||
    observation.color != null ||
    observation.colorFresh != null ||
    observation.colorWeathered != null ||
    observation.habit != null ||
    observation.isRock != null
  );
}

/** First test to offer when nothing usable has been recorded yet. */
export function openingTest(): NextTest {
  return { id: "magnetic", prompt: TEST_PROMPTS.magnetic };
}

export class IdentificationEngine {
  private readonly minerals: readonly Mineral[];
  private readonly limit: number;

  constructor(minerals: readonly Mineral[], limit = 8) {
    this.minerals = minerals;
    this.limit = limit;
  }

  identify(observation: Observation): MatchResult[] {
    return this.report(observation).matches;
  }

  report(observation: Observation): IdentificationReport {
    const catalogSize = this.minerals.length;
    const clean = acceptedObservation(observation);
    if (!observationHasEvidence(clean)) {
      return { matches: [], passedHardFilters: 0, catalogSize, nextTest: openingTest() };
    }

    const names = new Map(this.minerals.map((mineral) => [mineral.id, mineral.name]));
    const rejected = new Map<string, string>();
    for (const mineral of this.minerals) {
      const reason = rejectReason(mineral, clean);
      if (reason) rejected.set(mineral.id, reason);
    }
    const scored: Scored[] = [];
    for (const mineral of this.minerals) {
      if (rejected.has(mineral.id)) continue;
      scored.push(scoreMineral(mineral, clean, rejected, names));
    }

    scored.sort(
      (a, b) => b.score - a.score || a.mineral.name.localeCompare(b.mineral.name),
    );

    const nextTest = recommendNextTest(
      clean,
      scored.map((row) => row.mineral),
    );
    const matches = scored.slice(0, this.limit).map((row) => ({
      mineral: row.mineral,
      score: row.score,
      matchedProperties: row.matched,
      ruledOut: row.ruledOut,
      remainingAmbiguities: ambiguities(row, scored),
      nextTest,
    }));

    return { matches, passedHardFilters: scored.length, catalogSize, nextTest };
  }
}

function rejectReason(mineral: Mineral, observation: Observation): string | null {
  if (observation.isRock != null && mineral.isRock !== observation.isRock) {
    return "specimen kind";
  }
  if (observation.magnetic != null && mineral.magnetic !== observation.magnetic) {
    return "magnetism";
  }
  const bounds = hardnessBounds(observation);
  if (bounds && (bounds.max < mineral.hardnessMin || bounds.min > mineral.hardnessMax)) {
    return "hardness";
  }
  return null;
}

function hardnessBounds(observation: Observation): { min: number; max: number } | null {
  let min = finite(observation.hardnessMin);
  let max = finite(observation.hardnessMax);
  if (min == null && max == null) {
    const bracket = observation.hardnessBracket;
    if (!bracket || !(bracket in HARDNESS_BRACKET_BOUNDS)) return null;
    const window = HARDNESS_BRACKET_BOUNDS[bracket];
    return { min: window.min, max: window.max };
  }
  if (min == null) min = 1;
  if (max == null) max = 10;
  if (min > max) {
    const swap = min;
    min = max;
    max = swap;
  }
  return { min, max };
}

function finite(value: number | undefined): number | undefined {
  if (value == null || !Number.isFinite(value)) return undefined;
  if (value < 1 || value > 10) return undefined;
  return value;
}

/**
 * Drops values the field vocabularies do not contain.
 * Scoring then sees the same observation it would have if the bad field was omitted.
 */
function acceptedObservation(observation: Observation): Observation {
  return {
    ...observation,
    magnetic: known(observation.magnetic, MAGNETIC_RESPONSES),
    hardnessMin: finite(observation.hardnessMin),
    hardnessMax: finite(observation.hardnessMax),
    hardnessBracket: known(observation.hardnessBracket, HARDNESS_BRACKETS),
    streak: known(observation.streak, STREAK_TOKENS),
    luster: known(observation.luster, LUSTER_TOKENS),
    cleavage: known(observation.cleavage, CLEAVAGE_CLASSES),
    fracture: known(observation.fracture, FRACTURE_CLASSES),
    densityClass: known(observation.densityClass, DENSITY_CLASSES),
    color: known(observation.color, COLOR_TOKENS),
    colorFresh: known(observation.colorFresh, COLOR_TOKENS),
    colorWeathered: known(observation.colorWeathered, COLOR_TOKENS),
    habit: known(observation.habit, CRYSTAL_HABITS),
    region: known(observation.region, AUSTRALIAN_REGIONS),
    isRock: observation.isRock === true ? true : observation.isRock === false ? false : undefined,
  };
}

function known<T extends string>(value: T | undefined, allowed: readonly T[]): T | undefined {
  return value != null && (allowed as readonly string[]).includes(value) ? value : undefined;
}

function scoreMineral(
  mineral: Mineral,
  observation: Observation,
  rejected: ReadonlyMap<string, string>,
  names: ReadonlyMap<string, string>,
): Scored {
  const parts: { weight: number; value: number; label: string | null }[] = [];

  if (observation.streak) {
    const value = streakScore(mineral, observation.streak);
    parts.push({
      weight: STREAK_WEIGHT,
      value,
      label: value === 1 ? "Streak matches" : value > 0 ? "Streak is related" : null,
    });
  }
  if (observation.luster) {
    const value = lusterScore(mineral, observation.luster);
    parts.push({
      weight: LUSTER_WEIGHT,
      value,
      label: value === 1 ? "Lustre matches" : value > 0 ? "Lustre is related" : null,
    });
  }
  if (observation.cleavage) {
    const value = tokenScore(cleavageOf(mineral.cleavage), observation.cleavage, cleavageNear);
    parts.push({
      weight: CLEAVAGE_WEIGHT,
      value,
      label: value === 1 ? "Cleavage matches" : value > 0 ? "Cleavage is close" : null,
    });
  }
  if (observation.fracture) {
    const value = tokenScore(fractureOf(mineral.fracture), observation.fracture, fractureNear);
    parts.push({
      weight: FRACTURE_WEIGHT,
      value,
      label: value === 1 ? "Fracture matches" : value > 0 ? "Fracture is close" : null,
    });
  }
  if (observation.densityClass) {
    const value = densityScore(mineral.densityClass, observation.densityClass);
    parts.push({
      weight: DENSITY_WEIGHT,
      value,
      label: value === 1 ? "Heft matches" : value > 0 ? "Heft is adjacent" : null,
    });
  }
  if (hasColor(observation)) {
    const value = colorScore(mineral, observation);
    parts.push({
      weight: COLOR_WEIGHT,
      value,
      label: value >= 0.5 ? "Colour matches" : value > 0 ? "Colour is related" : null,
    });
  }
  if (observation.habit) {
    const habits = habitsOf(mineral);
    if (habits.length === 0) {
      parts.push({ weight: HABIT_WEIGHT, value: 0.5, label: null });
    } else {
      const value = tokenScore(habits, observation.habit, habitNear);
      parts.push({
        weight: HABIT_WEIGHT,
        value,
        label: value === 1 ? "Habit matches" : value > 0 ? "Habit is related" : null,
      });
    }
  }

  let unit = HARD_ONLY_BASELINE;
  if (parts.length > 0) {
    const weight = parts.reduce((sum, part) => sum + part.weight, 0);
    const value = parts.reduce((sum, part) => sum + part.weight * part.value, 0);
    unit = (value / weight) * SOFT_CAP;
  }

  const matched: string[] = [];
  if (observation.magnetic) matched.push("Magnetic response matches");
  if (hardnessBounds(observation)) matched.push("Hardness bracket overlaps");
  if (observation.isRock != null) {
    matched.push(mineral.isRock ? "Kept as a rock" : "Kept as a mineral");
  }
  for (const part of parts) {
    if (part.label) matched.push(part.label);
  }
  if (observation.region && mineral.australianRegions.includes(observation.region)) {
    // 0.08 is eight points on the rank. A miss adds nothing and removes no one.
    unit += LOCATION_BONUS;
    matched.push(`Occurs in ${observation.region}`);
  }

  const ruledOut: RuledOutLookalike[] = [];
  for (const id of mineral.confusions) {
    const reason = rejected.get(id);
    if (reason !== "magnetism" && reason !== "hardness" && reason !== "specimen kind") continue;
    const other = names.get(id);
    if (!other) continue;
    ruledOut.push({ id, name: other, reason });
  }

  return {
    mineral,
    score: Math.round(Math.min(1, Math.max(0, unit)) * 100),
    matched,
    ruledOut,
  };
}

function streakScore(mineral: Mineral, streak: Streak): number {
  const accepted = new Set<Streak>(mineral.streaks ?? []);
  accepted.add(mineral.streak);
  if (accepted.has(streak)) return 1;
  const family = STREAK_FAMILY[streak];
  for (const candidate of accepted) {
    if (STREAK_FAMILY[candidate] === family) return 0.45;
  }
  return 0;
}

function lusterScore(mineral: Mineral, luster: Luster): number {
  const accepted = new Set<Luster>(mineral.lusters ?? []);
  accepted.add(mineral.luster);
  if (accepted.has(luster)) return 1;
  for (const candidate of accepted) {
    if (relatedLuster(candidate, luster)) return 0.5;
  }
  return 0;
}

function relatedLuster(a: Luster, b: Luster): boolean {
  if (a === b) return true;
  return LUSTER_GROUPS.some((group) => group.includes(a) && group.includes(b));
}

function densityScore(mineral: DensityClass, observed: DensityClass): number {
  const gap = Math.abs(DENSITY_INDEX[mineral] - DENSITY_INDEX[observed]);
  if (gap === 0) return 1;
  if (gap === 1) return 0.35;
  return 0;
}

function colorScore(mineral: Mineral, observation: Observation): number {
  const faces = observedColors(observation);
  const scores: number[] = [];
  if (faces.fresh) scores.push(faceScore(mineral.colorFresh, mineral.colorWeathered, faces.fresh, false));
  if (faces.weathered) {
    scores.push(faceScore(mineral.colorFresh, mineral.colorWeathered, faces.weathered, true));
  }
  if (scores.length === 0) return 0;
  return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}

function hasColor(observation: Observation): boolean {
  return observedColors(observation).fresh != null || observedColors(observation).weathered != null;
}

function observedColors(observation: Observation): {
  fresh?: ColorToken;
  weathered?: ColorToken;
} {
  const fresh = observation.colorFresh ?? (observation.weathered ? undefined : observation.color);
  const weathered =
    observation.colorWeathered ?? (observation.weathered ? observation.color : undefined);
  return { fresh, weathered };
}

function faceScore(
  fresh: readonly ColorToken[],
  weathered: readonly ColorToken[],
  token: ColorToken,
  weatheredFace: boolean,
): number {
  const family = COLOR_FAMILY[token];
  const exact = (list: readonly ColorToken[]) => list.includes(token);
  const related = (list: readonly ColorToken[]) => list.some((color) => COLOR_FAMILY[color] === family);
  if (weatheredFace) {
    if (exact(weathered)) return 1;
    if (exact(fresh)) return 0.55;
    if (related(weathered)) return 0.4;
    if (related(fresh)) return 0.25;
    return 0;
  }
  if (exact(fresh)) return 1;
  if (related(fresh)) return 0.4;
  if (exact(weathered)) return 0.5;
  if (related(weathered)) return 0.2;
  return 0;
}

function tokenScore<T extends string>(
  accepted: readonly T[],
  observed: T,
  near: (a: T, b: T) => boolean,
): number {
  if (accepted.includes(observed)) return 1;
  if (accepted.some((item) => near(observed, item))) return 0.45;
  return 0;
}

function ambiguities(row: Scored, scored: readonly Scored[]): string[] {
  const byId = new Map(scored.map((item) => [item.mineral.id, item]));
  const lines: string[] = [];
  for (const id of row.mineral.confusions) {
    const other = byId.get(id);
    if (!other) continue;
    if (Math.abs(other.score - row.score) > AMBIGUITY_WINDOW) continue;
    lines.push(contrast(row.mineral, other.mineral));
    if (lines.length === 3) break;
  }
  if (lines.length === 0) {
    const nearest = scored.find(
      (other) =>
        other.mineral.id !== row.mineral.id && Math.abs(other.score - row.score) <= AMBIGUITY_WINDOW,
    );
    if (nearest) lines.push(contrast(row.mineral, nearest.mineral));
  }
  return lines;
}

/**
 * First blank test in field order that does not read the same on every survivor.
 * Location is last and is described as a nudge, not a filter.
 */
export function recommendNextTest(
  observation: Observation,
  survivors: readonly Mineral[],
): NextTest | null {
  if (survivors.length < 2) return null;
  const walk: readonly FieldTest[] = [
    ...OBSERVATION_FLOW.slice(0, 5),
    "fracture",
    ...OBSERVATION_FLOW.slice(5),
  ];
  for (const id of walk) {
    if (testIsSet(observation, id)) continue;
    if (!testSplits(id, survivors)) continue;
    return { id, prompt: TEST_PROMPTS[id] };
  }
  return null;
}

function testIsSet(observation: Observation, id: FieldTest): boolean {
  switch (id) {
    case "magnetic":
      return observation.magnetic != null;
    case "hardness":
      return hardnessBounds(observation) != null;
    case "streak":
      return observation.streak != null;
    case "luster":
      return observation.luster != null;
    case "cleavage":
      return observation.cleavage != null;
    case "fracture":
      return observation.fracture != null;
    case "density":
      return observation.densityClass != null;
    case "color":
      return hasColor(observation);
    case "habit":
      return observation.habit != null;
    case "location":
      return observation.region != null;
    default:
      return true;
  }
}

function testSplits(id: FieldTest, survivors: readonly Mineral[]): boolean {
  const signature = (read: (mineral: Mineral) => string) => new Set(survivors.map(read)).size > 1;
  switch (id) {
    case "magnetic":
      return signature((mineral) => mineral.magnetic);
    case "hardness":
      return hardnessSplits(survivors);
    case "streak":
      return signature((mineral) => mineral.streak);
    case "luster":
      return signature((mineral) => mineral.luster);
    case "cleavage":
      return signature((mineral) => cleavageOf(mineral.cleavage).join("+"));
    case "fracture":
      return signature((mineral) => fractureOf(mineral.fracture).join("+"));
    case "density":
      return signature((mineral) => mineral.densityClass);
    case "color":
      return signature((mineral) => mineral.colorFresh.join("+"));
    case "habit":
      return signature((mineral) => habitsOf(mineral).join("+"));
    case "location":
      return signature((mineral) => [...mineral.australianRegions].sort().join("+"));
    default:
      return false;
  }
}

function hardnessSplits(survivors: readonly Mineral[]): boolean {
  const brackets = Object.values(HARDNESS_BRACKET_BOUNDS);
  return brackets.some((bracket) => {
    const hits = survivors.map(
      (mineral) => bracket.max >= mineral.hardnessMin && bracket.min <= mineral.hardnessMax,
    );
    return hits.some(Boolean) && hits.some((hit) => !hit);
  });
}

function contrast(a: Mineral, b: Mineral): string {
  const note = PAIR_NOTES[pairKey(a.id, b.id)];
  if (note) return note;
  if (a.streak !== b.streak) {
    return `${a.name} streaks ${words(a.streak)}. ${b.name} streaks ${words(b.streak)}.`;
  }
  if (a.magnetic !== b.magnetic) {
    return `${a.name} is ${magneticPhrase(a.magnetic)}. ${b.name} is ${magneticPhrase(b.magnetic)}.`;
  }
  if (a.densityClass !== b.densityClass) {
    return `${a.name} feels ${a.densityClass.toLowerCase()}. ${b.name} feels ${b.densityClass.toLowerCase()}.`;
  }
  if (a.hardnessMax < b.hardnessMin || b.hardnessMax < a.hardnessMin) {
    return `${a.name} is Mohs ${mohs(a.hardnessMin, a.hardnessMax)}. ${b.name} is Mohs ${mohs(b.hardnessMin, b.hardnessMax)}.`;
  }
  return `${a.name} and ${b.name} are still close on the tests entered.`;
}

function magneticPhrase(value: MagneticResponse): string {
  if (value === "Strongly") return "strongly magnetic";
  if (value === "Weakly") return "weakly magnetic";
  return "not magnetic";
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function words(token: string): string {
  return token.replace(/-/g, " ");
}

function mohs(min: number, max: number): string {
  const n = (value: number) => (Number.isInteger(value) ? String(value) : String(value));
  return min === max ? n(min) : `${n(min)}–${n(max)}`;
}
