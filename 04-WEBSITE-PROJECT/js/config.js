/**
 * MIDNIGHT CARNIVAL - Central Configuration
 * Static Vanilla ES Module architecture (zero frameworks, zero backend)
 */

export const APP_CONFIG = Object.freeze({
  name: 'MIDNIGHT CARNIVAL',
  tagline: 'Where the Night Becomes a Little More Magical.',
  eventEdition: 'New Year’s Eve 2026–2027',
  timezone: 'Asia/Jakarta',
  timezoneLabel: 'WIB',
  // January 1, 2027 00:00:00 Asia/Jakarta (UTC+07:00)
  countdownTargetISO: '2027-01-01T00:00:00+07:00',

  storageKey: 'midnightCarnival_v1',
  sessionKey: 'midnightCarnival_session_v1',
  schemaVersion: 1,

  nameMinLength: 1,
  nameMaxLength: 32,

  audio: {
    defaultVolume: 0.68,
    defaultBgmGain: 0.65,
    defaultSfxGain: 0.78,
    fadeDurationMs: 750,
    maxConcurrentSfx: 6,
  },

  stamps: Object.freeze([
    {
      id: 'first-arrival',
      title: 'First Arrival',
      labelId: 'Kedatangan Pertama',
      description: 'Mendaftarkan nama dan menerima Tiket Masuk resmi di Admission Office.',
      assetId: 'stamp_01_first_arrival',
    },
    {
      id: 'game-explorer',
      title: 'Game Explorer',
      labelId: 'Penjelajah Game Alley',
      description: 'Mencoba permainan di Main Midway: Game Alley.',
      assetId: 'stamp_02_game_explorer',
    },
    {
      id: 'fortune-seeker',
      title: 'Fortune Seeker',
      labelId: 'Pencari Ramalan',
      description: 'Membuka pembacaan di Fortune Square (Tarot, Oracle, atau Fortune Machines).',
      assetId: 'stamp_03_fortune_seeker',
    },
    {
      id: 'star-gazer',
      title: 'Star Gazer',
      labelId: 'Pengamat Bintang',
      description: 'Menemukan bintang di Celestial Hill: The 365th Star.',
      assetId: 'stamp_04_star_gazer',
    },
    {
      id: 'wish-maker',
      title: 'Wish Maker',
      labelId: 'Pembuat Harapan',
      description: 'Melepaskan harapan di Wishing Fountain.',
      assetId: 'stamp_05_wish_maker',
    },
    {
      id: 'mystery-hunter',
      title: 'Mystery Hunter',
      labelId: 'Pemburu Misteri',
      description: 'Menyingkap rahasia tersembunyi atau Mystery Ticket.',
      assetId: 'stamp_06_mystery_hunter',
    },
    {
      id: 'midnight-guest',
      title: 'Midnight Guest',
      labelId: 'Tamu Tengah Malam',
      description: 'Mengunjungi Grand Countdown Plaza untuk menyambut 2027.',
      assetId: 'stamp_07_midnight_guest',
    },
  ]),

  routes: Object.freeze({
    ENTRANCE: '/entrance',
    ADMISSION: '/admission',
    TICKET: '/ticket',
    MAP: '/map',
    DISTRICT: '/district/:id',
    ATTRACTION: '/attraction/:id',
    PASSPORT: '/passport',
  }),
});
