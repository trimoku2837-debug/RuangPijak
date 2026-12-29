import { APP_CONFIG } from "./config.js";

/**
 * Router layar penuh berbasis hash (#/id-ruang) agar aman di GitHub Pages & Netlify.
 * Menggunakan View Transitions API bila didukung, dengan perpindahan instan sebagai fallback.
 */
export function createRoomRouter({ container, rooms, renderers, onRoomChange }) {
  const roomMap = new Map(rooms.map((room) => [room.id, room]));

  function getRoomIdFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "").trim();
    if (!raw || !roomMap.has(raw)) {
      return APP_CONFIG.homeRoomId;
    }
    return raw;
  }

  function applyRoomDOM(roomId) {
    const room = roomMap.get(roomId) ?? roomMap.get(APP_CONFIG.homeRoomId);
    const activeId = room.id;
    const render = renderers[activeId] ?? renderers[APP_CONFIG.homeRoomId];

    document.body.dataset.activeRoom = activeId;
    container.dataset.room = activeId;
    document.title =
      activeId === APP_CONFIG.homeRoomId
        ? `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`
        : `${room.title} — ${APP_CONFIG.name}`;

    const content = render({
      room,
      rooms,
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

  function transitionTo(roomId, { updateHash = true } = {}) {
    const targetId = roomMap.has(roomId) ? roomId : APP_CONFIG.homeRoomId;
    const previousId = container.dataset.room || APP_CONFIG.homeRoomId;

    if (targetId === previousId && container.childElementCount > 0) {
      return;
    }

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

    const direction = targetId === APP_CONFIG.homeRoomId ? "return-home" : "enter-room";

    if (!document.startViewTransition) {
      applyRoomDOM(targetId);
      focusRoomHeading();
      return;
    }

    try {
      const transition = document.startViewTransition({
        update: () => applyRoomDOM(targetId),
        types: [direction],
      });
      transition.finished.finally(() => focusRoomHeading());
    } catch {
      const transition = document.startViewTransition(() => applyRoomDOM(targetId));
      transition.finished.finally(() => focusRoomHeading());
    }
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
