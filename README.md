# Wahyu AI — React + Vite

Prototipe database affiliator & KOL. UI dan fitur asli dipertahankan; login masih hardcoded. File sumber awal di direktori induk tidak diubah.

## Lokal

```sh
npm install
cp .env.example .env.local
# Isi GEMINI_API_KEY di .env.local jika fitur ekstraksi screenshot dipakai.
npm run dev
```

Tanpa API key, aplikasi tetap berjalan; fitur AI menampilkan pesan konfigurasi belum tersedia. Endpoint lokal `/api/gemini` tersedia lewat `npm run dev`. `npm run preview` hanya menyajikan frontend hasil build, bukan API.

## Google Sheets

1. Buka pengaturan Google Spreadsheet di aplikasi.
2. Salin template Google Apps Script yang tersedia di sana ke Apps Script milik spreadsheet.
3. Deploy sebagai Web App, atur akses sesuai kebutuhan prototipe, lalu masukkan URL `/exec` dan URL spreadsheet di pengaturan aplikasi.

Data cache, sesi, akun staff tambahan, dan konfigurasi disimpan per browser melalui localStorage. Deployment tidak memindahkan data dari browser lama secara otomatis.

## Vercel

1. Unggah direktori ini ke repository Git, lalu import repository ke Vercel. Jika repository berisi direktori induk, set Root Directory ke `wahyu-ai`.
2. Pilih Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`, Node.js **22.x**.
3. Tambahkan environment variable server `GEMINI_API_KEY` jika AI dipakai; jangan gunakan awalan `VITE_`.
4. Deploy. File `api/gemini.js` otomatis menjadi Vercel Function.

Domain bawaan `.vercel.app` cukup. Google Apps Script tetap dihosting Google, bukan Vercel.

## Pemeriksaan

```sh
npm test
npm run build
```

## Batas prototipe

- Password dan login frontend sengaja dipertahankan sesuai permintaan. Ini bukan autentikasi aman; jangan gunakan data sensitif.
- Endpoint AI belum memakai autentikasi/rate limit aplikasi. Pengunjung dapat memakai kuota API. Batasi akses deployment dan kuota Google sebelum membagikan URL; sebelum publik, tambahkan autentikasi server dan rate limiting.
- Endpoint Google Apps Script perlu kontrol akses sebelum aplikasi dipakai publik.
- Upload AI dibatasi payload JSON 4 MB, sekitar gambar 2,8 MB. Format PNG, JPEG, WebP.
