import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { looksLikeServiceFragment } from "./business-name-quality";

describe("looksLikeServiceFragment", () => {
  it("allows local moving brand with service word", () => {
    assert.equal(looksLikeServiceFragment("אקספרס הובלות"), false);
    assert.equal(looksLikeServiceFragment("Express Hovalot"), false);
  });

  it("blocks coordination service headlines", () => {
    assert.equal(looksLikeServiceFragment("דירות ומשרדים"), true);
    assert.equal(looksLikeServiceFragment("משרדים ואריזה"), true);
  });

  it("blocks bare generic service lines", () => {
    assert.equal(looksLikeServiceFragment("moving services"), true);
    assert.equal(looksLikeServiceFragment("הובלות"), true);
  });
});