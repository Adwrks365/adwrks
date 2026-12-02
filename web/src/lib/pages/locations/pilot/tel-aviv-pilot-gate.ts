import type { Locale } from "@/i18n/routing";
import { normalizePath } from "@/lib/content/paths";
import { TEL_AVIV_PILOT_ENABLED } from "./tel-aviv-pilot-he";

const TEL_AVIV_HE_PATH = "/סוכנות-שיווק-דיגיטלי-בתל-אביב/";

export function isTelAvivPilotPage(pathKey: string, locale: Locale): boolean {
  return (
    TEL_AVIV_PILOT_ENABLED && locale === "he" && normalizePath(pathKey) === normalizePath(TEL_AVIV_HE_PATH)
  );
}