# Data & Penyimpanan Lokal

Folder ini memisahkan bahan mentah dari data siap pakai agar mudah dikelola:

- `raw/` — Simpan bahan mentah asli dari pengguna atau rancangan Gemini AI (catatan, draf teks, markdown, daftar referensi). **Jangan simpan kata sandi atau token rahasia di sini.**
- `structured/` — Hasil penyusunan ulang bahan mentah menjadi berkas `.json` yang rapi dan dibaca langsung oleh halaman ruang.
  - `rooms.json` — Daftar ruang & konfigurasi portal (sumber navigasi layar penuh RuangPijak).

Untuk data dinamis buatan pengguna di browser (catatan pribadi, progres, preferensi), gunakan modul `src/core/storage.js` yang menyimpan data di `localStorage` dengan namespace `ruangpijak:` serta mendukung ekspor/impor cadangan JSON.
