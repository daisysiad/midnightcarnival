/**
 * MIDNIGHT CARNIVAL - Centralized Application State
 * Single source of truth for visitor identity, progress, stamps, and audio preferences.
 */

import { APP_CONFIG } from '../config.js';
import { eventBus } from './event-bus.js';
import { createDefaultVisitorState, storage } from './storage.js';
import { generateTicketId } from './utils.js';

class VisitorStateStore {
  constructor() {
    this._state = createDefaultVisitorState();
    this._recovered = false;
  }

  init() {
    const { state, recovered } = storage.load();
    this._state = state;
    this._recovered = recovered;
    if (recovered) {
      storage.save(this._state);
    }
    return this._state;
  }

  wasRecoveredFromCorruption() {
    return this._recovered;
  }

  getState() {
    return this._state;
  }

  hasVisitorName() {
    return Boolean(this._state.profile.name && this._state.profile.name.trim().length > 0);
  }

  getVisitorName() {
    return this._state.profile.name || 'Tamu Tengah Malam';
  }

  getTicketId() {
    return this._state.profile.ticketId;
  }

  _persist() {
    storage.save(this._state);
    eventBus.emit('state:changed', this._state);
  }

  setVisitorName(rawName) {
    const cleaned = String(rawName || '').replace(/\s+/g, ' ').trim();
    if (cleaned.length < APP_CONFIG.nameMinLength) {
      return { ok: false, error: 'Masukkan nama panggilanmu terlebih dahulu agar tiket dapat dicetak.' };
    }
    if (cleaned.length > APP_CONFIG.nameMaxLength) {
      return {
        ok: false,
        error: `Nama terlalu panjang (maksimal ${APP_CONFIG.nameMaxLength} karakter agar pas di tiketmu).`,
      };
    }

    const now = new Date().toISOString();
    const isNewRegistration = !this._state.profile.ticketId;

    this._state.profile.name = cleaned;
    if (!this._state.profile.ticketId) {
      this._state.profile.ticketId = generateTicketId(cleaned);
      this._state.profile.createdAt = now;
    }
    this._state.profile.updatedAt = now;

    this._persist();
    eventBus.emit('visitor:name-updated', {
      name: cleaned,
      ticketId: this._state.profile.ticketId,
      isNewRegistration,
    });

    // Automatically award First Arrival stamp upon admission
    this.earnStamp('first-arrival');

    return { ok: true, name: cleaned, ticketId: this._state.profile.ticketId };
  }

  markDistrictVisited(districtId) {
    if (!districtId) return false;
    const list = this._state.progress.visitedDistricts;
    const isFirst = !list.includes(districtId);
    if (isFirst) {
      list.push(districtId);
      this._persist();
      eventBus.emit('district:visited', { districtId, totalVisited: list.length });
    }
    if (districtId === 'grand-countdown') {
      if (!this._state.celebration.countdownVisited) {
        this._state.celebration.countdownVisited = true;
        this._persist();
      }
      this.earnStamp('midnight-guest');
    }
    return isFirst;
  }

  earnStamp(stampId) {
    const valid = APP_CONFIG.stamps.find((s) => s.id === stampId);
    if (!valid) return false;
    if (this._state.progress.stamps.includes(stampId)) return false;

    this._state.progress.stamps.push(stampId);
    this._persist();
    eventBus.emit('stamp:earned', { stamp: valid, totalStamps: this._state.progress.stamps.length });
    return true;
  }

  recordGameAttempt(gameId) {
    if (!gameId) return false;
    const attempted = this._state.progress.attemptedGames;
    const isFirstForGame = !attempted.includes(gameId);
    if (isFirstForGame) {
      attempted.push(gameId);
      this._persist();
    }
    eventBus.emit('game:attempted', { gameId, totalAttempted: attempted.length });
    // Passport stamp awarded for exploration, never gated behind high score
    this.earnStamp('game-explorer');
    return isFirstForGame;
  }

