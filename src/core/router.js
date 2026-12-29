import { APP_CONFIG } from "./config.js";

/**
 * Router layar penuh berbasis hash (#/id-ruang) dengan:
 * - Animasi transisi logo singkat saat berpindah ruang (masuk portal / kembali ke Ruang Utama)
 * - Cleanup otomatis siklus animasi kanvas saat meninggalkan Ruang Utama
 * - Routing fokus aksesibel ke heading ruang aktif
 */
export function createRoomRouter({
  container,
  rooms,
  quotes,
  audio,
  logoOverlay,
  getRenderer,
  onRoomChange,
}) {
  const roomMap = new Map(rooms.map((room) => [room.id, room]));
  let isTransitioning = false;

  function getRoomIdFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    if (!raw || !roomMap.has(raw)) {
      return APP_CONFIG.homeRoomId;
    }
    return raw;
  }

  function cleanupCurrent() {
    const first = container.firstElementChild;
    if (first && typeof first._cleanup === "function") {
      first._cleanup();
    }
  }

  function applyRoomDOM(roomId) {
    const room = roomMap.get(roomId) ?? roomMap.get(APP_CONFIG.homeRoomId);
    const activeId = room.id;
    const render = getRenderer(activeId);

    cleanupCurrent();

    document.body.dataset.activeRoom = activeId;
    container.dataset.room = activeId;
    document.title =
      activeId === APP_CONFIG.homeRoomId
        ? `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`
        : `${room.title} — ${APP_CONFIG.name}`;

    const content = render({
      room,
      rooms,
      quotes,
      audio,
      navigate: (targetId) => navigate(targetId),
    });

    container.replaceChildren(content);

    if (activeId !== APP_CONFIG.homeRoomId) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    if (typeof onRoomChange === "function") {
      onRoomChange(room);
    }
  }

  function focusRoomHeading() {
    const heading = container.querySelector("h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) {
        heading.setAttribute("tabindex", "-1");
      }
      heading.focus({ preventScroll: false });
    }
  }

  async function transitionTo(roomId, { updateHash = true } = {}) {
    if (isTransitioning) return;
    const targetId = roomMap.has(roomId) ? roomId : APP_CONFIG.homeRoomId;
    const previousId = container.dataset.room || APP_CONFIG.homeRoomId;

    if (targetId === previousId && container.childElementCount > 0) {
      return;
    }

    isTransitioning = true;
    const targetRoom = roomMap.get(targetId) ?? roomMap.get(APP_CONFIG.homeRoomId);

    if (updateHash) {
      const nextHash = targetId === APP_CONFIG.homeRoomId ? "" : `#/${targetId}`;
      if (window.location.hash !== nextHash) {
        if (nextHash) {
          window.location.hash = nextHash;
        } else {
          window.history.pushState(null, "", window.location.pathname + window.location.search);
        }
      }
    }

    if (audio) {
      audio.playChibiSlot("pindah_ruang");
    }

    if (logoOverlay) {
      await logoOverlay.playTransition(targetRoom.title, () => {
        applyRoomDOM(targetId);
      });
      focusRoomHeading();
    } else {
      applyRoomDOM(targetId);
      focusRoomHeading();
    }

    isTransitioning = false;
  }

  function navigate(roomId) {
    transitionTo(roomId, { updateHash: true });
  }

  function start() {
    const initialId = getRoomIdFromHash();
    applyRoomDOM(initialId);

    window.addEventListener("hashchange", () => {
      transitionTo(getRoomIdFromHash(), { updateHash: false });
    });

    window.addEventListener("popstate", () => {
      transitionTo(getRoomIdFromHash(), { updateHash: false });
    });
  }

  return {
    start,
    navigate,
    getActiveRoomId: () => container.dataset.room || APP_CONFIG.homeRoomId,
  };
}
