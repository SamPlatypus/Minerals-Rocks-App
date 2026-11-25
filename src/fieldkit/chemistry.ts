import type { ChemistryBridge, Mineral } from "./types.ts";

/**
 * Chemistry bridge — Pass 9.
 *
 * `createChemistryBridge` is the only entry the kit needs. Omit the second
 * argument and it reads the embedded dataset. Pass a bench and each call
 * prefers that bench, then the embedded value when the bench returns null
 * or throws. Nothing here scores, stores, or uses the network.
 */

export function createEmbeddedChemistryBridge(lookup: {
  byId(mineralId: string): Mineral | undefined;
}): ChemistryBridge {
  return {
    getFormula(mineralId: string): string | null {
      return lookup.byId(mineralId)?.formula ?? null;
    },
    getCrystalSystem(mineralId: string): string | null {
      return lookup.byId(mineralId)?.crystalSystem ?? null;
    },
    openStructureViewer(mineralId: string): string | null {
      return lookup.byId(mineralId)?.crystalSystem ?? null;
    },
  };
}

/** Local bridge, or a local bridge that asks an optional bench first. */
export function createChemistryBridge(
  lookup: { byId(mineralId: string): Mineral | undefined },
  external?: ChemistryBridge | null,
): ChemistryBridge {
  const local = createEmbeddedChemistryBridge(lookup);
  if (!external) return local;
  return {
    getFormula: (id) => prefer(() => external.getFormula(id), () => local.getFormula(id)),
    getCrystalSystem: (id) =>
      prefer(() => external.getCrystalSystem(id), () => local.getCrystalSystem(id)),
    openStructureViewer: (id) =>
      prefer(() => external.openStructureViewer(id), () => local.openStructureViewer(id)),
  };
}

export function formulaFrom(bridge: ChemistryBridge, mineral: Mineral): string {
  return textFrom(() => bridge.getFormula(mineral.id)) ?? mineral.formula;
}

export function crystalSystemFrom(bridge: ChemistryBridge, mineral: Mineral): string {
  return textFrom(() => bridge.getCrystalSystem(mineral.id)) ?? mineral.crystalSystem;
}

/** System name for the local crystal-form drawing. */
export function structureFrom(bridge: ChemistryBridge, mineral: Mineral): string {
  return textFrom(() => bridge.openStructureViewer(mineral.id)) ?? mineral.crystalSystem;
}

function prefer(primary: () => string | null, fallback: () => string | null): string | null {
  return textFrom(primary) ?? textFrom(fallback);
}

function textFrom(read: () => string | null): string | null {
  try {
    const value = read();
    if (typeof value !== "string" || !value.trim()) return null;
    return value;
  } catch {
    return null;
  }
}
