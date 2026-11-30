/** Recognize links to a specific Maps listing, including Google's short links. */
export function isGoogleMapsProfileUrl(value: URL): boolean {
  if (value.protocol !== "https:" && value.protocol !== "http:") return false;

  const { hostname, pathname, searchParams } = value;
  if (hostname === "g.page") return /^\/(?:r\/)?[\w-]+(?:\/review)?\/?$/i.test(pathname);
  if (hostname === "maps.app.goo.gl") return /^\/[\w-]+\/?$/.test(pathname);
  if (hostname === "goo.gl") return /^\/maps\/[\w-]+\/?$/.test(pathname);
  if (!/^(?:(?:www|maps)\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/.test(hostname)) return false;

  const isMaps = hostname.startsWith("maps.") || /^\/maps(?:\/|$)/.test(pathname);
  return isMaps && (
    /^\/(?:maps\/)?place\/[^/]+/.test(pathname) ||
    ["cid", "ludocid", "query_place_id", "ftid"].some((key) => Boolean(searchParams.get(key)))
  );
}
