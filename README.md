# RuangPijak

> **Pahami dasarnya, lalu pijakkan ke aksi.**

Aplikasi web pribadi berbasis perpindahan ruang layar penuh (*full-page view*) dengan **Ruang Utama** berlatar pemandangan alam dinamis, karakter anime utama, ornamen chibi 3D, serta 6 portal ruang terpisah. Dibangun *zero-build* (HTML/CSS/ES Modules) agar ringan dan siap tayang langsung lewat **GitHub Pages** maupun **Netlify**.

## Fitur Ruang Utama
- **Layar terkunci 1 bingkai penuh (`100dvw × 100dvh`, `overflow: hidden`)** tanpa scroll di HP maupun laptop.
- **Animasi logo** saat pembukaan (*intro*) dan setiap perpindahan antar-ruang.
- **Pemandangan alam dinamis (`<canvas>`):** langit & arah matahari/fase bulan nyata, bintang, aurora malam langka, aliran danau menyambung ke laut dengan pantulan beriak halus, desa hidup di seberang danau (normal, Natal, Tahun Baru, Festival Lentera), pohon rindang, serta rumah kecil yang lampunya menyala hangat.
- **Pergantian musim otomatis harian** (Semi, Panas, Gugur, Dingin/Salju) dan variasi cuaca (Cerah, Berawan, Kabut, Hujan Rintik, Badai Hujan, Badai Salju).
- **Karakter anime utama** menyesuaikan pakaian musim/cuaca dan masuk ke rumah kecil saat badai.
- **Karakter chibi 3D** di samping jam digital (berubah ekspresi di malam hari) dan di tepi dock portal bawah (merespon sentuhan/hover).
- **Jam digital, tanggal, musim/cuaca, pengingat 5 waktu salat offline** (default Jakarta / perbarui via GPS), serta kutipan motivasi acak 1 baris.
- **Kontrol halus pojok atas-kanan:** Mode Hening (*Zen Mode*), Timer Fokus/Pomodoro, Catatan Kilat (*Quick Note*), pengaturan suara alam berlapis & azan sayup dari desa, pratinjau manual waktu/musim/cuaca/aurora/perayaan, serta cadangan/impor JSON.
- **Dock portal bawah (glassmorphism):** 6 ruang penuh — 1 baris di laptop, grid 2×3 di HP, dengan pagination otomatis bila nanti bertambah > 6 ruang.
- **Slot audio chibi (`assets/audio/`):** `intro_logo.mp3`, `sapaan_pagi.mp3`, `sapaan_siang.mp3`, `sapaan_sore.mp3`, `sapaan_malam.mp3`, `sentuh_portal.mp3`, `pindah_ruang.mp3` (mendukung `.wav` sebagai fallback).

## Privasi & Aset
Repo ini **Public** untuk mendukung hosting gratis **GitHub Pages**. **Tidak ada foto referensi pribadi mentah** yang disimpan di repo—hanya ilustrasi anime/chibi final yang sudah dirapikan (`assets/images/characters/` dan `assets/images/chibi/`).

## Panduan Singkat Tambah Audio Chibi
Lihat panduan lengkap di [`assets/audio/README.md`](./assets/audio/README.md).

## Struktur Folder
```text
RuangPijak/
├── .github/workflows/deploy-pages.yml
├── .nojekyll
├── netlify.toml
├── index.html
├── assets/
│   ├── audio/                # Slot klip suara chibi (.mp3 / .wav) & ambience/azan.mp3
│   ├── fonts/
│   └── images/
│       ├── characters/       # Karakter anime utama (tenang & dingin, WebP transparan)
│       ├── chibi/            # Figur chibi 3D (jam siang/malam, portal idle/happy)
│       └── logo/             # Logo & favicon SVG RuangPijak
├── data/
│   ├── raw/
│   └── structured/
│       ├── rooms.json        # Konfigurasi 6 portal ruang + Ruang Utama
│       └── quotes.json       # Koleksi kutipan inspiratif
└── src/
    ├── main.js
    ├── core/                 # config, router, storage, environment, prayer, audio, scene-renderer
    ├── components/           # icons, logo-overlay, back-button, portal-dock, widgets
    ├── pages/                # home, inner-room, room-registry
    └── styles/               # layers, tokens, layout, components, rooms/{home,inner-rooms}
```
