// POST /api/submit — javoblarni serverda tekshiradi, saqlaydi va Telegramga yuboradi.
const QUESTIONS = require("./_questions");
const { saveResult } = require("./_store");
const { sendTelegram } = require("./_telegram");

function clean(s) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, 40);
}

// O'zbekiston maktab baholash tizimi (foizga qarab)
function gradeOf(percent) {
  if (percent >= 86) return 5;
  if (percent >= 71) return 4;
  if (percent >= 56) return 3;
  return 2;
}

function tashkentTime(d) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(d);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Faqat POST" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  const firstName = clean(body.firstName);
  const lastName = clean(body.lastName);
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const durationSec = Math.max(0, Math.min(36000, parseInt(body.durationSec, 10) || 0));

  if (!firstName || !lastName) {
    return res.status(400).json({ error: "Ism va familiya kiritilishi shart" });
  }

  let score = 0;
  const byTopic = {};
  const wrong = [];
  for (const q of QUESTIONS) {
    const chosen = answers[q.id];
    const ok = chosen === q.answer;
    byTopic[q.topic] = byTopic[q.topic] || { correct: 0, total: 0 };
    byTopic[q.topic].total++;
    if (ok) { score++; byTopic[q.topic].correct++; }
    else wrong.push({ id: q.id, topic: q.topic, chosen: chosen ?? null, correct: q.answer });
  }

  const total = QUESTIONS.length;
  const percent = Math.round((score / total) * 100);
  const grade = gradeOf(percent);
  const now = new Date();

  const record = {
    id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
    firstName, lastName, score, total, percent, grade, durationSec,
    byTopic, wrong, date: now.toISOString(),
  };

  try {
    await saveResult(record);
  } catch (e) {
    console.error("Saqlashda xato:", e);
  }

  const mins = Math.floor(durationSec / 60), secs = durationSec % 60;
  const topicLines = Object.entries(byTopic)
    .map(([t, v]) => `  • ${t}: ${v.correct}/${v.total}`).join("\n");
  await sendTelegram(
    `📝 Python test natijasi\n` +
    `👤 ${firstName} ${lastName}\n` +
    `✅ ${score}/${total} to'g'ri (${percent}%)\n` +
    `⭐ Baho: ${grade}\n` +
    `⏱ ${mins} daq ${secs} s\n` +
    `🕒 ${tashkentTime(now)}\n\n` +
    `Mavzular bo'yicha:\n${topicLines}`
  );

  res.status(200).json({ score, total, percent, grade, byTopic });
};
