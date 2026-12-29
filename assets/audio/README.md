# Aset Audio RuangPijak

Folder ini menampung rekaman suara karakter chibi (`.mp3` atau `.wav`) serta slot ambience tambahan bila nanti ingin memakai audio rekaman asli (di luar sintesis suara alam bawaan Web Audio API).

## Daftar Nama File Suara Chibi (Placeholder Resmi)

Letakkan file rekaman suara yang sudah dipotong/dirapikan langsung di folder **`assets/audio/`**:

| Nama File | Kapan Diputar |
| :--- | :--- |
| `intro_logo.mp3` | Saat animasi logo pembuka (*intro*) selesai |
| `sapaan_pagi.mp3` | Sapaan chibi saat waktu perangkat pagi (05:00–10:59) |
| `sapaan_siang.mp3` | Sapaan chibi saat waktu perangkat siang (11:00–14:59) |
| `sapaan_sore.mp3` | Sapaan chibi saat waktu perangkat sore (15:00–17:59) |
| `sapaan_malam.mp3` | Sapaan chibi saat waktu perangkat malam (18:00–04:59) |
| `sentuh_portal.mp3` | Suara pendek saat kursor/jari menyentuh portal di dock bawah |
| `pindah_ruang.mp3` | Saat transisi logo berpindah ke halaman ruang lain |

> **Format alternatif:** Jika file kamu masih berformat `.wav`, aplikasi juga akan otomatis mencoba `<nama_file>.wav` bila versi `.mp3` belum ada. Disarankan memakai **`.mp3` mono 96–128 kbps** agar ukuran ringan dan cepat dimuat di HP.
>
> **Opsional — Audio Azan Asli:** Jika nanti ingin menambahkan rekaman azan sayup dari desa (selain gema lembut bawaan), kamu bisa menaruhnya di `assets/audio/ambience/azan.mp3`.

## Panduan Menambahkan File dari Google Drive ke GitHub

1. Unduh rekaman mentah dari **Google Drive** ke HP atau laptop.
2. Potong bagian kosong di awal/akhir dan samakan volumenya (*normalize*), lalu simpan dengan nama persis seperti tabel di atas (`intro_logo.mp3`, `sapaan_pagi.mp3`, dst.).
3. Letakkan seluruh file tersebut ke dalam folder:
   ```text
   RuangPijak/assets/audio/
   ```
4. Unggah ke repositori GitHub (`git add assets/audio && git commit -m "chore: tambah suara chibi" && git push`), atau lewat antarmuka web GitHub (**Add file → Upload files** di dalam folder `assets/audio/`).
5. Saat situs di-refresh di Netlify/GitHub Pages, seluruh suara langsung aktif otomatis—tanpa perlu mengubah kode sama sekali.

*(Jika file belum tersedia, web tetap berjalan mulus tanpa error.)*
