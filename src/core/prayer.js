/**
 * Perhitungan 5 waktu salat lokal secara offline (metode standar Indonesia / Kemenag RI:
 * Fajr 20°, Isya 18°, Mazhab Syafi'i).
 * Default koordinat: Jakarta (-6.2088, 106.8456), bisa diperbarui via GPS browser opsional.
 */

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export const DEFAULT_LOCATION = {
  lat: -6.2088,
  lng: 106.8456,
  label: "Jakarta (Default)",
};

function fixAngle(a) {
  return ((a % 360) + 360) % 360;
}

function fixHour(h) {
  return ((h % 24) + 24) % 24;
}

function julianDate(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) * RAD / 15;
  const eqT = q / 15 - fixHour(RA);
  const decl = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) * RAD;
  return { decl, eqT };
}

function hourAngle(lat, decl, angleDeg) {
  const num = -Math.sin(angleDeg * DEG) - Math.sin(lat * DEG) * Math.sin(decl * DEG);
  const den = Math.cos(lat * DEG) * Math.cos(decl * DEG);
  const cosVal = Math.max(-1, Math.min(1, num / den));
  return (Math.acos(cosVal) * RAD) / 15;
}

function asrOffset(lat, decl, factor = 1) {
  const angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * DEG))) * RAD;
  return hourAngle(lat, decl, angle);
}

export function calculatePrayerTimes(date = new Date(), location = DEFAULT_LOCATION) {
  const deviceTz = -date.getTimezoneOffset() / 60;
  const lat = location?.lat ?? DEFAULT_LOCATION.lat;
  const lng = location?.lng ?? DEFAULT_LOCATION.lng;
  const approxTz = Math.round(lng / 15);
  const tzOffsetHours = location?.tzOffset ?? (Math.abs(deviceTz - approxTz) > 2 ? approxTz : deviceTz);
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { decl, eqT } = sunPosition(jd + 0.5);

  const dhuhr = fixHour(12 + tzOffsetHours - lng / 15 - eqT);
  const fajr = dhuhr - hourAngle(lat, decl, 20.0);
  const asr = dhuhr + asrOffset(lat, decl, 1);
  const maghrib = dhuhr + hourAngle(lat, decl, 0.833);
  const isha = dhuhr + hourAngle(lat, decl, 18.0);

  // Ihtiyat 2 menit khas jadwal salat Indonesia
  const ihtiyat = 2 / 60;
  const items = [
    { id: "subuh", name: "Subuh", hour: fixHour(fajr + ihtiyat) },
    { id: "dzuhur", name: "Dzuhur", hour: fixHour(dhuhr + ihtiyat) },
    { id: "ashar", name: "Ashar", hour: fixHour(asr + ihtiyat) },
    { id: "maghrib", name: "Maghrib", hour: fixHour(maghrib + ihtiyat) },
    { id: "isya", name: "Isya", hour: fixHour(isha + ihtiyat) },
  ];

  return items.map((item) => {
    const totalMin = Math.round(item.hour * 60) % 1440;
    const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
    const mm = String(totalMin % 60).padStart(2, "0");
    return {
      ...item,
      totalMin,
      label: `${hh}:${mm}`,
    };
  });
}

export function getNextPrayer(date = new Date(), location = DEFAULT_LOCATION) {
  const deviceTz = -date.getTimezoneOffset() / 60;
  const lng = location?.lng ?? DEFAULT_LOCATION.lng;
  const approxTz = Math.round(lng / 15);
  const tzOffsetHours = location?.tzOffset ?? (Math.abs(deviceTz - approxTz) > 2 ? approxTz : deviceTz);
  const shiftedMs = date.getTime() + (tzOffsetHours - deviceTz) * 3600000;
  const localRef = new Date(shiftedMs);

  const times = calculatePrayerTimes(localRef, location);
  const nowMin = localRef.getHours() * 60 + localRef.getMinutes() + localRef.getSeconds() / 60;

  let next = times.find((t) => t.totalMin > nowMin);
  let remainingMin;
  if (next) {
    remainingMin = Math.max(0, Math.round(next.totalMin - nowMin));
  } else {
    // Setelah Isya -> Subuh esok hari
    const tomorrow = new Date(localRef.getFullYear(), localRef.getMonth(), localRef.getDate() + 1);
    const tomorrowTimes = calculatePrayerTimes(tomorrow, location);
    next = tomorrowTimes[0];
    remainingMin = Math.max(0, Math.round(1440 - nowMin + next.totalMin));
  }

  const hLeft = Math.floor(remainingMin / 60);
  const mLeft = remainingMin % 60;
  const countdown = hLeft > 0 ? `${hLeft}j ${mLeft}m` : `${mLeft}m`;

  const currentMatch = times.find((t) => Math.abs(t.totalMin - nowMin) < 0.5) ?? null;

  return {
    next,
    times,
    countdown,
    remainingMin,
    isNow: Boolean(currentMatch),
    currentName: currentMatch?.name ?? null,
  };
}
