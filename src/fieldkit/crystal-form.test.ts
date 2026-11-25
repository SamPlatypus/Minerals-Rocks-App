import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { crystalFormFor } from "./crystal-form.ts";
import { MineralRepository } from "./repository.ts";

const minerals = MineralRepository.loadEmbedded().all();

describe("crystal forms", () => {
  it("draws the seven systems and stays quiet for everything else", () => {
    for (const system of ["Cubic", "Tetragonal", "Orthorhombic", "Hexagonal", "Trigonal", "Monoclinic", "Triclinic"]) {
      const faces = crystalFormFor(system);
      assert.ok(faces && faces.length >= 3);
      for (const face of faces) assert.match(face, /^M.+Z$/);
    }
    assert.equal(crystalFormFor("Amorphous"), null);
    assert.equal(crystalFormFor("Phaneritic igneous"), null);
    assert.equal(crystalFormFor(""), null);
  });

  it("covers every mineral and leaves rocks without a form", () => {
    for (const mineral of minerals) {
      const faces = crystalFormFor(mineral.crystalSystem);
      if (mineral.isRock || mineral.crystalSystem === "Amorphous") {
        assert.equal(faces, null, mineral.id);
      } else {
        assert.ok(faces, mineral.id);
      }
    }
  });
});
