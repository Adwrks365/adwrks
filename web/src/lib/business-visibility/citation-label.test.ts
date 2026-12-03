import assert from "node:assert/strict";
import test from "node:test";
import { dedupeCitations, displayCitations } from "./citation-label";

test("dedupeCitations removes duplicate urls", () => {
  const url = "https://www.google.com/search?q=test";
  const out = dedupeCitations([
    { title: "a", url },
    { title: "b", url },
  ]);
  assert.equal(out.length, 1);
});

test("Google searches collapse into one labeled link", () => {
  const out = displayCitations(
    [
      { title: "www.google.com", url: "https://www.google.com/search?q=foo" },
      { title: "google.com", url: "https://www.google.com/search?q=bar" },
    ],
    { domain: "example.co.il", locale: "he" },
  );
  assert.deepEqual(out.map((c) => c.label), ["חיפוש בגוגל"]);
  assert.equal(out[0]!.kind, "search");
});

test("maps links are labeled by destination and deduped per business", () => {
  const out = displayCitations(
    [
      { title: "google.com", url: "https://www.google.com/maps/place/%D7%A0%D7%99%D7%A1%D7%99%D7%9D+%D7%96%D7%A8%D7%92%D7%A8%D7%99/@31.7,35.2,15z" },
      { title: "google.com", url: "https://www.google.com/maps/place/%D7%A0%D7%99%D7%A1%D7%99%D7%9D+%D7%96%D7%A8%D7%92%D7%A8%D7%99/data=abc" },
      { title: "Other Movers", url: "https://maps.google.com/?cid=12345" },
    ],
    { domain: "example.co.il", locale: "he" },
  );
  assert.deepEqual(
    out.map((c) => [c.kind, c.label]),
    [
      ["maps", "ניסים זרגרי · Google Maps"],
      ["maps", "Other Movers · Google Maps"],
    ],
  );
});

test("different maps destinations without a name keep distinct labels", () => {
  const out = displayCitations(
    [
      { title: "google.com", url: "https://maps.google.com/?cid=1" },
      { title: "google.com", url: "https://maps.google.com/?cid=2" },
    ],
    { domain: "example.co.il", locale: "en" },
  );
  assert.deepEqual(out.map((c) => c.label), ["Google Maps", "Google Maps (2)"]);
});

test("official site and web sources keep readable titles", () => {
  const out = displayCitations(
    [
      { title: "Moving services", url: "https://www.example.co.il/services/" },
      { title: "Best movers list", url: "https://www.directory.co.il/movers" },
    ],
    { domain: "example.co.il", locale: "en" },
  );
  assert.deepEqual(
    out.map((c) => [c.kind, c.label]),
    [
      ["official", "example.co.il · Moving services"],
      ["web", "Best movers list · directory.co.il"],
    ],
  );
});
