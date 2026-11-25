import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMemoryLog, parseEntry, rememberObservation } from "./log.ts";
import { MineralRepository } from "./repository.ts";
import type { Observation, PhotoRef } from "./types.ts";

const engine = MineralRepository.loadEmbedded().createEngine();

const photo: PhotoRef = {
  id: "shot-1",
  uri: "data:image/jpeg;base64,abc",
  light: "shade",
  takenAt: 5,
};

const quiet: Observation = {
  magnetic: "None",
  streak: "red",
  colorFresh: "grey",
  colorWeathered: "red",
  region: "VIC",
  luster: "metallic",
  densityClass: "Very heavy",
  cleavage: "none",
  fracture: "uneven",
  habit: "earthy",
  isRock: false,
  photos: [photo],
};

describe("field log", () => {
  it("reloads photos, sampled colours, and the same ranking", async () => {
    const log = createMemoryLog();
    const saved = await log.save(quiet, "  track cut  ", 1_735_000_000_000);
    photo.uri = "data:image/jpeg;base64,changed";
    const loaded = await log.read(saved.id);
    assert.ok(loaded);
    assert.equal(loaded.notes, "track cut");
    assert.equal(loaded.savedAt, 1_735_000_000_000);
    assert.equal(loaded.observation.photos?.[0]?.uri, "data:image/jpeg;base64,abc");
    assert.equal(loaded.observation.colorFresh, "grey");
    assert.equal(loaded.observation.colorWeathered, "red");
    assert.equal(loaded.observation.cleavage, "none");
    assert.equal(loaded.observation.habit, "earthy");
    const before = engine.identify(quiet);
    const after = engine.identify(loaded.observation);
    assert.equal(after[0]?.mineral.id, "hematite");
    assert.ok(after.every((match) => match.mineral.id !== "magnetite"));
    assert.deepEqual(
      after.map((match) => [match.mineral.id, match.score, match.nextTest?.id]),
      before.map((match) => [match.mineral.id, match.score, match.nextTest?.id]),
    );
    photo.uri = "data:image/jpeg;base64,abc";
  });

  it("keeps a leap on magnetite after a round trip, and lists newest first", async () => {
    const log = createMemoryLog();
    const leap: Observation = {
      magnetic: "Strongly",
      photos: [photo, { ...photo, id: "shot-2", light: "flash" }],
    };
    const older = await log.save({ magnetic: "None", streak: "red" }, "", 10);
    const newer = await log.save(leap, "ridge", 20);
    const listed = await log.list();
    assert.deepEqual(
      listed.map((item) => item.id),
      [newer.id, older.id],
    );
    assert.equal(listed[0]?.photoCount, 2);
    assert.equal(listed[0]?.magnetic, "Strongly");
    const loaded = await log.read(newer.id);
    assert.ok(loaded);
    const ranked = engine.identify(loaded.observation);
    assert.equal(ranked[0]?.mineral.id, "magnetite");
    assert.ok(ranked.every((match) => match.mineral.id !== "hematite"));
    assert.ok(ranked[0]?.ruledOut.some((item) => item.id === "hematite"));
    await log.remove(newer.id);
    assert.equal(await log.read(newer.id), null);
    assert.equal((await log.list()).length, 1);
  });

  it("drops a bad photo and still ranks when the log cannot be written", async () => {
    const parsed = parseEntry({
      id: "entry-1",
      savedAt: 10,
      notes: "keep",
      observation: {
        magnetic: "Strongly",
        photos: [
          { id: "remote", uri: "https://example.com/a.jpg", light: "ambient", takenAt: 1 },
          photo,
        ],
      },
    });
    assert.equal(parsed?.observation.photos?.length, 1);
    assert.equal(parsed?.observation.photos?.[0]?.uri, photo.uri);
    assert.equal(engine.identify(parsed!.observation)[0]?.mineral.id, "magnetite");
    assert.equal(parseEntry(null), null);
    assert.equal(parseEntry({ id: "", savedAt: 1, notes: "", observation: {} }), null);

    const failing = {
      async list() {
        throw new Error("closed");
      },
      async read() {
        throw new Error("closed");
      },
      async save() {
        throw new Error("quota");
      },
      async remove() {
        throw new Error("closed");
      },
    };
    const observation = { magnetic: "Strongly" as const };
    assert.equal(await rememberObservation(failing, observation, "note"), null);
    assert.equal(engine.identify(observation)[0]?.mineral.id, "magnetite");
  });
});
