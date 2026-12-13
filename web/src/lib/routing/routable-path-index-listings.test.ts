import assert from "node:assert/strict";
import test from "node:test";
import index from "@/generated/routable-path-index.json";
import { getCategories, getPostsForCategory, POSTS_PER_PAGE } from "@/lib/content/loader";
import type { Locale } from "@/i18n/routing";

const ROUTABLE_PATHS = index.paths as string[];

test("category pagination in routable index matches listed posts (HIDDEN_FROM_LISTINGS)", () => {
  const locales: Locale[] = ["he", "en"];
  for (const locale of locales) {
    for (const cat of getCategories(locale).values()) {
      const posts = getPostsForCategory(cat.id, locale);
      const maxPage = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));

      for (let page = 2; page <= maxPage; page++) {
        const path = `${cat.path}page/${page}/`;
        assert.equal(
          ROUTABLE_PATHS.includes(path),
          true,
          `${locale}: expected routable ${path} (listed posts=${posts.length})`,
        );
      }

      for (let page = maxPage + 1; page <= maxPage + 3; page++) {
        const path = `${cat.path}page/${page}/`;
        assert.equal(
          ROUTABLE_PATHS.includes(path),
          false,
          `${locale}: unexpected routable ${path} (max page ${maxPage})`,
        );
      }
    }
  }
});

test("EN digital-marketing page 7 is not routable", () => {
  assert.equal(ROUTABLE_PATHS.includes("/en/digital-marketing/page/7/"), false);
});