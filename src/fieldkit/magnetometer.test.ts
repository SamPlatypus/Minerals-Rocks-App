import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { IdentificationEngine } from "./engine.ts";
import {
  classifyMagneticWindows,
  collectMagneticWindow,
  mapMagneticDeviation,
  type MagneticVector,
  type MagnetometerPort,
} from "./magnetometer.ts";
import { MineralRepository } from "./repository.ts";

const engine = MineralRepository.loadEmbedded().createEngine();

function still(z: number, count = 6): MagneticVector[] {
  return Array.from({ length: count }, () => ({ x: 0, y: 0, z }));
}

describe("magnetometer mapping", () => {
  it("maps magnitude change onto the three engine categories", () => {
    assert.equal(mapMagneticDeviation(0), "None");
    assert.equal(mapMagneticDeviation(11.9), "None");
    assert.equal(mapMagneticDeviation(12), "Weakly");
    assert.equal(mapMagneticDeviation(64.9), "Weakly");
    assert.equal(mapMagneticDeviation(65), "Strongly");
    assert.equal(mapMagneticDeviation(400), "Strongly");
    assert.equal(mapMagneticDeviation(Number.NaN), "None");
  });

  it("ignores a phone that was only turned, and rejects a moving sample", () => {
    const turned = classifyMagneticWindows(
      Array.from({ length: 5 }, () => ({ x: 50, y: 0, z: 0 })),
      Array.from({ length: 5 }, () => ({ x: 0, y: 50, z: 0 })),
    );
    assert.equal(turned.ok && turned.reading.response, "None");
    assert.equal(turned.ok && Math.round(turned.reading.deviationUt), 0);

    const noisy = classifyMagneticWindows(still(50), [
      { x: 0, y: 0, z: 40 },
      { x: 0, y: 0, z: 40 },
      { x: 0, y: 0, z: 120 },
      { x: 0, y: 0, z: 40 },
      { x: 0, y: 0, z: 40 },
    ]);
    assert.deepEqual(noisy, { ok: false, reason: "noisy" });
    assert.deepEqual(classifyMagneticWindows(still(50, 2), still(200)), { ok: false, reason: "empty" });
  });

  it("averages a scripted sensor so one spike cannot pretend to be a leap", async () => {
    const windows = [
      still(50),
      [...still(70, 5), { x: 0, y: 0, z: 95 }, ...still(70, 5)],
    ];
    let phase = 0;
    const port: MagnetometerPort = {
      available: () => true,
      listen(onReading) {
        const frames = windows[phase] ?? [];
        phase += 1;
        for (const frame of frames) onReading(frame);
        return () => {};
      },
    };
    const baseline = await collectMagneticWindow(port, 15);
    const sample = await collectMagneticWindow(port, 15);
    const classified = classifyMagneticWindows(baseline, sample);
    assert.equal(classified.ok, true);
    if (!classified.ok) return;
    assert.equal(classified.reading.response, "Weakly");
    assert.ok(classified.reading.deviationUt < 65);
  });
});

describe("magnetometer and the engine", () => {
  it("sends a leap to the engine and drops hematite", () => {
    const classified = classifyMagneticWindows(still(48), still(190));
    assert.equal(classified.ok && classified.reading.response, "Strongly");
    if (!classified.ok) return;
    const matches = engine.identify({ magnetic: classified.reading.response });
    assert.equal(matches[0]?.mineral.id, "magnetite");
    assert.ok(matches.every((match) => match.mineral.id !== "hematite"));
    assert.ok(matches[0]?.ruledOut.some((item) => item.id === "hematite" && item.reason === "magnetism"));
    assert.equal(matches[0]?.nextTest?.id, "hardness");
  });

  it("sends no pull plus a red streak and keeps hematite first", () => {
    const classified = classifyMagneticWindows(still(52), still(55));
    assert.equal(classified.ok && classified.reading.response, "None");
    if (!classified.ok) return;
    const matches = engine.identify({
      magnetic: classified.reading.response,
      streak: "red",
    });
    assert.equal(matches[0]?.mineral.id, "hematite");
    assert.ok(matches.every((match) => match.mineral.id !== "magnetite"));
    assert.ok(matches[0]?.nextTest);
  });
});
