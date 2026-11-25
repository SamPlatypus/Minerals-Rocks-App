import type { CleavageClass, CrystalHabit, FractureClass, Mineral } from "./types.ts";

/**
 * Field reading of the catalog's free-text cleavage. A string can carry more
 * than one class when the rock shows both a mineral cleavage and a parting.
 */
export function cleavageOf(text: string): readonly CleavageClass[] {
  const source = text.toLowerCase();
  const found: CleavageClass[] = [];
  const add = (value: CleavageClass) => {
    if (!found.includes(value)) found.push(value);
  };

  if (/rhombohedr/.test(source)) add("rhombic");
  if (/octahedr/.test(source)) add("octahedral");
  if (/cubic/.test(source)) add("cubic");
  if (/60°/.test(source) && /120°/.test(source)) add("two-oblique");
  if (/90°/.test(source) && !/cubic/.test(source) && !/60°/.test(source)) add("two-right");
  if (
    /two prismatic|two perfect|good second|two directions/.test(source) &&
    !found.includes("two-oblique") &&
    !found.includes("two-right")
  ) {
    add("two-right");
  }
  if (/three directions/.test(source) && !found.includes("rhombic") && !found.includes("cubic")) {
    add("cubic");
  }
  if (
    /basal|sheets are elastic|flakes|schistosity|slaty cleavage|fissile|one perfect|one distinct|one direction/.test(
      source,
    )
  ) {
    add("one");
  }
  if (/several directions/.test(source) && found.length === 0) add("poor");
  if (/\bdistinct\b/.test(source) && found.length === 0) add("poor");
  if (/obscure|earthy/.test(source) && found.length === 0) add("poor");
  if (/\bpoor\b/.test(source)) add("poor");
  if (/\bnone\b|not a mineral cleavage|parting along bands/.test(source)) add("none");
  if (found.length === 0) add("poor");
  return found;
}

export function fractureOf(text: string): readonly FractureClass[] {
  const source = text.toLowerCase();
  const found: FractureClass[] = [];
  const add = (value: FractureClass) => {
    if (!found.includes(value)) found.push(value);
  };
  if (/conchoidal|subconchoidal/.test(source)) add("conchoidal");
  if (/splintery/.test(source)) add("splintery");
  if (/hackly/.test(source)) add("hackly");
  if (/earthy/.test(source)) add("earthy");
  if (/granular|sugary|around the grains/.test(source)) add("granular");
  if (/uneven/.test(source)) add("uneven");
  if (found.length === 0) add("uneven");
  return found;
}

const CLEAVAGE_NEAR: Record<CleavageClass, readonly CleavageClass[]> = {
  none: ["poor"],
  poor: ["none", "one"],
  one: ["poor"],
  "two-right": ["two-oblique"],
  "two-oblique": ["two-right"],
  cubic: ["rhombic"],
  rhombic: ["cubic"],
  octahedral: [],
};

const FRACTURE_NEAR: Record<FractureClass, readonly FractureClass[]> = {
  conchoidal: ["uneven"],
  uneven: ["conchoidal", "splintery", "granular"],
  splintery: ["uneven"],
  earthy: ["granular", "uneven"],
  hackly: [],
  granular: ["uneven", "earthy"],
};

const HABIT_GROUPS: readonly (readonly CrystalHabit[])[] = [
  ["massive", "granular", "earthy"],
  ["prismatic", "bladed"],
  ["platy", "bladed"],
  ["fibrous", "bladed"],
  ["cubic", "granular"],
  ["botryoidal", "massive"],
  ["dendritic", "massive"],
  ["banded", "massive"],
];

export function cleavageNear(a: CleavageClass, b: CleavageClass): boolean {
  return a !== b && CLEAVAGE_NEAR[a].includes(b);
}

export function fractureNear(a: FractureClass, b: FractureClass): boolean {
  return a !== b && FRACTURE_NEAR[a].includes(b);
}

export function habitNear(a: CrystalHabit, b: CrystalHabit): boolean {
  if (a === b) return false;
  return HABIT_GROUPS.some((group) => group.includes(a) && group.includes(b));
}

/** Hand-specimen habits. Used only as a soft score, never as a filter. */
const HABITS: Record<string, readonly CrystalHabit[]> = {
  quartz: ["prismatic", "massive"],
  orthoclase: ["massive", "prismatic"],
  plagioclase: ["massive", "prismatic"],
  muscovite: ["platy"],
  biotite: ["platy"],
  calcite: ["massive", "prismatic"],
  dolomite: ["massive", "granular"],
  gypsum: ["massive", "fibrous", "platy"],
  hematite: ["massive", "earthy", "platy", "botryoidal"],
  magnetite: ["massive", "granular"],
  goethite: ["earthy", "botryoidal", "fibrous"],
  pyrite: ["cubic", "massive"],
  chalcopyrite: ["massive"],
  galena: ["cubic", "massive"],
  sphalerite: ["massive", "granular"],
  cassiterite: ["massive", "prismatic"],
  tourmaline: ["prismatic"],
  garnet: ["granular"],
  olivine: ["granular"],
  augite: ["prismatic"],
  hornblende: ["prismatic", "bladed"],
  chlorite: ["platy"],
  halite: ["cubic"],
  fluorite: ["cubic"],
  apatite: ["prismatic", "massive"],
  beryl: ["prismatic"],
  topaz: ["prismatic"],
  zircon: ["prismatic"],
  rutile: ["prismatic"],
  ilmenite: ["massive", "platy"],
  chromite: ["massive", "granular"],
  pyrrhotite: ["massive"],
  malachite: ["botryoidal", "banded"],
  azurite: ["massive", "prismatic"],
  gold: ["massive", "dendritic"],
  copper: ["massive", "dendritic"],
  graphite: ["platy", "massive"],
  molybdenite: ["platy"],
  barite: ["bladed", "massive"],
  talc: ["platy", "massive"],
  serpentine: ["massive", "fibrous"],
  epidote: ["prismatic", "massive"],
  kyanite: ["bladed"],
  spodumene: ["prismatic"],
  opal: ["massive"],
  chalcedony: ["massive", "botryoidal"],
  siderite: ["massive", "granular"],
  bornite: ["massive"],
  arsenopyrite: ["prismatic", "massive"],
  scheelite: ["massive"],
  wolframite: ["bladed"],
  coltan: ["massive", "prismatic"],
  corundum: ["prismatic", "massive"],
  cerussite: ["massive", "prismatic"],
  cuprite: ["massive", "cubic"],
  rhodonite: ["massive"],
  stibnite: ["bladed", "prismatic"],
  prehnite: ["botryoidal", "massive"],
  kaolinite: ["earthy"],
  anhydrite: ["massive"],
  lepidolite: ["platy"],
  monazite: ["massive", "granular"],
  granite: ["massive", "granular"],
  basalt: ["massive"],
  sandstone: ["granular"],
  limestone: ["massive"],
  shale: ["platy"],
  schist: ["platy"],
  gneiss: ["banded"],
  dolerite: ["massive", "granular"],
  quartzite: ["massive"],
  marble: ["massive", "granular"],
  slate: ["platy"],
  coal: ["massive", "banded"],
  bauxite: ["earthy"],
  chert: ["massive"],
  rhyolite: ["massive"],
  pegmatite: ["massive", "granular"],
  gabbro: ["massive", "granular"],
  bif: ["banded"],
};

export function habitsOf(mineral: Mineral): readonly CrystalHabit[] {
  return HABITS[mineral.id] ?? [];
}
