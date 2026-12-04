// Kompyuterda sinab ko'rish uchun: node dev-server.js  →  http://localhost:3000
// (Vercel'ga deploy qilishda bu fayl ishlatilmaydi.)
const http = require("http");
const fs = require("fs");
const path = require("path");

process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234";

const handlers = {
  "/api/questions": require("./api/questions"),
  "/api/submit": require("./api/submit"),
  "/api/results": require("./api/results"),
};

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };

  if (handlers[url]) {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = {}; }
      handlers[url](req, res);
    });
    return;
  }
  const file = url === "/" ? "index.html" : url === "/teacher" ? "teacher.html" : url.slice(1);
  if (!/^[\w.-]+\.html$/.test(file)) { res.statusCode = 404; return res.end("Topilmadi"); }
  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) { res.statusCode = 404; return res.end("Topilmadi"); }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(data);
  });
}).listen(3000, () => console.log("http://localhost:3000  (o'qituvchi: /teacher, parol: " + process.env.ADMIN_PASSWORD + ")"));
