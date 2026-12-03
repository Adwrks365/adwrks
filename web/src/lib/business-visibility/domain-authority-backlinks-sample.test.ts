import assert from "node:assert/strict";
import test from "node:test";
import { parseBacklinksSample } from "./domain-authority-backlinks-sample";

test("parseBacklinksSample reads provider items", () => {
  const links = parseBacklinksSample({
    status_code: 20000,
    tasks: [
      {
        status_code: 20000,
        result: [
          {
            items: [
              { url_from: "https://a.example/", url_to: "https://site.example/", dofollow: true },
              { url_from: "https://b.example/x", url_to: "https://site.example/p", dofollow: false },
            ],
          },
        ],
      },
    ],
  });
  assert.ok(links);
  assert.equal(links.length, 2);
  assert.equal(links[0]!.dofollow, true);
});