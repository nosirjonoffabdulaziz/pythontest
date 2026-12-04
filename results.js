// GET /api/results — barcha natijalar (o'qituvchi paroli bilan)
// DELETE /api/results — hammasini o'chirish
const { listResults, clearResults, hasRedis } = require("./_store");

module.exports = async (req, res) => {
  const expected = process.env.ADMIN_PASSWORD || "";
  const given = req.headers["x-admin-password"] || "";
  if (!expected) {
    return res.status(500).json({ error: "Vercel'da ADMIN_PASSWORD o'rnatilmagan" });
  }
  if (given !== expected) return res.status(401).json({ error: "Parol noto'g'ri" });

  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "DELETE") {
      await clearResults();
      return res.status(200).json({ ok: true });
    }
    const results = await listResults();
    return res.status(200).json({ results, storage: hasRedis() ? "redis" : "memory" });
  } catch (e) {
    return res.status(500).json({ error: "Bazaga ulanishda xato: " + e.message });
  }
};
