import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createEmbeddedChemistryBridge } from "./chemistry.ts";
import { IdentificationEngine, openingTest } from "./engine.ts";
import { MINERALS } from "./minerals.ts";
import { MineralRepository } from "./repository.ts";
import { cleavageOf, habitsOf } from "./traits.ts";
import {
  AUSTRALIAN_REGIONS,
  COLOR_TOKENS,
  LUSTER_TOKENS,
  MAGNETIC_RESPONSES,
  OBSERVATION_FLOW,
  STREAK_TOKENS,
} from "./types.ts";

const repository = MineralRepository.loadEmbedded();
const engine = repository.createEngine();
const bridge = createEmbeddedChemistryBridge(repository);

const REQUIRED = [
  "quartz",
  "orthoclase",
  "plagioclase",
  "muscovite",
  "biotite",
  "calcite",
  "dolomite",
  "gypsum",
  "hematite",
  "magnetite",
  "goethite",
  "pyrite",
  "chalcopyrite",
  "galena",
  "sphalerite",
  "cassiterite",
  "tourmaline",
  "garnet",
  "olivine",
  "augite",
  "hornblende",
  "granite",
  "basalt",
  "sandstone",
  "limestone",
  "shale",
  "schist",
  "gneiss",
];

describe("catalog", () => {
  it("holds a curated set and the required species", () => {
    assert.ok(MINERALS.length >= 60 && MINERALS.length <= 80, `count ${MINERALS.length}`);
    const ids = new Set(MINERALS.map((mineral) => mineral.id));
    assert.equal(ids.size, MINERALS.length);
    for (const id of REQUIRED) assert.ok(ids.has(id), id);
    assert.ok(MINERALS.some((mineral) => mineral.id === "augite" && /pyroxene/i.test(mineral.name)));
    assert.ok(
      MINERALS.some((mineral) => mineral.id === "hornblende" && /amphibole/i.test(mineral.name)),
    );
  });

  it("keeps values inside the published vocabularies", () => {
    const colors = new Set<string>(COLOR_TOKENS);
    const streaks = new Set<string>(STREAK_TOKENS);
    const lusters = new Set<string>(LUSTER_TOKENS);
    const magnetic = new Set<string>(MAGNETIC_RESPONSES);
    const regions = new Set<string>(AUSTRALIAN_REGIONS);
    for (const mineral of MINERALS) {
      assert.ok(mineral.hardnessMin <= mineral.hardnessMax, mineral.id);
      assert.ok(mineral.hardnessMin >= 1 && mineral.hardnessMax <= 10, mineral.id);
      assert.ok(mineral.confirmNote.length > 20, mineral.id);
      assert.ok(mineral.australianRegions.length > 0, mineral.id);
      assert.ok(magnetic.has(mineral.magnetic), mineral.id);
      assert.ok(streaks.has(mineral.streak), mineral.id);
      assert.ok(lusters.has(mineral.luster), mineral.id);
      for (const region of mineral.australianRegions) assert.ok(regions.has(region), mineral.id);
      for (const color of [...mineral.colorFresh, ...mineral.colorWeathered]) {
        assert.ok(colors.has(color), `${mineral.id} ${color}`);
      }
      for (const id of mineral.confusions) {
        assert.ok(idsHave(id), `${mineral.id} → ${id}`);
        assert.notEqual(id, mineral.id);
      }
    }
  });
});

function idsHave(id: string): boolean {
  return MINERALS.some((mineral) => mineral.id === id);
}

