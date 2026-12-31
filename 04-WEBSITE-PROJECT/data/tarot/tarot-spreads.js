/**
 * MIDNIGHT CARNIVAL — Tarot Spread Definitions (All 4 Required Spreads)
 */

export const TAROT_SPREADS = Object.freeze([
  {
    id: 'single-card',
    title: 'Single Card',
    subtitleId: '',
    count: 1,
    description: 'Satu tarikan langsung untuk menangkap nada utama yang menyertaimu melangkah ke 2027.',
    positions: [
      { index: 0, title: 'Pesan Utama', meaning: 'Energi paling jernih yang patut kamu perhatikan saat ini.' },
    ],
  },
  {
    id: 'three-card',
    title: 'Three-Card Spread',
    subtitleId: '',
    count: 3,
    description: 'Melihat benang merah dari penutup 2026, pijakanmu hari ini, hingga pintu awal 2027.',
    positions: [
      { index: 0, title: 'Yang Kau Tinggalkan', meaning: 'Pelajaran dan gema dari babak yang baru saja selesai.' },
      { index: 1, title: 'Pijakan Saat Ini', meaning: 'Suasana hati dan kekuatan yang sedang berada di tanganmu.' },
      { index: 2, title: 'Langkah Awal 2027', meaning: 'Arah baru yang mulai terbuka di depan mata.' },
    ],
  },
  {
    id: 'five-card-cross',
    title: 'Five-Card Cross',
    subtitleId: '',
    count: 5,
    description: 'Susunan silang klasik untuk membaca inti pertanyaan beserta tantangan yang mengiringinya.',
    positions: [
      { index: 0, title: 'Inti Situasi', meaning: 'Jantung dari apa yang sedang kamu rasakan atau hadapi.' },
      { index: 1, title: 'Tantangan Halus', meaning: 'Gesekan kecil atau kebiasaan yang perlu disadari.' },
      { index: 2, title: 'Akar Kekuatan', meaning: 'Modal batin yang sudah lama tumbuh dalam dirimu.' },
      { index: 3, title: 'Cahaya Pendukung', meaning: 'Bantuan tak terduga atau sudut pandang yang menenangkan.' },
      { index: 4, title: 'Arah Terbuka', meaning: 'Ke mana langkahmu paling mungkin bermuara di tahun baru.' },
    ],
  },
  {
    id: 'seven-card-horseshoe',
    title: 'Seven-Card Horseshoe',
    subtitleId: '',
    count: 7,
    description: 'Susunan tujuh kartu berbentuk lengkungan tapal kuda dari masa lalu hingga petunjuk akhir tahun baru.',
    positions: [
      { index: 0, title: 'Jejak Lalu', meaning: 'Peristiwa yang membentuk caramu memandang hari ini.' },
      { index: 1, title: 'Keadaan Kini', meaning: 'Posisi emosional dan ritme harianmu sekarang.' },
      { index: 2, title: 'Pengaruh Tersembunyi', meaning: 'Hal kecil di balik layar yang sedang bekerja tanpa banyak terlihat.' },
      { index: 3, title: 'Batu Ujian', meaning: 'Hambatan yang melatih ketenangan dan kebijaksanaanmu.' },
      { index: 4, title: 'Lingkungan Sekitar', meaning: 'Orang-orang atau suasana yang memantulkan energimu.' },
      { index: 5, title: 'Saran Reeveina', meaning: 'Sikap paling selaras untuk menjaga langkahmu tetap ringan.' },
      { index: 6, title: 'Cakrawala 2027', meaning: 'Potensi cerita yang siap tumbuh sepanjang tahun baru.' },
    ],
  },
]);

export function getSpreadById(id) {
  return TAROT_SPREADS.find((s) => s.id === id) || TAROT_SPREADS[0];
}
