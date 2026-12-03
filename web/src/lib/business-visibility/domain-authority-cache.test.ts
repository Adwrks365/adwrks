import assert from "node:assert/strict";
import test from "node:test";
import {
  clearDomainAuthorityCacheForTests,
  getMemoryCachedDomainAuthority,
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
    withDomainAuthorityCache("example.co.il", "he", fetcher),
    withDomainAuthorityCache("example.co.il", "he", fetcher),
  ]);
  assert.equal(calls, 1);
  assert.equal(a.rank, 10);
  assert.equal(b.rank, 10);
  assert.equal(getMemoryCachedDomainAuthority("example.co.il")?.rank, 10);
  clearDomainAuthorityCacheForTests();
});

test("provider failures are not cached in memory", async () => {
  clearDomainAuthorityCacheForTests();
  let calls = 0;
  const fetcher = async () => {
    calls += 1;
    return { available: false, provider: "unavailable" as const, note: "fail" };
  };
  await withDomainAuthorityCache("fail.co.il", "he", fetcher);
  await withDomainAuthorityCache("fail.co.il", "he", fetcher);
  assert.equal(calls, 2);
  assert.equal(getMemoryCachedDomainAuthority("fail.co.il"), null);
  clearDomainAuthorityCacheForTests();
});