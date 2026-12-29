import { createBackToHomeButton } from "../components/back-button.js";
import { createIcon } from "../components/icons.js";

/**
 * Kerangka bersih untuk 6 ruang dalam (full-page view).
 * Setiap ruang memiliki identitas warna dan tata letak tersendiri,
 * serta tombol jelas "← Kembali ke Ruang Utama".
 */
export function renderInnerRoom({ room, navigate }) {
  const section = document.createElement("section");
  section.className = "inner-room";
  section.dataset.theme = room.theme || room.id;

  const header = document.createElement("header");
  header.className = "inner-room__header";
  header.append(createBackToHomeButton(navigate, { id: `btn-kembali-${room.id}` }));

  const stage = document.createElement("div");
  stage.className = "inner-room__stage";

  const card = document.createElement("div");
  card.className = "inner-room__card";

  const badge = document.createElement("div");
  badge.className = "inner-room__badge";
  badge.append(createIcon(room.icon || "compass", { size: 32 }));

  const eyebrow = document.createElement("p");
  eyebrow.className = "inner-room__eyebrow";
  eyebrow.textContent = "RuangPijak · Portal";

  const title = document.createElement("h1");
  title.id = `heading-${room.id}`;
  title.tabIndex = -1;
  title.textContent = room.title;

  const desc = document.createElement("p");
  desc.className = "inner-room__desc";
  desc.textContent = room.description || "";

  const status = document.createElement("p");
  status.className = "inner-room__status";
  status.textContent = "Siap dirancang pada tahap berikutnya";

  card.append(badge, eyebrow, title, desc, status);
  stage.append(card);
  section.append(header, stage);

  return section;
}
