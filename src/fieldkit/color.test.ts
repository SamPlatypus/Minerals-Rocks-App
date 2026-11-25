import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { averageRgb, containPoint, rgbToColorToken } from "./color.ts";
import { MineralRepository } from "./repository.ts";

const engine = MineralRepository.loadEmbedded().createEngine();

describe("colour sampling", () => {
  it("maps plain colours and keeps yellow from becoming gold", () => {
    assert.equal(rgbToColorToken({ r: 0, g: 0, b: 0 }), "black");
    assert.equal(rgbToColorToken({ r: 250, g: 250, b: 250 }), "white");
    assert.equal(rgbToColorToken({ r: 210, g: 210, b: 208 }), "colorless");
    assert.equal(rgbToColorToken({ r: 128, g: 128, b: 128 }), "grey");
    assert.equal(rgbToColorToken({ r: 190, g: 30, b: 30 }), "red");
    assert.equal(rgbToColorToken({ r: 240, g: 170, b: 180 }), "pink");
    assert.equal(rgbToColorToken({ r: 220, g: 110, b: 20 }), "orange");
    assert.equal(rgbToColorToken({ r: 110, g: 60, b: 25 }), "brown");
    assert.equal(rgbToColorToken({ r: 240, g: 210, b: 40 }), "yellow");
    assert.equal(rgbToColorToken({ r: 30, g: 140, b: 50 }), "green");
    assert.equal(rgbToColorToken({ r: 30, g: 70, b: 190 }), "blue");
    assert.equal(rgbToColorToken({ r: 130, g: 40, b: 170 }), "purple");
  });

  it("averages a patch and ignores a letterbox tap", () => {
    const pixels = new Uint8ClampedArray([
      200, 0, 0, 255,
      0, 0, 200, 255,
      0, 0, 0, 0,
    ]);
    const average = averageRgb(pixels);
    assert.ok(average);
    assert.equal(Math.round(average.r), 100);
    assert.equal(Math.round(average.b), 100);
    assert.equal(
      containPoint({ width: 200, height: 100 }, { width: 100, height: 100 }, { x: 10, y: 50 }),
      null,
    );
    const hit = containPoint({ width: 200, height: 100 }, { width: 100, height: 100 }, { x: 100, y: 50 });
    assert.ok(hit);
    assert.equal(Math.round(hit.x * 100), 50);
    assert.equal(Math.round(hit.y * 100), 50);
  });

  it("lets a sampled colour change soft rank without beating a hard magnet filter", () => {
    const green = engine.identify({ colorFresh: rgbToColorToken({ r: 30, g: 140, b: 50 }) });
    const blue = engine.identify({ colorFresh: rgbToColorToken({ r: 30, g: 70, b: 190 }) });
    assert.equal(green[0]?.mineral.colorFresh.includes("green"), true);
    assert.notEqual(green[0]?.mineral.id, "azurite");
    assert.equal(blue[0]?.mineral.colorFresh.includes("blue"), true);
    assert.notEqual(blue[0]?.mineral.id, "malachite");
    assert.notEqual(green[0]?.mineral.id, blue[0]?.mineral.id);

    const leap = engine.identify({
      magnetic: "Strongly",
      colorFresh: "red",
      colorWeathered: "red",
    });
    assert.equal(leap[0]?.mineral.id, "magnetite");
    assert.ok(leap.every((match) => match.mineral.id !== "hematite"));
    assert.ok(leap[0]?.ruledOut.some((item) => item.id === "hematite" && item.reason === "magnetism"));

    const quiet = engine.identify({
      magnetic: "None",
      streak: "red",
      colorFresh: "grey",
    });
    assert.equal(quiet[0]?.mineral.id, "hematite");
    assert.ok(quiet.every((match) => match.mineral.id !== "magnetite"));
  });
});