describe("IdentificationEngine", () => {
  it("returns nothing until there is evidence", () => {
    assert.deepEqual(engine.identify({}), []);
    assert.deepEqual(engine.identify({ weathered: true }), []);
    assert.deepEqual(engine.identify({ region: "WA" }), []);
    assert.equal(engine.report({}).nextTest?.id, "magnetic");
    assert.equal(engine.report({}).nextTest?.prompt, openingTest().prompt);
    assert.equal(engine.report({ photos: [{ id: "p", uri: "data:image/jpeg,x", light: "ambient", takenAt: 1 }] }).matches.length, 0);
  });

  it("ignores a hardness or streak the field does not use", () => {
    const magnet = engine.identify({ magnetic: "None" });
    const wild = engine.identify({
      magnetic: "None",
      hardnessMin: 40,
      hardnessMax: -2,
      hardnessBracket: "diamond" as "glass",
      streak: "neon" as "white",
    });
    assert.deepEqual(
      wild.map((match) => match.mineral.id),
      magnet.map((match) => match.mineral.id),
    );
    assert.doesNotThrow(() => engine.report({ hardnessBracket: "diamond" as "glass" }));
    assert.equal(engine.report({ hardnessMin: Number.NaN, hardnessMax: Number.POSITIVE_INFINITY }).matches.length, 0);
  });

  it("keeps quartz and feldspar both open on hardness and colour", () => {
    const matches = engine.identify({ hardnessMin: 6, hardnessMax: 7, color: "pink" });
    const quartz = matches.find((match) => match.mineral.id === "quartz");
    const feldspar = matches.find((match) => match.mineral.id === "orthoclase");
    assert.ok(quartz && feldspar);
    assert.equal(quartz.score, feldspar.score);
    assert.ok(quartz.remainingAmbiguities.some((line) => /orthoclase/i.test(line)));
    assert.ok(feldspar.remainingAmbiguities.some((line) => /quartz/i.test(line) && /cleav/i.test(line)));
  });

  it("puts magnetite first and excludes hematite when the specimen leaps", () => {
    const report = engine.report({
      magnetic: "Strongly",
      streak: "black",
      densityClass: "Very heavy",
      color: "black",
      luster: "metallic",
      isRock: false,
    });
    assert.equal(report.matches[0]?.mineral.id, "magnetite");
    assert.ok(report.matches.every((match) => match.mineral.id !== "hematite"));
    assert.ok(report.matches.every((match) => match.mineral.id !== "pyrite"));
    assert.ok(
      report.matches[0]?.ruledOut.some((item) => item.id === "hematite" && item.reason === "magnetism"),
    );
    assert.equal(report.nextTest?.id, "hardness");
  });

  it("puts hematite first when the streak is red-brown and there is no pull", () => {
    const matches = engine.identify({
      magnetic: "None",
      streak: "red-brown",
      densityClass: "Very heavy",
      color: "grey",
      luster: "metallic",
      isRock: false,
    });
    assert.equal(matches[0]?.mineral.id, "hematite");
    assert.ok(matches.every((match) => match.mineral.id !== "magnetite"));
  });

  it("separates gypsum from calcite on a fingernail bracket", () => {
    const matches = engine.identify({
      hardnessMin: 1,
      hardnessMax: 2.5,
      densityClass: "Light",
      color: "white",
      streak: "white",
      luster: "pearly",
      isRock: false,
    });
    assert.equal(matches[0]?.mineral.id, "gypsum");
    assert.ok(matches.every((match) => match.mineral.id !== "calcite"));
    assert.ok(matches[0]?.ruledOut.some((item) => item.id === "calcite" && item.reason === "hardness"));
  });

  it("drops feldspar once the specimen scratches quartz", () => {
    const matches = engine.identify({
      hardnessMin: 7,
      hardnessMax: 10,
      luster: "vitreous",
      color: "colorless",
      streak: "white",
      magnetic: "None",
      isRock: false,
    });
    assert.ok(matches.some((match) => match.mineral.id === "quartz"));
    assert.ok(matches.every((match) => match.mineral.id !== "orthoclase"));
    assert.ok(matches.every((match) => match.mineral.id !== "plagioclase"));
  });

  it("splits calcite from dolomite on an exact Mohs 3", () => {
    const atThree = engine.identify({
      hardnessMin: 3,
      hardnessMax: 3,
      color: "white",
      streak: "white",
      luster: "vitreous",
      densityClass: "Average",
      magnetic: "None",
    });
    assert.ok(atThree.some((match) => match.mineral.id === "calcite"));
    assert.ok(atThree.every((match) => match.mineral.id !== "dolomite"));
    const calcite = atThree.find((match) => match.mineral.id === "calcite");
    assert.ok(calcite?.ruledOut.some((item) => item.id === "dolomite" && item.reason === "hardness"));
    assert.ok(
      calcite?.remainingAmbiguities.some((line) => /anhydrite/i.test(line) && /fizz/i.test(line)),
    );

    const atFour = engine.identify({
      hardnessMin: 3.5,
      hardnessMax: 4,
      color: "white",
      streak: "white",
      luster: "vitreous",
      densityClass: "Average",
      magnetic: "None",
    });
    assert.ok(atFour.some((match) => match.mineral.id === "dolomite"));
    assert.ok(atFour.every((match) => match.mineral.id !== "calcite"));
  });

  it("adds a location bonus without excluding other states", () => {
    const base = {
      magnetic: "None" as const,
      hardnessMin: 6,
      hardnessMax: 7,
      streak: "white" as const,
      densityClass: "Very heavy" as const,
      color: "brown" as const,
      luster: "adamantine" as const,
    };
    const tagged = engine.identify({ ...base, region: "TAS" });
    const plain = engine.identify(base);
    const withRegion = tagged.find((match) => match.mineral.id === "cassiterite");
    const without = plain.find((match) => match.mineral.id === "cassiterite");
    assert.ok(withRegion && without);
    assert.ok(withRegion.score > without.score);
    assert.ok(withRegion.matchedProperties.includes("Occurs in TAS"));
    assert.equal(tagged[0]?.mineral.id, "cassiterite");
  });

  it("keeps the hematite ambiguity open until streak or magnetism is tested", () => {
    const matches = engine.identify({
      color: "black",
      densityClass: "Very heavy",
      hardnessMin: 5,
      hardnessMax: 6.5,
    });
    const magnetite = matches.find((match) => match.mineral.id === "magnetite");
    assert.ok(magnetite);
    assert.ok(
      magnetite.remainingAmbiguities.some((line) => /hematite/i.test(line) && /streak/i.test(line)),
    );
    assert.equal(magnetite.nextTest?.id, "magnetic");
  });

  it("lets a strong magnet lead and drops hematite on that test alone", () => {
    const matches = engine.identify({ magnetic: "Strongly" });
    assert.equal(matches[0]?.mineral.id, "magnetite");
    assert.ok(matches.every((match) => match.mineral.id !== "hematite"));
    assert.ok(matches[0]?.ruledOut.some((item) => item.id === "hematite"));
  });

  it("lets a red streak with no pull put hematite first", () => {
    const matches = engine.identify({ magnetic: "None", streak: "red" });
    assert.equal(matches[0]?.mineral.id, "hematite");
    assert.ok(matches.every((match) => match.mineral.id !== "magnetite"));
    assert.ok(matches[0]?.matchedProperties.includes("Streak matches"));
  });

  it("raises gypsum and the other soft light names on a fingernail and a light heft", () => {
    const matches = engine.identify({ hardnessBracket: "fingernail", densityClass: "Light" });
    const gypsum = matches.findIndex((match) => match.mineral.id === "gypsum");
    assert.ok(gypsum >= 0 && gypsum < 5);
    assert.ok(matches.every((match) => match.mineral.id !== "calcite"));
    assert.ok(matches.every((match) => match.mineral.densityClass === "Light" || match.score < matches[0].score));
    assert.equal(matches[0]?.nextTest?.id, "streak");
  });

  it("reorders on an Australian state and never removes a survivor", () => {
    const wide = new IdentificationEngine(repository.all(), MINERALS.length);
    const base = {
      magnetic: "None" as const,
      streak: "white" as const,
      luster: "vitreous" as const,
    };
    const plain = wide.report(base);
    const placed = wide.report({ ...base, region: "ACT" });
    assert.equal(placed.passedHardFilters, plain.passedHardFilters);
    const plainIds = plain.matches.map((match) => match.mineral.id).sort();
    const placedIds = placed.matches.map((match) => match.mineral.id).sort();
    assert.deepEqual(placedIds, plainIds);
    for (const match of placed.matches) {
      const before = plain.matches.find((item) => item.mineral.id === match.mineral.id);
      assert.ok(before);
      const delta = match.score - before.score;
      assert.ok(delta === 0 || delta === 8);
    }
    const outsider = MINERALS.find(
      (mineral) => mineral.magnetic === "None" && !mineral.australianRegions.includes("ACT"),
    );
    assert.ok(outsider);
    assert.ok(placed.matches.some((match) => match.mineral.id === outsider.id));
    assert.equal(placed.nextTest?.id, "hardness");
  });

  it("raises a tagged state by the small bonus and leaves other states alone", () => {
    const wide = new IdentificationEngine(repository.all(), MINERALS.length);
    const base = { isRock: true as const };
    const plain = wide.report(base);
    const qld = wide.report({ ...base, region: "QLD" });
    const vic = wide.report({ ...base, region: "VIC" });
    assert.equal(qld.passedHardFilters, plain.passedHardFilters);
    assert.equal(vic.passedHardFilters, plain.passedHardFilters);
    const before = plain.matches.find((match) => match.mineral.id === "bauxite");
    const inQld = qld.matches.find((match) => match.mineral.id === "bauxite");
    const inVic = vic.matches.find((match) => match.mineral.id === "bauxite");
    assert.ok(before && inQld && inVic);
    assert.equal(inQld.score - before.score, 8);
    assert.equal(inVic.score, before.score);
    assert.ok(inQld.matchedProperties.includes("Occurs in QLD"));
    assert.ok(!inVic.matchedProperties.some((line) => line.startsWith("Occurs in")));
    const opal = MINERALS.find((mineral) => mineral.id === "opal");
    const spodumene = MINERALS.find((mineral) => mineral.id === "spodumene");
    assert.ok(opal && spodumene);
    assert.deepEqual([...opal.australianRegions].sort(), ["NSW", "QLD", "SA"]);
    assert.deepEqual([...spodumene.australianRegions].sort(), ["NT", "WA"]);
  });
});

