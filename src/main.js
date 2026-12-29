import { createLogoOverlay } from "./components/logo-overlay.js";
import { createAudioEngine } from "./core/audio.js";
import { APP_CONFIG, DEFAULT_QUOTES, DEFAULT_ROOMS } from "./core/config.js";
import { resolveEnvironment } from "./core/environment.js";
import { createRoomRouter } from "./core/router.js";
import { getRoomRenderer } from "./pages/room-registry.js";

async function loadJson(url, fallback) {
  try {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) return fallback;
    return await response.json();
  } catch {
    return fallback;
  }
}

async function bootstrap() {
  const container = document.getElementById("app");
  if (!container) return;

  const [roomsData, quotesData] = await Promise.all([
    loadJson(APP_CONFIG.roomsDataUrl, { rooms: DEFAULT_ROOMS }),
    loadJson(APP_CONFIG.quotesDataUrl, DEFAULT_QUOTES),
  ]);

  const rooms = Array.isArray(roomsData?.rooms) && roomsData.rooms.length > 0
    ? roomsData.rooms
    : DEFAULT_ROOMS;
  const quotes = Array.isArray(quotesData) && quotesData.length > 0
    ? quotesData
    : DEFAULT_QUOTES;

  const audio = createAudioEngine();

  // Pastikan audio dibuka halus pada interaksi pertama pengguna (kebijakan autoplay browser)
  const unlockOnce = () => {
    audio.unlock();
  };
  window.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
  window.addEventListener("keydown", unlockOnce, { once: true, passive: true });

  const logoOverlay = createLogoOverlay({
    onIntroDone: () => {
      // Mainkan slot intro_logo.mp3; lalu sapaan waktu halus setelahnya bila diizinkan browser
      audio.playChibiSlot("intro_logo").then((played) => {
        if (played) {
          const env = resolveEnvironment(new Date());
          window.setTimeout(() => audio.playTimeGreeting(env.period), 1800);
        }
      });
    },
  });

  const router = createRoomRouter({
    container,
    rooms,
    quotes,
    audio,
    logoOverlay,
    getRenderer: getRoomRenderer,
  });

  router.start();
  logoOverlay.playIntro();
}

bootstrap();
