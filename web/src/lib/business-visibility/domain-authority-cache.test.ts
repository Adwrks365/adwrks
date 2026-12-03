import assert from "node:assert/strict";
import test from "node:test";
import {
  clearDomainAuthorityCacheForTests,
  getCachedDomainAuthority,
  withDomainAuthorityCache,
} from "./domain-authority-cache";

test("withDomainAuthorityCache dedupes concurrent fetches", async () => {
  clearDomainAuthorityCacheForTests();
  let calls = 0;
  const fetcher = async () => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 30));
    return { available: true, provider: "mock" as const, note: "ok", rank: 10 };
  };
  const [a, b] = await Promise.all([
    withDomainAuthorityCache("example.co.il", fetcher),
    withDomainAuthorityCache("example.co.il", fetcher),
  ]);
  assert.equal(calls, 1);
  assert.equal(a.rank, 10);
  assert.equal(b.rank, 10);
  assert.equal(getCachedDomainAuthority("example.co.il")?.rank, 10);
  clearDomainAuthorityCacheForTests();
});