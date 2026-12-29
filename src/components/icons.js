/**
 * Ikon SVG minimalis dan seragam untuk portal ruang, kontrol atas-kanan, dan logo RuangPijak.
 */
const ICON_PATHS = {
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/>',
  flask: '<path d="M9 3h6M10 3v5.5L4.8 17.6A2 2 0 0 0 6.5 20.5h11a2 2 0 0 0 1.7-2.9L14 8.5V3"/><path d="M7.5 15h9"/>',
  library: '<path d="M4 19.5V4.5A1.5 1.5 0 0 1 5.5 3h3A1.5 1.5 0 0 1 10 4.5v15"/><path d="M10 19.5V6.5A1.5 1.5 0 0 1 11.5 5h3A1.5 1.5 0 0 1 16 6.5v13"/><path d="M16 19.5L18.6 8a1.2 1.2 0 0 1 1.4-.9l1.2.3a1.2 1.2 0 0 1 .9 1.4L19.5 20"/><path d="M3 20h18"/>',
  cosmos: '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/><path d="M19 4v3M17.5 5.5h3"/>',
  journal: '<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18M11.5 8h5M11.5 12h5M11.5 16h3"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>',
  eye: '<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2h5M12 2v3"/>',
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  chevLeft: '<path d="M15 18l-6-6 6-6"/>',
  chevRight: '<path d="M9 18l6-6-6-6"/>',
};

export function createIcon(name, { size = 22, className = "" } = {}) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);
  svg.innerHTML = ICON_PATHS[name] || ICON_PATHS.compass;
  return svg;
}

export function createBrandLogoSvg({ size = 34, animated = false } = {}) {
  const wrapper = document.createElement("span");
  wrapper.className = animated ? "rp-logo-mark rp-logo-mark--animated" : "rp-logo-mark";
  wrapper.style.inlineSize = `${size}px`;
  wrapper.style.blockSize = `${size}px`;
  wrapper.innerHTML = `
    <svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" aria-hidden="true">
      <circle class="rp-logo-ring" cx="32" cy="32" r="28" stroke="currentColor" stroke-width="1.8" stroke-opacity="0.82"/>
      <circle class="rp-logo-sun" cx="43" cy="20" r="4.5" fill="#f7dca4"/>
      <path class="rp-logo-mtn" d="M11 38L24.5 21.5L34.5 32.5L41.5 25L53 38H11Z" fill="currentColor" fill-opacity="0.92"/>
      <path class="rp-logo-ripple" d="M16 43.5H48M22 48H42M27 52H37" stroke="#9be0cc" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
  return wrapper;
}
