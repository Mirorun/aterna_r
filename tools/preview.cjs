// 개발 미리보기 전용. GitHub Pages에서는 서버 없이 정적 파일로 실행됩니다.
const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const root = path.resolve(__dirname, ".."),
  port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".json": "application/json; charset=utf-8",
};
function createServer() {
  return http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (pathname === "/Aterna") {
      res.writeHead(302, { Location: "/Aterna/" }).end();
      return;
    }
    if (pathname.startsWith("/Aterna/")) pathname = pathname.slice(7);
    const file = path.resolve(
      root,
      "." + pathname + (pathname.endsWith("/") ? "index.html" : ""),
    );
    if (
      !file.startsWith(root + path.sep) ||
      pathname.split("/").some((s) => s.startsWith("."))
    ) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end("Not found");
        return;
      }
      res.writeHead(200, {
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(data);
    });
  });
}
if (require.main === module)
  createServer().listen(port, "127.0.0.1", () =>
    console.log(`Local: http://127.0.0.1:${port}/Aterna/`),
  );
module.exports = { createServer };
