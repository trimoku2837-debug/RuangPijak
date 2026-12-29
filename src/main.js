import { APP_CONFIG, DEFAULT_ROOMS } from "./core/config.js";
import { createRoomRouter } from "./core/router.js";
import { ROOM_RENDERERS } from "./pages/room-registry.js";

async function loadRoomsManifest() {
  try {
    const response = await fetch(APP_CONFIG.roomsDataUrl, { cache: "no-cache" });
    if (!response.ok) {
      return DEFAULT_ROOMS;
    }
    const manifest = await response.json();
    if (Array.isArray(manifest?.rooms) && manifest.rooms.length > 0) {
      return manifest.rooms;
    }
  } catch {
    // Tetap berjalan memakai daftar ruang bawaan bila berkas JSON belum tersedia
  }
  return DEFAULT_ROOMS;
}

async function bootstrap() {
  const container = document.getElementById("app");
  if (!container) {
    return;
  }

  const rooms = await loadRoomsManifest();
  const router = createRoomRouter({
    container,
    rooms,
    renderers: ROOM_RENDERERS,
  });

  router.start();
}

bootstrap();
