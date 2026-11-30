/** Demo/mock visibility data is allowed only outside Vercel Production. */
export function visibilityDemoAllowed(): boolean {
  return process.env.VERCEL_ENV !== "production";
}