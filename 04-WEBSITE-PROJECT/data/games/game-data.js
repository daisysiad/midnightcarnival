/**
 * MIDNIGHT CARNIVAL — Original Game Content Data
 * Indonesian riddles, curated puzzle families, and fortune wheel wedges.
 */

export const RIDDLE_POOL = [
  {
    q: 'Aku selalu menghitung maju dan mundur, punya jarum tapi tak pernah menjahit kain. Siapakah aku?',
    options: ['Menara Jam Plaza', 'Tenda Komidi Putar', 'Lentera Kertas'],
    answer: 0,
    replyOk: 'Tepat! Jarumnya berdetak menuju tengah malam WIB.',
    replyNo: 'Belum pas. Jawabannya Menara Jam Plaza.',
  },
  {
    q: 'Semakin gelap langit malam, semakin jelas aku terlihat bersama ribuan saudaraku. Aku tidak bisa digenggam, tapi bisa kau jadikan harapan.',
    options: ['Konfeti Kertas', 'Bintang di Langit', 'Topeng Karnaval'],
    answer: 1,
    replyOk: 'Benar sekali. Bintang paling jelas terlihat saat langit gelap.',
    replyNo: 'Hampir! Itu adalah Bintang di Langit.',
  },
  {
    q: 'Aku punya punggung bermotif emas dan wajah penuh cerita, tapi aku tak pernah bersuara sebelum kau membalikku.',
    options: ['Kartu Ramalan', 'Lonceng Kuningan', 'Koin Permainan'],
    answer: 0,
    replyOk: 'Cermat! Kartu baru bercerita setelah dibalik.',
    replyNo: 'Jawabannya adalah Kartu Ramalan.',
  },
  {
    q: 'Aku ringan seperti udara, berwarna cerah, dan satu sentuhan tajam saja cukup membuatku berbunyi keras lalu lenyap.',
    options: ['Lampion Kaca', 'Balon Karnaval', 'Pita Sutra'],
    answer: 1,
    replyOk: 'Dor! Balon karnaval memang paling mudah dikenali.',
    replyNo: 'Itu adalah Balon Karnaval.',
  },
  {
    q: 'Kuda-kudaku berlari melingkar sepanjang malam tanpa pernah merasa lelah dan tak pernah meninggalkan atapnya.',
    options: ['Komidi Putar', 'Kereta Tiket', 'Meja Dadu'],
    answer: 0,
    replyOk: 'Tepat. Kuda kayu Komidi Putar memang hanya berputar di tempatnya.',
    replyNo: 'Jawabannya adalah Komidi Putar.',
  },
  {
    q: 'Aku mekar tinggi di udara hanya beberapa detik, bersinar warna-warni di atas keramaian, lalu hilang menyisakan gema.',
    options: ['Bunga Mawar', 'Kembang Api', 'Cahaya Proyektor'],
    answer: 1,
    replyOk: 'Pas! Kembang api adalah penanda pergantian tahun.',
    replyNo: 'Yang mekar di langit tengah malam adalah Kembang Api.',
  },
  {
    q: 'Kau memberiku nama di gerbang masuk, aku punya nomor seri di pinggirku, dan tanpaku kau belum resmi jadi tamu malam ini.',
    options: ['Tiket Masuk', 'Teleskop Kuningan', 'Cangkir Permainan'],
    answer: 0,
    replyOk: 'Benar! Tiket Masuk pribadimu kuncinya.',
    replyNo: 'Jawabannya adalah Tiket Masuk.',
  },
  {
    q: 'Aku punya kaca bulat dan tiga kaki panjang. Aku tidak bisa berjalan, tapi aku bisa mendekatkan bulan yang sangat jauh.',
    options: ['Cermin Saku', 'Teleskop Observatorium', 'Bola Kristal'],
    answer: 1,
    replyOk: 'Betul! Teleskop di Celestial Hill mendekatkan langit malam.',
    replyNo: 'Itu adalah Teleskop Observatorium.',
  },
  {
    q: 'Aku berisi tinta dan halaman kosong di awal malam. Makin banyak tempat kau kunjungi, makin penuh aku oleh cap bergambar.',
    options: ['Carnival Passport', 'Amplop Rahasia', 'Peta Kertas'],
    answer: 0,
    replyOk: 'Tepat. Carnival Passport mencatat seluruh kunjunganmu.',
    replyNo: 'Jawabannya adalah Carnival Passport.',
  },
  {
    q: 'Airku selalu jatuh tanpa pernah terluka, memantulkan cahaya lentera, dan sering jadi tempat orang menitipkan doa.',
    options: ['Air Mancur Harapan', 'Panggung Utama', 'Tirai Beludru'],
    answer: 0,
    replyOk: 'Tepat sekali. Itu Air Mancur Harapan di tengah taman.',
    replyNo: 'Jawabannya adalah Air Mancur Harapan.',
  },
];

