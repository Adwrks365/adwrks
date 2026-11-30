export type JsonLdNode = Record<string, unknown>;

export function extractJsonLdObjects(html: string): JsonLdNode[] {
  const out: JsonLdNode[] = [];
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const raw = (match[1] ?? "").trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        for (const row of parsed) if (row && typeof row === "object") out.push(row as JsonLdNode);
      } else if (parsed && typeof parsed === "object") {
        out.push(parsed as JsonLdNode);
        const graph = (parsed as JsonLdNode)["@graph"];
        if (Array.isArray(graph)) {
          for (const row of graph) if (row && typeof row === "object") out.push(row as JsonLdNode);
        }
      }
    } catch {
      /* ignore malformed blocks */
    }
  }
  return out;
}

export function nodeTypes(node: JsonLdNode): string[] {
  const t = node["@type"];
  if (typeof t === "string") return [t];
  if (Array.isArray(t)) return t.filter((x): x is string => typeof x === "string");
  return [];
}