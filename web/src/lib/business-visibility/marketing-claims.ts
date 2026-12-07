/**
 * Slogans and bare adjectives are not services and not search queries.
 * "מהיר" or "מעבר קל" stay invalid even after a city name is appended.
 */

const ADJECTIVE =
  /^(?:ה)?(?:מהיר(?:ה|ים|ות)?|קל(?:ה|ים|ות)?|מקצועי(?:ת|ים|ות)?|אמין(?:ה|ים|ות)?|איכותי(?:ת|ים|ות)?|זול(?:ה|ים|ות)?|משתל(?:ם|מים|מה|מות)|מומלץ(?:ת|ים|ות)?|מעולה|מעולים|איכות|בחינם|חינם|professional|fast|faster|reliable|affordable|quality|trusted|cheap|premium|easy|quick|quickly)$/iu;

const FILLER =
  /^(?:שירות|שירותי|שירותים|צוות|איכות|מחירים|השירות|our|service|services|team|prices?)$/iu;

const SLOGAN =
  /^(?:מעבר\s+קל|שירות\s+מהיר|שירות\s+מקצועי|איכות\s+ללא\s+פשרות|שירות\s+מכל\s+הלב|מחירים\s+משתלמים|צוות\s+מקצועי|מקצועי\s+ואמין|איכות\s+ללא\s+פשרות)$/u;

export function isMarketingClaim(text: string): boolean {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t || t.length > 48) return false;
  if (SLOGAN.test(t)) return true;
  const words = t.split(/\s+/);
  if (words.length > 4) return false;
  const content = words.filter((w) => !FILLER.test(w));
  if (content.length === 0) return true;
  if (content.every((w) => ADJECTIVE.test(w))) return true;
  if (/^מעבר$/u.test(content[0] ?? "") && content.slice(1).every((w) => ADJECTIVE.test(w))) return true;
  return false;
}
