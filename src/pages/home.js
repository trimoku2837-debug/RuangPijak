import { createBrandLogoSvg } from "../components/icons.js";
import { createPortalDock } from "../components/portal-dock.js";
import {
  createTopRightWidgets,
  loadSavedLocation,
  loadSavedOverrides,
} from "../components/widgets.js";
import { APP_CONFIG, CHARACTER_ASSETS } from "../core/config.js";
import {
  formatClock,
  formatIndonesianDate,
  resolveEnvironment,
} from "../core/environment.js";
import { DEFAULT_LOCATION, getNextPrayer } from "../core/prayer.js";
import {
  createSceneRenderer,
  getCharacterVisualState,
} from "../core/scene-renderer.js";

/**
 * Render Ruang Utama (terkunci 1 bingkai penuh: 100dvw x 100dvh, overflow hidden).
 * Seluruh elemen disusun ringan, transparan harmonis, dan seimbang di HP maupun laptop.
 */
export function renderHomeRoom({ rooms, quotes, audio, navigate }) {
  let overrides = loadSavedOverrides();
  let location = loadSavedLocation() || DEFAULT_LOCATION;
  let zenMode = false;
  let lastTriggeredPrayerKey = "";
  let quoteIndex = Math.floor(Math.random() * Math.max(1, quotes.length));

  const root = document.createElement("section");
  root.className = "ruang-utama";
  root.setAttribute("aria-label", "Ruang Utama RuangPijak");

  // --- Lapisan 0: Kanvas Pemandangan Alam Dinamis ---
  const canvas = document.createElement("canvas");
  canvas.className = "ruang-utama__canvas";
  canvas.setAttribute("aria-hidden", "true");

  // --- Lapisan 1: Karakter Anime Utama di tepi danau (masuk rumah saat badai) ---
  const charWrap = document.createElement("div");
  charWrap.className = "ruang-utama__character";
  charWrap.setAttribute("aria-hidden", "true");

  const charShadow = document.createElement("span");
  charShadow.className = "ruang-utama__char-shadow";

  // Preload seluruh variasi sprite karakter & chibi agar transisi cuaca/waktu/hover instan
  Object.values(CHARACTER_ASSETS).forEach((src) => {
    const pre = new Image();
    pre.src = src;
  });

  const charImg = document.createElement("img");
  charImg.src = CHARACTER_ASSETS.calm;
  charImg.alt = "";
  charImg.width = 269;
  charImg.height = 840;
  charImg.decoding = "async";
  charWrap.append(charShadow, charImg);

  // Scrim halus di atas & bawah agar teks tetap terbaca jelas di semua jam/cuaca
  const scrim = document.createElement("div");
  scrim.className = "ruang-utama__scrim";
  scrim.setAttribute("aria-hidden", "true");

  // --- Lapisan 2: UI Overlay (disembunyikan penuh saat Zen Mode) ---
  const uiLayer = document.createElement("div");
  uiLayer.className = "ruang-utama__ui";

  // 1. Pojok Atas-Kiri: Logo kecil menyatu dengan latar
  const brand = document.createElement("header");
  brand.className = "ruang-utama__brand";
  const brandLogo = createBrandLogoSvg({ size: 34 });
  const brandTextWrap = document.createElement("div");
  brandTextWrap.className = "ruang-utama__brand-text";
  const brandTitle = document.createElement("h1");
  brandTitle.id = "home-title";
  brandTitle.tabIndex = -1;
  brandTitle.textContent = APP_CONFIG.name;
  const brandTag = document.createElement("span");
  brandTag.textContent = "Tepi Danau";
  brandTextWrap.append(brandTitle, brandTag);
  brand.append(brandLogo, brandTextWrap);

  // 2. Area Atas-Tengah: Jam digital, tanggal, musim/cuaca, waktu salat + chibi 3D kecil
  const centerHud = document.createElement("div");
  centerHud.className = "ruang-utama__center-hud";

  const clockRow = document.createElement("div");
  clockRow.className = "ruang-utama__clock-row";

  const clockChibi = document.createElement("button");
  clockChibi.type = "button";
  clockChibi.className = "ruang-utama__clock-chibi";
  clockChibi.setAttribute("aria-label", "Sapa karakter chibi");
  clockChibi.setAttribute("title", "Klik untuk sapaan waktu");
  const clockChibiImg = document.createElement("img");
  clockChibiImg.src = CHARACTER_ASSETS.chibiClockDay;
  clockChibiImg.alt = "";
  clockChibiImg.width = 72;
  clockChibiImg.height = 136;
  clockChibiImg.decoding = "async";
  clockChibi.append(clockChibiImg);

  const clockWrap = document.createElement("div");
  clockWrap.className = "ruang-utama__clock";
  const timeHM = document.createElement("span");
  timeHM.className = "ruang-utama__time";
  const timeSec = document.createElement("span");
  timeSec.className = "ruang-utama__sec";
  clockWrap.append(timeHM, timeSec);
  clockRow.append(clockChibi, clockWrap);

  const dateEl = document.createElement("p");
  dateEl.className = "ruang-utama__date";

  const metaRow = document.createElement("div");
  metaRow.className = "ruang-utama__meta";
  const envBadge = document.createElement("span");
  envBadge.className = "ruang-utama__pill";
  const prayerBadge = document.createElement("span");
  prayerBadge.className = "ruang-utama__pill";
  metaRow.append(envBadge, prayerBadge);

  // 3. Kutipan Motivasi Acak (1 baris ringkas, bisa diklik untuk langsung ganti)
  const quoteBtn = document.createElement("button");
  quoteBtn.type = "button";
  quoteBtn.id = "btn-quote";
  quoteBtn.className = "ruang-utama__quote";
  quoteBtn.setAttribute("title", "Klik untuk mengganti kutipan");
  const quoteText = document.createElement("span");
  quoteText.className = "ruang-utama__quote-text";
  const quoteAuthor = document.createElement("span");
  quoteAuthor.className = "ruang-utama__quote-author";
  quoteBtn.append(quoteText, quoteAuthor);

  centerHud.append(clockRow, dateEl, metaRow, quoteBtn);

  function renderQuote(next = false) {
    if (!quotes.length) return;
    if (next) {
      quoteIndex = (quoteIndex + 1 + Math.floor(Math.random() * Math.max(1, quotes.length - 1))) % quotes.length;
    }
    const q = quotes[quoteIndex];
    quoteText.textContent = `“${q.text}”`;
    quoteAuthor.textContent = ` — ${q.author}`;
  }

  quoteBtn.addEventListener("click", () => renderQuote(true));
  renderQuote(false);

  // --- Mode Hening (Zen Mode) ---
  const zenHint = document.createElement("p");
  zenHint.className = "ruang-utama__zen-hint";
  zenHint.textContent = "Ketuk layar atau tekan Esc untuk menampilkan UI";
  zenHint.hidden = true;

  function setZenMode(active) {
    zenMode = active;
    root.classList.toggle("is-zen", zenMode);
    zenHint.hidden = !zenMode;
  }

  const handleZenExit = (e) => {
    if (!zenMode) return;
    e.stopPropagation();
    setZenMode(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape" && zenMode) {
      setZenMode(false);
    }
  };

  // --- Sinkronisasi lingkungan, jam, salat, karakter & chibi ---
  let currentEnv = resolveEnvironment(new Date(), overrides);
  const renderer = createSceneRenderer(canvas);

  function updateClockAndEnv() {
    const now = new Date();
    currentEnv = resolveEnvironment(now, overrides);

    root.dataset.period = currentEnv.period;
    root.dataset.season = currentEnv.season;
    root.dataset.weather = currentEnv.weather;
    root.classList.toggle("is-night", currentEnv.isNight);

    const { hm, sec } = formatClock(now);
    timeHM.textContent = hm;
    timeSec.textContent = sec;
    dateEl.textContent = formatIndonesianDate(now);

    const auroraTag = currentEnv.aurora ? " · Aurora" : "";
    const festTag = currentEnv.festival !== "normal" ? ` · ${currentEnv.festivalLabel}` : "";
    envBadge.textContent = `${currentEnv.seasonLabel} · ${currentEnv.weatherLabel}${auroraTag}${festTag}`;

    const prayerInfo = getNextPrayer(now, location);
    prayerBadge.textContent = prayerInfo.isNow
      ? `Waktu ${prayerInfo.currentName}`
      : `${prayerInfo.next.name} ${prayerInfo.next.label} · ${prayerInfo.countdown}`;

    // Pemicu lembut azan sayup dari desa tepat saat masuk waktu salat
    if (prayerInfo.isNow) {
      const pKey = `${now.toDateString()}-${prayerInfo.currentName}`;
      if (pKey !== lastTriggeredPrayerKey) {
        lastTriggeredPrayerKey = pKey;
        audio.playDistantAzan();
      }
    }

    // Karakter utama: pakaian menyesuaikan musim/cuaca & masuk ke rumah saat badai
    const cState = getCharacterVisualState(currentEnv);
    const targetCharSrc = cState.outfit === "winter" ? CHARACTER_ASSETS.winter : CHARACTER_ASSETS.calm;
    if (charImg.getAttribute("src") !== targetCharSrc) {
      charImg.src = targetCharSrc;
    }
    charImg.style.filter = cState.filter;
    charWrap.classList.toggle("is-indoors", !cState.visible);

    // Chibi di samping jam menyesuaikan waktu (tidur tenang saat malam)
    const targetChibiSrc = currentEnv.isNight
      ? CHARACTER_ASSETS.chibiClockNight
      : CHARACTER_ASSETS.chibiClockDay;
    if (clockChibiImg.getAttribute("src") !== targetChibiSrc) {
      clockChibiImg.src = targetChibiSrc;
    }

    audio.updateEnvironment(currentEnv);
  }

  clockChibi.addEventListener("click", () => {
    audio.unlock();
    clockChibi.classList.remove("is-bounce");
    void clockChibi.offsetWidth;
    clockChibi.classList.add("is-bounce");
    audio.playTimeGreeting(currentEnv.period);
  });

  // 4. Pojok Atas-Kanan: Kontrol transparan halus & panel widget
  const widgets = createTopRightWidgets({
    audio,
    getEnv: () => currentEnv,
    onOverridesChange: (nextOverrides) => {
      overrides = nextOverrides;
      updateClockAndEnv();
    },
    onLocationChange: (nextLoc) => {
      location = nextLoc;
      updateClockAndEnv();
    },
    onToggleZen: (on) => setZenMode(on),
  });

  // 5. Dock Portal Kaca Transparan di tepi bawah tengah + chibi 3D
  const dock = createPortalDock({
    rooms,
    onNavigate: (roomId) => {
      audio.unlock();
      navigate(roomId);
    },
    onPortalInteract: () => {
      audio.unlock();
      audio.playChibiSlot("sentuh_portal");
    },
  });

  uiLayer.append(brand, centerHud, widgets.element, dock);
  root.append(canvas, charWrap, scrim, uiLayer, zenHint);

  root.addEventListener("click", handleZenExit);
  window.addEventListener("keydown", handleKeyDown);

  // Mulai mesin animasi & interval waktu
  updateClockAndEnv();
  renderer.start(() => currentEnv);
  const clockTimer = window.setInterval(updateClockAndEnv, 1000);
  const quoteTimer = window.setInterval(() => {
    if (!zenMode) renderQuote(true);
  }, APP_CONFIG.quoteRotateMs);

  // Cleanup saat pindah keluar ke halaman ruang lain (hemat baterai/CPU!)
  root._cleanup = () => {
    renderer.stop();
    widgets.destroy();
    window.clearInterval(clockTimer);
    window.clearInterval(quoteTimer);
    window.removeEventListener("keydown", handleKeyDown);
  };

  return root;
}
