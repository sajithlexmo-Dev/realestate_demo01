// Local-only helper: serves the 3D scenes and saves rendered frames into /public.
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pub = path.join(root, "public");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".jpg": "image/jpeg", ".webp": "image/webp" };
const allowed = ["/tools/scene-renderer/", "/node_modules/three/", "/public/"];

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    try {
      if (req.method === "POST" && url.pathname === "/save") {
        const file = path.resolve(pub, url.searchParams.get("path"));
        if (!file.startsWith(pub + path.sep) || !file.endsWith(".webp")) throw new Error("bad path");
        const chunks = [];
        for await (const c of req) chunks.push(c);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, Buffer.concat(chunks));
        return res.end("ok");
      }
      const p = url.pathname === "/" ? "/tools/scene-renderer/index.html" : decodeURIComponent(url.pathname);
      const file = path.resolve(root, "." + p);
      if (!allowed.some((a) => p.startsWith(a)) || !file.startsWith(root + path.sep)) throw new Error("not found");
      const body = await fs.readFile(file);
      res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404).end("not found");
    }
  })
  .listen(4600, "127.0.0.1", () => console.log("Scene renderer: http://localhost:4600"));
