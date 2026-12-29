import { APP_CONFIG } from "../core/config.js";

/**
 * Render halaman Ruang Utama (Tahap 1: kerangka bersih terkunci 1 bingkai penuh).
 * Visual anime 2D, karakter utama, logo, chibi toolbar, dan portal ruang akan diisi pada Tahap 2.
 */
export function renderHomeRoom() {
  const section = document.createElement("section");
  section.className = "home-stage";
  section.setAttribute("aria-labelledby", "home-title");

  const frame = document.createElement("div");
  frame.className = "home-stage__frame";

  const eyebrow = document.createElement("p");
  eyebrow.className = "home-stage__eyebrow";
  eyebrow.textContent = "Tahap 1 · Fondasi Siap";

  const title = document.createElement("h1");
  title.id = "home-title";
  title.tabIndex = -1;
  title.textContent = APP_CONFIG.name;

  const tagline = document.createElement("p");
  tagline.className = "home-stage__tagline";
  tagline.textContent = APP_CONFIG.tagline;

  const status = document.createElement("p");
  status.className = "home-stage__status";
  status.textContent =
    "Struktur folder, sistem transisi ruang penuh, dan penyimpanan lokal telah siap untuk menerima rancangan Ruang Utama pada Tahap 2.";

  frame.append(eyebrow, title, tagline, status);
  section.append(frame);

  return section;
}
