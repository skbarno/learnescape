import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const PORT = 3100;
const OUT_DIR = path.resolve(process.cwd(), "out");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream",
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]).replace(/\.\./g, "");
  const candidates = [
    path.join(OUT_DIR, urlPath === "/" ? "index.html" : urlPath),
    path.join(OUT_DIR, `${urlPath}.html`),
    path.join(OUT_DIR, urlPath, "index.html"),
  ];
  let file = null;
  let status = 200;
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      file = c;
      break;
    }
  }
  if (!file) {
    file = path.join(OUT_DIR, "404.html");
    status = 404;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(status, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  const extraArgs = process.argv.slice(2);
  const child = spawn(
    process.execPath,
    [path.resolve("node_modules/@playwright/test/cli.js"), "test", ...extraArgs],
    {
      stdio: "inherit",
      env: { ...process.env, PW_MANAGED_SERVER: "1" },
    }
  );
  child.on("exit", (code) => {
    server.close(() => process.exit(code ?? 1));
    setTimeout(() => process.exit(code ?? 1), 200);
  });
});