  recordGameResult(gameId, { score = 0, label = '', higherIsBetter = true } = {}) {
    if (!gameId) return;
    this.recordGameAttempt(gameId);

    const completed = this._state.progress.completedGames;
    if (!completed.includes(gameId)) {
      completed.push(gameId);
    }

    const prev = this._state.progress.gameScores[gameId];
    const numericScore = Number(score);
    let isNewRecord = false;
    if (!prev || typeof prev.best !== 'number') {
      isNewRecord = true;
    } else if (higherIsBetter ? numericScore > prev.best : numericScore < prev.best) {
      isNewRecord = true;
    }

    this._state.progress.gameScores[gameId] = {
      best: isNewRecord ? numericScore : prev.best,
      bestLabel: isNewRecord ? label : prev.bestLabel,
      lastScore: numericScore,
      lastLabel: label,
      plays: (prev?.plays || 0) + 1,
      updatedAt: new Date().toISOString(),
    };

    // Award small playful carnival token bonus for Prize Corner
    this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 1);
    this._persist();
    eventBus.emit('game:completed', { gameId, score: numericScore, label, isNewRecord });
    return { isNewRecord, record: this._state.progress.gameScores[gameId] };
  }

  recordTarotReading(reading) {
    if (!reading) return;
    this._state.fortune.tarotReadings.push(reading);
    if (this._state.fortune.tarotReadings.length > 100) {
      this._state.fortune.tarotReadings = this._state.fortune.tarotReadings.slice(-100);
    }
    this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 1);
    this._persist();
    this.earnStamp('fortune-seeker');
    eventBus.emit('tarot:reading-completed', reading);
  }

  recordOracleReading(reading) {
    if (!reading) return;
    this._state.fortune.oracleReadings.push(reading);
    if (this._state.fortune.oracleReadings.length > 100) {
      this._state.fortune.oracleReadings = this._state.fortune.oracleReadings.slice(-100);
    }
    this._persist();
    this.earnStamp('fortune-seeker');
    eventBus.emit('oracle:reading-completed', reading);
  }

  recordMachineResult(entry) {
    if (!entry) return;
    this._state.fortune.machineResults.push(entry);
    if (this._state.fortune.machineResults.length > 100) {
      this._state.fortune.machineResults = this._state.fortune.machineResults.slice(-100);
    }
    this._persist();
    this.earnStamp('fortune-seeker');
    eventBus.emit('fortune:machine-completed', entry);
  }

  discoverStar(starId) {
    const padded = String(starId ?? '').padStart(3, '0');
    const n = Number(padded);
    if (!Number.isInteger(n) || n < 1 || n > 365) return { isNew: false, total: this._state.celestial.discoveredStars.length };

    const list = this._state.celestial.discoveredStars;
    const isNew = !list.includes(padded);
    if (isNew) {
      list.push(padded);
      list.sort();
      this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 1);
      this._persist();
      eventBus.emit('star:discovered', { starId: padded, totalDiscovered: list.length });
    }
    this.earnStamp('star-gazer');
    return { isNew, total: list.length };
  }

  isStarDiscovered(starId) {
    const padded = String(starId ?? '').padStart(3, '0');
    return this._state.celestial.discoveredStars.includes(padded);
  }

  discoverConstellation(constellationId) {
    if (!constellationId) return { isNew: false, total: this._state.celestial.discoveredConstellations.length };
    const list = this._state.celestial.discoveredConstellations;
    const isNew = !list.includes(constellationId);
    if (isNew) {
      list.push(constellationId);
      this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 2);
      this._persist();
      eventBus.emit('constellation:discovered', { constellationId, totalConstellations: list.length });
    }
    this.earnStamp('star-gazer');
    return { isNew, total: list.length };
  }

  recordShootingStarWish({ text, starColor = '#D9A64E' } = {}) {
    const cleaned = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if (!cleaned) return null;
    const entry = {
      id: `SW-${Date.now().toString(36).toUpperCase()}`,
      source: 'shooting-star',
      category: 'Langit Malam',
      text: cleaned,
      starColor,
      createdAt: new Date().toISOString(),
    };
    this._state.wishes.push(entry);
    if (this._state.wishes.length > 100) {
      this._state.wishes = this._state.wishes.slice(-100);
    }
    this._persist();
    this.earnStamp('star-gazer');
    eventBus.emit('celestial:wish-made', entry);
    return entry;
  }

  recordFountainWish({ text, categoryId = 'myself', categoryLabel = 'Untuk Diriku' } = {}) {
    const cleaned = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if (!cleaned) return null;
    const entry = {
      id: `WF-${Date.now().toString(36).toUpperCase()}`,
      source: 'wishing-fountain',
      categoryId,
      category: categoryLabel,
      text: cleaned,
      createdAt: new Date().toISOString(),
    };
    this._state.wishes.push(entry);
    if (this._state.wishes.length > 100) {
      this._state.wishes = this._state.wishes.slice(-100);
    }
    this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 1);
    this._persist();
    this.earnStamp('wish-maker');
    eventBus.emit('fountain:wish-made', entry);
    return entry;
  }

  openMysteryTicket(ticketId, { tokenBonus = 0 } = {}) {
    if (!ticketId) return { isNew: false, total: this._state.progress.mysteryTicketsOpened.length };
    const list = this._state.progress.mysteryTicketsOpened;
    const isNew = !list.includes(ticketId);
    if (isNew) {
      list.push(ticketId);
      if (tokenBonus > 0) {
        this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + tokenBonus);
      }
      this._persist();
      eventBus.emit('mystery-ticket:opened', { ticketId, totalOpened: list.length, tokenBonus });
    }
    this.earnStamp('mystery-hunter');
    return { isNew, total: list.length };
  }

  discoverSecret(secretId, { tokenBonus = 2 } = {}) {
    if (!secretId) return { isNew: false, total: this._state.progress.hiddenSecrets.length };
    const list = this._state.progress.hiddenSecrets;
    const isNew = !list.includes(secretId);
    if (isNew) {
      list.push(secretId);
      if (tokenBonus > 0) {
        this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + tokenBonus);
      }
      this._persist();
      eventBus.emit('secret:discovered', { secretId, totalSecrets: list.length });
    }
    this.earnStamp('mystery-hunter');
    return { isNew, total: list.length };
  }

  markCelebrationViewed() {
    let changed = false;
    if (!this._state.celebration.countdownVisited) {
      this._state.celebration.countdownVisited = true;
      changed = true;
    }
    if (!this._state.celebration.celebrationViewed) {
      this._state.celebration.celebrationViewed = true;
      this._state.collectibles.tokens = Math.min(9999, (this._state.collectibles.tokens || 0) + 2);
      changed = true;
    }
    if (changed) {
      this._persist();
      eventBus.emit('countdown:celebrated', { viewed: true });
    }
    this.earnStamp('midnight-guest');
    return changed;
  }

  hasStamp(stampId) {
    return this._state.progress.stamps.includes(stampId);
  }

  getActiveTitle() {
    return this._state.profile.activeTitle || 'Tamu Gerbang Malam';
  }

  setActiveTitle(titleLabel) {
    const cleaned = String(titleLabel || '').trim().slice(0, 48);
    if (!cleaned) return false;
    this._state.profile.activeTitle = cleaned;
    this._persist();
    eventBus.emit('visitor:title-updated', { title: cleaned });
    return true;
  }

  claimCollectible(itemId, { tokenCost = 0 } = {}) {
    if (!itemId) return { ok: false, error: 'Item tidak ditemukan.' };
    const owned = this._state.collectibles.owned;
    if (owned.includes(itemId)) {
      return { ok: true, alreadyOwned: true };
    }
    const cost = Math.max(0, Math.floor(Number(tokenCost) || 0));
    const currentTokens = this._state.collectibles.tokens || 0;
    if (cost > currentTokens) {
      return { ok: false, error: `Koin karnaval belum cukup (butuh ${cost} koin, tersedia ${currentTokens}).` };
    }
    if (cost > 0) {
      this._state.collectibles.tokens = currentTokens - cost;
    }
    owned.push(itemId);
    if (!this._state.collectibles.unlocked.includes(itemId)) {
      this._state.collectibles.unlocked.push(itemId);
    }
    this._persist();
    eventBus.emit('collectible:claimed', { itemId, tokenCost: cost, remainingTokens: this._state.collectibles.tokens });
    return { ok: true, alreadyOwned: false, remainingTokens: this._state.collectibles.tokens };
  }

  setSoundPreference({ soundChoiceMade, soundEnabled, musicEnabled, effectsEnabled, volume }) {
    const prefs = this._state.preferences;
    if (typeof soundChoiceMade === 'boolean') prefs.soundChoiceMade = soundChoiceMade;
    if (typeof soundEnabled === 'boolean') prefs.soundEnabled = soundEnabled;
    if (typeof musicEnabled === 'boolean') prefs.musicEnabled = musicEnabled;
    if (typeof effectsEnabled === 'boolean') prefs.effectsEnabled = effectsEnabled;
    if (typeof volume === 'number' && Number.isFinite(volume)) {
      prefs.volume = Math.min(1, Math.max(0, volume));
    }
    this._persist();
    eventBus.emit('audio:preferences-updated', { ...prefs });
  }

  resetAllProgress({ keepSoundPreference = true } = {}) {
    const prevPrefs = { ...this._state.preferences };
    storage.clear();
    this._state = createDefaultVisitorState();
    if (keepSoundPreference) {
      this._state.preferences = prevPrefs;
    }
    this._persist();
    eventBus.emit('visitor:progress-reset', this._state);
  }
}

export const visitorState = new VisitorStateStore();
