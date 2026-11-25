/**
 * Crystal-form hook — Pass 8.
 *
 * A later shared viewer can call `crystalFormFor` and draw these faces,
 * or replace them. This pass only has the seven crystal systems.
 * Rocks, amorphous material, and unknown names return null.
 * No network, and nothing here is scored.
 */

/** Closed faces, back to front, in a 88×72 space. */
const CRYSTAL_FORMS: Record<string, readonly string[]> = {
  Cubic: [
    "M44 12 L66 24 L44 36 L22 24 Z",
    "M22 24 L44 36 L44 60 L22 48 Z",
    "M44 36 L66 24 L66 48 L44 60 Z",
  ],
  Tetragonal: [
    "M44 8 L62 18 L44 28 L26 18 Z",
    "M26 18 L44 28 L44 62 L26 52 Z",
    "M44 28 L62 18 L62 52 L44 62 Z",
  ],
  Orthorhombic: [
    "M46 16 L74 28 L46 38 L16 26 Z",
    "M16 26 L46 38 L46 56 L16 44 Z",
    "M46 38 L74 28 L74 46 L46 56 Z",
  ],
  Hexagonal: [
    "M30 16 L50 12 L66 22 L58 34 L34 36 L18 24 Z",
    "M18 24 L34 36 L34 58 L18 46 Z",
    "M34 36 L58 34 L58 56 L34 58 Z",
    "M58 34 L66 22 L66 44 L58 56 Z",
  ],
  Trigonal: [
    "M40 14 L64 20 L52 36 L24 28 Z",
    "M24 28 L52 36 L40 60 L14 48 Z",
    "M52 36 L64 20 L56 44 L40 60 Z",
  ],
  Monoclinic: [
    "M48 12 L70 22 L48 34 L22 26 Z",
    "M22 26 L48 34 L40 58 L14 48 Z",
    "M48 34 L70 22 L62 46 L40 58 Z",
  ],
  Triclinic: [
    "M46 16 L72 18 L50 34 L20 30 Z",
    "M20 30 L50 34 L38 60 L12 50 Z",
    "M50 34 L72 18 L64 40 L38 60 Z",
  ],
};

/** Face paths for a crystal system, or null when this name has no form. */
export function crystalFormFor(system: string): readonly string[] | null {
  return CRYSTAL_FORMS[system] ?? null;
}

export const CRYSTAL_SYSTEMS = Object.keys(CRYSTAL_FORMS);
