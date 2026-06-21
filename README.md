# 🌸 Teman Aktivitas Anak

> Indonesian AI chatbot yang bantu orang tua dan caregiver cari ide aktivitas untuk anak usia 1-10 tahun. Powered by Google Gemini, dibungkus UI Pastel Ceria yang hangat dan ramah.

Teman ngobrol — bukan worksheet, bukan dokumentasi.

## ✨ Features

- 🤖 **Gemini-powered** — `gemini-2.5-flash`, percakapan natural dalam Bahasa Indonesia
- 🌷 **Pastel Ceria UI** — pink + mint + peach, font Quicksand, animasi halus
- 🎯 **Starter chips** — 4 prompt cepat buat mulai obrolan
- 💬 **Context-aware** — full conversation history dikirim tiap turn
- 📱 **Mobile responsive** — full-screen di HP, frosted glass di desktop
- 🔒 **XSS-safe** — semua input via `textContent`, tanpa `innerHTML`
- 🕐 **Timestamps** — jam kirim muncul di tiap pesan

## 🛠 Tech Stack

| Layer    | Tech                              |
| -------- | --------------------------------- |
| Runtime  | Node.js 18+                       |
| Server   | Express 5                         |
| AI       | Google Gemini (`@google/genai`)   |
| Frontend | Vanilla JavaScript (no framework) |
| Styling  | Plain CSS + Quicksand font        |

## 📋 Prerequisites

- **Node.js 18+** — [download](https://nodejs.org/)
- **Gemini API key** — [gratis di AI Studio](https://aistudio.google.com/apikey)

## 🚀 Quick Start

1. **Clone & masuk folder:**

   ```bash
   git clone <your-repo-url> gemini-chatbot-api
   cd gemini-chatbot-api
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Buat `.env` di root, isi API key:**

   ```bash
   echo "GEMINI_API_KEY=your_api_key_here" > .env
   ```

4. **Jalankan server:**

   ```bash
   node index.js
   ```

   Akan muncul: `Server ready on http://localhost:3000`

5. **Buka chat:** [**http://localhost:3000/**](http://localhost:3000/)

## 📁 Project Structure

```
gemini-chatbot-api/
├── index.js              # Express server + Gemini integration
├── package.json          # Dependencies
├── .env                  # GEMINI_API_KEY (gitignored)
├── .gitignore            # node_modules/, .env, logs, dll.
└── public/               # Static frontend, served at /
    ├── index.html        # Chat UI markup
    ├── style.css         # Pastel Ceria theme
    └── script.js         # Chat logic
```

## 🔌 API Reference

### `POST /api/chat`

Kirim full conversation, dapat balasan model berikutnya.

**Request body:**

```json
{
  "conversation": [
    { "role": "user",  "text": "Anak saya 4 tahun, ide aktivitas di rumah?" },
    { "role": "model", "text": "Wah asik! Coba yang pertama, ..." }
  ]
}
```

**Success (200):**

```json
{
  "result": "Wah asik! Coba yang pertama, ..."
}
```

**Error (500):**

```json
{
  "error": "API key not valid. Please pass a valid API key."
}
```

### `GET /`

Serve `public/index.html` (chat UI). File static lain (`style.css`, `script.js`) juga dilayani dari folder `public/`.

## 🎨 Customization

### Ganti persona bot

Edit blok `systemInstruction` di `index.js`. Ganti dari aktivitas anak ke topik lain sesuai kebutuhan:

```js
systemInstruction: `
    Anda adalah asisten dapur yang membantu pengguna...
`
```

System prompt saat ini punya aturan ketat: **tanpa markdown** (no `**bold**`, no numbered list, no bullets, no headings), **paragraf mengalir** kayak chat WhatsApp, **maksimal 1 emoji** per ide. Pertahankan aturan ini kalau mau gaya yang konsisten.

### Ganti tema UI

Styling frontend ada di `public/style.css`. Tiap section dikasih komentar:

- `/* === Header === */`
- `/* === Chat box === */`
- `/* === Message rows === */`
- `/* === Form === */`

Tweak warna, spacing, atau border sesuai selera.

### Tambah/edit starter chips

Edit `public/index.html`:

```html
<button type="button" class="chip" data-prompt="Your prompt here">
  🎯 Label
</button>
```

Click handler sudah di-wire di `public/script.js` — gak perlu ubah JS.

## 🐛 Troubleshooting

| Problem                              | Fix                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `Cannot GET /`                       | Pastikan buka `http://localhost:3000/` (dengan trailing slash)                            |
| `Network request failed` di browser  | Server belum jalan, atau port 3000 diblokir. Cek terminal                                 |
| `Server responded with 500`          | Cek `GEMINI_API_KEY` di `.env`. Pastikan key valid dan punya akses Gemini API            |
| Bot jawab pakai markdown / numbered list | System prompt punya aturan anti-markdown. Kalau diedit, pertahankan rule-nya         |
| Bot jawab keluar dari persona        | Cek `temperature: 0.7` dan `topP: 0.9` di config — nilai ini bikin output konsisten      |

## 📜 License

MIT — bebas dipakai, dimodifikasi, didistribusi. Tanpa warranty.

## 🙏 Credits

- AI: [Google Gemini](https://ai.google.dev/)
- Font: [Quicksand](https://fonts.google.com/specimen/Quicksand) (Google Fonts, Open Font License)

---

Dibuat sebagai demo integrasi **Node.js + Express + Gemini API + Vanilla JS frontend**. Fork, modifikasi, dan bikin versimu sendiri! 🌷
