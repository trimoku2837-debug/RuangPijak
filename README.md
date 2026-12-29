# RuangPijak

> **Pahami dasarnya, lalu pijakkan ke aksi.**

Aplikasi web pribadi berbasis perpindahan ruang layar penuh (*full-page view*), dibangun tanpa proses build yang rumit agar mudah dirawat serta siap diunggah langsung ke **GitHub Pages** maupun **Netlify**.

## Prinsip Navigasi
- **Ruang Utama** terkunci tepat dalam 1 bingkai penuh (`100vw × 100vh` / `100dvw × 100dvh`, tanpa scroll vertikal maupun horizontal).
- Tidak menggunakan tab berjajar menyamping atau menu titik tiga yang menumpuk.
- Setiap portal ruang berpindah ke tampilan layar penuh tersendiri (palet warna, tata letak, dan fitur berganti total) dengan satu tombol jelas: **`← Kembali ke Ruang Utama`**.

## Struktur Folder

```text
RuangPijak/
├── .github/workflows/deploy-pages.yml  # Deploy otomatis ke GitHub Pages
├── .gitignore
├── .nojekyll                           # Lewati Jekyll di GitHub Pages
├── netlify.toml                        # Konfigurasi hosting statis Netlify
├── index.html                          # Entry point tunggal (SPA full-page router)
├── assets/
│   ├── fonts/                          # Slot font lokal opsional
│   └── images/
│       ├── backgrounds/                # Latar ilustrasi anime 2D per ruang
│       ├── characters/                 # Karakter anime utama
│       ├── chibi/                      # Versi chibi untuk ornamen UI / toolbar
│       ├── logo/                       # Logo sederhana & favicon
│       └── portals/                    # Aset visual portal ruang
├── data/
│   ├── raw/                            # Bahan mentah asli (catatan / draf)
│   └── structured/
│       └── rooms.json                  # Konfigurasi terstruktur daftar ruang & portal
└── src/
    ├── main.js                         # Bootstrap aplikasi
    ├── core/
    │   ├── config.js                   # Identitas aplikasi & konfigurasi bawaan
    │   ├── router.js                   # Router layar penuh (hash + View Transitions)
    │   └── storage.js                  # Wrapper localStorage aman + ekspor/impor JSON
    ├── components/
    │   └── back-button.js              # Komponen tombol "← Kembali ke Ruang Utama"
    ├── pages/
    │   ├── home.js                     # Halaman Ruang Utama
    │   └── room-registry.js            # Pendaftaran modul halaman tiap ruang
    └── styles/
        ├── layers.css                  # Urutan @layer & reset elemen dasar
        ├── tokens.css                  # Design tokens responsif & target sentuh
        ├── layout.css                  # Kunci bingkai Ruang Utama & animasi transisi
        ├── components.css              # Gaya komponen lintas-ruang
        └── rooms/
            └── home.css                # Gaya terisolasi khusus Ruang Utama
```

## Pratinjau Lokal
Karena proyek memakai ES Modules dan `fetch()` untuk `data/structured/rooms.json`, jalankan server statis sederhana:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

## Deploy Gratis

### GitHub Pages
1. Dorong repositori ini ke GitHub (branch `main`).
2. Buka **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy-pages.yml` akan otomatis memublikasikan aplikasi setiap kali ada `push` ke `main`.

### Netlify
1. Hubungkan repositori GitHub di dashboard Netlify.
2. Netlify akan membaca `netlify.toml` otomatis (*build command* kosong, *publish directory* `.`).

## Status Tahap
- [x] **Tahap 1:** Struktur folder, kerangka HTML/CSS berlapis, router layar penuh, wrapper penyimpanan lokal, konfigurasi GitHub Pages & Netlify, dan inisialisasi repo Git.
- [ ] **Tahap 2:** Membangun Ruang Utama (ilustrasi latar anime 2D, logo, karakter utama, ornamen chibi, dan portal ruang).
