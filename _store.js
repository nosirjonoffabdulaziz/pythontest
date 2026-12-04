// Natijalarni saqlash: Upstash Redis (Vercel Marketplace orqali ulanadi).
// Redis ulanmagan bo'lsa — vaqtinchalik xotira (faqat lokal sinov uchun).

const KEY = "python_test_results";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const memory = [];

function hasRedis() {
  return Boolean(URL_ && TOKEN);
}

async function redis(command) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

async function saveResult(record) {
  if (!hasRedis()) { memory.unshift(record); return; }
  await redis(["LPUSH", KEY, JSON.stringify(record)]);
}

async function listResults() {
  if (!hasRedis()) return memory.slice();
  const items = (await redis(["LRANGE", KEY, "0", "-1"])) || [];
  return items.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
}

async function clearResults() {
  if (!hasRedis()) { memory.length = 0; return; }
  await redis(["DEL", KEY]);
}

module.exports = { saveResult, listResults, clearResults, hasRedis };
