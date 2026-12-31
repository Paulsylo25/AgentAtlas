import http from "node:http";
import fs from "node:fs";
const dir = process.argv.includes("--demo") ? ".demo" : "dist";
const allowed = new Set(JSON.parse(fs.readFileSync(dir + "/manifest.json")));
const base = process.env.SITE_BASE || "/AgentAtlas/";
http
  .createServer((req, res) => {
    let path = new URL(req.url, "http://localhost").pathname;
    if (path.startsWith(base)) path = path.slice(base.length);
    else path = path.slice(1);
    if (!path || path.endsWith("/")) path += "index.html";
    if (!allowed.has(path)) {
      res.statusCode = 404;
      path = "404.html";
    }
    res.setHeader(
      "Content-Type",
      path.endsWith(".jpg") ? "image/jpeg" : (path.endsWith(".css") ? "text/css" : "text/html") + "; charset=utf-8",
    );
    res.end(fs.readFileSync(dir + "/" + path));
  })
  .listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173" + base));
