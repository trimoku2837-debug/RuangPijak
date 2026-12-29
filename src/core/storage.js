import { APP_CONFIG } from "./config.js";

/**
 * Wrapper localStorage dengan namespace "ruangpijak:", versi skema,
 * serta fallback memori bila penyimpanan browser diblokir atau penuh.
 */
const memoryFallback = new Map();

function buildKey(key) {
  return `${APP_CONFIG.storagePrefix}:${key}`;
}

function canUseLocalStorage() {
  try {
    const testKey = buildKey("__probe__");
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const storageAvailable = canUseLocalStorage();

export function readLocalData(key, fallbackValue = null) {
  const fullKey = buildKey(key);
  try {
    const raw = storageAvailable
      ? window.localStorage.getItem(fullKey)
      : memoryFallback.get(fullKey) ?? null;

    if (!raw) {
      return fallbackValue;
    }

    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "data" in parsed && "schemaVersion" in parsed) {
      return parsed.data;
    }
    return parsed;
  } catch {
    return fallbackValue;
  }
}

export function writeLocalData(key, data) {
  const fullKey = buildKey(key);
  const envelope = JSON.stringify({
    schemaVersion: APP_CONFIG.schemaVersion,
    updatedAt: new Date().toISOString(),
    data,
  });

  try {
    if (storageAvailable) {
      window.localStorage.setItem(fullKey, envelope);
    } else {
      memoryFallback.set(fullKey, envelope);
    }
    return true;
  } catch {
    return false;
  }
}

export function removeLocalData(key) {
  const fullKey = buildKey(key);
  try {
    if (storageAvailable) {
      window.localStorage.removeItem(fullKey);
    } else {
      memoryFallback.delete(fullKey);
    }
    return true;
  } catch {
    return false;
  }
}

export function exportAllLocalData() {
  const prefix = `${APP_CONFIG.storagePrefix}:`;
  const entries = {};

  if (storageAvailable) {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && key.startsWith(prefix)) {
        const shortKey = key.slice(prefix.length);
        entries[shortKey] = readLocalData(shortKey, null);
      }
    }
  } else {
    for (const [key] of memoryFallback) {
      if (key.startsWith(prefix)) {
        const shortKey = key.slice(prefix.length);
        entries[shortKey] = readLocalData(shortKey, null);
      }
    }
  }

  return {
    app: APP_CONFIG.name,
    schemaVersion: APP_CONFIG.schemaVersion,
    exportedAt: new Date().toISOString(),
    entries,
  };
}

export function importAllLocalData(payload) {
  if (!payload || typeof payload !== "object" || !payload.entries || typeof payload.entries !== "object") {
    return { ok: false, count: 0 };
  }

  let count = 0;
  for (const [shortKey, value] of Object.entries(payload.entries)) {
    if (writeLocalData(shortKey, value)) {
      count += 1;
    }
  }

  return { ok: true, count };
}
