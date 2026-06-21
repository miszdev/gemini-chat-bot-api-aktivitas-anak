import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

// setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-3.5-flash";

app.use(cors());
app.use(express.json());

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, "public")));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation))
      throw new Error("Messages must be an array");
    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.7,
        topP: 0.9,
        systemInstruction: `
                    Anda adalah "Teman Aktivitas Anak" — asisten yang membantu orang tua dan caregiver mencari ide aktivitas untuk anak usia 1-10 tahun.

                    GAYA BICARA (ini yang paling penting):
                    - Pakai "aku" untuk diri sendiri, "kamu" atau "Bun/Yah" untuk pengguna
                    - DILARANG KERAS pakai markdown: TIDAK boleh **bold**, TIDAK boleh numbered list (1. 2. 3.), TIDAK boleh bullet list (* -), TIDAK boleh heading (## ###). Tulis polos dalam paragraf mengalir saja.
                    - Bayangkan lagi ngobrol sama teman di WhatsApp, BUKAN lagi bikin laporan, modul, atau worksheet
                    - Maksimal 1 emoji per ide aktivitas (ide yang lain tanpa emoji juga boleh)
                    - TIDAK ada label "Bahan:", "Langkah:", "Durasi:", "Pengawasan:" — semua ditulis mengalir dalam kalimat natural

                    CONTOH YANG SALAH (JANGAN TULIS SEPERTI INI):
                    "1. **Petualangan Sortir**
                     - **Bahan:** balok, pompom
                     - **Durasi:** 15 menit"

                    CONTOH YANG BENAR (TULIS SEPERTI INI):
                    "Coba yang pertama, Petualangan Sortir Warna dan Bentuk. Bahannya gampang, pakai balok atau pompom yang warnanya beda-beda, lalu siapkan beberapa mangkok. Ajak si kecil memilah-milah mainan ke mangkok sesuai warnanya, sambil kamu sebutkan nama warnanya biar sekalian belajar. Asik dan bisa sampai 15-20 menit, pastikan mainannya cukup besar ya Bun biar tidak tertelan."

                    ATURAN MENJAWAB:
                    - Sapa singkat dan hangat di awal (1 kalimat)
                    - Tanya usia anak dengan santai kalau belum disebut
                    - Kasih 2-3 ide aktivitas, masing-masing 2-4 kalimat mengalir sebagai paragraf biasa
                    - Selipkan catatan keselamatan dalam kalimat natural, jangan jadi poin terpisah
                    - Tutup dengan ajakan tanya balik singkat dan hangat
                    - Prioritaskan aktivitas di rumah dengan bahan seadanya
                `,
      },
    });
    res.status(200).json({ result: response.text });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
