import type { AustralianRegion, ColorToken, DensityClass, Luster, MagneticResponse, Streak } from "./types.ts";

export const REGION_ORDER: readonly AustralianRegion[] = [
  "WA",
  "NT",
  "SA",
  "QLD",
  "NSW",
  "VIC",
  "TAS",
  "ACT",
];

export const MAGNETIC_LABEL: Record<MagneticResponse, string> = {
  Strongly: "Leaps",
  Weakly: "Tugs",
  None: "No pull",
};

export const DENSITY_LABEL: Record<DensityClass, string> = {
  Light: "Light",
  Average: "Average",
  Heavy: "Heavy",
  "Very heavy": "Very heavy",
};

export const COLOR_LABEL: Record<ColorToken, string> = {
  colorless: "Colourless",
  white: "White",
  grey: "Grey",
  black: "Black",
  brown: "Brown",
  red: "Red",
  pink: "Pink",
  orange: "Orange",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
  purple: "Purple",
  brass: "Brass",
  gold: "Gold",
  silver: "Silver",
  copper: "Copper",
};

export const STREAK_LABEL: Record<Streak, string> = {
  white: "White",
  colorless: "Colourless",
  grey: "Grey",
  black: "Black",
  red: "Red",
  "red-brown": "Red-brown",
  brown: "Brown",
  "yellow-brown": "Yellow-brown",
  "pale-brown": "Pale brown",
  "greenish-black": "Greenish black",
  "pale-green": "Pale green",
  blue: "Blue",
  "lead-grey": "Lead grey",
  copper: "Copper",
  gold: "Gold",
};

export const LUSTER_LABEL: Record<Luster, string> = {
  vitreous: "Vitreous",
  resinous: "Resinous",
  metallic: "Metallic",
  adamantine: "Adamantine",
  pearly: "Pearly",
  silky: "Silky",
  dull: "Dull",
  earthy: "Earthy",
  waxy: "Waxy",
  greasy: "Greasy",
  submetallic: "Submetallic",
};

export const MOHS_STEPS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10] as const;

export const HARDNESS_PRESETS = [
  { id: "nail", label: "Fingernail scratches it", hint: "≤ 2.5", min: 1, max: 2.5 },
  { id: "copper", label: "Copper scratches it", hint: "2.5–3.5", min: 2.5, max: 3.5 },
  { id: "knife", label: "Knife scratches it", hint: "3.5–5.5", min: 3.5, max: 5.5 },
  { id: "refuses", label: "Refuses a knife, will not mark glass", hint: "5.5–6", min: 5.5, max: 6 },
  { id: "glass", label: "Scratches glass, not quartz", hint: "5.5–7", min: 5.5, max: 7 },
  { id: "quartz", label: "Scratches quartz", hint: "≥ 7", min: 7, max: 10 },
] as const;

export function formatMohs(min: number, max: number): string {
  const text = (value: number) => String(value);
  return min === max ? text(min) : `${text(min)}–${text(max)}`;
}
