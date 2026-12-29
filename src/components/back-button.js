import { APP_CONFIG } from "../core/config.js";

/**
 * Tombol navigasi wajib di setiap ruang portal untuk kembali ke Ruang Utama.
 * Label selalu konsisten: "← Kembali ke Ruang Utama".
 */
export function createBackToHomeButton(navigate, { id = "btn-kembali-utama" } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = "rp-back-home";

  const arrow = document.createElement("span");
  arrow.className = "rp-back-home__arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "←";

  const label = document.createElement("span");
  label.textContent = "Kembali ke Ruang Utama";

  button.append(arrow, label);
  button.addEventListener("click", () => navigate(APP_CONFIG.homeRoomId));

  return button;
}
