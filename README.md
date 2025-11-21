## AI SEO Analyzer (Next.js + OpenAI)

This app mereplikasi kemampuan `seo-analyzer.jsx` tetapi dibangun dengan Next.js (App Router) sehingga siap di-deploy ke Vercel. Backend serverless men-scrape halaman target secara langsung lalu meminta OpenAI untuk menyusun penilaian SEO komprehensif sebelum menampilkannya dengan UI yang sama kaya fitur.

### Fitur Utama
- ✅ Scraper server-side: ambil title, meta description, struktur heading, jumlah kata, gambar, serta link internal/eksternal menggunakan Cheerio.
- ✅ Analisis AI: prompt khusus melalui OpenAI (default `gpt-4o-mini`) menghasilkan skor menyeluruh, metrik SEO, strengths/issues, dan rekomendasi prioritas.
- ✅ UI responsif berbasis Tailwind dengan ikon Lucide, identik dengan versi React sebelumnya namun sepenuhnya Next.js.
- ✅ Siap deploy di Vercel (hanya perlu mengatur API key).

## Persiapan Lingkungan
1. Copy `.env.example` menjadi `.env.local` lalu isi:
   ```bash
   OPENAI_API_KEY=sk-xxxx
   # OPENAI_MODEL=gpt-4o-mini (opsional, default sudah di-set)
   ```
2. Install dependency:
   ```bash
   npm install
   ```

## Menjalankan Secara Lokal
```bash
npm run dev
```
Lalu buka [http://localhost:3000](http://localhost:3000).

## Build & Preview
```bash
npm run build
npm run start
```

## Deploy ke Vercel
1. Push folder `next-seo` ke repository Git.
2. Buat project baru di [Vercel](https://vercel.com) dan pilih repo tersebut.
3. Tambahkan `OPENAI_API_KEY` (dan `OPENAI_MODEL` jika perlu) pada Project Settings → Environment Variables.
4. Deploy – tidak perlu konfigurasi tambahan.

> Catatan: API akan melakukan HTTP request langsung ke URL yang dianalisis. Pastikan target dapat diakses dari jaringan Vercel (tidak diblokir/firewalled).
