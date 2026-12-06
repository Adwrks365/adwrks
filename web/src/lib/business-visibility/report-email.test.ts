import assert from "node:assert/strict";
import { describe, it, before } from "node:test";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { signReportEmail, verifyReportEmail, type ReportEmailSnapshot } from "./report-email-snapshot";
import { buildReportEmail } from "./report-email-template";
import { aiAnswerRichBlocks } from "@/lib/display/strip-markdown";

const SNAP: ReportEmailSnapshot = {
  v: 1,
  checkId: "11111111-2222-3333-4444-555555555555",
  locale: "he",
  checkedAt: "2026-12-03T09:00:00.000Z",
  businessName: "אקספרס הובלות",
  domain: "express-hovalot.co.il",
  homeUrl: "https://express-hovalot.co.il/",
  locationLabel: "ירושלים",
  services: ["הובלת דירות", "הובלות משרדים"],
  summary: "בבדיקה מירושלים, האתר נמצא ב־1 מתוך 2 ביטויים.",
  isDemoData: true,
  partial: false,
  organic: [
    { query: "הובלות קטנות בירושלים", tone: "positive", text: "נמצא במקום 4", url: "https://express-hovalot.co.il/a/" },
    { query: "חברות הובלות <script>", tone: "unverified", text: "לא ניתן היה לאמת", url: null },
  ],
  aiOverviewSummary: "",
  aiOverviews: [],
  openAi: {
    headline: "העסק לא הוזכר",
    answers: [
      {
        query: "חברת הובלות בירושלים?",
        kind: "discovery",
        tone: "opportunity",
        status: "העסק לא הוזכר",
        teaser: "",
        evidenceExcerpt: null,
        businesses: [{ name: "ניסים זרגרי", detail: "הובלות דירה", links: [{ label: "Google Maps", url: "https://maps.google.com/?cid=1" }] }],
        sources: [{ label: "javascript", url: "javascript:alert(1)" }],
      },
    ],
  },
  organicSamplingNote: null,
  profiles: [],
  possibleProfiles: [],
  profileCounts: { linkedFromSite: 0, verifiedPublicMentions: 0, possibleMatches: 0, externalWebMentions: 0 },
  publicProfileSearchCompleted: true,
  publicProfileSearchPartial: false,
  externalWebMentions: [],
  domainAuthority: {
    available: true,
    note: "mock",
    provider: "mock",
    rank: 41,
    backlinks: 10,
    referringDomains: 4,
    dofollow: 8,
    nofollow: 2,
    referringDomainsNofollow: 1,
    spamScore: 5,
    sampleLinks: [],
  },
  siteHealth: { score: 82, pagesLine: "בדקנו 4 עמודים באתר" },
  recommendations: [{ title: "להשוות מול מעקב", priority: "עדיפות גבוהה", saw: "x", action: "y", url: null }],
};

describe("report email token", () => {
  before(() => {
    process.env.SITE_CHECK_USAGE_SECRET = "unit-test-secret";
  });

  it("accepts the snapshot it signed, including after a JSON round trip with reordered keys", () => {
    const token = signReportEmail(SNAP)!;
    const roundTrip = JSON.parse(JSON.stringify({ ...SNAP, summary: SNAP.summary, checkId: SNAP.checkId })) as ReportEmailSnapshot;
    const reordered = Object.fromEntries(Object.entries(roundTrip).reverse()) as ReportEmailSnapshot;
    assert.equal(verifyReportEmail(reordered, token), true);
  });

  it("rejects edited content, another report id and expired tokens", () => {
    const token = signReportEmail(SNAP)!;
    assert.equal(verifyReportEmail({ ...SNAP, summary: "Buy now at evil.example" }, token), false);
    assert.equal(verifyReportEmail({ ...SNAP, checkId: "other" }, token), false);
    assert.equal(verifyReportEmail(SNAP, `${token}x`), false);
    assert.equal(verifyReportEmail(SNAP, token, Date.now() + 1000 * 60 * 60 * 25), false);
  });
});

describe("report email template", () => {
  it("builds a user copy and a team copy with requester details", () => {
    const requester = { email: "owner@example.com", name: "דנה" };
    const user = buildReportEmail(SNAP, "user", requester);
    const team = buildReportEmail(SNAP, "team", requester);
    assert.match(user.subject, /דוח הנראות של אקספרס הובלות/);
    assert.doesNotMatch(user.html, /owner@example\.com/);
    assert.match(team.subject, /owner@example\.com/);
    assert.match(team.html, /פרטי המבקש/);
    assert.match(team.html, /mailto:owner@example\.com/);
    for (const html of [user.html, team.html]) {
      assert.match(html, /logo-black-trans\.png/);
      assert.match(html, /dir="rtl"/);
      assert.match(html, /<strong>ניסים זרגרי<\/strong>/);
      assert.match(html, /הזדמנויות לשיפור/);
      assert.match(html, /לא ניתן לאמת/);
      assert.doesNotMatch(html, /<script>/);
      assert.doesNotMatch(html, /href="javascript:/);
    }
  });
});

describe("report email mock sender", () => {
  it("writes both recipients' messages without calling the provider", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "report-email-"));
    process.env.REPORT_EMAIL_MOCK_DIR = dir;
    const { sendReportEmails } = await import("@/lib/email/send-report-email");
    const result = await sendReportEmails(SNAP, { email: "owner@example.com", name: null });
    assert.deepEqual(result, { ok: true, mock: true });
    const sent = JSON.parse(await readFile(path.join(dir, `${SNAP.checkId}-sent.json`), "utf8")) as { to: string[] }[];
    assert.deepEqual(sent.map((s) => s.to[0]), ["owner@example.com", "info@adwrks.co.il"]);
    delete process.env.REPORT_EMAIL_MOCK_DIR;
  });
});

describe("aiAnswerRichBlocks", () => {
  it("keeps each business name, detail and its own links", () => {
    const blocks = aiAnswerRichBlocks(
      "חברות מומלצות:\n1. **[ניסים זרגרי](https://maps.google.com/?cid=1)** — הובלות דירה.\n2. _הובלות המלך_ ([google.com](https://maps.google.com/?cid=2)) — הובלת דירה.\n- Acme Movers - local moves https://acme.example/",
    );
    const items = blocks.flatMap((b) => (b.type === "p" ? [] : b.items));
    assert.deepEqual(
      items.map((i) => [i.name, i.detail, i.links]),
      [
        ["ניסים זרגרי", "הובלות דירה.", ["https://maps.google.com/?cid=1"]],
        ["הובלות המלך", "הובלת דירה.", ["https://maps.google.com/?cid=2"]],
        ["Acme Movers", "local moves", ["https://acme.example/"]],
      ],
    );
  });
});