export const MISSING_PIECE_PUZZLES = [
  { intact: '25_memory_symbols_01', cut: 'tr', label: 'Bulan Sabit', decoys: ['25_memory_symbols_02', '25_memory_symbols_06', '25_memory_symbols_13'] },
  { intact: '25_memory_symbols_04', cut: 'br', label: 'Lentera Emas', decoys: ['25_memory_symbols_06', '25_memory_symbols_09', '25_memory_symbols_16'] },
  { intact: '25_memory_symbols_07', cut: 'tl', label: 'Mahkota Karnaval', decoys: ['25_memory_symbols_08', '25_memory_symbols_19', '25_memory_symbols_06'] },
  { intact: '25_memory_symbols_05', cut: 'bl', label: 'Kunci Antik', decoys: ['25_memory_symbols_14', '25_memory_symbols_04', '25_memory_symbols_13'] },
  { intact: '25_memory_symbols_16', cut: 'right', label: 'Kincir Ria', decoys: ['25_memory_symbols_13', '25_memory_symbols_15', '25_memory_symbols_23'] },
  { intact: '25_memory_symbols_19', cut: 'bottom', label: 'Kupu-Kupu Emas', decoys: ['25_memory_symbols_08', '25_memory_symbols_10', '25_memory_symbols_07'] },
];

export const ODD_ONE_OUT_ROUNDS = [
  { normal: '25_odd_one_out_01', odd: '25_odd_one_out_03', count: 5, hint: 'Perhatikan ukuran atau bentuk bintangnya.' },
  { normal: '25_odd_one_out_04', odd: '25_odd_one_out_06', count: 5, hint: 'Satu kelopak bunga berbeda arah atau warna.' },
  { normal: '25_odd_one_out_07', odd: '25_odd_one_out_09', count: 6, hint: 'Cermati kepala kunci antiknya.' },
  { normal: '25_odd_one_out_10', odd: '25_odd_one_out_12', count: 6, hint: 'Lihat warna ramuan di dalam botol.' },
  { normal: '26_colored_lights_01', odd: '26_colored_lights_02', count: 6, hint: 'Satu bohlam berwarna lain.' },
  { normal: '25_memory_symbols_01', odd: '25_memory_symbols_02', count: 6, hint: 'Ada satu simbol langit yang berbeda.' },
];

export const WHEEL_WEDGES = [
  { label: 'Bintang Emas', pts: 50, color: '#D9A64E', note: 'Kilau utama malam ini!' },
  { label: 'Koin Karnaval', pts: 25, color: '#641F38', note: 'Tambahan manis dari loket.' },
  { label: 'Lentera Hangat', pts: 30, color: '#55A9A4', note: 'Cahaya keberuntungan menyala.' },
  { label: 'Konfeti Malam', pts: 15, color: '#8975B8', note: 'Meriah dan penuh kejutan.' },
  { label: 'Tiket Bonus', pts: 40, color: '#E77C83', note: 'Beruntung sekali!' },
  { label: 'Bintang Jatuh', pts: 60, color: '#202A50', note: 'Hadiah tertinggi di roda!' },
  { label: 'Pita Kehormatan', pts: 20, color: '#A97B2E', note: 'Layak dipajang di paspor.' },
  { label: 'Lonceng Tengah Malam', pts: 35, color: '#7C2847', note: 'Dentang keberuntungan!' },
];
