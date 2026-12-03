# LYRIX SYNC AI V2.0

Web app memutar audio lokal dan meminta transkripsi otomatis melalui Cloudflare Worker + OpenAI Audio Transcriptions API. Hasil kata bertimestamp dipakai untuk menampilkan teks mengikuti waktu audio.

## Penting sebelum digunakan
- Perlu akun OpenAI API dengan billing/kuota API yang aktif. ChatGPT berlangganan tidak otomatis mencakup biaya API.
- Jangan pernah menaruh API key di `index.html`, `app.js`, atau GitHub.
- Lagu bernyanyi dengan instrumen dapat menghasilkan transkripsi yang keliru/tidak lengkap. Whisper bukan sistem pemisah vokal khusus; sinkronisasi kata mengikuti timestamp pengenalan, sedangkan animasi beat hanya visual.
- Batas file pada contoh ini 25 MB. Audio dikirim ke layanan AI untuk diproses. Jangan unggah audio privat atau yang tidak punya izin.
- Gunakan hanya audio yang kamu punya hak atau izin untuk diproses.

## A. Deploy backend Cloudflare Worker
1. Buat Worker baru di Cloudflare Dashboard → Workers & Pages.
2. Beri nama misalnya `lyrix-sync-ai`.
3. Tempel isi `worker.js` ke editor Worker lalu Deploy.
4. Buka Settings → Variables and Secrets → Add → Secret.
5. Nama secret: `OPENAI_API_KEY`; value: API key milik akun API yang sah. Simpan sebagai Secret, jangan kirim ke siapa pun.
6. Deploy ulang jika diminta. Salin URL Worker, misalnya `https://lyrix-sync-ai.<akun>.workers.dev`.

Alternatif lewat Wrangler:
- `npm install -g wrangler`
- `wrangler login`
- Dari folder proyek: `wrangler secret put OPENAI_API_KEY`
- Tempel API key saat diminta.
- `wrangler deploy`

## B. Sambungkan frontend
1. Buka `app.js`.
2. Ganti `https://GANTI-NAMA-WORKER.workers.dev` pada baris `WORKER_URL` dengan URL Worker kamu, tanpa garis miring di akhir.
3. Simpan.

## C. Jalankan / upload GitHub Pages
1. Unggah `index.html`, `style.css`, dan `app.js` ke repository GitHub.
2. Settings → Pages → Deploy from a branch → pilih branch `main` dan folder `/root`.
3. Buka URL Pages. Pilih audio, tekan Analisis Lirik dengan AI, tunggu selesai, lalu Putar.

## Cara kerja sinkronisasi
- Worker mengirim file ke `POST https://api.openai.com/v1/audio/transcriptions` dengan model `whisper-1`, format `verbose_json`, dan granularitas timestamp `word`.
- Browser memakai timestamp kata untuk menampilkan kata sesuai posisi waktu pemutaran.
- Analisis dilakukan pada file yang dipilih, bukan streaming AI langsung selama lagu berjalan; hasil tersedia setelah analisis selesai.
- Untuk file panjang, proses dan biaya dapat bertambah. Versi ini membatasi ukuran 25 MB.
