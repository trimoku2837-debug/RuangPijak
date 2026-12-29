/**
 * Mesin lukis kanvas alam 2D bergaya anime (Makoto Shinkai / Ghibli mood) untuk Ruang Utama.
 * - Langit berubah kontinu (pagi, siang, sore, malam) dengan arah matahari & fase bulan nyata
 * - 4 musim otomatis (semi, panas, gugur, dingin/salju)
 * - Cuaca (cerah, berawan, kabut, hujan rintik, badai hujan, badai salju) & aurora malam langka
 * - Aliran danau menyambung ke laut di kejauhan dengan pantulan langit/gunung/bulan/desa beriak halus
 * - Desa kecil hidup di seberang danau (normal, natal, tahun baru, festival lentera)
 * - Pohon rindang & rumah kecil estetik (lampu jendela menghangat terang saat badai)
 */

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerpColor(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

function rgb(c, a = 1) {
  return a < 1 ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : `rgb(${c[0]},${c[1]},${c[2]})`;
}

function sampleKeyframes(keyframes, hour) {
  const h = ((hour % 24) + 24) % 24;
  let a = keyframes[keyframes.length - 1];
  let b = keyframes[0];
  for (let i = 0; i < keyframes.length; i += 1) {
    if (keyframes[i].h <= h) a = keyframes[i];
    if (keyframes[i].h > h) {
      b = keyframes[i];
      break;
    }
  }
  const span = (b.h - a.h + 24) % 24 || 24;
  const dist = (h - a.h + 24) % 24;
  const t = clamp(dist / span, 0, 1);
  return {
    top: lerpColor(a.top, b.top, t),
    mid: lerpColor(a.mid, b.mid, t),
    horizon: lerpColor(a.horizon, b.horizon, t),
    glow: lerpColor(a.glow, b.glow, t),
    tint: lerpColor(a.tint, b.tint, t),
  };
}

const SKY_KEYS = [
  { h: 0.0, top: [9, 17, 36], mid: [18, 34, 61], horizon: [34, 57, 84], glow: [132, 176, 224], tint: [22, 34, 54] },
  { h: 4.5, top: [16, 26, 54], mid: [38, 49, 86], horizon: [108, 92, 114], glow: [236, 173, 134], tint: [60, 56, 78] },
  { h: 6.2, top: [56, 98, 152], mid: [138, 166, 200], horizon: [246, 202, 156], glow: [255, 226, 168], tint: [255, 214, 172] },
  { h: 9.0, top: [64, 134, 202], mid: [128, 184, 226], horizon: [212, 232, 240], glow: [255, 246, 214], tint: [240, 244, 240] },
  { h: 12.8, top: [52, 126, 198], mid: [116, 179, 226], horizon: [208, 232, 242], glow: [255, 249, 228], tint: [250, 248, 240] },
  { h: 15.8, top: [66, 128, 192], mid: [152, 186, 214], horizon: [239, 212, 176], glow: [255, 226, 164], tint: [255, 228, 190] },
  { h: 17.6, top: [58, 86, 136], mid: [188, 132, 118], horizon: [247, 174, 116], glow: [255, 198, 122], tint: [255, 194, 138] },
  { h: 19.0, top: [20, 34, 68], mid: [52, 64, 102], horizon: [124, 92, 106], glow: [224, 156, 118], tint: [76, 68, 96] },
  { h: 21.0, top: [11, 20, 42], mid: [21, 38, 66], horizon: [38, 62, 92], glow: [132, 176, 224], tint: [26, 40, 62] },
];

const SEASON_PALETTES = {
  semi: {
    mtnFar: [112, 138, 152],
    mtnMid: [82, 122, 112],
    forest: [58, 104, 80],
    grassTop: [108, 166, 94],
    grassDark: [62, 114, 66],
    treeLeaf1: [98, 160, 96],
    treeLeaf2: [142, 192, 118],
    blossom: [244, 186, 202],
    snowCap: 0.45,
  },
  panas: {
    mtnFar: [94, 132, 148],
    mtnMid: [58, 108, 92],
    forest: [38, 88, 66],
    grassTop: [88, 152, 74],
    grassDark: [44, 96, 50],
    treeLeaf1: [56, 124, 72],
    treeLeaf2: [96, 164, 88],
    blossom: null,
    snowCap: 0.16,
  },
  gugur: {
    mtnFar: [124, 124, 138],
    mtnMid: [118, 92, 74],
    forest: [106, 72, 48],
    grassTop: [152, 132, 66],
    grassDark: [96, 82, 44],
    treeLeaf1: [188, 92, 44],
    treeLeaf2: [224, 152, 62],
    blossom: null,
    snowCap: 0.25,
  },
  dingin: {
    mtnFar: [148, 164, 184],
    mtnMid: [112, 132, 152],
    forest: [72, 92, 108],
    grassTop: [212, 224, 232],
    grassDark: [154, 174, 190],
    treeLeaf1: [116, 136, 148],
    treeLeaf2: [226, 236, 244],
    blossom: null,
    snowCap: 0.95,
  },
};

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createStarfield(count = 135) {
  return Array.from({ length: count }, (_, i) => ({
    x: seeded(i * 3.1),
    y: seeded(i * 5.7) * 0.46,
    r: 0.55 + seeded(i * 7.3) * 1.45,
    twinkleOffset: seeded(i * 11.9) * Math.PI * 2,
    speed: 0.7 + seeded(i * 13.1) * 1.6,
  }));
}

function createVillageHouses() {
  const houses = [];
  const anchors = [0.56, 0.585, 0.615, 0.642, 0.668, 0.695, 0.728, 0.76, 0.79, 0.822];
  anchors.forEach((ax, i) => {
    houses.push({
      x: ax,
      w: 0.013 + seeded(i + 20) * 0.014,
      h: 0.016 + seeded(i + 40) * 0.018,
      windows: 1 + (i % 3),
      phase: seeded(i + 77) * Math.PI * 2,
      isMosque: i === 4,
    });
  });
  return houses;
}

function createParticles(count) {
  return Array.from({ length: count }, (_, i) => ({
    x: seeded(i * 19.3),
    y: seeded(i * 23.7),
    z: 0.4 + seeded(i * 29.1) * 0.9,
    sway: seeded(i * 31.3) * Math.PI * 2,
  }));
}

function createSplashes(count = 24) {
  return Array.from({ length: count }, (_, i) => ({
    x: seeded(i * 41.7),
    y: 0.53 + seeded(i * 43.3) * 0.34,
    t: seeded(i * 47.9),
  }));
}

function createSmoke(count = 8) {
  return Array.from({ length: count }, (_, i) => ({
    age: i / count,
    drift: (seeded(i * 53.1) - 0.5) * 0.5,
  }));
}

function createFireworks() {
  return [0, 1, 2].map((i) => ({
    x: 0.58 + i * 0.11,
    y: 0.20 + (i % 2) * 0.08,
    phase: i * 2.1,
    hue: i === 0 ? "#ffd97d" : i === 1 ? "#ff9e80" : "#9fe7d6",
  }));
}

export function getCharacterVisualState(env) {
  // Karakter keluar di tepi danau saat cuaca tenang; masuk ke rumah saat badai
  const visible = !env.isStorm;
  const outfit = env.isCoolOutfit ? "winter" : "calm";

  let filter = "brightness(0.98) saturate(1)";
  if (env.period === "pagi") {
    filter = "brightness(0.96) sepia(0.08) saturate(1.02)";
  } else if (env.period === "siang") {
    filter = "brightness(1.0) saturate(1.02)";
  } else if (env.period === "sore") {
    filter = "brightness(0.9) sepia(0.22) saturate(1.08)";
  } else if (env.period === "malam") {
    filter = "brightness(0.58) contrast(1.05) saturate(0.76) hue-rotate(8deg)";
  }

  if (env.weather === "kabut") {
    filter += " contrast(0.9)";
  } else if (env.weather === "hujan-rintik" || env.weather === "berawan") {
    filter += " brightness(0.9)";
  }

  return { visible, outfit, filter };
}

export function createSceneRenderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const mirrorCanvas = document.createElement("canvas");
  const mirrorCtx = mirrorCanvas.getContext("2d");

  const stars = createStarfield(140);
  const houses = createVillageHouses();
  const rainDrops = createParticles(130);
  const snowFlakes = createParticles(95);
  const petals = createParticles(36);
  const splashes = createSplashes(26);
  const smokePuffs = createSmoke(8);
  const fireworks = createFireworks();
  const clouds = Array.from({ length: 7 }, (_, i) => ({
    x: seeded(i * 17.3),
    y: 0.08 + seeded(i * 13.7) * 0.24,
    scale: 0.65 + seeded(i * 21.1) * 0.9,
    speed: 0.002 + seeded(i * 9.7) * 0.003,
  }));

  let width = 1280;
  let height = 720;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let lightningAlpha = 0;
  let nextLightningAt = 6.5;
  let getEnv = () => ({});
  let prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  let resizeTimer = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(320, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Offscreen mirror buffer pada skala CSS untuk performa 60fps yang ringan di HP
    const waterY = Math.round(height * (width < height * 0.85 ? 0.48 : 0.50));
    mirrorCanvas.width = Math.max(160, Math.round(width * 0.65));
    mirrorCanvas.height = Math.max(120, Math.round(waterY * 0.65));
  }

  function drawSkyAndCelestials(targetCtx, w, h, waterY, env, sky, t) {
    const grad = targetCtx.createLinearGradient(0, 0, 0, waterY);
    const stormDim = env.isStorm ? 0.48 : env.weather === "hujan-rintik" ? 0.72 : env.weather === "berawan" ? 0.82 : 1;
    const overcastMix = env.weather === "kabut" ? 0.45 : env.isStorm ? 0.52 : env.weather === "berawan" ? 0.25 : 0;
    const cloudGray = env.isNight ? [32, 42, 58] : [132, 144, 158];

    const cTop = lerpColor(sky.top.map((c) => Math.round(c * stormDim)), cloudGray, overcastMix);
    const cMid = lerpColor(sky.mid.map((c) => Math.round(c * stormDim)), cloudGray, overcastMix);
    const cHor = lerpColor(sky.horizon.map((c) => Math.round(c * stormDim)), lerpColor(cloudGray, [188, 196, 206], env.isNight ? 0.08 : 0.35), overcastMix);

    grad.addColorStop(0, rgb(cTop));
    grad.addColorStop(0.58, rgb(cMid));
    grad.addColorStop(1, rgb(cHor));
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, w, waterY + 2);

    // Bintang (tampak jernih saat malam/senja, meredup saat berawan/badai)
    const starVis = env.isNight
      ? (env.isStorm ? 0.06 : env.weather === "cerah" ? 0.95 : env.weather === "kabut" ? 0.32 : 0.2)
      : env.hour > 17.9 || env.hour < 5.7
        ? 0.38
        : 0;

    if (starVis > 0.02) {
      for (const st of stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(t * st.speed + st.twinkleOffset);
        targetCtx.fillStyle = `rgba(242, 248, 255, ${(starVis * twinkle).toFixed(3)})`;
        targetCtx.beginPath();
        targetCtx.arc(st.x * w, st.y * waterY * 1.9, st.r, 0, Math.PI * 2);
        targetCtx.fill();
      }

      // Bintang jatuh sesekali saat malam cerah
      if (env.weather === "cerah" && env.isNight && !prefersReduced) {
        const cycle = t % 13;
        if (cycle < 0.75) {
          const p = cycle / 0.75;
          const sx = w * (0.28 + p * 0.16);
          const sy = waterY * (0.14 + p * 0.24);
          const alpha = Math.sin(p * Math.PI) * 0.85;
          const tail = targetCtx.createLinearGradient(sx, sy, sx - 52, sy - 30);
          tail.addColorStop(0, `rgba(255,255,255,${alpha})`);
          tail.addColorStop(1, "rgba(255,255,255,0)");
          targetCtx.strokeStyle = tail;
          targetCtx.lineWidth = 1.6;
          targetCtx.beginPath();
          targetCtx.moveTo(sx, sy);
          targetCtx.lineTo(sx - 52, sy - 30);
          targetCtx.stroke();
        }
      }
    }

    // Fenomena langka Aurora di malam hari
    if (env.aurora) {
      targetCtx.save();
      targetCtx.globalCompositeOperation = "screen";
      for (let band = 0; band < 3; band += 1) {
        const baseY = waterY * (0.22 + band * 0.085);
        const phase = t * (0.32 + band * 0.08) + band * 1.8;
        const pts = 24;
        const colors = [
          ["rgba(56, 224, 178, 0.0)", "rgba(72, 232, 184, 0.34)", "rgba(92, 172, 232, 0.0)"],
          ["rgba(64, 210, 198, 0.0)", "rgba(96, 238, 172, 0.26)", "rgba(116, 206, 232, 0.0)"],
          ["rgba(92, 214, 226, 0.0)", "rgba(74, 228, 194, 0.22)", "rgba(62, 148, 198, 0.0)"],
        ][band];

        targetCtx.beginPath();
        for (let i = 0; i <= pts; i += 1) {
          const u = i / pts;
          const x = u * w;
          const y = baseY + Math.sin(u * 5.2 + phase) * waterY * 0.08 + Math.cos(u * 2.7 - phase * 0.7) * waterY * 0.04;
          if (i === 0) targetCtx.moveTo(x, y);
          else targetCtx.lineTo(x, y);
        }
        for (let i = pts; i >= 0; i -= 1) {
          const u = i / pts;
          const x = u * w;
          const yTop = baseY - waterY * (0.24 + 0.08 * Math.sin(u * 4 + phase * 1.2));
          targetCtx.lineTo(x, yTop);
        }
        targetCtx.closePath();

        const ag = targetCtx.createLinearGradient(0, baseY + waterY * 0.08, 0, baseY - waterY * 0.32);
        ag.addColorStop(0, colors[0]);
        ag.addColorStop(0.32, colors[1]);
        ag.addColorStop(1, colors[2]);
        targetCtx.fillStyle = ag;
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    // Arah & lengkungan Matahari (05:30 - 18:30)
    const dayPos = (env.hour - 5.5) / 13.0;
    const isDayArc = dayPos >= -0.08 && dayPos <= 1.08;
    const celestialOpacity = env.isStorm ? 0.14 : env.weather === "kabut" ? 0.38 : env.weather === "hujan-rintik" ? 0.45 : env.weather === "berawan" ? 0.65 : 1;

    if (isDayArc) {
      const clamped = clamp(dayPos, 0, 1);
      const sx = w * (0.14 + clamped * 0.72);
      const sy = waterY * (0.92 - Math.sin(clamped * Math.PI) * 0.68);
      const sunR = Math.min(w, h) * 0.038;

      const glow = targetCtx.createRadialGradient(sx, sy, sunR * 0.2, sx, sy, sunR * 5.2);
      glow.addColorStop(0, rgb(sky.glow, 0.85 * celestialOpacity));
      glow.addColorStop(0.35, rgb(sky.glow, 0.24 * celestialOpacity));
      glow.addColorStop(1, rgb(sky.glow, 0));
      targetCtx.fillStyle = glow;
      targetCtx.beginPath();
      targetCtx.arc(sx, sy, sunR * 5.2, 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.fillStyle = `rgba(255, 250, 232, ${0.95 * celestialOpacity})`;
      targetCtx.beginPath();
      targetCtx.arc(sx, sy, sunR * 0.82, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Bulan & fase bulan astronomis (18:15 - 05:45)
    const nightHour = env.hour >= 18.0 ? env.hour - 18.0 : env.hour + 6.0;
    const moonPos = nightHour / 12.0;
    if (env.isNight || moonPos < 0.08 || moonPos > 0.92) {
      const clamped = clamp(moonPos, 0, 1);
      const mx = w * (0.78 - clamped * 0.56);
      const my = waterY * (0.86 - Math.sin(clamped * Math.PI) * 0.60);
      const mr = Math.min(w, h) * 0.031;

      const mglow = targetCtx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 4.4);
      mglow.addColorStop(0, `rgba(220, 236, 255, ${0.42 * celestialOpacity})`);
      mglow.addColorStop(1, "rgba(180, 210, 250, 0)");
      targetCtx.fillStyle = mglow;
      targetCtx.beginPath();
      targetCtx.arc(mx, my, mr * 4.4, 0, Math.PI * 2);
      targetCtx.fill();

      // Piringan bulan + bayangan fase nyata
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.arc(mx, my, mr, 0, Math.PI * 2);
      targetCtx.clip();

      targetCtx.fillStyle = `rgba(246, 244, 232, ${0.95 * celestialOpacity})`;
      targetCtx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);

      const phase = env.moonPhase; // 0 = baru, 0.5 = purnama
      const shadowShift = Math.cos(phase * Math.PI * 2) * mr * 1.15;
      const waxing = phase < 0.5;
      targetCtx.fillStyle = rgb(cTop, 0.92);
      if (Math.abs(phase - 0.5) > 0.04) {
        targetCtx.beginPath();
        targetCtx.arc(mx + (waxing ? -shadowShift : shadowShift) * 0.68, my, mr * 1.03, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    // Awan lembut
    const cloudAlpha = env.isStorm ? 0.55 : env.weather === "berawan" ? 0.62 : env.weather === "hujan-rintik" ? 0.52 : env.weather === "kabut" ? 0.38 : 0.34;
    const cloudColor = env.isNight ? [48, 62, 86] : env.period === "sore" ? [252, 206, 178] : env.period === "pagi" ? [252, 234, 216] : [248, 252, 255];
    const cloudFill = rgb(env.isStorm ? [46, 56, 70] : cloudColor, cloudAlpha);

    for (const c of clouds) {
      const cx = ((c.x + t * c.speed * (env.isStorm ? 2.5 : 1)) % 1.32 - 0.16) * w;
      const cy = c.y * waterY * 1.25;
      const cw = 90 * c.scale * (w / 1100);
      const ch = 28 * c.scale * (w / 1100);
      targetCtx.fillStyle = cloudFill;
      targetCtx.beginPath();
      targetCtx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
      targetCtx.ellipse(cx - cw * 0.45, cy + ch * 0.18, cw * 0.6, ch * 0.72, 0, 0, Math.PI * 2);
      targetCtx.ellipse(cx + cw * 0.42, cy + ch * 0.22, cw * 0.55, ch * 0.68, 0, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Kilat awan halus (tidak menyilaukan/berkedip cepat — jauh di bawah batas 3 Hz)
    if (lightningAlpha > 0.01) {
      targetCtx.fillStyle = `rgba(220, 236, 255, ${(lightningAlpha * 0.32).toFixed(3)})`;
      targetCtx.fillRect(0, 0, w, waterY);
    }
  }

  function drawMountainsAndSea(targetCtx, w, waterY, env, sky, season) {
    const dim = env.isNight ? 0.36 : env.isStorm ? 0.56 : 1;
    const haze = env.weather === "kabut" ? 0.52 : 0.18;

    // 1. Garis laut di kejauhan (celah tengah antara dua pegunungan)
    const seaGrad = targetCtx.createLinearGradient(0, waterY - 22, 0, waterY);
    seaGrad.addColorStop(0, rgb(lerpColor(sky.horizon, [110, 162, 188], 0.42), 0.78));
    seaGrad.addColorStop(1, rgb(lerpColor(sky.horizon, [64, 118, 146], 0.58), 0.92));
    targetCtx.fillStyle = seaGrad;
    targetCtx.fillRect(w * 0.22, waterY - 12, w * 0.56, 14);

    // 2. Pegunungan jauh (memberi celah terbuka di tengah untuk aliran ke laut)
    const farColor = lerpColor(season.mtnFar.map((c) => Math.round(c * dim)), sky.horizon, haze);
    targetCtx.fillStyle = rgb(farColor);
    targetCtx.beginPath();
    targetCtx.moveTo(0, waterY + 2);
    targetCtx.lineTo(0, waterY * 0.66);
    targetCtx.lineTo(w * 0.14, waterY * 0.46);
    targetCtx.lineTo(w * 0.27, waterY * 0.64);
    targetCtx.lineTo(w * 0.38, waterY * 0.88);
    // Celah laut terbuka di tengah (0.40 .. 0.55)
    targetCtx.lineTo(w * 0.43, waterY - 3);
    targetCtx.lineTo(w * 0.53, waterY - 3);
    targetCtx.lineTo(w * 0.60, waterY * 0.80);
    targetCtx.lineTo(w * 0.74, waterY * 0.49);
    targetCtx.lineTo(w * 0.88, waterY * 0.61);
    targetCtx.lineTo(w, waterY * 0.44);
    targetCtx.lineTo(w, waterY + 2);
    targetCtx.closePath();
    targetCtx.fill();

    // Puncak salju pada gunung jauh
    if (season.snowCap > 0.1) {
      targetCtx.fillStyle = rgb(env.isNight ? [150, 172, 198] : [242, 246, 250], season.snowCap * (env.isNight ? 0.55 : 0.85));
      const peaks = [
        [0.14, 0.46, 0.045],
        [0.74, 0.49, 0.042],
        [1.0, 0.44, 0.05],
      ];
      for (const [px, py, pw] of peaks) {
        targetCtx.beginPath();
        targetCtx.moveTo(w * px, waterY * py);
        targetCtx.lineTo(w * (px - pw), waterY * (py + 0.14));
        targetCtx.lineTo(w * (px - pw * 0.3), waterY * (py + 0.10));
        targetCtx.lineTo(w * (px + pw * 0.2), waterY * (py + 0.13));
        targetCtx.lineTo(w * (px + pw), waterY * (py + 0.11));
        targetCtx.closePath();
        targetCtx.fill();
      }
    }

    // 3. Perbukitan tengah + tepi hutan konifer kiri & kanan
    const midColor = lerpColor(season.mtnMid.map((c) => Math.round(c * dim)), sky.horizon, haze * 0.65);
    targetCtx.fillStyle = rgb(midColor);
    targetCtx.beginPath();
    targetCtx.moveTo(0, waterY + 2);
    targetCtx.lineTo(0, waterY * 0.78);
    targetCtx.quadraticCurveTo(w * 0.18, waterY * 0.66, w * 0.36, waterY * 0.94);
    targetCtx.lineTo(w * 0.40, waterY + 2);
    targetCtx.closePath();
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(w * 0.52, waterY + 2);
    targetCtx.quadraticCurveTo(w * 0.68, waterY * 0.78, w * 0.86, waterY * 0.74);
    targetCtx.lineTo(w, waterY * 0.68);
    targetCtx.lineTo(w, waterY + 2);
    targetCtx.closePath();
    targetCtx.fill();

    // Siluet hutan pinus di sepanjang tepi danau seberang
    const forestCol = rgb(season.forest.map((c) => Math.round(c * dim)));
    targetCtx.fillStyle = forestCol;
    for (let i = 0; i < 42; i += 1) {
      const fx = i < 18 ? (i / 18) * 0.36 : 0.54 + ((i - 18) / 24) * 0.47;
      const fh = (10 + seeded(i * 11.1) * 16) * (w < 600 ? 0.7 : 1);
      const fw = fh * 0.48;
      const bx = fx * w;
      const by = waterY + 1;
      targetCtx.beginPath();
      targetCtx.moveTo(bx, by - fh);
      targetCtx.lineTo(bx - fw, by);
      targetCtx.lineTo(bx + fw, by);
      targetCtx.closePath();
      targetCtx.fill();
    }
  }

  function drawDistantVillage(targetCtx, w, waterY, env, t) {
    const dim = env.isNight ? 0.32 : env.isStorm ? 0.52 : 0.85;
    const isLit = env.isNight || env.hour >= 17.0 || env.hour < 6.4 || env.isStorm;
    const fest = env.festival;

    for (const house of houses) {
      const hx = house.x * w;
      const hw = Math.max(8, house.w * w);
      const hh = Math.max(8, house.h * waterY * 1.45);
      const hy = waterY - hh;

      // Dinding
      targetCtx.fillStyle = rgb([58, 52, 50].map((c) => Math.round(c * dim + (env.isNight ? 14 : 32))));
      targetCtx.fillRect(hx, hy, hw, hh);

      if (house.isMosque) {
        // Kubah & menara kecil masjid desa (selaras dengan azan sayup dari desa)
        targetCtx.beginPath();
        targetCtx.arc(hx + hw * 0.5, hy, hw * 0.42, Math.PI, 0);
        targetCtx.fill();
        targetCtx.fillRect(hx + hw * 0.96, hy - hh * 0.75, Math.max(2, hw * 0.16), hh * 1.75);
        if (isLit) {
          targetCtx.fillStyle = "rgba(255, 224, 148, 0.9)";
          targetCtx.beginPath();
          targetCtx.arc(hx + hw * 1.04, hy - hh * 0.8, 1.8, 0, Math.PI * 2);
          targetCtx.fill();
        }
      } else {
        // Atap segitiga
        targetCtx.fillStyle = rgb([84, 62, 52].map((c) => Math.round(c * dim)));
        targetCtx.beginPath();
        targetCtx.moveTo(hx - 2, hy);
        targetCtx.lineTo(hx + hw * 0.5, hy - hh * 0.52);
        targetCtx.lineTo(hx + hw + 2, hy);
        targetCtx.closePath();
        targetCtx.fill();
      }

      // Jendela hangat berkedip halus
      if (isLit) {
        const flicker = 0.78 + 0.22 * Math.sin(t * 2.1 + house.phase);
        targetCtx.fillStyle = `rgba(255, 214, 128, ${flicker.toFixed(2)})`;
        for (let wi = 0; wi < house.windows; wi += 1) {
          const wx = hx + hw * ((wi + 0.7) / (house.windows + 0.4));
          targetCtx.fillRect(wx - 1.2, hy + hh * 0.36, 2.5, 2.5);
        }
      }
    }

    // Dekorasi lampu perayaan desa
    if (fest === "natal" || fest === "tahun-baru" || fest === "festival") {
      const startX = w * 0.55;
      const endX = w * 0.85;
      const dots = 22;
      for (let i = 0; i < dots; i += 1) {
        const u = i / (dots - 1);
        const lx = lerp(startX, endX, u);
        const ly = waterY - 12 - Math.sin(u * Math.PI * 3) * 4;
        const pulse = 0.6 + 0.4 * Math.sin(t * 2.8 + i * 0.7);
        let col = `rgba(255, 206, 118, ${pulse})`;
        if (fest === "natal") {
          col = i % 3 === 0 ? `rgba(255, 96, 86, ${pulse})` : i % 3 === 1 ? `rgba(110, 224, 146, ${pulse})` : `rgba(255, 220, 120, ${pulse})`;
        } else if (fest === "tahun-baru") {
          col = i % 2 === 0 ? `rgba(255, 232, 142, ${pulse})` : `rgba(148, 222, 255, ${pulse})`;
        }
        targetCtx.fillStyle = col;
        targetCtx.beginPath();
        targetCtx.arc(lx, ly, fest === "festival" ? 2.2 : 1.7, 0, Math.PI * 2);
        targetCtx.fill();
      }

      // Pohon bintang Natal di tengah desa
      if (fest === "natal") {
        const tx = w * 0.705;
        targetCtx.fillStyle = env.isNight ? "#1a3c2d" : "#25523b";
        targetCtx.beginPath();
        targetCtx.moveTo(tx, waterY - 24);
        targetCtx.lineTo(tx - 6, waterY);
        targetCtx.lineTo(tx + 6, waterY);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.fillStyle = "#ffe382";
        targetCtx.beginPath();
        targetCtx.arc(tx, waterY - 25, 2.3, 0, Math.PI * 2);
        targetCtx.fill();
      }

      // Kembang api jauh sangat halus saat Tahun Baru malam
      if (fest === "tahun-baru" && isLit && !prefersReduced) {
        for (const fw of fireworks) {
          const cycle = (t * 0.45 + fw.phase) % 5.5;
          if (cycle < 1.8) {
            const p = cycle / 1.8;
            const r = 4 + p * 26;
            const a = Math.max(0, (1 - p) * 0.85);
            targetCtx.strokeStyle = fw.hue;
            targetCtx.globalAlpha = a;
            targetCtx.lineWidth = 1.2;
            for (let k = 0; k < 10; k += 1) {
              const ang = (k / 10) * Math.PI * 2;
              targetCtx.beginPath();
              targetCtx.moveTo(fw.x * w + Math.cos(ang) * r * 0.35, fw.y * waterY + Math.sin(ang) * r * 0.35);
              targetCtx.lineTo(fw.x * w + Math.cos(ang) * r, fw.y * waterY + Math.sin(ang) * r);
              targetCtx.stroke();
            }
            targetCtx.globalAlpha = 1;
          }
        }
      }
    }
  }

  function drawLakeReflection(w, h, waterY, env, sky, t) {
    // 1. Gambar langit, gunung, dan desa ke offscreen buffer
    const mw = mirrorCanvas.width;
    const mh = mirrorCanvas.height;
    mirrorCtx.save();
    mirrorCtx.scale(mw / w, mh / waterY);
    drawSkyAndCelestials(mirrorCtx, w, h, waterY, env, sky, t);
    drawMountainsAndSea(mirrorCtx, w, waterY, env, sky, SEASON_PALETTES[env.season] || SEASON_PALETTES.semi);
    drawDistantVillage(mirrorCtx, w, waterY, env, t);
    mirrorCtx.restore();

    // 2. Pantulkan ke danau per baris dengan riak horizontal realistis
    const lakeH = h - waterY;
    const stripH = 3;
    const rippleAmp = env.isStorm ? 7.5 : env.isRain ? 4.2 : 2.3;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, waterY, w, lakeH);
    ctx.clip();

    // Dasar air agak dalam agar celah tepi tidak tampak
    const baseWater = env.isNight ? [14, 30, 48] : env.period === "sore" ? [72, 76, 86] : [42, 86, 108];
    ctx.fillStyle = rgb(baseWater);
    ctx.fillRect(0, waterY, w, lakeH);

    for (let dy = 0; dy < lakeH; dy += stripH) {
      const progress = dy / lakeH; // 0 dekat horison, 1 dekat pantai depan
      const srcY = Math.max(0, Math.min(mh - 2, mh * (1 - progress * 0.96)));
      const freq = 0.045 - progress * 0.02;
      const offset =
        Math.sin(dy * freq + t * 2.1) * rippleAmp * (0.25 + progress * 0.9) +
        Math.cos(dy * 0.09 - t * 1.4) * (rippleAmp * 0.35);

      ctx.drawImage(
        mirrorCanvas,
        0,
        srcY,
        mw,
        Math.max(1, (stripH / lakeH) * mh),
        offset - 12,
        waterY + dy,
        w + 24,
        stripH + 1
      );
    }

    // Lapisan kedalaman air + kilau halus
    const tint = ctx.createLinearGradient(0, waterY, 0, h);
    tint.addColorStop(0, rgb(baseWater, env.isNight ? 0.16 : 0.12));
    tint.addColorStop(0.65, rgb(baseWater, env.isNight ? 0.38 : 0.28));
    tint.addColorStop(1, rgb(baseWater, env.isNight ? 0.56 : 0.42));
    ctx.fillStyle = tint;
    ctx.fillRect(0, waterY, w, lakeH);

    // Garis riak cahaya tipis di permukaan
    const glintX = env.isNight ? w * 0.54 : w * (0.18 + clamp((env.hour - 5.5) / 13, 0, 1) * 0.64);
    for (let i = 0; i < 18; i += 1) {
      const gy = waterY + 6 + i * (lakeH / 22);
      const gw = (18 + i * 7 + Math.sin(t * 2 + i) * 10);
      const gx = glintX + Math.sin(t * 1.5 + i * 1.3) * 14 - gw / 2;
      ctx.fillStyle = rgb(sky.glow, (env.isStorm ? 0.05 : 0.16) * (1 - i / 20));
      ctx.fillRect(gx, gy, gw, 1.5);
    }

    // Pantulan riak rintik hujan di danau
    if (env.isRain && !prefersReduced) {
      ctx.strokeStyle = "rgba(220, 238, 250, 0.38)";
      ctx.lineWidth = 1;
      for (const sp of splashes) {
        const life = (sp.t + t * 0.9) % 1;
        const rx = sp.x * w;
        const ry = waterY + (sp.y - 0.5) * lakeH;
        ctx.globalAlpha = (1 - life) * 0.6;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 2 + life * 12, 0.8 + life * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawCottageAndTree(w, h, waterY, env, season, t) {
    const portrait = w < h * 0.85;
    const dim = env.isNight ? 0.42 : env.isStorm ? 0.62 : 1;

    // 1. Hamparan rumput depan (melengkung ke tepi kiri & kanan, menyisakan danau di tengah)
    const bankYLeft = portrait ? h * 0.68 : h * 0.77;
    const bankYRight = portrait ? h * 0.63 : h * 0.70;
    const dipY = portrait ? h * 0.73 : h * 0.83;

    const grassGrad = ctx.createLinearGradient(0, Math.min(bankYLeft, bankYRight) - 20, 0, h);
    grassGrad.addColorStop(0, rgb(season.grassTop.map((c) => Math.round(c * dim))));
    grassGrad.addColorStop(1, rgb(season.grassDark.map((c) => Math.round(c * dim * 0.92))));

    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.moveTo(0, bankYLeft);
    ctx.bezierCurveTo(w * 0.24, bankYLeft - h * 0.03, w * 0.36, dipY - h * 0.02, w * 0.50, dipY);
    ctx.bezierCurveTo(w * 0.66, dipY + h * 0.01, w * 0.72, bankYRight + h * 0.01, w, bankYRight - h * 0.015);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Tepi cahaya halus rumput/salju di perbatasan danau
    ctx.strokeStyle = rgb(env.isSnow ? [232, 240, 248] : season.grassTop.map((c) => Math.min(255, Math.round(c * dim * 1.15))), 0.6);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, bankYLeft);
    ctx.bezierCurveTo(w * 0.24, bankYLeft - h * 0.03, w * 0.36, dipY - h * 0.02, w * 0.50, dipY);
    ctx.bezierCurveTo(w * 0.66, dipY + h * 0.01, w * 0.72, bankYRight + h * 0.01, w, bankYRight - h * 0.015);
    ctx.stroke();

    // Bunga kecil musiman / daun gugur di padang rumput
    for (let i = 0; i < 24; i += 1) {
      const gx = seeded(i * 61.3) * w;
      const sideY = gx < w * 0.5 ? lerp(bankYLeft, dipY, gx / (w * 0.5)) : lerp(dipY, bankYRight, (gx - w * 0.5) / (w * 0.5));
      const gy = sideY + 6 + seeded(i * 67.1) * (h * 0.06);
      if (env.season === "semi" || env.season === "panas") {
        ctx.fillStyle = rgb(i % 2 === 0 ? [248, 224, 152] : [248, 198, 212], dim * 0.9);
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (env.season === "gugur") {
        ctx.fillStyle = rgb(i % 2 === 0 ? [208, 108, 48] : [232, 162, 58], dim * 0.85);
        ctx.beginPath();
        ctx.ellipse(gx, gy, 3.2, 1.5, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Rumah kecil estetik karakter utama di tepi kanan
    const cx = portrait ? w * 0.79 : w * 0.81;
    const cy = bankYRight + (portrait ? h * 0.015 : h * 0.01);
    const scale = portrait ? Math.min(w / 460, 0.92) : Math.min(w / 1280, 1.15);
    const hw = 112 * scale;
    const hh = 64 * scale;

    // Bayangan lembut rumah
    ctx.fillStyle = "rgba(12, 20, 16, 0.25)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4 * scale, hw * 0.64, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cerobong batu + asap tipis mengepul hangat
    const chX = cx + hw * 0.24;
    const chY = cy - hh - 38 * scale;
    ctx.fillStyle = rgb([112, 102, 96].map((c) => Math.round(c * dim)));
    ctx.fillRect(chX, chY, 15 * scale, 34 * scale);

    if (env.isStorm || env.season === "dingin" || env.isNight) {
      for (const puff of smokePuffs) {
        const p = (puff.age + t * 0.14) % 1;
        const sx = chX + 7 * scale + p * (env.isStorm ? 48 : 26) * scale + Math.sin(t + p * 6) * 4;
        const sy = chY - p * 44 * scale;
        ctx.fillStyle = `rgba(225, 232, 238, ${((1 - p) * 0.34).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (4 + p * 11) * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Dinding kayu/plaster krem hangat
    ctx.fillStyle = rgb([232, 218, 198].map((c) => Math.round(c * dim)));
    ctx.fillRect(cx - hw * 0.5, cy - hh, hw, hh);
    // Garis panel kayu samping
    ctx.fillStyle = rgb([188, 170, 148].map((c) => Math.round(c * dim)));
    ctx.fillRect(cx - hw * 0.5, cy - hh, hw * 0.28, hh);

    // Teras kayu & tiang kecil
    ctx.fillStyle = rgb([106, 76, 56].map((c) => Math.round(c * dim)));
    ctx.fillRect(cx - hw * 0.56, cy - 5 * scale, hw * 1.12, 8 * scale);

    // Atap miring estetik (bertutup salju saat musim dingin)
    ctx.fillStyle = rgb([84, 62, 52].map((c) => Math.round(c * dim)));
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.62, cy - hh + 4 * scale);
    ctx.lineTo(cx, cy - hh - 46 * scale);
    ctx.lineTo(cx + hw * 0.62, cy - hh + 4 * scale);
    ctx.closePath();
    ctx.fill();

    if (env.isSnow) {
      ctx.fillStyle = rgb(env.isNight ? [190, 206, 224] : [244, 248, 252], 0.92);
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.6, cy - hh + 2 * scale);
      ctx.lineTo(cx, cy - hh - 46 * scale);
      ctx.lineTo(cx + hw * 0.6, cy - hh + 2 * scale);
      ctx.lineTo(cx + hw * 0.44, cy - hh + 6 * scale);
      ctx.lineTo(cx, cy - hh - 30 * scale);
      ctx.lineTo(cx - hw * 0.44, cy - hh + 6 * scale);
      ctx.closePath();
      ctx.fill();
    }

    // Pintu kayu
    ctx.fillStyle = rgb([112, 74, 48].map((c) => Math.round(c * dim)));
    ctx.fillRect(cx - hw * 0.14, cy - hh * 0.62, hw * 0.22, hh * 0.56);

    // Jendela hangat (menyala terang saat malam atau saat cuaca badai karena karakter berada di dalam!)
    const windowLit = env.isNight || env.isStorm || env.hour >= 17.1 || env.hour < 6.4;
    const warmBoost = env.isStorm ? 1.0 : env.isNight ? 0.9 : 0.72;
    const winColor = windowLit
      ? `rgba(255, ${env.isStorm ? 212 : 204}, 116, ${warmBoost})`
      : rgb([78, 108, 126].map((c) => Math.round(c * dim)));

    const wins = [
      { x: cx - hw * 0.38, y: cy - hh * 0.58, w: hw * 0.16, h: hh * 0.32 },
      { x: cx + hw * 0.17, y: cy - hh * 0.58, w: hw * 0.22, h: hh * 0.34 },
    ];

    if (windowLit) {
      // Halo cahaya jendela yang tumpah hangat ke rumput/beranda
      const glowR = (env.isStorm ? 78 : 54) * scale;
      for (const win of wins) {
        const wgx = win.x + win.w * 0.5;
        const wgy = win.y + win.h * 0.5;
        const wg = ctx.createRadialGradient(wgx, wgy, 2, wgx, wgy, glowR);
        wg.addColorStop(0, `rgba(255, 206, 110, ${env.isStorm ? 0.52 : 0.34})`);
        wg.addColorStop(1, "rgba(255, 196, 98, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(wgx, wgy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const win of wins) {
      ctx.fillStyle = winColor;
      ctx.fillRect(win.x, win.y, win.w, win.h);
      ctx.strokeStyle = rgb([72, 52, 42].map((c) => Math.round(c * dim)));
      ctx.lineWidth = Math.max(1, 1.8 * scale);
      ctx.strokeRect(win.x, win.y, win.w, win.h);
      ctx.beginPath();
      ctx.moveTo(win.x + win.w * 0.5, win.y);
      ctx.lineTo(win.x + win.w * 0.5, win.y + win.h);
      ctx.stroke();
    }

    // Lentera beranda kecil
    const lanX = cx - hw * 0.19;
    const lanY = cy - hh * 0.54;
    if (windowLit) {
      const lg = ctx.createRadialGradient(lanX, lanY, 1, lanX, lanY, 20 * scale);
      lg.addColorStop(0, "rgba(255, 224, 134, 0.85)");
      lg.addColorStop(1, "rgba(255, 204, 100, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lanX, lanY, 20 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Pohon rindang utama di tepi kiri (kanopi organik berlapis gaya anime)
    const tx = portrait ? w * 0.11 : w * 0.14;
    const ty = bankYLeft + (portrait ? h * 0.01 : h * 0.015);
    const tScale = portrait ? Math.min(w / 420, 0.96) : Math.min(w / 1180, 1.25);
    const sway = Math.sin(t * (env.isStorm ? 2.4 : 0.85)) * (env.isStorm ? 7.5 : 2.8) * tScale;

    // Bayangan kanopi di rumput
    ctx.fillStyle = "rgba(10, 22, 16, 0.28)";
    ctx.beginPath();
    ctx.ellipse(tx + 12 * tScale, ty + 6 * tScale, 76 * tScale, 13 * tScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Batang & cabang utama bercabang alami
    ctx.fillStyle = rgb([72, 52, 42].map((c) => Math.round(c * dim)));
    ctx.beginPath();
    ctx.moveTo(tx - 18 * tScale, ty + 5 * tScale);
    ctx.quadraticCurveTo(tx - 9 * tScale, ty - 52 * tScale, tx - 12 * tScale + sway * 0.2, ty - 118 * tScale);
    ctx.lineTo(tx + 11 * tScale + sway * 0.2, ty - 118 * tScale);
    ctx.quadraticCurveTo(tx + 9 * tScale, ty - 52 * tScale, tx + 22 * tScale, ty + 5 * tScale);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rgb([64, 46, 38].map((c) => Math.round(c * dim)));
    ctx.lineWidth = Math.max(2, 6.5 * tScale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx - 5 * tScale + sway * 0.2, ty - 96 * tScale);
    ctx.quadraticCurveTo(tx - 32 * tScale + sway * 0.4, ty - 118 * tScale, tx - 48 * tScale + sway * 0.6, ty - 134 * tScale);
    ctx.moveTo(tx + 4 * tScale + sway * 0.2, ty - 102 * tScale);
    ctx.quadraticCurveTo(tx + 28 * tScale + sway * 0.4, ty - 122 * tScale, tx + 44 * tScale + sway * 0.6, ty - 132 * tScale);
    ctx.stroke();

    // Lapisan bawah gelap (kedalaman volume kanopi)
    const leafDark = season.treeLeaf1.map((v) => Math.round(v * dim * 0.72));
    const leafMid = season.treeLeaf1.map((v) => Math.round(v * dim * 0.96));
    const leafBright = (season.blossom || season.treeLeaf2).map((v) => Math.min(255, Math.round(v * dim * 1.05)));
    const leafClusters = [
      { ox: -54, oy: -130, rx: 38, ry: 28, layer: 0 },
      { ox: 46, oy: -124, rx: 38, ry: 27, layer: 0 },
      { ox: -4, oy: -126, rx: 52, ry: 32, layer: 0 },
      { ox: -48, oy: -146, rx: 36, ry: 28, layer: 1 },
      { ox: 42, oy: -142, rx: 38, ry: 28, layer: 1 },
      { ox: -16, oy: -172, rx: 46, ry: 34, layer: 1 },
      { ox: 24, oy: -166, rx: 40, ry: 32, layer: 1 },
      { ox: -28, oy: -158, rx: 28, ry: 22, layer: 2 },
      { ox: 12, oy: -188, rx: 34, ry: 24, layer: 2 },
      { ox: -18, oy: -188, rx: 26, ry: 20, layer: 2 },
      { ox: 34, oy: -156, rx: 24, ry: 18, layer: 2 },
    ];
    for (let i = 0; i < leafClusters.length; i += 1) {
      const p = leafClusters[i];
      const base = p.layer === 0 ? leafDark : p.layer === 1 ? leafMid : season.blossom && i % 2 === 0 ? leafBright : season.treeLeaf2.map((v) => Math.round(v * dim));
      ctx.fillStyle = rgb(base);
      ctx.beginPath();
      ctx.ellipse(
        tx + p.ox * tScale + sway * (0.55 + p.layer * 0.2),
        ty + p.oy * tScale,
        p.rx * tScale,
        p.ry * tScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Highlight sinar atas halus
    if (!env.isNight && !env.isStorm) {
      ctx.fillStyle = rgb(season.blossom || [228, 240, 198], 0.24);
      ctx.beginPath();
      ctx.ellipse(tx + 8 * tScale + sway * 0.9, ty - 188 * tScale, 32 * tScale, 15 * tScale, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWeatherOverlays(w, h, waterY, env, t) {
    // 1. Lapisan kabut tipis
    if (env.weather === "kabut" || env.period === "pagi") {
      const fogAlpha = env.weather === "kabut" ? 0.34 : 0.1;
      for (let i = 0; i < 3; i += 1) {
        const fx = ((t * 0.008 * (i + 1) + i * 0.37) % 1.4 - 0.2) * w;
        const fy = waterY - 12 + i * 38;
        const fg = ctx.createRadialGradient(fx, fy, 12, fx, fy, w * 0.36);
        fg.addColorStop(0, `rgba(224, 234, 240, ${fogAlpha})`);
        fg.addColorStop(1, "rgba(224, 234, 240, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(0, waterY - 90, w, 240);
      }
    }

    // 2. Kelopak semi / daun gugur melayang santai
    if ((env.season === "semi" || env.season === "gugur") && env.weather === "cerah" && !prefersReduced) {
      ctx.fillStyle = env.season === "semi" ? "rgba(250, 198, 214, 0.72)" : "rgba(218, 122, 54, 0.75)";
      for (const p of petals) {
        const px = ((p.x + t * 0.025 * p.z + Math.sin(t * 0.9 + p.sway) * 0.02) % 1.08 - 0.04) * w;
        const py = ((p.y + t * 0.045 * p.z) % 1.08 - 0.04) * h;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.4 + p.sway);
        ctx.beginPath();
        ctx.ellipse(0, 0, env.season === "semi" ? 3.2 : 4.2, env.season === "semi" ? 1.8 : 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. Hujan rintik / Badai hujan
    if (env.isRain) {
      const count = env.weather === "badai-hujan" ? rainDrops.length : 58;
      const speedY = env.weather === "badai-hujan" ? 0.92 : 0.56;
      const slant = env.weather === "badai-hujan" ? -14 : -5;
      const len = env.weather === "badai-hujan" ? 26 : 16;
      ctx.strokeStyle = `rgba(214, 232, 248, ${env.weather === "badai-hujan" ? 0.45 : 0.30})`;
      ctx.lineWidth = env.weather === "badai-hujan" ? 1.3 : 1;
      ctx.beginPath();
      for (let i = 0; i < count; i += 1) {
        const r = rainDrops[i];
        const rx = ((r.x - t * (env.weather === "badai-hujan" ? 0.14 : 0.04) * r.z) % 1 + 1) % 1 * w;
        const ry = ((r.y + t * speedY * r.z) % 1) * h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + slant, ry + len);
      }
      ctx.stroke();
    }

    // 4. Salju / Badai salju
    if (env.isSnow && (env.weather === "badai-salju" || env.weather === "berawan" || env.weather === "kabut")) {
      const count = env.weather === "badai-salju" ? snowFlakes.length : 42;
      const speedY = env.weather === "badai-salju" ? 0.24 : 0.065;
      const driftX = env.weather === "badai-salju" ? 0.11 : 0.015;
      ctx.fillStyle = "rgba(244, 248, 255, 0.85)";
      for (let i = 0; i < count; i += 1) {
        const s = snowFlakes[i];
        const sx = ((s.x + t * driftX * s.z + Math.sin(t + s.sway) * 0.015) % 1 + 1) % 1 * w;
        const sy = ((s.y + t * speedY * s.z) % 1) * h;
        const rad = (env.weather === "badai-salju" ? 2.4 : 1.8) * s.z;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function renderFrame(env, t) {
    const portrait = width < height * 0.85;
    const waterY = Math.round(height * (portrait ? 0.48 : 0.50));
    const sky = sampleKeyframes(SKY_KEYS, env.hour);
    const season = SEASON_PALETTES[env.season] || SEASON_PALETTES.semi;

    drawSkyAndCelestials(ctx, width, height, waterY, env, sky, t);
    drawMountainsAndSea(ctx, width, waterY, env, sky, season);
    drawDistantVillage(ctx, width, waterY, env, t);
    drawLakeReflection(width, height, waterY, env, sky, t);
    drawCottageAndTree(width, height, waterY, env, season, t);
    drawWeatherOverlays(width, height, waterY, env, t);
  }

  function tick(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!prefersReduced) {
      elapsed += dt;
    }

    const env = getEnv();
    if (env.weather === "badai-hujan" && !prefersReduced) {
      if (elapsed >= nextLightningAt) {
        lightningAlpha = 0.85;
        nextLightningAt = elapsed + 7 + Math.random() * 8;
      }
      lightningAlpha = Math.max(0, lightningAlpha - dt * 1.4);
    } else {
      lightningAlpha = 0;
    }

    renderFrame(env, elapsed);
    rafId = window.requestAnimationFrame(tick);
  }

  function handleResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      renderFrame(getEnv(), elapsed);
    }, 80);
  }

  function start(envProvider) {
    getEnv = envProvider;
    resize();
    window.addEventListener("resize", handleResize);
    if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener("resize", handleResize);
  }

  return { start, stop, forceResize: resize };
}
