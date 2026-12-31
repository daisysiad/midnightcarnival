/**
 * MIDNIGHT CARNIVAL - Stage 07 Special Attractions Dataset
 * - 5 Mystery Tickets (Golden, Silver, Star, Midnight, Unmarked)
 * - 4 Wishing Fountain Categories (For Myself, For Someone, New Year, World)
 * - 6 Hidden Secrets (each with distinct interaction & Sheet 37 visual props; zero mascot)
 */

export const MYSTERY_TICKETS = Object.freeze([
  {
    id: 'golden',
    title: 'Golden Mystery Ticket',
    shortLabel: 'Emas',
    assetId: 'mystery_ticket_golden',
    accent: '#D9A64E',
    sealedLine: 'Tiket berlapis emas dengan potongan sobekan di sisi kanan.',
    actionLabel: 'Buka Tiket Emas',
    rewardKind: 'tokens-blessing',
    tokenBonus: 3,
    revealTitle: 'Bonus 3 Koin Karnaval',
    revealMessage:
      'Di balik sobekannya ada tiga koin buat Prize Corner dan catatan singkat: semoga 2027 kasih cukup keberanian buat nyoba hal yang selama ini cuma kamu simpan di kepala.',
    revealFootnote: 'Bonus +3 Koin Karnaval ditambahkan saat pertama kali dibuka.',
  },
  {
    id: 'silver',
    title: 'Silver Mystery Ticket',
    shortLabel: 'Perak',
    assetId: 'mystery_ticket_silver',
    accent: '#C9D6E8',
    sealedLine: 'Tiket warna perak dengan bingkai tipis.',
    actionLabel: 'Buka Tiket Perak',
    rewardKind: 'silver-note',
    tokenBonus: 2,
    revealTitle: 'Catatan Tengah Malam',
    revealMessage:
      'Nggak semua yang kamu tunda di 2026 itu gagal. Sebagian memang baru cocok dikerjain pas ritme hidupmu lebih tenang di 2027 nanti.',
    revealFootnote: 'Bonus +2 Koin Karnaval dan catatan malam tersimpan di arsip tiketmu.',
  },
  {
    id: 'star',
    title: 'Star Mystery Ticket',
    shortLabel: 'Bintang',
    assetId: 'mystery_ticket_star',
    accent: '#55A9A4',
    sealedLine: 'Bertabur titik kecil berwarna biru langit dengan lubang bintang di sudut kanan.',
    actionLabel: 'Terawang ke Cahaya',
    rewardKind: 'star-grant',
    tokenBonus: 1,
    revealTitle: 'Koordinat Langit Tanpa Antre',
    revealMessage:
      'Saat diterawang ke lampu lentera, tertera satu koordinat dari katalog 365 bintang Celestial Hill yang langsung dicatat ke dalam koleksimu.',
    revealFootnote: 'Membuka satu bintang dari arsip The 365th Star secara otomatis.',
  },
  {
    id: 'midnight',
    title: 'Midnight Mystery Ticket',
    shortLabel: 'Tengah Malam',
    assetId: 'mystery_ticket_midnight',
    accent: '#8975B8',
    sealedLine: 'Tiket biru gelap bertinta emas yang baru jelas pas dibuka.',
    actionLabel: 'Buka Tiket Midnight',
    rewardKind: 'secret-clue',
    tokenBonus: 2,
    revealTitle: 'Petunjuk Ruang Tukang Jam',
    revealMessage:
      'Tinta tipis di bagian dalam berbunyi: "Jika jarum jam berhenti tepat di angka XII dan kunci kuningan diputar sekali lagi, pintu kecil di Sudut Rahasia akan berbunyi."',
    revealFootnote: 'Bonus +2 Koin Karnaval dan petunjuk menuju Sudut Rahasia.',
    linkTo: '/attraction/hidden-secrets',
    linkLabel: 'Buka Sudut Rahasia',
  },
  {
    id: 'unmarked',
    title: 'Unmarked Mystery Ticket',
    shortLabel: 'Tanpa Tanda',
    assetId: 'mystery_ticket_unmarked',
    accent: '#E77C83',
    sealedLine: 'Kertas krem polos tanpa cetakan apa pun di permukaannya.',
    actionLabel: 'Usap Permukaan Polos',
    rewardKind: 'personal-stamp',
    tokenBonus: 2,
    revealTitle: 'Tiket Atas Nama Pengunjung',
    revealMessage:
      'Begitu diusap, namamu sendiri muncul di atas kertas polos itu. Beberapa bagian terbaik dari tahun depan memang masih kosong biar kamu sendiri yang isi.',
    revealFootnote: 'Bonus +2 Koin Karnaval serta kartu ucapan personal.',
  },
]);

