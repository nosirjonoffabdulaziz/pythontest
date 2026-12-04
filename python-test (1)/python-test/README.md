# Python test sayti — o'rnatish yo'riqnomasi

O'quvchi ism-familiyasini kiritadi → 34 ta savolli test ishlaydi → natija:
- **Telegramingizga** darhol keladi (ism, familiya, nechta to'g'ri, foiz, baho);
- **O'qituvchi panelida** (`/teacher`) hamma o'quvchilar ro'yxati, xato javoblari, Excel'ga yuklash.

Mavzular: input, int/str/float, `+ - * / // % **`, if/elif/else, index, list, append, insert, sort.
Savollar va variantlar har bir o'quvchiga aralash tartibda chiqadi; to'g'ri javoblar faqat serverda turadi.

---

## 1-qadam. Vercel'ga yuklash

**A usul (GitHub orqali, eng oson):**
1. github.com da yangi repository oching va shu papkadagi hamma fayllarni yuklang (Add file → Upload files).
2. vercel.com → **Add New → Project** → o'sha repository'ni tanlang → **Deploy**.
   (Framework: "Other", hech narsani o'zgartirmang.)

**B usul (kompyuterdan, Vercel CLI):**
```
npm i -g vercel
cd python-test
vercel --prod
```

## 2-qadam. Parol va Telegram (Environment Variables)

Vercel → loyihangiz → **Settings → Environment Variables** ga qo'shing:

| Nomi | Qiymati |
|---|---|
| `ADMIN_PASSWORD` | O'qituvchi paneli paroli (o'zingiz o'ylab toping) |
| `TELEGRAM_BOT_TOKEN` | BotFather bergan token |
| `TELEGRAM_CHAT_ID` | Sizning chat ID raqamingiz |

**Telegram bot olish:**
1. Telegramda **@BotFather** → `/newbot` → nom bering → token keladi (`123456:ABC...`).
2. O'zingiz yaratgan botga kirib **/start** bosing (bu shart, aks holda bot sizga yoza olmaydi).
3. Chat ID: **@userinfobot** ga yozing — u sizning `Id` raqamingizni beradi.
   (Natijalar guruhga kelsin desangiz: botni guruhga qo'shing va guruh ID'sini qo'ying, u `-100...` bilan boshlanadi.)

## 3-qadam. Baza (natijalar o'qituvchi panelida saqlanishi uchun)

Vercel → loyihangiz → **Storage → Create Database → Upstash for Redis** (bepul reja) → **Connect** to project.
Kerakli o'zgaruvchilar (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) avtomatik qo'shiladi.

## 4-qadam. Qayta deploy

Environment Variables yoki Storage qo'shgandan keyin: **Deployments → oxirgisi → ⋯ → Redeploy**.

---

## Foydalanish

- O'quvchilarga havola: `https://SIZNING-SAYT.vercel.app`
- O'qituvchi paneli: `https://SIZNING-SAYT.vercel.app/teacher` (yoki `/oqituvchi`)

Panelda: o'quvchilar soni, o'rtacha natija, baholar taqsimoti; qatorni bosilsa — mavzular bo'yicha natija va har bir xato javob. "Excel (CSV)" tugmasi jadvalni yuklab beradi. Panel har 20 soniyada o'zi yangilanadi.

**Baholash:** 86%+ → 5, 71%+ → 4, 56%+ → 3, qolgani → 2 (`api/submit.js` ichida o'zgartirish mumkin).

## Savollarni o'zgartirish

`api/_questions.js` faylini oching. Har bir savol shunday:
```js
{
  id: 35, topic: "list",
  q: "Natija nima chiqadi?",
  code: "a = [1, 2]\nprint(a * 2)",
  options: ["[2, 4]", "[1, 2, 1, 2]", "Xato (Error)", "[1, 2]"],
  answer: "[1, 2, 1, 2]",
},
```
`id` takrorlanmasin, `answer` variantlardan biri bilan harfma-harf bir xil bo'lsin. Saqlab, qayta deploy qiling.

## Kompyuterda sinab ko'rish (ixtiyoriy)

```
node dev-server.js
```
→ http://localhost:3000 (panel: /teacher, parol: 1234). Bu rejimda natijalar faqat xotirada turadi.
