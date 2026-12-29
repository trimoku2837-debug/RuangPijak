# Aset Visual RuangPijak

Seluruh aset ilustrasi yang dibuat pada Tahap 2 dan seterusnya disimpan rapi berdasarkan fungsinya:

- `backgrounds/` — Latar ilustrasi anime 2D untuk Ruang Utama dan tiap ruang portal (format `.webp` atau `.png`, utamakan rasio 16:9 untuk desktop dan pertimbangkan cropping aman untuk HP).
- `characters/` — Ilustrasi karakter anime utama di latar beserta variasi pose/ekspresi (disarankan PNG/WebP berlatar transparan).
- `chibi/` — Versi chibi dari karakter utama untuk ornamen UI, toolbar ringan, atau penanda status.
- `logo/` — Logo sederhana `RuangPijak` (SVG/PNG) serta ikon favicon.
- `portals/` — Ornamen visual atau ilustrasi kartu portal yang membuka masing-masing ruang penuh.

## Konvensi Penamaan
- Gunakan huruf kecil dan tanda hubung (`kebab-case`), contoh: `utama-bg-desktop.webp`, `karakter-utama-santai.png`, `chibi-catatan.png`, `ruangpijak-logo.svg`.
- Selalu referensikan memakai path relatif (`./assets/images/...`) agar berjalan di GitHub Pages maupun Netlify.
