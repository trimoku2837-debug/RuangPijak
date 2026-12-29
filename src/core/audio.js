import { AUDIO_SLOTS } from "./config.js";
import { readLocalData, writeLocalData } from "./storage.js";

/**
 * Mesin audio RuangPijak:
 * 1. Slot suara karakter chibi (assets/audio/*.mp3 dengan fallback .wav, aman diam bila belum tersedia)
 * 2. Sintesis ambience alam berlapis via Web Audio API (air danau, angin, hujan/badai, malam)
 * 3. Efek azan sayup dari seberang desa (low-pass distance filter + ConvolverNode reverb)
 */
const SETTINGS_KEY = "audio-settings";

const DEFAULT_SETTINGS = {
  enabled: false,
  chibiVoice: true,
  chibiVolume: 0.72,
  lakeVolume: 0.45,
  windVolume: 0.25,
  rainVolume: 0.35,
  nightVolume: 0.30,
  azanEnabled: true,
  azanVolume: 0.42,
};

function createImpulseResponse(ctx, seconds = 2.8, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

function createNoiseBuffer(ctx, type = "brown", seconds = 4) {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);

  if (type === "white") {
    for (let i = 0; i < length; i += 1) output[i] = Math.random() * 2 - 1;
  } else if (type === "pink") {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
  } else {
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.4;
    }
  }
  return buffer;
}

