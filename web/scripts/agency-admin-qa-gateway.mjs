/**
 * Minimal local gateway: /auth/v1/* -> GoTrue, /rest/v1/* -> PostgREST (QA only).
 */
import { createServer } from "node:http";
import { request } from "node:http";

const PORT = Number(process.env.AGENCY_QA_GATEWAY_PORT || 54321);
const AUTH = process.env.AGENCY_QA_AUTH_PORT || "9998";
const REST = process.env.AGENCY_QA_REST_PORT || "3041";

function forward(req, res, port, path) {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = { ...req.headers, host: `127.0.0.1:${port}` };
    delete headers["transfer-encoding"];
    const opts = {
      hostname: "127.0.0.1",
      port,
      path,
      method: req.method,
      headers,
    };
    const proxied = request(opts, (up) => {
      res.writeHead(up.statusCode ?? 502, up.headers);
      up.pipe(res);
    });
    proxied.on("error", () => {
      res.statusCode = 502;
      res.end("bad_gateway");
    });
    if (body) proxied.write(body);
    proxied.end();
  });
}

createServer((req, res) => {
  const url = req.url ?? "/";
  if (url.startsWith("/auth/v1/")) {
    forward(req, res, AUTH, url.replace(/^\/auth\/v1/, "") || "/");
    return;
  }
  if (url.startsWith("/rest/v1/")) {
    forward(req, res, REST, url.replace(/^\/rest\/v1/, "") || "/");
    return;
  }
  res.statusCode = 404;
  res.end("not_found");
}).listen(PORT, () => {
  console.log(`AGENCY_QA_GATEWAY_LISTEN http://127.0.0.1:${PORT}`);
});