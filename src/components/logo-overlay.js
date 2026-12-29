import { APP_CONFIG } from "../core/config.js";
import { createBrandLogoSvg } from "./icons.js";

/**
 * Overlay animasi logo RuangPijak:
 * 1. Intro singkat saat web pertama kali dibuka (bisa langsung diklik/lewati)
 * 2. Transisi logo singkat saat masuk portal atau kembali ke Ruang Utama
 */
export function createLogoOverlay({ onIntroDone } = {}) {
  const overlay = document.createElement("div");
  overlay.id = "rp-logo-overlay";
  overlay.className = "rp-logo-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const inner = document.createElement("div");
  inner.className = "rp-logo-overlay__inner";

  const mark = createBrandLogoSvg({ size: 84, animated: true });
  const title = document.createElement("span");
  title.className = "rp-logo-overlay__title";
  title.textContent = APP_CONFIG.name;

  const sub = document.createElement("span");
  sub.className = "rp-logo-overlay__sub";
  sub.textContent = APP_CONFIG.tagline;

  inner.append(mark, title, sub);
  overlay.append(inner);
  document.body.append(overlay);

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  let activeTimer = null;

  function playIntro() {
    overlay.dataset.mode = "intro";
    overlay.classList.add("is-visible");
    sub.textContent = APP_CONFIG.tagline;

    const finish = () => {
      if (!overlay.classList.contains("is-visible")) return;
      overlay.classList.remove("is-visible");
      overlay.classList.add("is-leaving");
      window.setTimeout(() => {
        overlay.classList.remove("is-leaving");
        delete overlay.dataset.mode;
        if (typeof onIntroDone === "function") onIntroDone();
      }, reduced ? 40 : 420);
    };

    overlay.addEventListener("click", finish, { once: true });
    window.clearTimeout(activeTimer);
    activeTimer = window.setTimeout(finish, reduced ? 450 : 1550);
  }

  function playTransition(targetTitle, onMidpoint) {
    return new Promise((resolve) => {
      window.clearTimeout(activeTimer);
      overlay.dataset.mode = "transition";
      sub.textContent = targetTitle || APP_CONFIG.tagline;
      overlay.classList.remove("is-leaving");
      overlay.classList.add("is-visible");

      const midDelay = reduced ? 60 : 280;
      const endDelay = reduced ? 120 : 620;

      window.setTimeout(() => {
        if (typeof onMidpoint === "function") onMidpoint();
      }, midDelay);

      activeTimer = window.setTimeout(() => {
        overlay.classList.remove("is-visible");
        overlay.classList.add("is-leaving");
        window.setTimeout(() => {
          overlay.classList.remove("is-leaving");
          delete overlay.dataset.mode;
          resolve();
        }, reduced ? 40 : 300);
      }, endDelay);
    });
  }

  return { playIntro, playTransition };
}