export function createAudioEngine() {
  let settings = { ...DEFAULT_SETTINGS, ...(readLocalData(SETTINGS_KEY, {}) || {}) };
  let ctx = null;
  let nodes = null;
  let currentWeather = "cerah";
  let currentNight = false;
  let lastPortalSoundAt = 0;
  let cricketTimer = null;
  let thunderTimer = null;
  const clipAvailability = new Map();

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function buildAmbienceGraph() {
    if (nodes || !ctx) return;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // 1. Air Danau (brown noise lembut + LFO gelombang)
    const lakeSrc = ctx.createBufferSource();
    lakeSrc.buffer = createNoiseBuffer(ctx, "brown", 5);
    lakeSrc.loop = true;
    const lakeFilter = ctx.createBiquadFilter();
    lakeFilter.type = "lowpass";
    lakeFilter.frequency.value = 280;
    const lakeGain = ctx.createGain();
    lakeGain.gain.value = 0;
    const lakeLfo = ctx.createOscillator();
    lakeLfo.frequency.value = 0.18;
    const lakeLfoGain = ctx.createGain();
    lakeLfoGain.gain.value = 75;
    lakeLfo.connect(lakeLfoGain);
    lakeLfoGain.connect(lakeFilter.frequency);
    lakeSrc.connect(lakeFilter);
    lakeFilter.connect(lakeGain);
    lakeGain.connect(masterGain);
    lakeSrc.start();
    lakeLfo.start();

    // 2. Angin (pink noise bandpass bergelombang)
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = createNoiseBuffer(ctx, "pink", 5);
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.85;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.09;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 210;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start();
    windLfo.start();

    // 3. Hujan / Badai (pink+white filtered)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createNoiseBuffer(ctx, "pink", 4);
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "highpass";
    rainFilter.frequency.value = 950;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainSrc.start();

    // 4. Bus gema desa (lowpass jarak jauh + convolver reverb lembut untuk azan)
    const villageFilter = ctx.createBiquadFilter();
    villageFilter.type = "lowpass";
    villageFilter.frequency.value = 1350;
    const reverb = ctx.createConvolver();
    reverb.buffer = createImpulseResponse(ctx, 3.2, 2.5);
    const villageWet = ctx.createGain();
    villageWet.gain.value = 0.65;
    const villageDry = ctx.createGain();
    villageDry.gain.value = 0.35;
    const villageOut = ctx.createGain();
    villageOut.gain.value = settings.azanVolume;
    villageFilter.connect(villageDry);
    villageFilter.connect(reverb);
    reverb.connect(villageWet);
    villageDry.connect(villageOut);
    villageWet.connect(villageOut);
    villageOut.connect(ctx.destination);

    nodes = {
      masterGain,
      lakeGain,
      windGain,
      windFilter,
      rainGain,
      villageFilter,
      villageOut,
    };

    // Denyut jangkrik halus di malam hari
    if (!cricketTimer) {
      cricketTimer = window.setInterval(() => {
        if (!settings.enabled || !currentNight || !ctx || ctx.state !== "running") return;
        if (settings.nightVolume <= 0.02 || Math.random() > 0.42) return;
        const now = ctx.currentTime;
        for (let i = 0; i < 3; i += 1) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = 3950 + Math.random() * 420;
          const t0 = now + i * 0.095;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(settings.nightVolume * 0.028, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(t0);
          osc.stop(t0 + 0.07);
        }
      }, 2400);
    }

    // Gemuruh guntur sangat lembut saat badai hujan
    if (!thunderTimer) {
      thunderTimer = window.setInterval(() => {
        if (!settings.enabled || currentWeather !== "badai-hujan" || !ctx || ctx.state !== "running") return;
        if (Math.random() > 0.35) return;
        const now = ctx.currentTime;
        const rumble = ctx.createBufferSource();
        rumble.buffer = createNoiseBuffer(ctx, "brown", 3.5);
        const filt = ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.value = 135;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.28 * settings.rainVolume, now + 0.4);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
        rumble.connect(filt);
        filt.connect(g);
        g.connect(masterGain);
        rumble.start(now);
        rumble.stop(now + 3.4);
      }, 9000);
    }
  }

  function syncAmbienceLevels() {
    if (!ctx || !nodes) return;
    const now = ctx.currentTime;
    const active = settings.enabled ? 1 : 0.0001;
    nodes.masterGain.gain.setTargetAtTime(active, now, 0.25);

    const isStorm = currentWeather === "badai-hujan" || currentWeather === "badai-salju";
    const isLightRain = currentWeather === "hujan-rintik";
    const windBoost = isStorm ? 1.75 : currentWeather === "berawan" ? 1.15 : 0.8;
    const rainFactor = currentWeather === "badai-hujan" ? 1.0 : isLightRain ? 0.55 : currentWeather === "badai-salju" ? 0.2 : 0;

    nodes.lakeGain.gain.setTargetAtTime(settings.lakeVolume * 0.28, now, 0.4);
    nodes.windGain.gain.setTargetAtTime(Math.min(0.6, settings.windVolume * 0.26 * windBoost), now, 0.45);
    nodes.windFilter.frequency.setTargetAtTime(isStorm ? 680 : 410, now, 0.6);
    nodes.rainGain.gain.setTargetAtTime(settings.rainVolume * 0.24 * rainFactor, now, 0.35);
    nodes.villageOut.gain.setTargetAtTime(settings.azanVolume, now, 0.2);
  }

  function updateEnvironment(env) {
    currentWeather = env.weather;
    currentNight = env.isNight;
    syncAmbienceLevels();
  }

  function updateSettings(partial) {
    settings = { ...settings, ...partial };
    writeLocalData(SETTINGS_KEY, settings);
    if (settings.enabled) {
      ensureContext();
      buildAmbienceGraph();
    }
    syncAmbienceLevels();
    return settings;
  }

  function getSettings() {
    return { ...settings };
  }

  function unlock() {
    if (!settings.enabled) return;
    ensureContext();
    buildAmbienceGraph();
    syncAmbienceLevels();
  }

  /**
   * Memutar klip suara chibi dari slot resmi (assets/audio/*.mp3, fallback .wav).
   * Gagal diam tanpa error jika rekaman belum diunggah.
   */
  async function playChibiSlot(slotName, { force = false } = {}) {
    if (!settings.chibiVoice && !force) return false;
    const srcMp3 = AUDIO_SLOTS[slotName];
    if (!srcMp3) return false;

    if (slotName === "sentuh_portal") {
      const now = Date.now();
      if (now - lastPortalSoundAt < 900) return false;
      lastPortalSoundAt = now;
    }

    const candidates = clipAvailability.has(slotName)
      ? [clipAvailability.get(slotName)].filter(Boolean)
      : [srcMp3, srcMp3.replace(/\.mp3$/i, ".wav")];

    if (candidates.length === 0) return false;

    for (const url of candidates) {
      try {
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, settings.chibiVolume));
        await audio.play();
        clipAvailability.set(slotName, url);
        return true;
      } catch (err) {
        // NotAllowedError (belum interaksi) vs file tidak ada
        if (err && err.name === "NotAllowedError") {
          return false;
        }
      }
    }

    return false;
  }

  function playTimeGreeting(period) {
    const map = {
      pagi: "sapaan_pagi",
      siang: "sapaan_siang",
      sore: "sapaan_sore",
      malam: "sapaan_malam",
    };
    const slot = map[period] || "sapaan_pagi";
    return playChibiSlot(slot);
  }

  /**
   * Efek lembut selesai timer fokus.
   */
  function playSoftChime() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = now + i * 0.16;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  /**
   * Azan sayup dari arah desa: memakai assets/audio/ambience/azan.mp3 lewat filter jarak jauh
   * + gema lembut (reverb). Jika file belum ada, memutar resonansi lembut penanda waktu salat.
   */
  async function playDistantAzan() {
    if (!settings.azanEnabled) return false;
    const c = ensureContext();
    if (!c) return false;
    buildAmbienceGraph();

    const azanUrl = AUDIO_SLOTS.azan_desa;
    try {
      const res = await fetch(azanUrl, { method: "HEAD" });
      if (res.ok) {
        const audio = new Audio(azanUrl);
        audio.crossOrigin = "anonymous";
        const src = c.createMediaElementSource(audio);
        src.connect(nodes.villageFilter);
        await audio.play();
        return true;
      }
    } catch {
      // Fallback ke nada gema lembut penanda waktu salat dari arah desa
    }

    const now = c.currentTime;
    // Maqam tenang sederhana (nada panjang sayup bergema melewati danau)
    const melody = [
      { f: 293.66, t: 0.0, d: 1.5 },
      { f: 329.63, t: 1.3, d: 1.6 },
      { f: 349.23, t: 2.7, d: 2.2 },
      { f: 329.63, t: 4.8, d: 1.8 },
      { f: 293.66, t: 6.4, d: 2.4 },
    ];
    for (const note of melody) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.f, now + note.t);
      g.gain.setValueAtTime(0.0001, now + note.t);
      g.gain.linearRampToValueAtTime(0.11, now + note.t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + note.t + note.d);
      osc.connect(g);
      g.connect(nodes.villageFilter);
      osc.start(now + note.t);
      osc.stop(now + note.t + note.d + 0.1);
    }
    return true;
  }

  return {
    getSettings,
    updateSettings,
    updateEnvironment,
    unlock,
    playChibiSlot,
    playTimeGreeting,
    playSoftChime,
    playDistantAzan,
  };
}
