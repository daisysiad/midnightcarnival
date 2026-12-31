/**
 * MIDNIGHT CARNIVAL - Shared Utility Helpers
 */

import { APP_CONFIG } from '../config.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateTicketId(name = '') {
  // Format: MC-[UNIQUE NUMBER] (e.g. MC-27A8K4) matching official admission ticket spec
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const initial = (name.trim().replace(/[^A-Za-z0-9]/g, '')[0] || 'M').toUpperCase();
  return `MC-27${initial}${suffix}`;
}

export function formatJakartaDateTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: APP_CONFIG.timezone,
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date) + ' WIB';
  } catch {
    return '31 Desember 2026 • WIB';
  }
}

export function getCountdownRemaining() {
  const targetMs = new Date(APP_CONFIG.countdownTargetISO).getTime();
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { isMidnightPassed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { isMidnightPassed: false, days, hours, minutes, seconds };
}

export function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function hasQueryFlag(flagName) {
  try {
    const search = new URLSearchParams(window.location.search);
    if (search.get(flagName) === '1' || search.get(flagName) === 'true') return true;
    const hashQuery = window.location.hash.split('?')[1];
    if (hashQuery) {
      const hParams = new URLSearchParams(hashQuery);
      if (hParams.get(flagName) === '1' || hParams.get(flagName) === 'true') return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
