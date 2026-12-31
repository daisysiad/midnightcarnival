/**
 * MIDNIGHT CARNIVAL - Centralized Audio Manager
 * ==============================================
 * Single source of truth for BGM & SFX across the entire carnival:
 * - Respects browser autoplay restrictions (unlocks only via user gesture)
 * - Continuous BGM that NEVER restarts or duplicates across route navigation
 * - Clearly audible calibrated default mix with subtle DynamicsCompressor
 * - Smooth fade-in / fade-out and seamless BGM crossfade (ambience <-> countdown)
 * - Lazy-loaded SFX AudioBuffers with concurrency cap & graceful missing-file handling
 */

import { APP_CONFIG } from '../config.js';
import { eventBus } from './event-bus.js';
import { visitorState } from './state.js';

class AudioManager {
  constructor() {
    this._manifest = null;
    this._ctx = null;
    this._masterGain = null;
    this._compressor = null;
    this._bgmMasterGain = null;
    this._sfxMasterGain = null;

    this._unlocked = false;
    this._currentBgmKey = null;
    this._bgmChannels = new Map(); // key -> { el, source, trackGain, baseGain }
    this._sfxBuffers = new Map();  // key -> AudioBuffer
    this._sfxLoading = new Map();  // key -> Promise<AudioBuffer|null>
    this._activeSfxCount = 0;
    this._lastSfxPlayedAt = new Map();
    this._duckTimer = null;
  }

