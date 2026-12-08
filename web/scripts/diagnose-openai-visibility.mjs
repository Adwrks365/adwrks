/**
 * One minimal OpenAI Responses + web_search probe (no secrets printed).
 * Usage (Preview env): cd web && npx vercel env run --environment preview -- node scripts/diagnose-openai-visibility.mjs
 */
const key = process.env.OPENAI_API_KEY?.trim();
const model = process.env.OPENAI_VISIBILITY_MODEL?.trim() || "gpt-4.1-mini";

if (!key) {
  console.log("OPENAI_DIAG_NO_KEY");
  process.exit(2);
}

const body = {
  model,
  input: "Reply with exactly: OK. One short sentence about digital marketing in Israel.",
  tools: [{ type: "web_search_preview" }],
};

const t0 = Date.now();
const res = await fetch("https://api.openai.com/v1/responses", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify(body),
  signal: AbortSignal.timeout(55_000),
});
const ms = Date.now() - t0;
const text = await res.text();
let json;
try {
  json = JSON.parse(text);
} catch {
  json = null;
}

const usage = json?.usage;
const hasOutput = Boolean(json?.output_text?.trim()) || Array.isArray(json?.output);

console.log(
  "OPENAI_DIAG",
  JSON.stringify({
    httpStatus: res.status,
    ms,
    model,
    hasOutput,
    usageIn: usage?.input_tokens ?? null,
    usageOut: usage?.output_tokens ?? null,
    errorType: json?.error?.type ?? null,
    errorCode: json?.error?.code ?? null,
    bodyHead: res.ok ? undefined : text.slice(0, 200),
  }),
);

process.exit(res.ok && hasOutput ? 0 : 1);