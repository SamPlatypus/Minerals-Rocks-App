import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { attachPhoto, cameraFailure } from "./camera.ts";
import { observationHasEvidence } from "./engine.ts";
import { MineralRepository } from "./repository.ts";
import type { PhotoRef } from "./types.ts";

const engine = MineralRepository.loadEmbedded().createEngine();

const photo: PhotoRef = {
  id: "shot-1",
  uri: "data:image/jpeg;base64,abc",
  light: "shade",
  takenAt: 1,
};

describe("reference photos", () => {
  it("maps a refused camera to denied and anything else to unavailable", () => {
    assert.equal(cameraFailure(new DOMException("no", "NotAllowedError")), "denied");
    assert.equal(cameraFailure(new DOMException("no", "SecurityError")), "denied");
    assert.equal(cameraFailure(new DOMException("missing", "NotFoundError")), "unavailable");
    assert.equal(cameraFailure(new DOMException("busy", "NotReadableError")), "unavailable");
    assert.equal(cameraFailure(new Error("boom")), "unavailable");
  });

  it("attaches a photo without becoming identification evidence", () => {
    const attached = attachPhoto({}, photo);
    assert.equal(attached.photos?.length, 1);
    assert.equal(attached.photos?.[0]?.light, "shade");
    assert.equal(observationHasEvidence(attached), false);
    assert.deepEqual(engine.identify(attached), []);
    const again = attachPhoto(attached, { ...photo, id: "shot-2", light: "flash" });
    assert.deepEqual(
      again.photos?.map((item) => item.light),
      ["shade", "flash"],
    );
  });

  it("leaves magnetite and hematite ranking unchanged when photos are attached", () => {
    const leap = { magnetic: "Strongly" as const };
    const quiet = { magnetic: "None" as const, streak: "red" as const };
    const withLeap = engine.identify({ ...leap, photos: [photo, { ...photo, id: "shot-2", light: "ambient" }] });
    const plainLeap = engine.identify(leap);
    assert.equal(withLeap[0]?.mineral.id, "magnetite");
    assert.ok(withLeap.every((match) => match.mineral.id !== "hematite"));
    assert.deepEqual(
      withLeap.map((match) => [match.mineral.id, match.score, match.nextTest?.id]),
      plainLeap.map((match) => [match.mineral.id, match.score, match.nextTest?.id]),
    );

    const withQuiet = engine.identify({ ...quiet, photos: [{ ...photo, light: "flash" }] });
    const plainQuiet = engine.identify(quiet);
    assert.equal(withQuiet[0]?.mineral.id, "hematite");
    assert.ok(withQuiet.every((match) => match.mineral.id !== "magnetite"));
    assert.deepEqual(
      withQuiet.map((match) => [match.mineral.id, match.score]),
      plainQuiet.map((match) => [match.mineral.id, match.score]),
    );
  });
});
