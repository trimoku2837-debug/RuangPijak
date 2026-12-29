import { FESTIVALS, SEASONS, TIME_PERIODS, WEATHERS } from "../core/environment.js";
import { exportAllLocalData, importAllLocalData, readLocalData, writeLocalData } from "../core/storage.js";
import { createIcon } from "./icons.js";

const QUICK_NOTES_KEY = "quick-notes";
const OVERRIDES_KEY = "env-overrides";
const LOCATION_KEY = "prayer-location";

export function loadSavedOverrides() {
  return {
    time: "auto",
    season: "auto",
    weather: "auto",
    aurora: "auto",
    festival: "auto",
    ...(readLocalData(OVERRIDES_KEY, {}) || {}),
  };
}

export function loadSavedLocation() {
  return readLocalData(LOCATION_KEY, null);
}

/**
 * Kumpulan kontrol halus di pojok atas-kanan + panel widget tipis:
 * - Mode Hening (Zen Mode)
 * - Timer Santai / Pomodoro
 * - Catatan Kilat (Quick Note)
 * - Kontrol Suasana, Azan Desa, Preview Manual, & Backup JSON
 */
export function createTopRightWidgets({
  audio,
  getEnv,
  onOverridesChange,
  onLocationChange,
  onToggleZen,
}) {
  const container = document.createElement("div");
  container.className = "rp-controls";

  let activePanel = null;

  // --- Baris ikon pojok atas-kanan (transparan halus, jelas saat di-hover/sentuh) ---
  const bar = document.createElement("div");
  bar.className = "rp-control-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Kontrol suasana dan alat cepat");

  function makeIconBtn(id, iconName, label) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = id;
    btn.className = "rp-ctrl-btn";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    btn.append(createIcon(iconName, { size: 18 }));
    return btn;
  }

  const btnZen = makeIconBtn("ctrl-zen", "eye", "Mode Hening (Zen Mode)");
  const btnTimer = makeIconBtn("ctrl-timer", "timer", "Timer Santai / Pomodoro");
  const btnNote = makeIconBtn("ctrl-note", "note", "Catatan Kilat");
  const btnSettings = makeIconBtn("ctrl-settings", "sliders", "Kontrol Suasana & Data");

  bar.append(btnZen, btnTimer, btnNote, btnSettings);

  // --- 1. Widget Timer Santai / Pomodoro ---
  const timerCard = document.createElement("aside");
  timerCard.className = "rp-float-card rp-timer-card";
  timerCard.id = "panel-timer";
  timerCard.hidden = true;
  timerCard.setAttribute("aria-label", "Timer fokus");

  let timerMode = 25;
  let remainingSec = 25 * 60;
  let timerInterval = null;

  const timerHead = document.createElement("div");
  timerHead.className = "rp-card-head";
  const timerTitle = document.createElement("span");
  timerTitle.textContent = "Timer Fokus";
  const timerClose = makeIconBtn("close-timer", "close", "Tutup timer");
  timerClose.classList.add("rp-ctrl-btn--mini");
  timerHead.append(timerTitle, timerClose);

  const timerDisplay = document.createElement("div");
  timerDisplay.className = "rp-timer-display";

  const presetRow = document.createElement("div");
  presetRow.className = "rp-pill-row";
  const presetBtns = [25, 15, 5].map((mins) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rp-chip";
    b.textContent = `${mins} m`;
    b.addEventListener("click", () => {
      stopTimer();
      timerMode = mins;
      remainingSec = mins * 60;
      updateTimerUI();
    });
    presetRow.append(b);
    return { mins, el: b };
  });

  const actionRow = document.createElement("div");
  actionRow.className = "rp-pill-row";
  const startPauseBtn = document.createElement("button");
  startPauseBtn.type = "button";
  startPauseBtn.className = "rp-action-btn";
  startPauseBtn.textContent = "Mulai";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "rp-chip";
  resetBtn.textContent = "Reset";
  actionRow.append(startPauseBtn, resetBtn);

  function updateTimerUI() {
    const mm = String(Math.floor(remainingSec / 60)).padStart(2, "0");
    const ss = String(remainingSec % 60).padStart(2, "0");
    timerDisplay.textContent = `${mm}:${ss}`;
    startPauseBtn.textContent = timerInterval ? "Jeda" : "Mulai";
    presetBtns.forEach(({ mins, el }) => {
      el.classList.toggle("is-active", timerMode === mins);
    });
  }

  function stopTimer() {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  startPauseBtn.addEventListener("click", () => {
    audio.unlock();
    if (timerInterval) {
      stopTimer();
    } else {
      timerInterval = window.setInterval(() => {
        remainingSec -= 1;
        if (remainingSec <= 0) {
          remainingSec = 0;
          stopTimer();
          audio.playSoftChime();
        }
        updateTimerUI();
      }, 1000);
    }
    updateTimerUI();
  });

  resetBtn.addEventListener("click", () => {
    stopTimer();
    remainingSec = timerMode * 60;
    updateTimerUI();
  });

  updateTimerUI();
  timerCard.append(timerHead, timerDisplay, presetRow, actionRow);

  // --- 2. Kartu Catatan Kilat (Quick Note) ---
  const noteCard = document.createElement("aside");
  noteCard.className = "rp-float-card rp-note-card";
  noteCard.id = "panel-note";
  noteCard.hidden = true;
  noteCard.setAttribute("aria-label", "Catatan Kilat");

  const noteHead = document.createElement("div");
  noteHead.className = "rp-card-head";
  const noteTitle = document.createElement("span");
  noteTitle.textContent = "Catatan Kilat";
  const noteClose = makeIconBtn("close-note", "close", "Tutup catatan");
  noteClose.classList.add("rp-ctrl-btn--mini");
  noteHead.append(noteTitle, noteClose);

  const noteForm = document.createElement("form");
  noteForm.className = "rp-note-form";
  const noteInput = document.createElement("textarea");
  noteInput.rows = 2;
  noteInput.placeholder = "Tulis gagasan singkat untuk Ruang Jurnal / Belajar...";
  noteInput.setAttribute("aria-label", "Isi catatan kilat");
  const noteSave = document.createElement("button");
  noteSave.type = "submit";
  noteSave.className = "rp-action-btn";
  noteSave.textContent = "Simpan Sementara";
  noteForm.append(noteInput, noteSave);

  const noteList = document.createElement("ul");
  noteList.className = "rp-note-list";

  function renderNotes() {
    const notes = readLocalData(QUICK_NOTES_KEY, []) || [];
    noteList.replaceChildren();
    if (notes.length === 0) {
      const empty = document.createElement("li");
      empty.className = "rp-note-empty";
      empty.textContent = "Belum ada catatan sementara.";
      noteList.append(empty);
      return;
    }
    notes.slice(0, 6).forEach((item) => {
      const li = document.createElement("li");
      li.className = "rp-note-item";
      const txt = document.createElement("span");
      txt.textContent = item.text;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "rp-note-del";
      del.setAttribute("aria-label", "Hapus catatan");
      del.textContent = "×";
      del.addEventListener("click", () => {
        const current = readLocalData(QUICK_NOTES_KEY, []) || [];
        writeLocalData(
          QUICK_NOTES_KEY,
          current.filter((n) => n.id !== item.id)
        );
        renderNotes();
      });
      li.append(txt, del);
      noteList.append(li);
    });
  }

  noteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = noteInput.value.trim();
    if (!val) return;
    const current = readLocalData(QUICK_NOTES_KEY, []) || [];
    current.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: val,
      createdAt: new Date().toISOString(),
    });
    writeLocalData(QUICK_NOTES_KEY, current);
    noteInput.value = "";
    renderNotes();
  });

  renderNotes();
  noteCard.append(noteHead, noteForm, noteList);

  // --- 3. Dialog Kontrol Suasana, Azan Desa, Preview Manual & Backup Data ---
  const settingsDialog = document.createElement("dialog");
  settingsDialog.id = "dialog-settings";
  settingsDialog.className = "rp-settings-dialog";
  settingsDialog.setAttribute("aria-labelledby", "settings-dialog-title");

  const sHead = document.createElement("div");
  sHead.className = "rp-card-head";
  const sTitle = document.createElement("h2");
  sTitle.id = "settings-dialog-title";
  sTitle.textContent = "Suasana & Data";
  const sClose = makeIconBtn("close-settings", "close", "Tutup pengaturan");
  sClose.classList.add("rp-ctrl-btn--mini");
  sHead.append(sTitle, sClose);

  const sBody = document.createElement("div");
  sBody.className = "rp-settings-body";

  // Helper bikin slider
  function makeSlider(labelText, value, onChange) {
    const row = document.createElement("label");
    row.className = "rp-field";
    const span = document.createElement("span");
    span.textContent = labelText;
    const input = document.createElement("input");
    input.type = "range";
    input.min = "0";
    input.max = "1";
    input.step = "0.05";
    input.value = String(value);
    input.addEventListener("input", () => onChange(Number(input.value)));
    row.append(span, input);
    return row;
  }

  function makeSelect(labelText, options, value, onChange) {
    const row = document.createElement("label");
    row.className = "rp-field";
    const span = document.createElement("span");
    span.textContent = labelText;
    const select = document.createElement("select");
    for (const opt of options) {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = opt.label;
      if (opt.id === value) o.selected = true;
      select.append(o);
    }
    select.addEventListener("change", () => onChange(select.value));
    row.append(span, select);
    return row;
  }

  function makeSection(titleText) {
    const sec = document.createElement("section");
    sec.className = "rp-settings-sec";
    const h = document.createElement("h3");
    h.textContent = titleText;
    sec.append(h);
    return sec;
  }

  // Seksi Audio Ambience & Suara Chibi
  const secAudio = makeSection("Audio Alam & Chibi");
  const sCur = audio.getSettings();

  const toggleAmb = document.createElement("button");
  toggleAmb.type = "button";
  toggleAmb.className = "rp-action-btn";
  const syncAmbBtn = () => {
    const enabled = audio.getSettings().enabled;
    toggleAmb.textContent = enabled ? "Matikan Suara Alam" : "Aktifkan Suara Alam";
    toggleAmb.classList.toggle("is-active", enabled);
  };
  toggleAmb.addEventListener("click", () => {
    audio.updateSettings({ enabled: !audio.getSettings().enabled });
    audio.updateEnvironment(getEnv());
    syncAmbBtn();
  });
  syncAmbBtn();

  const chibiRow = document.createElement("label");
  chibiRow.className = "rp-toggle-row";
  const chibiChk = document.createElement("input");
  chibiChk.type = "checkbox";
  chibiChk.checked = sCur.chibiVoice;
  chibiChk.addEventListener("change", () => audio.updateSettings({ chibiVoice: chibiChk.checked }));
  const chibiLbl = document.createElement("span");
  chibiLbl.textContent = "Suara karakter chibi (assets/audio/)";
  chibiRow.append(chibiChk, chibiLbl);

  const azanRow = document.createElement("label");
  azanRow.className = "rp-toggle-row";
  const azanChk = document.createElement("input");
  azanChk.type = "checkbox";
  azanChk.checked = sCur.azanEnabled;
  azanChk.addEventListener("change", () => audio.updateSettings({ azanEnabled: azanChk.checked }));
  const azanLbl = document.createElement("span");
  azanLbl.textContent = "Azan sayup dari desa (5 waktu salat)";
  azanRow.append(azanChk, azanLbl);

  const azanActions = document.createElement("div");
  azanActions.className = "rp-pill-row";
  const btnTestAzan = document.createElement("button");
  btnTestAzan.type = "button";
  btnTestAzan.className = "rp-chip";
  btnTestAzan.textContent = "Uji Gema Azan";
  btnTestAzan.addEventListener("click", () => {
    audio.playDistantAzan();
  });
  const btnGps = document.createElement("button");
  btnGps.type = "button";
  btnGps.className = "rp-chip";
  btnGps.textContent = "Perbarui Lokasi Salat";
  const locStatus = document.createElement("p");
  locStatus.className = "rp-helper-text";
  const savedLoc = loadSavedLocation();
  locStatus.textContent = savedLoc ? `Lokasi aktif: ${savedLoc.label}` : "Lokasi aktif: Jakarta (Default)";

  btnGps.addEventListener("click", () => {
    if (!navigator.geolocation) {
      locStatus.textContent = "Perangkat tidak mendukung GPS; memakai Jakarta.";
      return;
    }
    locStatus.textContent = "Meminta lokasi perangkat...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = {
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          label: `GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
        };
        writeLocalData(LOCATION_KEY, nextLoc);
        locStatus.textContent = `Lokasi aktif: ${nextLoc.label}`;
        if (typeof onLocationChange === "function") onLocationChange(nextLoc);
      },
      () => {
        locStatus.textContent = "Izin lokasi ditolak; tetap memakai Jakarta (Default).";
      },
      { timeout: 6000 }
    );
  });
  azanActions.append(btnTestAzan, btnGps);

  secAudio.append(
    toggleAmb,
    makeSlider("Air danau", sCur.lakeVolume, (v) => audio.updateSettings({ lakeVolume: v })),
    makeSlider("Angin", sCur.windVolume, (v) => audio.updateSettings({ windVolume: v })),
    makeSlider("Hujan / badai", sCur.rainVolume, (v) => audio.updateSettings({ rainVolume: v })),
    makeSlider("Suasana malam", sCur.nightVolume, (v) => audio.updateSettings({ nightVolume: v })),
    makeSlider("Volume chibi", sCur.chibiVolume, (v) => audio.updateSettings({ chibiVolume: v })),
    makeSlider("Volume azan desa", sCur.azanVolume, (v) => audio.updateSettings({ azanVolume: v })),
    chibiRow,
    azanRow,
    azanActions,
    locStatus
  );

  // Seksi Preview Manual Waktu / Musim / Cuaca / Aurora / Festival
  const secEnv = makeSection("Pratinjau Manual Suasana");
  let overrides = loadSavedOverrides();

  function applyOverride(key, val) {
    overrides = { ...overrides, [key]: val };
    writeLocalData(OVERRIDES_KEY, overrides);
    if (typeof onOverridesChange === "function") onOverridesChange(overrides);
  }

  const selTime = makeSelect(
    "Waktu",
    [{ id: "auto", label: "Otomatis (nyata)" }, ...TIME_PERIODS],
    overrides.time,
    (v) => applyOverride("time", v)
  );
  const selSeason = makeSelect(
    "Musim",
    [{ id: "auto", label: "Otomatis (gilir harian)" }, ...SEASONS],
    overrides.season,
    (v) => applyOverride("season", v)
  );
  const selWeather = makeSelect(
    "Cuaca",
    [{ id: "auto", label: "Otomatis" }, ...WEATHERS],
    overrides.weather,
    (v) => applyOverride("weather", v)
  );
  const selAurora = makeSelect(
    "Aurora malam",
    [
      { id: "auto", label: "Otomatis (langka)" },
      { id: "on", label: "Tampilkan (malam)" },
      { id: "off", label: "Sembunyikan" },
    ],
    overrides.aurora,
    (v) => applyOverride("aurora", v)
  );
  const selFest = makeSelect(
    "Perayaan desa",
    [{ id: "auto", label: "Otomatis" }, ...FESTIVALS],
    overrides.festival,
    (v) => applyOverride("festival", v)
  );

  const btnResetEnv = document.createElement("button");
  btnResetEnv.type = "button";
  btnResetEnv.className = "rp-chip";
  btnResetEnv.textContent = "Kembalikan ke Otomatis";
  btnResetEnv.addEventListener("click", () => {
    overrides = { time: "auto", season: "auto", weather: "auto", aurora: "auto", festival: "auto" };
    writeLocalData(OVERRIDES_KEY, overrides);
    [selTime, selSeason, selWeather, selAurora, selFest].forEach((row) => {
      const s = row.querySelector("select");
      if (s) s.value = "auto";
    });
    if (typeof onOverridesChange === "function") onOverridesChange(overrides);
  });

  secEnv.append(selTime, selSeason, selWeather, selAurora, selFest, btnResetEnv);

  // Seksi Cadangkan / Impor Data Lokal JSON
  const secData = makeSection("Cadangkan & Impor Data");
  const dataRow = document.createElement("div");
  dataRow.className = "rp-pill-row";
  const btnExport = document.createElement("button");
  btnExport.type = "button";
  btnExport.className = "rp-action-btn";
  btnExport.textContent = "Ekspor JSON";
  const btnImport = document.createElement("button");
  btnImport.type = "button";
  btnImport.className = "rp-chip";
  btnImport.textContent = "Impor JSON";
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "application/json,.json,.txt";
  fileInput.hidden = true;
  const dataStatus = document.createElement("p");
  dataStatus.className = "rp-helper-text";

  btnExport.addEventListener("click", () => {
    const dump = exportAllLocalData();
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `ruangpijak-backup-${stamp}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    dataStatus.textContent = `Cadangan tersimpan: ruangpijak-backup-${stamp}.json`;
  });

  btnImport.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = importAllLocalData(parsed);
      if (result.ok) {
        dataStatus.textContent = `Berhasil mengimpor ${result.count} kelompok data.`;
        renderNotes();
      } else {
        dataStatus.textContent = "Format berkas tidak sesuai cadangan RuangPijak.";
      }
    } catch {
      dataStatus.textContent = "Gagal membaca berkas JSON.";
    } finally {
      fileInput.value = "";
    }
  });

  dataRow.append(btnExport, btnImport, fileInput);
  secData.append(dataRow, dataStatus);

  sBody.append(secAudio, secEnv, secData);
  settingsDialog.append(sHead, sBody);

  // --- Interaksi buka/tutup panel ---
  function closeFloatPanels() {
    timerCard.hidden = true;
    noteCard.hidden = true;
    btnTimer.classList.remove("is-active");
    btnNote.classList.remove("is-active");
    activePanel = null;
  }

  function togglePanel(name, card, btn) {
    if (activePanel === name) {
      closeFloatPanels();
      return;
    }
    closeFloatPanels();
    card.hidden = false;
    btn.classList.add("is-active");
    activePanel = name;
  }

  btnZen.addEventListener("click", (e) => {
    e.stopPropagation();
    closeFloatPanels();
    if (settingsDialog.open) settingsDialog.close();
    if (typeof onToggleZen === "function") onToggleZen(true);
  });

  btnTimer.addEventListener("click", () => togglePanel("timer", timerCard, btnTimer));
  btnNote.addEventListener("click", () => togglePanel("note", noteCard, btnNote));
  btnSettings.addEventListener("click", () => {
    closeFloatPanels();
    syncAmbBtn();
    if (!settingsDialog.open) settingsDialog.showModal();
  });

  timerClose.addEventListener("click", closeFloatPanels);
  noteClose.addEventListener("click", closeFloatPanels);
  sClose.addEventListener("click", () => settingsDialog.close());

  settingsDialog.addEventListener("click", (e) => {
    if (e.target === settingsDialog) settingsDialog.close();
  });

  container.append(bar, timerCard, noteCard, settingsDialog);

  return {
    element: container,
    closeAll() {
      closeFloatPanels();
      if (settingsDialog.open) settingsDialog.close();
    },
    destroy() {
      stopTimer();
    },
  };
}
