import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimateCooling } from "../cooling.ts";
import { calculateRunningCost } from "../cost.ts";
import { recommendCooler } from "../recommend.ts";

const sampleModels = [
  { id: "crest-65", name: "Crest 65", area: 450, throw: 38, watts: 160, dark: false },
  { id: "noir-75", name: "Noir 75", area: 550, throw: 42, watts: 175, dark: true },
  { id: "apex-90", name: "Apex 90", area: 650, throw: 48, watts: 195, dark: false },
  { id: "obsidian-110", name: "Obsidian 110", area: 900, throw: 58, watts: 240, dark: true },
];

describe("recommendCooler", () => {
  it("recommends Noir 75 for a 26 x 20 ft room (520 sq ft)", () => {
    const rec = recommendCooler(sampleModels, 26, 20);
    assert.ok(rec);
    assert.equal(rec.areaSqFt, 520);
    assert.equal(rec.model.name, "Noir 75");
    assert.equal(rec.count, 1);
  });

  it("recommends 2 x Obsidian 110 for a 49 x 30 ft room (1,470 sq ft)", () => {
    const rec = recommendCooler(sampleModels, 49, 30);
    assert.ok(rec);
    assert.equal(rec.areaSqFt, 1470);
    assert.equal(rec.model.name, "Obsidian 110");
    assert.equal(rec.count, 2);
  });
});

describe("calculateRunningCost", () => {
  it("calculates Rs 14 a day for 175 W, 10 hours, Rs 8/unit", () => {
    const result = calculateRunningCost(175, 10, 8);
    assert.equal(result.kwhPerDay, 1.75);
    assert.equal(result.costRounded, 14);
  });
});

describe("estimateCooling", () => {
  it("estimates 28 C out for 43 C, 18% humidity, 80% efficiency", () => {
    const result = estimateCooling(43, 18, 80);
    assert.equal(result.tempOut, 28);
    assert.equal(result.drop, 15);
    assert.equal(result.tier, "good");
  });

  it("estimates 29 C out for 32 C, 78% humidity, 80% efficiency", () => {
    const result = estimateCooling(32, 78, 80);
    assert.equal(result.tempOut, 29);
    assert.equal(result.drop, 3);
    assert.equal(result.tier, "poor");
  });
});