  async init() {
    if (this._manifest) return this._manifest;
    try {
      const res = await fetch('./data/audio-manifest.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._manifest = await res.json();
    } catch (err) {
      console.warn('[AudioManager] Could not load audio-manifest.json; running silently.', err);
      this._manifest = { bgm: {}, sfx: {} };
    }

    eventBus.on('audio:preferences-updated', () => this._syncGainFromState());
    return this._manifest;
  }

  _ensureContext() {
    if (this._ctx) return this._ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.18;

    const masterGain = ctx.createGain();
    const bgmMasterGain = ctx.createGain();
    const sfxMasterGain = ctx.createGain();

    bgmMasterGain.connect(masterGain);
    sfxMasterGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    this._ctx = ctx;
    this._compressor = compressor;
    this._masterGain = masterGain;
    this._bgmMasterGain = bgmMasterGain;
    this._sfxMasterGain = sfxMasterGain;

    this._syncGainFromState();
    return ctx;
  }

  _syncGainFromState() {
    if (!this._ctx || !this._masterGain) return;
    const prefs = visitorState.getState().preferences;
    const now = this._ctx.currentTime;

    const masterVol = prefs.soundEnabled ? Math.min(1, Math.max(0, prefs.volume)) : 0;
    const bgmVol = prefs.soundEnabled && prefs.musicEnabled ? APP_CONFIG.audio.defaultBgmGain : 0;
    const sfxVol = prefs.soundEnabled && prefs.effectsEnabled ? APP_CONFIG.audio.defaultSfxGain : 0;

    this._masterGain.gain.cancelScheduledValues(now);
    this._masterGain.gain.setTargetAtTime(masterVol, now, 0.06);

    this._bgmMasterGain.gain.cancelScheduledValues(now);
    this._bgmMasterGain.gain.setTargetAtTime(bgmVol, now, 0.08);

    this._sfxMasterGain.gain.cancelScheduledValues(now);
    this._sfxMasterGain.gain.setTargetAtTime(sfxVol, now, 0.04);
  }

  isUnlocked() {
    return this._unlocked;
  }

  isSoundActive() {
    const prefs = visitorState.getState().preferences;
    return this._unlocked && prefs.soundEnabled;
  }

  /**
   * Must be invoked directly from a genuine user gesture (e.g., ENTER WITH SOUND or header sound toggle).
   */
  async unlockAndStart({ startBgmKey = 'carnival-ambience' } = {}) {
    const ctx = this._ensureContext();
    if (ctx && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (err) {
        console.warn('[AudioManager] AudioContext resume blocked:', err);
        return false;
      }
    }
    this._unlocked = true;
    this._syncGainFromState();

    const prefs = visitorState.getState().preferences;
    if (prefs.soundEnabled && prefs.musicEnabled && startBgmKey) {
      await this.playBgm(startBgmKey);
    }

    eventBus.emit('audio:unlocked', { unlocked: true, bgm: this._currentBgmKey });
    return true;
  }

  /**
   * Enable or disable sound from the header control (always inside user click gesture).
   */
  async toggleSound() {
    const prefs = visitorState.getState().preferences;
    const nextEnabled = !prefs.soundEnabled;
    visitorState.setSoundPreference({ soundChoiceMade: true, soundEnabled: nextEnabled });

    if (nextEnabled) {
      await this.unlockAndStart({ startBgmKey: this._currentBgmKey || 'carnival-ambience' });
      this.playSfx('ui-click');
    } else {
      this._pauseAllBgm(true);
    }
    return nextEnabled;
  }

  setVolume(val) {
    const clamped = Math.min(1, Math.max(0, Number(val)));
    visitorState.setSoundPreference({ volume: clamped });
    if (clamped > 0 && !visitorState.getState().preferences.soundEnabled) {
      visitorState.setSoundPreference({ soundEnabled: true });
    }
    this._syncGainFromState();
  }

  _getOrCreateBgmChannel(key) {
    if (this._bgmChannels.has(key)) return this._bgmChannels.get(key);
    const meta = this._manifest?.bgm?.[key];
    if (!meta || !meta.file) return null;

    const ctx = this._ensureContext();
    const el = new Audio(`./${meta.file}`);
    el.loop = meta.loop !== false;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';

    let source = null;
    let trackGain = null;
    const baseGain = typeof meta.gain === 'number' ? meta.gain : 1.0;

    if (ctx && this._bgmMasterGain) {
      source = ctx.createMediaElementSource(el);
      trackGain = ctx.createGain();
      trackGain.gain.value = 0.0001;
      source.connect(trackGain);
      trackGain.connect(this._bgmMasterGain);
    } else {
      el.volume = Math.min(1, baseGain * APP_CONFIG.audio.defaultBgmGain);
    }

    const channel = { key, el, source, trackGain, baseGain };
    this._bgmChannels.set(key, channel);
    return channel;
  }

  /**
   * Starts or smoothly crossfades to `key`.
   * If `key` is already playing, DOES NOT restart or interrupt playback!
   */
  async playBgm(key = 'carnival-ambience') {
    const prefs = visitorState.getState().preferences;
    if (!prefs.soundEnabled || !prefs.musicEnabled) {
      this._currentBgmKey = key;
      return false;
    }

    if (!this._unlocked) {
      this._currentBgmKey = key;
      return false;
    }

    const target = this._getOrCreateBgmChannel(key);
    if (!target) {
      console.warn(`[AudioManager] BGM key "${key}" not found in audio-manifest.json.`);
      return false;
    }

    // Already actively playing the exact same track -> preserve playback position!
    if (this._currentBgmKey === key && !target.el.paused) {
      return true;
    }

    const fadeSec = APP_CONFIG.audio.fadeDurationMs / 1000;
    const now = this._ctx ? this._ctx.currentTime : 0;

    // Fade out any other playing BGM channel smoothly
    for (const [otherKey, ch] of this._bgmChannels.entries()) {
      if (otherKey !== key && !ch.el.paused) {
        if (ch.trackGain && this._ctx) {
          ch.trackGain.gain.cancelScheduledValues(now);
          ch.trackGain.gain.setTargetAtTime(0.0001, now, fadeSec * 0.35);
          window.setTimeout(() => {
            if (this._currentBgmKey !== otherKey) ch.el.pause();
          }, APP_CONFIG.audio.fadeDurationMs + 150);
        } else {
          ch.el.pause();
        }
      }
    }

    this._currentBgmKey = key;
    try {
      await target.el.play();
      if (target.trackGain && this._ctx) {
        target.trackGain.gain.cancelScheduledValues(now);
        target.trackGain.gain.setValueAtTime(Math.max(0.0001, target.trackGain.gain.value), now);
        target.trackGain.gain.linearRampToValueAtTime(target.baseGain, now + fadeSec);
      }
      eventBus.emit('audio:bgm-playing', { key });
      return true;
    } catch (err) {
      console.warn(`[AudioManager] Playback prevented for BGM "${key}":`, err);
      eventBus.emit('audio:autoplay-blocked', { key });
      return false;
    }
  }

  _pauseAllBgm(fade = true) {
    const now = this._ctx ? this._ctx.currentTime : 0;
    for (const ch of this._bgmChannels.values()) {
      if (ch.el.paused) continue;
      if (fade && ch.trackGain && this._ctx) {
        ch.trackGain.gain.cancelScheduledValues(now);
        ch.trackGain.gain.setTargetAtTime(0.0001, now, 0.12);
        window.setTimeout(() => {
          if (!visitorState.getState().preferences.soundEnabled) ch.el.pause();
        }, 320);
      } else {
        ch.el.pause();
      }
    }
  }

  /**
   * Gently duck BGM briefly during dramatic reveals (tarot, fireworks, stamp unlock).
   */
  duckBgm(durationMs = 900, duckFactor = 0.55) {
    if (!this._ctx || !this._bgmMasterGain || !this.isSoundActive()) return;
    const now = this._ctx.currentTime;
    const base = APP_CONFIG.audio.defaultBgmGain;
    this._bgmMasterGain.gain.cancelScheduledValues(now);
    this._bgmMasterGain.gain.setTargetAtTime(base * duckFactor, now, 0.05);
    clearTimeout(this._duckTimer);
    this._duckTimer = window.setTimeout(() => {
      if (this._ctx && this._bgmMasterGain) {
        this._syncGainFromState();
      }
    }, durationMs);
  }

  async _loadSfxBuffer(key) {
    if (this._sfxBuffers.has(key)) return this._sfxBuffers.get(key);
    if (this._sfxLoading.has(key)) return this._sfxLoading.get(key);

    const meta = this._manifest?.sfx?.[key];
    if (!meta || !meta.file || !this._ctx) return null;

    const promise = fetch(`./${meta.file}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((buf) => this._ctx.decodeAudioData(buf))
      .then((decoded) => {
        this._sfxBuffers.set(key, decoded);
        this._sfxLoading.delete(key);
        return decoded;
      })
      .catch((err) => {
        console.warn(`[AudioManager] SFX "${key}" unavailable (${err.message})`);
        this._sfxLoading.delete(key);
        return null;
      });

    this._sfxLoading.set(key, promise);
    return promise;
  }

  /**
   * Play a named sound effect with anti-spam cooldown and concurrency cap.
   */
  async playSfx(key, { volume = 1.0, minIntervalMs = 55, duck = false } = {}) {
    const prefs = visitorState.getState().preferences;
    if (!this._unlocked || !prefs.soundEnabled || !prefs.effectsEnabled) return false;

    const nowMs = performance.now();
    const last = this._lastSfxPlayedAt.get(key) || 0;
    if (nowMs - last < minIntervalMs) return false;
    if (this._activeSfxCount >= APP_CONFIG.audio.maxConcurrentSfx) return false;

    const ctx = this._ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    this._lastSfxPlayedAt.set(key, nowMs);
    const buffer = await this._loadSfxBuffer(key);
    if (!buffer) return false;

    const meta = this._manifest?.sfx?.[key] || {};
    const calibrated = typeof meta.gain === 'number' ? meta.gain : 0.85;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gainNode = ctx.createGain();
    gainNode.gain.value = Math.min(1.6, Math.max(0.05, calibrated * volume));

    src.connect(gainNode);
    gainNode.connect(this._sfxMasterGain);

    this._activeSfxCount += 1;
    src.onended = () => {
      this._activeSfxCount = Math.max(0, this._activeSfxCount - 1);
      try {
        src.disconnect();
        gainNode.disconnect();
      } catch {
        // noop
      }
    };

    if (duck) this.duckBgm(850, 0.58);
    src.start(0);
    return true;
  }

  /**
   * Preload a small batch of UI SFX after sound is unlocked so clicks feel instant.
   */
  preloadSfx(keys = []) {
    if (!this._unlocked) return;
    keys.forEach((k) => this._loadSfxBuffer(k));
  }
}

export const audioManager = new AudioManager();
