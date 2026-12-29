import { APP_CONFIG, CHARACTER_ASSETS } from "../core/config.js";
import { createIcon } from "./icons.js";

/**
 * Dock / toolbar portal kaca transparan lembut di tepi bawah tengah.
 * - Laptop: 1 baris sejajar lega (6 portal).
 * - HP: grid 2 baris x 3 ikon tanpa scroll horizontal.
 * - Fleksibel: otomatis memakai pagination jika jumlah portal > 6.
 * - Ditemani chibi 3D yang memberi ekspresi bersahabat saat portal disentuh/di-hover.
 */
export function createPortalDock({ rooms, onNavigate, onPortalInteract }) {
  const dockRooms = rooms.filter((r) => r.showInDock && r.id !== APP_CONFIG.homeRoomId);
  const perPage = APP_CONFIG.maxPortalsPerPage;
  const totalPages = Math.max(1, Math.ceil(dockRooms.length / perPage));
  let currentPage = 0;

  const wrapper = document.createElement("nav");
  wrapper.className = "rp-dock-wrap";
  wrapper.setAttribute("aria-label", "Portal RuangPijak");

  // Chibi 3D di tepi dock portal
  const chibiSlot = document.createElement("div");
  chibiSlot.className = "rp-dock-chibi";
  chibiSlot.setAttribute("aria-hidden", "true");

  const chibiImg = document.createElement("img");
  chibiImg.src = CHARACTER_ASSETS.chibiPortalIdle;
  chibiImg.alt = "";
  chibiImg.width = 96;
  chibiImg.height = 172;
  chibiImg.decoding = "async";
  chibiSlot.append(chibiImg);

  const dock = document.createElement("div");
  dock.className = "rp-dock";

  const grid = document.createElement("div");
  grid.className = "rp-dock__grid";

  const pager = document.createElement("div");
  pager.className = "rp-dock__pager";

  let resetTimer = null;
  function setChibiMood(happy) {
    window.clearTimeout(resetTimer);
    if (happy) {
      chibiImg.src = CHARACTER_ASSETS.chibiPortalHappy;
      chibiSlot.classList.add("is-happy");
    } else {
      resetTimer = window.setTimeout(() => {
        chibiImg.src = CHARACTER_ASSETS.chibiPortalIdle;
        chibiSlot.classList.remove("is-happy");
      }, 220);
    }
  }

  function renderPage() {
    const start = currentPage * perPage;
    const slice = dockRooms.slice(start, start + perPage);
    grid.replaceChildren();

    for (const room of slice) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = `portal-${room.id}`;
      btn.className = "rp-portal";
      btn.style.setProperty("--portal-accent", room.accent || "#5da896");

      const iconWrap = document.createElement("span");
      iconWrap.className = "rp-portal__icon";
      iconWrap.append(createIcon(room.icon || "compass", { size: 22 }));

      const labelFull = document.createElement("span");
      labelFull.className = "rp-portal__label rp-portal__label--full";
      labelFull.textContent = room.title;

      const labelShort = document.createElement("span");
      labelShort.className = "rp-portal__label rp-portal__label--short";
      labelShort.textContent = room.shortTitle || room.title;

      btn.append(iconWrap, labelFull, labelShort);

      const handleEnter = () => {
        setChibiMood(true);
        if (typeof onPortalInteract === "function") onPortalInteract(room);
      };
      const handleLeave = () => setChibiMood(false);

      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") handleEnter();
      });
      btn.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse") handleLeave();
      });
      btn.addEventListener("focus", handleEnter);
      btn.addEventListener("blur", handleLeave);
      btn.addEventListener("touchstart", () => {
        setChibiMood(true);
        if (typeof onPortalInteract === "function") onPortalInteract(room);
      }, { passive: true });
      btn.addEventListener("click", () => onNavigate(room.id));

      grid.append(btn);
    }

    pager.replaceChildren();
    if (totalPages > 1) {
      pager.hidden = false;
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "rp-dock__page-btn";
      prevBtn.setAttribute("aria-label", "Portal sebelumnya");
      prevBtn.disabled = currentPage === 0;
      prevBtn.append(createIcon("chevLeft", { size: 16 }));
      prevBtn.addEventListener("click", () => {
        if (currentPage > 0) {
          currentPage -= 1;
          renderPage();
        }
      });

      const dots = document.createElement("span");
      dots.className = "rp-dock__page-info";
      dots.textContent = `${currentPage + 1} / ${totalPages}`;

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "rp-dock__page-btn";
      nextBtn.setAttribute("aria-label", "Portal lainnya");
      nextBtn.disabled = currentPage >= totalPages - 1;
      nextBtn.append(createIcon("chevRight", { size: 16 }));
      nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages - 1) {
          currentPage += 1;
          renderPage();
        }
      });

      pager.append(prevBtn, dots, nextBtn);
    } else {
      pager.hidden = true;
    }
  }

  dock.append(grid, pager);
  wrapper.append(chibiSlot, dock);
  renderPage();

  return wrapper;
}
