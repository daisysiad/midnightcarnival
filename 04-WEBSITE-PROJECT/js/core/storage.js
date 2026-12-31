/**
 * MIDNIGHT CARNIVAL - Versioned Safe Local & Session Storage Layer
 * Handles missing, unavailable, malformed, or outdated data without crashing.
 */

import { APP_CONFIG } from '../config.js';

export function createDefaultVisitorState() {
  return {
    schemaVersion: APP_CONFIG.schemaVersion,
    profile: {
      name: '',
      ticketId: null,
      activeTitle: 'Tamu Gerbang Malam',
      createdAt: null,
      updatedAt: null,
    },
    progress: {
      visitedDistricts: [],
      attemptedGames: [],
      completedGames: [],
      gameScores: {},
      stamps: [],
      hiddenSecrets: [],
      mysteryTicketsOpened: [],
    },
    fortune: {
      tarotReadings: [],
      oracleReadings: [],
      machineResults: [],
    },
    celestial: {
      discoveredStars: [],
      discoveredConstellations: [],
    },
    wishes: [],
    collectibles: {
      owned: [],
      unlocked: [],
      tokens: 0,
    },
    celebration: {
      countdownVisited: false,
      celebrationViewed: false,
    },
    preferences: {
      soundChoiceMade: false,
      soundEnabled: false,
      musicEnabled: true,
      effectsEnabled: true,
      volume: APP_CONFIG.audio.defaultVolume,
    },
  };
}

function asArray(val) {
  return Array.isArray(val) ? val : [];
}

function asObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

function asString(val, fallback = '') {
  return typeof val === 'string' ? val : fallback;
}

function asBool(val, fallback = false) {
  return typeof val === 'boolean' ? val : fallback;
}

function asNumber(val, fallback = 0, min = -Infinity, max = Infinity) {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, val));
}

/**
 * Validates and safely migrates raw parsed JSON into a guaranteed valid VisitorState.
 */
export function sanitizeVisitorState(raw) {
  const defaults = createDefaultVisitorState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  const profile = asObject(raw.profile);
  const progress = asObject(raw.progress);
  const fortune = asObject(raw.fortune);
  const celestial = asObject(raw.celestial);
  const collectibles = asObject(raw.collectibles);
  const celebration = asObject(raw.celebration);
  const preferences = asObject(raw.preferences);

  const cleanName = asString(profile.name, '').trim().slice(0, APP_CONFIG.nameMaxLength);

  return {
    schemaVersion: APP_CONFIG.schemaVersion,
    profile: {
      name: cleanName,
      ticketId: typeof profile.ticketId === 'string' && profile.ticketId.length <= 32 ? profile.ticketId : null,
      activeTitle: asString(profile.activeTitle, 'Tamu Gerbang Malam').trim().slice(0, 48) || 'Tamu Gerbang Malam',
      createdAt: typeof profile.createdAt === 'string' ? profile.createdAt : null,
      updatedAt: typeof profile.updatedAt === 'string' ? profile.updatedAt : null,
    },
    progress: {
      visitedDistricts: [...new Set(asArray(progress.visitedDistricts).filter((x) => typeof x === 'string'))],
      attemptedGames: [...new Set(asArray(progress.attemptedGames).filter((x) => typeof x === 'string'))],
      completedGames: [...new Set(asArray(progress.completedGames).filter((x) => typeof x === 'string'))],
      gameScores: asObject(progress.gameScores),
      stamps: [...new Set(asArray(progress.stamps).filter((x) => typeof x === 'string'))],
      hiddenSecrets: [...new Set(asArray(progress.hiddenSecrets).filter((x) => typeof x === 'string'))],
      mysteryTicketsOpened: [...new Set(asArray(progress.mysteryTicketsOpened).filter((x) => typeof x === 'string'))],
    },
    fortune: {
      tarotReadings: asArray(fortune.tarotReadings).slice(-100),
      oracleReadings: asArray(fortune.oracleReadings).slice(-100),
      machineResults: asArray(fortune.machineResults).slice(-100),
    },
    celestial: {
      discoveredStars: [...new Set(asArray(celestial.discoveredStars).filter((x) => typeof x === 'string'))],
      discoveredConstellations: [...new Set(asArray(celestial.discoveredConstellations).filter((x) => typeof x === 'string'))],
    },
    wishes: asArray(raw.wishes).slice(-100),
    collectibles: {
      owned: [...new Set(asArray(collectibles.owned).filter((x) => typeof x === 'string'))],
      unlocked: [...new Set(asArray(collectibles.unlocked).filter((x) => typeof x === 'string'))],
      tokens: Math.max(0, Math.floor(asNumber(collectibles.tokens, 0, 0, 99999))),
    },
    celebration: {
      countdownVisited: asBool(celebration.countdownVisited, false),
      celebrationViewed: asBool(celebration.celebrationViewed, false),
    },
    preferences: {
      soundChoiceMade: asBool(preferences.soundChoiceMade, false),
      soundEnabled: asBool(preferences.soundEnabled, false),
      musicEnabled: asBool(preferences.musicEnabled, true),
      effectsEnabled: asBool(preferences.effectsEnabled, true),
      volume: asNumber(preferences.volume, APP_CONFIG.audio.defaultVolume, 0, 1),
    },
  };
}

export const storage = {
  load() {
    try {
      const raw = window.localStorage.getItem(APP_CONFIG.storageKey);
      if (!raw) return { state: createDefaultVisitorState(), recovered: false };
      const parsed = JSON.parse(raw);
      return { state: sanitizeVisitorState(parsed), recovered: false };
    } catch (err) {
      console.warn('[Storage] Corrupted or unavailable localStorage; recovering with clean state.', err);
      return { state: createDefaultVisitorState(), recovered: true };
    }
  },

  save(state) {
    try {
      const sanitized = sanitizeVisitorState(state);
      window.localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(sanitized));
      return true;
    } catch (err) {
      console.warn('[Storage] Unable to save visitor state to localStorage:', err);
      return false;
    }
  },

  clear() {
    try {
      window.localStorage.removeItem(APP_CONFIG.storageKey);
      window.sessionStorage.removeItem(APP_CONFIG.sessionKey);
      return true;
    } catch (err) {
      console.warn('[Storage] Unable to clear storage:', err);
      return false;
    }
  },

  loadSession() {
    try {
      const raw = window.sessionStorage.getItem(APP_CONFIG.sessionKey);
      return raw ? asObject(JSON.parse(raw)) : {};
    } catch {
      return {};
    }
  },

  saveSession(data) {
    try {
      window.sessionStorage.setItem(APP_CONFIG.sessionKey, JSON.stringify(asObject(data)));
      return true;
    } catch {
      return false;
    }
  },
};