export const WISH_CATEGORIES = Object.freeze([
  {
    id: 'myself',
    label: 'Untuk Diriku',
    prompt: 'Satu hal baik yang ingin kamu jaga atau mulai untuk dirimu sendiri.',
    starHex: '#F1DCA8',
    cardAccent: '#D9A64E',
  },
  {
    id: 'someone',
    label: 'Untuk Seseorang',
    prompt: 'Harapan pribadi yang ingin kamu titipkan bagi seseorang yang penting bagimu.',
    starHex: '#F3A7AE',
    cardAccent: '#E77C83',
  },
  {
    id: 'new-year',
    label: 'Tahun Baru 2027',
    prompt: 'Suasana atau langkah yang ingin kamu temui sepanjang tahun 2027.',
    starHex: '#8AE3DC',
    cardAccent: '#55A9A4',
  },
  {
    id: 'world',
    label: 'Untuk Dunia',
    prompt: 'Kebaikan sederhana yang kamu harap lebih sering hadir di sekitar kita.',
    starHex: '#C5B6EB',
    cardAccent: '#8975B8',
  },
]);

export const HIDDEN_SECRETS = Object.freeze([
  {
    id: 'forgotten-ticket',
    number: '01',
    title: 'The Forgotten Ticket',
    locationHint: 'Terselip di bawah meja kayu Admission Office',
    mechanic: 'dust-key',
    accent: '#D9A64E',
    iconAssetId: 'secret_forgotten_ticket_03',
    props: {
      stub: 'secret_forgotten_ticket_01',
      ticket: 'secret_forgotten_ticket_02',
      key: 'secret_forgotten_ticket_03',
      stand: 'secret_forgotten_ticket_04',
    },
    teaser: 'Sebuah tiket lama berdiri di penyangga kuningan, tertutup lapisan debu malam dan terkunci pita beludru.',
    instruction: 'Usap tiket berdebu tiga kali, lalu putar kunci kuningan berpita untuk membuka isinya.',
    revealHeading: 'Tiket Edisi 1926',
    revealStory:
      'Di balik kertas krem yang hampir pudar tertulis nomor seri MC-000001 dengan catatan tinta tipis: "Karnaval ini dibuka kembali setiap kali ada seseorang yang masih sempat berhenti sejenak sebelum tengah malam."',
    rewardNote: 'Tercatat di jurnal rahasiamu bersama +2 Koin Karnaval.',
  },
  {
    id: 'clockmakers-room',
    number: '02',
    title: "The Clockmaker's Room",
    locationHint: 'Di balik pintu sempit menara jam Countdown Plaza',
    mechanic: 'clock-wind',
    accent: '#F1DCA8',
    iconAssetId: 'secret_clockmakers_room_02',
    props: {
      key: 'secret_clockmakers_room_01',
      watch: 'secret_clockmakers_room_02',
      face: 'secret_clockmakers_room_03',
      hands: 'secret_clockmakers_room_04',
      gearLarge: 'secret_clockmakers_room_05',
      gearCluster: 'secret_clockmakers_room_06',
    },
    teaser: 'Jarum jam saku di ruang kerja tukang jam berhenti pada pukul sebelas lebih lima puluh lima.',
    instruction: 'Majukan jarum jam hingga tepat pukul 12:00, lalu putar kunci pegasnya.',
    revealHeading: 'Detik Ekstra Tukang Jam',
    revealStory:
      'Saat roda gigi kuningan kembali bergerak, sebuah laci sempit berbunyi pelan. Isinya bukan perhiasan, hanya selembar jadwal tua: "Jangan tergesa-gesa menghitung mundur. Lima menit sebelum pergantian tahun selalu cukup untuk menarik napas."',
    rewardNote: 'Roda gigi kembali berputar. +2 Koin Karnaval dicatat.',
  },
  {
    id: 'starless-observatory',
    number: '03',
    title: 'The Starless Observatory',
    locationHint: 'Balkon belakang Celestial Hill yang lampunya padam',
    mechanic: 'compass-oculus',
    accent: '#55A9A4',
    iconAssetId: 'secret_starless_observatory_01',
    props: {
      telescope: 'secret_starless_observatory_01',
      chart: 'secret_starless_observatory_02',
      oculus: 'secret_starless_observatory_03',
      compass: 'secret_starless_observatory_04',
      crescent: 'secret_starless_observatory_05',
    },
    teaser: 'Cermin langit di sudut belakang observatorium tampak gelap sepenuhnya tanpa satu pun titik bintang.',
    instruction: 'Arahkan kompas kuningan tepat ke Utara, lalu nyalakan empat titik cahaya tersembunyi di dalam cermin gelap.',
    revealHeading: 'Langit di Balik Awan Tebal',
    revealStory:
      'Tepat ketika cermin oculus sejajar dengan arah utara, empat titik cahaya muncul membentuk garis bulan sabit tipis. Pengamat tua menulis di pinggir peta: "Malam yang tampak kosong biasanya hanya sedang menunggu matamu terbiasa dengan gelap."',
    rewardNote: 'Peta langit tersembunyi terbuka. +2 Koin Karnaval dicatat.',
  },
  {
    id: 'empty-carousel',
    number: '04',
    title: 'The Empty Carousel',
    locationHint: 'Ujung gelap Main Midway di samping loket terakhir',
    mechanic: 'music-crank',
    accent: '#E77C83',
    iconAssetId: 'secret_empty_carousel_02',
    props: {
      stub: 'secret_empty_carousel_01',
      horse: 'secret_empty_carousel_02',
      pole: 'secret_empty_carousel_03',
      lamp: 'secret_empty_carousel_04',
      crank: 'secret_empty_carousel_05',
    },
    teaser: 'Komidi putar kecil di ujung lorong tampak berhenti dan gelap, tapi pemutar kotak musik kuningan di sisinya masih bisa diputar.',
    instruction: 'Putar kotak musik empat kali berturut-turut untuk menyalakan lampu kanopi.',
    revealHeading: 'Putaran Terakhir Sebelum Subuh',
    revealStory:
      'Lampu gantung menyala kuning hangat dan kuda kayu tua mulai mengayun pelan. Di bawah pelananya terselip sobekan karcis bergambar bintang: "Kamu tidak pernah terlalu dewasa untuk menikmati satu putaran komidi putar yang pelan."',
    rewardNote: 'Lampu kanopi kembali menyala. +2 Koin Karnaval dicatat.',
  },
  {
    id: 'hidden-stash',
    number: '05',
    title: 'The Hidden Stash',
    locationHint: 'Kolong etalase belakang Wonder Arcade: Prize Corner',
    mechanic: 'three-latch',
    accent: '#C78EE0',
    iconAssetId: 'secret_hidden_stash_03',
    props: {
      coins: 'secret_hidden_stash_01',
      envelope: 'secret_hidden_stash_02',
      chest: 'secret_hidden_stash_03',
      ribbon: 'secret_hidden_stash_04',
      starBrooch: 'secret_hidden_stash_05',
      bracelet: 'secret_hidden_stash_06',
    },
    teaser: 'Sebuah peti kayu tua penuh ukiran tersimpan di belakang lemari kaca, diikat pita sutra dan disegel rapat.',
    instruction: 'Buka tiga pengait secara berurutan: lepas pita sutra, angkat bros bintang kuningan, lalu buka segel amplop.',
    revealHeading: 'Simpanan Kenangan Penjaga Etalase',
    revealStory:
      'Di dalam peti kayu tersimpan koin kuningan lama, gelang manik bintang, dan daftar barang hilang yang tidak pernah diambil pemiliknya selama puluhan tahun. Semuanya dirawat rapi sebagai kenangan malam pergantian tahun.',
    rewardNote: 'Peti kenangan terbuka. +2 Koin Karnaval dicatat.',
  },
  {
    id: 'last-midnight-letter',
    number: '06',
    title: 'The Last Midnight Letter',
    locationHint: 'Meja kecil di tepi alun-alun menjelang tengah malam',
    mechanic: 'wax-scroll',
    accent: '#D9A64E',
    iconAssetId: 'secret_last_midnight_letter_01',
    props: {
      waxEnvelope: 'secret_last_midnight_letter_01',
      pen: 'secret_last_midnight_letter_02',
      darkEnvelope: 'secret_last_midnight_letter_03',
      tassel: 'secret_last_midnight_letter_04',
      scroll: 'secret_last_midnight_letter_05',
      pendant: 'secret_last_midnight_letter_06',
    },
    teaser: 'Sepucuk amplop bersegel lilin merah tua tergeletak bersama pena kuningan di atas meja kayu.',
    instruction: 'Pecahkan segel lilin bulan sabit, lalu bentangkan gulungan surat di dalamnya.',
    revealHeading: 'A Little Letter from Midnight',
    revealStory:
      'Terima kasih sudah mampir malam ini. Jika sepanjang 2026 ada hari-hari yang terasa terlalu bising atau terlalu panjang, biarlah malam ini menjadi jeda singkat sebelum halaman 2027 dibuka. Bawa pulang apa yang hangat, tinggalkan sisanya di sini.',
    rewardNote: 'Surat tengah malam terbuka dan dapat diunduh sebagai kenangan PNG.',
    hasLetterDownload: true,
  },
]);

export function getMysteryTicketById(id) {
  return MYSTERY_TICKETS.find((t) => t.id === id) || null;
}

export function getWishCategoryById(id) {
  return WISH_CATEGORIES.find((c) => c.id === id) || WISH_CATEGORIES[0];
}

export function getHiddenSecretById(id) {
  return HIDDEN_SECRETS.find((s) => s.id === id) || null;
}
