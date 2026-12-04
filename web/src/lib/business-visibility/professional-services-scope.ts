import type { AnalyzablePage } from "@/lib/site-check/findings";

/** Nationwide professional / agency signals (not a visit-in-person local business). */
export function isNationwideProfessionalServices(input: {
  offerings: readonly string[];
  corpus: string;
  home: AnalyzablePage | undefined;
}): boolean {
  const nav = input.home?.parsed.navLinks?.map((l) => l.text).join(" ") ?? "";
  const blob = [input.corpus, nav, ...input.offerings].join("\n");
  const agency =
    /שיווק דיגיטלי|קידום אתרים|בניית אתר|ניהול קמפיינים|פרסום בגוגל|קידום בגוגל|google ads|ppc\b|seo\b|social media marketing|ניהול סושיאל/i.test(
      blob,
    );
  const localVertical =
    /עיסוי|ספא\b|הובל|מרפא|שיניים|dentist|beauty salon|hair salon|moving company|massage/i.test(blob);
  return agency && !localVertical;
}