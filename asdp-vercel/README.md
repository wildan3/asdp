# Student Development App (React + Vite)

## Menjalankan secara lokal
1. Install Node.js versi LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env` lalu isi konfigurasi Firebase Web App.
4. Di Firebase Console, aktifkan Authentication > Sign-in method > Anonymous.
5. Siapkan Firestore Database dan atur Security Rules sebelum menyimpan data siswa.
6. Jalankan `npm run dev`.

## Build
`npm run build`

## Deploy ke Vercel
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Tambahkan semua variabel `VITE_FIREBASE_*` dari `.env` pada Project Settings > Environment Variables di Vercel.

Catatan: file aplikasi awal menggunakan Firebase. Konfigurasi bawaan dari lingkungan asal (`__firebase_config`, `__app_id`, `__initial_auth_token`) sudah diganti dengan environment variables Vite. Anonymous Authentication perlu diaktifkan di Firebase. Buat Firestore Security Rules yang sesuai sebelum aplikasi digunakan dengan data siswa sungguhan.
