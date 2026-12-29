/**
 * Konfigurasi global aplikasi RuangPijak.
 * Sumber kebenaran identitas, audio chibi, ruang bawaan, cuaca, dan musim.
 */
export const APP_CONFIG = {
  name: "RuangPijak",
  tagline: "Pahami dasarnya, lalu pijakkan ke aksi.",
  homeRoomId: "utama",
  storagePrefix: "ruangpijak",
  schemaVersion: 2,
  roomsDataUrl: "./data/structured/rooms.json",
  quotesDataUrl: "./data/structured/quotes.json",
  maxPortalsPerPage: 6,
  quoteRotateMs: 28000,
};

/**
 * Konfigurasi placeholder suara karakter chibi di folder assets/audio/.
 * Jika file .mp3 belum ada, pemutar otomatis mencoba .wav lalu diam aman tanpa error.
 */
export const AUDIO_SLOTS = {
  intro_logo: "./assets/audio/intro_logo.mp3",
  sapaan_pagi: "./assets/audio/sapaan_pagi.mp3",
  sapaan_siang: "./assets/audio/sapaan_siang.mp3",
  sapaan_sore: "./assets/audio/sapaan_sore.mp3",
  sapaan_malam: "./assets/audio/sapaan_malam.mp3",
  sentuh_portal: "./assets/audio/sentuh_portal.mp3",
  pindah_ruang: "./assets/audio/pindah_ruang.mp3",
  azan_desa: "./assets/audio/ambience/azan.mp3",
};

export const CHARACTER_ASSETS = {
  calm: "./assets/images/characters/karakter-utama-tenang.webp",
  winter: "./assets/images/characters/karakter-utama-dingin.webp",
  chibiClockDay: "./assets/images/chibi/chibi-jam-siang.webp",
  chibiClockNight: "./assets/images/chibi/chibi-jam-malam.webp",
  chibiPortalIdle: "./assets/images/chibi/chibi-portal-idle.webp",
  chibiPortalHappy: "./assets/images/chibi/chibi-portal-happy.webp",
};

export const DEFAULT_QUOTES = [
  {
    text: "Setiap orang menjadi guru, setiap rumah menjadi sekolah.",
    author: "Ki Hajar Dewantara",
  },
  {
    text: "Tidak perlu terburu-buru; alam tidak pernah tergesa, namun segalanya tercapai.",
    author: "Lao Tzu",
  },
  {
    text: "Habis gelap terbitlah terang.",
    author: "R.A. Kartini",
  },
  {
    text: "Berpijaklah tenang pada dasar yang benar, lalu biarkan konsistensi mengerjakan sisanya.",
    author: "RuangPijak",
  },
];

export const DEFAULT_ROOMS = [
  {
    id: "utama",
    title: "Ruang Utama",
    lockedFrame: true,
    theme: "utama",
    showInDock: false,
    description: "Lobi alam dinamis yang terkunci dalam satu bingkai penuh.",
  },
  {
    id: "belajar",
    title: "Ruang Belajar",
    shortTitle: "Belajar",
    theme: "belajar",
    icon: "book",
    showInDock: true,
    accent: "#3b5f8a",
    description: "Tempat menyusun pemahaman dasar langkah demi langkah.",
  },
  {
    id: "lab",
    title: "Ruang Lab",
    shortTitle: "Lab",
    theme: "lab",
    icon: "flask",
    showInDock: true,
    accent: "#2d7c74",
    description: "Ruang eksperimen, simulasi, dan pengujian ide secara langsung.",
  },
  {
    id: "perpustakaan",
    title: "Perpustakaan",
    shortTitle: "Perpus",
    theme: "perpustakaan",
    icon: "library",
    showInDock: true,
    accent: "#946234",
    description: "Arsip bacaan, ringkasan, dan referensi penting.",
  },
  {
    id: "alam-semesta",
    title: "Alam & Semesta",
    shortTitle: "Semesta",
    theme: "alam-semesta",
    icon: "cosmos",
    showInDock: true,
    accent: "#4c8b9e",
    description: "Jelajah fenomena alam, sains, bumi, dan langit malam.",
  },
  {
    id: "jurnal",
    title: "Ruang Jurnal",
    shortTitle: "Jurnal",
    theme: "jurnal",
    icon: "journal",
    showInDock: true,
    accent: "#a45e47",
    description: "Catatan refleksi, pemikiran harian, dan pindahan dari Catatan Kilat.",
  },
  {
    id: "waktu-keuangan",
    title: "Waktu & Keuangan",
    shortTitle: "Keuangan",
    theme: "waktu-keuangan",
    icon: "compass",
    showInDock: true,
    accent: "#3c6f52",
    description: "Pengaturan ritme waktu, target, dan arus keuangan pribadi.",
  },
];
