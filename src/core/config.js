/**
 * Konfigurasi global aplikasi RuangPijak.
 * Sumber kebenaran untuk identitas aplikasi, kunci penyimpanan lokal, dan ruang bawaan.
 */
export const APP_CONFIG = {
  name: "RuangPijak",
  tagline: "Pahami dasarnya, lalu pijakkan ke aksi.",
  homeRoomId: "utama",
  storagePrefix: "ruangpijak",
  schemaVersion: 1,
  roomsDataUrl: "./data/structured/rooms.json",
};

export const DEFAULT_ROOMS = [
  {
    id: "utama",
    title: "Ruang Utama",
    lockedFrame: true,
    theme: "utama",
    description: "Titik berangkat utama RuangPijak yang terkunci dalam satu bingkai penuh.",
    background: null,
    portalIcon: null,
  },
];
