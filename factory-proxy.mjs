import http from "node:http";
import https from "node:https";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PAGE_PATH = join(__dirname, "factory-session-manager.html");

const PORT = Number(process.env.PORT || 8787);
const UPSTREAM_HOST = "api.factory.ai";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, content-type, x-factory-org-id",
  "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "access-control-max-age": "86400",
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Serve the app page at the root.
  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    try {
      const html = await readFile(PAGE_PATH);
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (err) {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end("Could not read factory-session-manager.html: " + err.message);
    }
    return;
  }

  // Answer CORS preflight directly without hitting upstream.
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  const forwardHeaders = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (k === "host" || k === "origin" || k === "referer" || k === "content-length") continue;
    forwardHeaders[k] = v;
  }
  forwardHeaders["host"] = UPSTREAM_HOST;

  const upstreamReq = https.request(
    {
      host: UPSTREAM_HOST,
      path: req.url, // preserves path + query string
      method: req.method,
      headers: forwardHeaders,
    },
    (upstreamRes) => {
      const outHeaders = { ...upstreamRes.headers, ...CORS_HEADERS };
      res.writeHead(upstreamRes.statusCode, outHeaders);
      upstreamRes.pipe(res);
    }
  );

  upstreamReq.on("error", (err) => {
    res.writeHead(502, { "content-type": "application/json", ...CORS_HEADERS });
    res.end(JSON.stringify({ detail: "Proxy error: " + err.message }));
  });

  req.pipe(upstreamReq);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Open http://localhost:" + PORT + " in your browser.");
});
