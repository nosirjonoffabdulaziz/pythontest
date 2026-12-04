// GET /api/questions — savollarni javobsiz, aralashtirib beradi.
const QUESTIONS = require("./_questions");

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

module.exports = (req, res) => {
  const list = shuffle(QUESTIONS).map(({ id, topic, q, code, options }) => ({
    id, topic, q, code, options: shuffle(options),
  }));
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ questions: list });
};
