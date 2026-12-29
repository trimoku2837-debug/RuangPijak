/**
 * Mesin lingkungan dinamis RuangPijak:
 * - Waktu nyata (pagi, siang, sore, malam) + sudut matahari/bulan kontinu
 * - Fase bulan astronomis nyata (0..1)
 * - Rotasi musim otomatis setiap 1 hari (semi -> panas -> gugur -> dingin)
 * - Cuaca & fenomena langka aurora di malam hari
 * - Perayaan desa (Normal, Natal, Tahun Baru, Festival Lentera)
 */

export const SEASONS = [
  { id: "semi", label: "Musim Semi" },
  { id: "panas", label: "Musim Panas" },
  { id: "gugur", label: "Musim Gugur" },
  { id: "dingin", label: "Musim Dingin" },
];

export const WEATHERS = [
  { id: "cerah", label: "Cerah" },
  { id: "berawan", label: "Berawan" },
  { id: "kabut", label: "Kabut" },
  { id: "hujan-rintik", label: "Hujan Rintik" },
  { id: "badai-hujan", label: "Badai Hujan" },
  { id: "badai-salju", label: "Badai Salju" },
];

export const TIME_PERIODS = [
  { id: "pagi", label: "Pagi", sampleHour: 7.2 },
  { id: "siang", label: "Siang", sampleHour: 12.6 },
  { id: "sore", label: "Sore", sampleHour: 17.35 },
  { id: "malam", label: "Malam", sampleHour: 22.0 },
];

export const FESTIVALS = [
  { id: "normal", label: "Normal" },
  { id: "natal", label: "Natal" },
  { id: "tahun-baru", label: "Tahun Baru" },
  { id: "festival", label: "Festival Lentera" },
];

function seededUnit(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Mengembalikan indeks hari lokal (berubah tepat pukul 00:00 perangkat).
 */
export function getLocalEpochDay(date = new Date()) {
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(localMidnight.getTime() / 86400000);
}

/**
 * Fase bulan sinodik 0..1 (0 = Bulan Baru, 0.5 = Purnama).
 */
export function getMoonPhase(date = new Date()) {
  const synodic = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (date.getTime() - knownNewMoonMs) / 86400000;
  const phase = ((days % synodic) + synodic) % synodic;
  return phase / synodic;
}

export function getPeriodFromHour(hour) {
  if (hour >= 5 && hour < 11) return "pagi";
  if (hour >= 11 && hour < 15) return "siang";
  if (hour >= 15 && hour < 18.25) return "sore";
  return "malam";
}

export function getAutoSeason(date = new Date()) {
  const day = getLocalEpochDay(date);
  return SEASONS[day % SEASONS.length].id;
}

export function getAutoWeather(seasonId, date = new Date()) {
  const day = getLocalEpochDay(date);
  const hourBlock = Math.floor(date.getHours() / 4);
  const roll = seededUnit(day * 17 + hourBlock * 7 + 3);

  if (seasonId === "dingin") {
    if (roll < 0.30) return "cerah";
    if (roll < 0.54) return "berawan";
    if (roll < 0.74) return "kabut";
    return "badai-salju";
  }

  if (roll < 0.42) return "cerah";
  if (roll < 0.62) return "berawan";
  if (roll < 0.74) return "kabut";
  if (roll < 0.90) return "hujan-rintik";
  return "badai-hujan";
}

export function getAutoFestival(date = new Date()) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 12 && d >= 20 && d <= 27) return "natal";
  if ((m === 12 && d >= 30) || (m === 1 && d <= 3)) return "tahun-baru";
  if ((m === 8 && d >= 15 && d <= 19) || (m === 3 && d >= 19 && d <= 23)) return "festival";
  return "normal";
}

export function resolveEnvironment(date = new Date(), overrides = {}) {
  const rawHour = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  const timeOverride = overrides.time && overrides.time !== "auto" ? overrides.time : null;
  const periodMeta = timeOverride ? TIME_PERIODS.find((p) => p.id === timeOverride) : null;
  const hour = periodMeta ? periodMeta.sampleHour : rawHour;
  const period = timeOverride || getPeriodFromHour(rawHour);

  const season =
    overrides.season && overrides.season !== "auto" ? overrides.season : getAutoSeason(date);

  const weather =
    overrides.weather && overrides.weather !== "auto"
      ? overrides.weather
      : getAutoWeather(season, date);

  const festival =
    overrides.festival && overrides.festival !== "auto"
      ? overrides.festival
      : getAutoFestival(date);

  const isNight = period === "malam" || hour < 5.3 || hour >= 18.6;
  const auroraRoll = seededUnit(getLocalEpochDay(date) * 31 + 11);
  const autoAurora =
    isNight && (weather === "cerah" || weather === "kabut") && auroraRoll > 0.78;
  const aurora =
    overrides.aurora === "on"
      ? isNight || Boolean(timeOverride === "malam")
      : overrides.aurora === "off"
        ? false
        : autoAurora;

  const isStorm = weather === "badai-hujan" || weather === "badai-salju";
  const isRain = weather === "hujan-rintik" || weather === "badai-hujan";
  const isSnow = season === "dingin" || weather === "badai-salju";
  const isCoolOutfit = season === "dingin" || weather === "hujan-rintik" || weather === "kabut";

  const seasonLabel = SEASONS.find((s) => s.id === season)?.label ?? season;
  const weatherLabel = WEATHERS.find((w) => w.id === weather)?.label ?? weather;
  const festivalLabel = FESTIVALS.find((f) => f.id === festival)?.label ?? festival;
  const periodLabel = TIME_PERIODS.find((t) => t.id === period)?.label ?? period;

  return {
    date,
    hour,
    rawHour,
    period,
    periodLabel,
    season,
    seasonLabel,
    weather,
    weatherLabel,
    festival,
    festivalLabel,
    aurora,
    isNight,
    isStorm,
    isRain,
    isSnow,
    isCoolOutfit,
    moonPhase: getMoonPhase(date),
  };
}

export function formatIndonesianDate(date = new Date()) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatClock(date = new Date()) {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");
  return { hm: `${h}:${m}`, sec: s };
}
