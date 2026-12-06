import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldSuggestStrengthenPublicListings } from "./run-suite";
import type { ProfilePresenceCounts } from "./search-public-profiles";

const zeroCounts: ProfilePresenceCounts = {
  linkedFromSite: 0,
  verifiedPublicMentions: 0,
  possibleMatches: 0,
  externalWebMentions: 0,
};

const fullSuccessSearch = {
  searchRan: true,
  partial: false,
  queriesSucceeded: 2,
  queriesTotal: 2,
  failedQueries: [] as { query: string; failureReason: string; taskStatusCode: number | null }[],
};

test("strengthen public listings only when search fully succeeded and no verified mentions", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({ publicSearch: fullSuccessSearch, counts: zeroCounts }),
    true,
  );
});

test("no recommendation when public search did not run", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({
      publicSearch: { ...fullSuccessSearch, searchRan: false },
      counts: zeroCounts,
    }),
    false,
  );
});

test("no recommendation when public search was partial", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({
      publicSearch: {
        ...fullSuccessSearch,
        partial: true,
        queriesSucceeded: 1,
        failedQueries: [{ query: "q", failureReason: "task_40101", taskStatusCode: 40101 }],
      },
      counts: zeroCounts,
    }),
    false,
  );
});

test("no recommendation when possible matches remain unverified", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({
      publicSearch: fullSuccessSearch,
      counts: { ...zeroCounts, possibleMatches: 1 },
    }),
    false,
  );
});

test("no recommendation when external web mentions were verified", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({
      publicSearch: fullSuccessSearch,
      counts: { ...zeroCounts, externalWebMentions: 1 },
    }),
    false,
  );
});

test("no recommendation when verified public profile mentions exist", () => {
  assert.equal(
    shouldSuggestStrengthenPublicListings({
      publicSearch: fullSuccessSearch,
      counts: { ...zeroCounts, verifiedPublicMentions: 1 },
    }),
    false,
  );
});