describe("observation flow", () => {
  it("walks tests in field order and stops when the survivors no longer split", () => {
    assert.deepEqual(OBSERVATION_FLOW.slice(0, 4), ["magnetic", "hardness", "streak", "luster"]);
    const open = engine.report({ color: "black", densityClass: "Very heavy" });
    assert.equal(open.nextTest?.id, "magnetic");
    const afterMagnet = engine.report({
      color: "black",
      densityClass: "Very heavy",
      magnetic: "Strongly",
    });
    assert.equal(afterMagnet.nextTest?.id, "hardness");
    const settled = engine.report({
      magnetic: "Strongly",
      hardnessMin: 5.5,
      hardnessMax: 6.5,
      streak: "black",
      luster: "metallic",
      cleavage: "none",
      fracture: "uneven",
      densityClass: "Very heavy",
      color: "black",
      habit: "massive",
      region: "WA",
      isRock: false,
    });
    assert.equal(settled.matches[0]?.mineral.id, "magnetite");
    assert.equal(settled.nextTest, null);
  });

  it("reads cleavage text into field classes and habits for every entry", () => {
    assert.deepEqual(cleavageOf("Two directions, near 90°"), ["two-right"]);
    assert.deepEqual(cleavageOf("Two directions, about 60° and 120°"), ["two-oblique"]);
    assert.deepEqual(cleavageOf("Perfect cubic, three directions at 90°"), ["cubic"]);
    assert.ok(cleavageOf("Perfect rhombohedral, three directions").includes("rhombic"));
    assert.deepEqual(cleavageOf("None"), ["none"]);
    for (const mineral of MINERALS) {
      assert.ok(habitsOf(mineral).length > 0, mineral.id);
    }
  });
});

describe("ChemistryBridge", () => {
  it("reads the embedded formula and returns null for an unknown id", () => {
    assert.equal(bridge.getFormula("quartz"), "SiO₂");
    assert.equal(bridge.getCrystalSystem("quartz"), "Trigonal");
    assert.equal(bridge.getFormula("nope"), null);
    assert.equal(bridge.getCrystalSystem("nope"), null);
  });
});

describe("engine wiring", () => {
  it("uses the same catalog the repository loaded", () => {
    const local = new IdentificationEngine(repository.all());
    assert.equal(local.report({ magnetic: "Strongly" }).catalogSize, MINERALS.length);
  });
});
