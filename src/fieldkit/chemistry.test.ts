import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createChemistryBridge,
  crystalSystemFrom,
  formulaFrom,
  structureFrom,
} from "./chemistry.ts";
import { MineralRepository } from "./repository.ts";
import type { ChemistryBridge } from "./types.ts";

const repository = MineralRepository.loadEmbedded();
const quartz = repository.byId("quartz");
const magnetite = repository.byId("magnetite");
const granite = repository.byId("granite");
assert.ok(quartz && magnetite && granite);

describe("chemistry bridge", () => {
  it("answers from the embedded dataset when no bench is linked", () => {
    const bridge = createChemistryBridge(repository);
    assert.equal(bridge.getFormula("quartz"), "SiO₂");
    assert.equal(bridge.getCrystalSystem("quartz"), "Trigonal");
    assert.equal(bridge.openStructureViewer("magnetite"), "Cubic");
    assert.equal(bridge.getFormula("nope"), null);
    assert.equal(bridge.openStructureViewer("nope"), null);
    assert.equal(formulaFrom(bridge, quartz), quartz.formula);
    assert.equal(structureFrom(bridge, granite), "Phaneritic igneous");
  });

  it("prefers a supplied bench and falls back when that bench fails", () => {
    const external: ChemistryBridge = {
      getFormula: (id) => (id === "quartz" ? "SiO2 bench" : null),
      getCrystalSystem: () => null,
      openStructureViewer: (id) => (id === "magnetite" ? "Cubic" : null),
    };
    const bridged = createChemistryBridge(repository, external);
    assert.equal(formulaFrom(bridged, quartz), "SiO2 bench");
    assert.equal(crystalSystemFrom(bridged, quartz), "Trigonal");
    assert.equal(structureFrom(bridged, magnetite), "Cubic");
    assert.equal(structureFrom(bridged, quartz), "Trigonal");

    const failing: ChemistryBridge = {
      getFormula: () => {
        throw new Error("bench down");
      },
      getCrystalSystem: () => {
        throw new Error("bench down");
      },
      openStructureViewer: () => {
        throw new Error("viewer down");
      },
    };
    const safe = createChemistryBridge(repository, failing);
    assert.equal(formulaFrom(safe, quartz), "SiO₂");
    assert.equal(crystalSystemFrom(safe, quartz), "Trigonal");
    assert.equal(structureFrom(safe, magnetite), "Cubic");
    assert.equal(structureFrom(safe, granite), "Phaneritic igneous");
  });
});
