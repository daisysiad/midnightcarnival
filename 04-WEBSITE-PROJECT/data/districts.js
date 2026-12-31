/**
 * MIDNIGHT CARNIVAL — Districts & Special Destinations Catalog
 * Each destination carries its own voice, concise Indonesian microcopy, and
 * distinct layout composition (zero generic template repetition).
 */

export const DISTRICTS = {
  'main-midway': {
    id: 'main-midway',
    layout: 'playbill',
    title: 'Main Midway',
    subtitle: 'Game Alley',
    accent: '#E77C83',
    exteriorSceneId: 'scene_07_main_midway_building',
    interiorSceneId: 'scene_08_game_alley_interior',
    voiceNote:
      'Bel loket terus berbunyi dari balik tenda bergaris. Ada 26 permainan arkade di sini, dan stempel Game Explorer langsung masuk ke paspormu sejak percobaan pertama.',
    stageNote: '26 permainan arkade aktif di sepanjang lorong Main Midway.',
    program: [
      { section: 'Lempar & Ketangkasan', count: '7 permainan', items: 'Catch the Falling Stars · Ring Toss · Balloon Pop · Shooting Stars · Whack-a-Mole · Bottle Knockdown · Lucky Claw' },
      { section: 'Ingatan & Teka-Teki', count: '7 permainan', items: 'Memory Match · Guess the Mystery Box · The Missing Piece · Odd One Out · Star Sequence · The Riddle Tent · Hidden Objects' },
      { section: 'Peluang & Pilihan', count: '6 permainan', items: 'Lucky Number · Wheel of Fortune · Mystery Card Draw · The Dice House · Pick a Door · Shell Game' },
      { section: 'Refleks & Waktu', count: '6 permainan', items: 'Quick Click · Color Rush · Don’t Blink · Stop the Clock · Follow the Lights · Star Collector' },
    ],
  },

  'fortune-square': {
    id: 'fortune-square',
    layout: 'parlour',
    title: 'Fortune Square',
    subtitle: 'Fortune Booth',
    accent: '#8975B8',
    exteriorSceneId: 'scene_09_fortune_square_building',
    interiorSceneId: 'scene_21_reeveina_tarot_reader_scene',
    voiceNote:
      '“Silakan duduk, {name}. Malam masih panjang. Mau membuka kartu tarot, mengambil pesan Oracle, atau menarik tuas mesin ramalan?” (Reeveina Yemimavé)',
    stageNote: 'Tarot 78 kartu, Oracle Corner, dan 14 Fortune Machines aktif.',
    booths: [
      { name: 'The Tarot Parlour', detail: '78 kartu tarot berbasis teks bersama Reeveina Yemimavé dalam 4 susunan kartu: 1, 3, 5-Cross, dan 7-Horseshoe.' },
      { name: 'The Oracle Corner', detail: 'Satu kartu Oracle tersendiri dengan ilustrasi punggung dan bingkai khusus.' },
      { name: 'The Fortune Machines', detail: '14 mesin mekanik berbeda: dari Your 2027 Energy, Letter from 2027, hingga Door You Should Open.' },
    ],
  },

  'wonder-arcade': {
    id: 'wonder-arcade',
    layout: 'cabinet',
    title: 'Wonder Arcade',
    subtitle: 'Prize Corner',
    accent: '#55A9A4',
    exteriorSceneId: 'scene_13_prize_corner_building',
    interiorSceneId: 'scene_14_prize_corner_interior',
    voiceNote:
      'Rak kaca di Prize Corner memajang lencana, pita, koin koleksi, dan kenangan kunjungan. Semuanya terbuka dari kunjunganmu, bukan lewat pembelian.',
    stageNote: 'Etalase koleksi, gelar pengunjung, dan brankas kenangan pribadi aktif.',
    shelves: [
      { label: 'Rak I · Carnival Collectibles', items: 'Lencana, medali, pita, 7 stempel paspor, dan 5 Mystery Ticket.' },
      { label: 'Rak II · Digital Souvenirs', items: 'Carnival Admission Ticket, Carnival Passport, dan My Midnight Carnival Record.' },
      { label: 'Rak III · Mystery Collection', items: 'Memorabilia kejutan yang terbuka dari penjelajahan rahasia.' },
    ],
  },

  'celestial-hill': {
    id: 'celestial-hill',
    layout: 'observatory',
    title: 'Celestial Hill',
    subtitle: 'The 365th Star & Observatory',
    accent: '#D9A64E',
    exteriorSceneId: 'scene_15_celestial_hill_building',
    interiorSceneId: 'scene_16_celestial_observatory_interior',
    emblemAssetId: 'star_365th_master',
    voiceNote:
      'Dari puncak bukit, kubah observatorium mencatat 365 bintang fiksi koleksi karnaval. Ruang Planetarium berada di sayap terpisah khusus membahas astronomi nyata.',
    stageNote: 'Katalog 365 bintang, 8 rasi, dan Planetarium aktif.',
    wings: [
      { label: 'Arsip 365 Bintang (001–365)', detail: 'Star Finder · Random Discovery · Personal Discovery · Choose Your Number · Star Archive · Cosmic Message.' },
      { label: 'Ruang Rasi & Harapan Langit', detail: 'Constellation Room (8 rasi karnaval) · Hidden Constellation · Shooting Star Wish.' },
      { label: 'Planetarium (Astronomi Nyata)', detail: 'Tata Surya · Fase Bulan · Rasi Bintang · Gerhana · Hujan Meteor · Bintang, Planet & Satelit.' },
    ],
  },

  'wishing-fountain': {
    id: 'wishing-fountain',
    layout: 'fountain',
    title: 'Wishing Fountain',
    subtitle: 'Air Mancur Harapan',
    accent: '#55A9A4',
    exteriorSceneId: 'scene_36_wishing_fountain_illustration',
    interiorSceneId: null,
    voiceNote:
      'Air mancur di tengah taman cukup tenang untuk satu harapan jujur sebelum 2026 berakhir. Semua harapan hanya tersimpan di perangkatmu sendiri.',
    stageNote: 'Formulir harapan lokal, animasi bintang melayang, dan Kartu Harapan PNG aktif.',
  },

  'grand-countdown': {
    id: 'grand-countdown',
    layout: 'plaza',
    title: 'Grand Countdown Plaza',
    subtitle: 'Menuju 1 Januari 2027 · 00:00 WIB',
    accent: '#F1DCA8',
    exteriorSceneId: 'scene_17_grand_countdown_plaza',
    interiorSceneId: 'scene_38_midnight_fireworks_celebration',
    voiceNote:
      'Menara jam di alun-alun utama menghitung detik menuju tengah malam Asia/Jakarta (WIB).',
    stageNote: 'Hitung mundur WIB langsung, perayaan kembang api 2027, dan mode putar ulang aktif.',
    showLiveCountdownPreview: true,
  },
};
