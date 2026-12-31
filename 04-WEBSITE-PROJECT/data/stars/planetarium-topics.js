/**
 * MIDNIGHT CARNIVAL — Planetarium Real Astronomy Dataset
 * STRICT SEPARATION: All entries here present real, verified astronomy facts in Indonesian,
 * completely distinct from the fictional carnival lore of the 365 Collectible Stars.
 */

export const PLANETARIUM_TOPICS = Object.freeze([
  {
    id: 'solar-system',
    title: 'Tata Surya Kita',
    subtitle: 'Delapan planet mengorbit satu bintang katai kuning bernama Matahari',
    intro:
      'Tata Surya terbentuk sekitar 4,6 miliar tahun lalu dari awan gas dan debu antarbintang. Matahari menyimpan sekitar 99,86% dari seluruh massa Tata Surya, mengikat delapan planet, ratusan bulan, asteroid, dan komet melalui gravitasi.',
    type: 'solar-system',
    planets: [
      {
        id: 'mercury',
        name: 'Merkurius',
        kind: 'Planet Kebumian',
        color: '#B8ABA0',
        sizePx: 22,
        distanceAu: '0,39 SA (57,9 juta km)',
        orbitPeriod: '88 hari Bumi',
        moons: '0 bulan',
        fact: 'Planet terkecil dan terdekat dengan Matahari. Karena hampir tidak memiliki atmosfer tebal untuk menahan panas, suhu permukaannya berubah ekstrem dari sekitar 430 °C di siang hari hingga −180 °C di malam hari.',
      },
      {
        id: 'venus',
        name: 'Venus',
        kind: 'Planet Kebumian',
        color: '#E6C287',
        sizePx: 30,
        distanceAu: '0,72 SA (108,2 juta km)',
        orbitPeriod: '225 hari Bumi',
        moons: '0 bulan',
        fact: 'Planet terpanas di Tata Surya (~465 °C) akibat efek rumah kaca ekstrem dari atmosfer karbon dioksida yang sangat pekat. Venus juga berotasi searah jarum jam (retrograd), kebalikan dari sebagian besar planet lain.',
      },
      {
        id: 'earth',
        name: 'Bumi',
        kind: 'Planet Kebumian',
        color: '#55A9A4',
        sizePx: 32,
        distanceAu: '1,00 SA (149,6 juta km)',
        orbitPeriod: '365,25 hari',
        moons: '1 bulan (Bulan)',
        fact: 'Satu-satunya dunia yang diketahui memiliki air cair stabil di permukaannya dan menopang kehidupan. Kemiringan sumbu rotasinya (23,44°) menghasilkan pergantian musim di belahan bumi utara dan selatan.',
      },
      {
        id: 'mars',
        name: 'Mars',
        kind: 'Planet Kebumian',
        color: '#D46D5B',
        sizePx: 26,
        distanceAu: '1,52 SA (227,9 juta km)',
        orbitPeriod: '687 hari Bumi',
        moons: '2 bulan (Phobos & Deimos)',
        fact: 'Warna merah-karat Mars berasal dari oksida besi di permukaan debunya. Mars memiliki gunung berapi terbesar yang diketahui di Tata Surya, Olympus Mons, setinggi sekitar 21,9 km.',
      },
      {
        id: 'jupiter',
        name: 'Jupiter',
        kind: 'Raksasa Gas',
        color: '#D9A66E',
        sizePx: 54,
        distanceAu: '5,20 SA (778,5 juta km)',
        orbitPeriod: '11,86 tahun Bumi',
        moons: '95 bulan terkonfirmasi',
        fact: 'Planet terbesar di Tata Surya. Massanya lebih dari dua kali gabungan seluruh planet lain, dan Bintik Merah Raksasa di atmosfernya adalah badai antisiklon yang telah diamati selama ratusan tahun.',
      },
      {
        id: 'saturn',
        name: 'Saturnus',
        kind: 'Raksasa Gas',
        color: '#E7CFA0',
        sizePx: 46,
        ring: true,
        distanceAu: '9,58 SA (1,43 miliar km)',
        orbitPeriod: '29,45 tahun Bumi',
        moons: '146 bulan terkonfirmasi',
        fact: 'Terkenal dengan sistem cincin luasnya yang tersusun dari miliaran potongan es dan batuan. Massa jenis rata-rata Saturnus (~0,687 g/cm³) lebih rendah daripada air cair.',
      },
      {
        id: 'uranus',
        name: 'Uranus',
        kind: 'Raksasa Es',
        color: '#88C8CC',
        sizePx: 38,
        distanceAu: '19,2 SA (2,87 miliar km)',
        orbitPeriod: '84 tahun Bumi',
        moons: '28 bulan terkonfirmasi',
        fact: 'Sumbu rotasi Uranus miring ekstrem sekitar 97,8°, sehingga planet ini seolah berguling menyamping saat mengorbit Matahari. Gas metana di atmosfer atasnya menyerap cahaya merah dan memantulkan rona biru-kehijauan.',
      },
      {
        id: 'neptune',
        name: 'Neptunus',
        kind: 'Raksasa Es',
        color: '#5B76C2',
        sizePx: 37,
        distanceAu: '30,1 SA (4,50 miliar km)',
        orbitPeriod: '164,8 tahun Bumi',
        moons: '16 bulan terkonfirmasi',
        fact: 'Planet pertama yang ditemukan melalui perhitungan matematika sebelum terlihat di teleskop (1846). Neptunus memiliki angin tercepat di Tata Surya yang dapat melampaui 2.000 km/jam.',
      },
    ],
  },

  {
    id: 'moon-phases',
    title: 'Fase-Fase Bulan',
    subtitle: 'Bagaimana sudut cahaya Matahari mengubah wujud Bulan dari Bumi',
    intro:
      'Bulan tidak memancarkan cahayanya sendiri, sebab permukaannya memantulkan sinar Matahari. Saat Bulan mengorbit Bumi dalam siklus sinodis rata-rata 29,53 hari, bagian terang yang menghadap Bumi berubah secara teratur melalui delapan fase utama.',
    type: 'moon-phases',
    phases: [
      { id: 0, day: 'Hari ke-0', name: 'Bulan Baru', lit: '0%', desc: 'Bulan berada di antara Bumi dan Matahari sehingga sisi terangnya membelakangi Bumi. Fase ini adalah satu-satunya waktu gerhana matahari dapat terjadi.' },
      { id: 1, day: 'Hari ke-4', name: 'Sabit Awal', lit: '~22%', desc: 'Sebagian kecil sisi kanan (belahan utara) atau bagian atas-barat (dari ekuator Indonesia) mulai tampak berkilau tipis tepat setelah Matahari terbenam.' },
      { id: 2, day: 'Hari ke-7', name: 'Kuartal Pertama', lit: '50%', desc: 'Separuh piringan Bulan tampak terang di langit sore hingga tengah malam karena posisi Bumi, Bulan, dan Matahari membentuk sudut 90°.' },
      { id: 3, day: 'Hari ke-11', name: 'Cembung Awal', lit: '~78%', desc: 'Lebih dari separuh permukaan Bulan terlihat terang dan makin membesar menuju purnama setiap malam.' },
      { id: 4, day: 'Hari ke-15', name: 'Bulan Purnama', lit: '100%', desc: 'Bumi berada di antara Matahari dan Bulan sehingga seluruh sisi dekat Bulan terkena cahaya Matahari langsung. Gerhana bulan hanya mungkin terjadi pada fase ini.' },
      { id: 5, day: 'Hari ke-19', name: 'Cembung Akhir', lit: '~78%', desc: 'Setelah purnama, bagian terang Bulan mulai menyusut perlahan dan Bulan terbit lebih larut di malam hari.' },
      { id: 6, day: 'Hari ke-22', name: 'Kuartal Akhir', lit: '50%', desc: 'Separuh piringan yang berlawanan tampak terang dan sering terlihat jelas di langit pagi setelah fajar.' },
      { id: 7, day: 'Hari ke-26', name: 'Sabit Akhir', lit: '~20%', desc: 'Sabit tipis tampak di langit timur menjelang Matahari terbit sebelum kembali memasuki fase Bulan Baru.' },
    ],
  },

  {
    id: 'real-constellations',
    title: 'Rasi Bintang Nyata (88 IAU)',
    subtitle: 'Peta resmi langit malam yang dapat diamati dari Indonesia',
    intro:
      'Berbeda dari 8 rasi fiksi karnaval di Constellation Room, astronomi modern menetapkan tepat 88 rasi bintang resmi menurut International Astronomical Union (IAU). Posisi Indonesia di sekitar garis khatulistiwa memberi keuntungan istimewa: pengamat dapat melihat hampir seluruh rasi langit utara sekaligus langit selatan sepanjang tahun.',
    type: 'articles',
    items: [
      {
        heading: 'Orion (Waluku / Pemburu)',
        meta: 'Terlihat jelas Desember–Maret di langit Indonesia',
        body: 'Salah satu rasi paling mudah dikenali pada malam Tahun Baru. Tiga bintang sejajar di tengahnya (Alnitak, Alnilam, dan Mintaka) membentuk Sabuk Orion, diapit bintang raksasa merah Betelgeuse serta bintang biru-putih superterang Rigel.',
      },
      {
        heading: 'Crux (Salib Selatan / Gubuk Penceng)',
        meta: 'Rasi terkecil dari 88 rasi IAU · Penunjuk arah selatan',
        body: 'Meskipun luas sudutnya paling kecil, Crux sangat menonjol di langit selatan Indonesia. Garis panjangnya membantu pelaut tradisional Nusantara menentukan arah selatan geografis.',
      },
      {
        heading: 'Scorpius (Kalajengking)',
        meta: 'Dominan Juni–September di langit malam',
        body: 'Rasi selatan yang bentuk ekor melengkungnya benar-benar menyerupai kalajengking. Bintang utamanya, Antares, adalah bintang superraksasa merah berjarak sekitar 550 tahun cahaya dari Bumi.',
      },
      {
        heading: 'Apa Itu Rasi Secara Fisika?',
        meta: 'Perspektif 2D dari jarak 3D yang sangat berbeda',
        body: 'Bintang-bintang dalam satu rasi sebenarnya jarang saling berdekatan di ruang angkasa. Mereka tampak berpola hanya dari sudut pandang Bumi; satu bintang bisa berjarak puluhan tahun cahaya sementara tetangganya berjarak ribuan tahun cahaya.',
      },
    ],
  },

  {
    id: 'eclipses',
    title: 'Gerhana Matahari & Gerhana Bulan',
    subtitle: 'Mengapa bayangan kosmik tidak terjadi setiap bulan?',
    intro:
      'Orbit Bulan mengelilingi Bumi miring sekitar 5,1° terhadap bidang orbit Bumi mengelilingi Matahari (ekliptika). Karena itu, pada kebanyakan Bulan Baru dan Purnama, bayangan Bulan atau Bumi meleset sedikit di atas atau di bawah. Gerhana hanya terjadi ketika fase tersebut bertepatan dengan simpul orbit (nodes).',
    type: 'eclipses',
    modes: [
      {
        id: 'solar',
        title: 'Gerhana Matahari (Matahari – Bulan – Bumi)',
        summary: 'Terjadi saat fase Bulan Baru ketika Bulan melintas tepat di depan Matahari dan menjatuhkan bayangan umbra (inti gelap) atau penumbra ke sebagian kecil permukaan Bumi.',
        types: 'Gerhana Matahari Total, Cincin (Annular), Sebagian, dan Hibrida.',
        safety: 'Peringatan Sains: Jangan pernah menatap gerhana matahari secara langsung tanpa kacamata gerhana bersertifikasi ISO 12312-2 karena radiasi inframerah dan ultraviolet dapat merusak retina permanen.',
      },
      {
        id: 'lunar',
        title: 'Gerhana Bulan (Matahari – Bumi – Bulan)',
        summary: 'Terjadi saat fase Bulan Purnama ketika Bumi menghalangi sinar Matahari langsung menuju Bulan. Saat totalitas, Bulan tampak merah tembaga karena atmosfer Bumi membiaskan cahaya merah ke dalam bayangan umbra (hamburan Rayleigh).',
        types: 'Gerhana Bulan Total, Sebagian, dan Penumbra.',
        safety: 'Aman diamati langsung dengan mata telanjang, binokular, atau teleskop dari seluruh sisi Bumi yang sedang mengalami malam.',
      },
    ],
  },

  {
    id: 'meteor-showers',
    title: 'Hujan Meteor Tahunan',
    subtitle: 'Debu komet dan asteroid yang berpijar saat menembus atmosfer Bumi',
    intro:
      'Istilah “bintang jatuh” sebenarnya merujuk pada meteor: butiran debu atau batuan kecil (meteoroid) yang melesat masuk ke atmosfer Bumi dengan kecepatan 11–72 km/detik, memanaskan udara di depannya hingga berpijar terang pada ketinggian ~80–120 km.',
    type: 'articles',
    items: [
      {
        heading: 'Quadrantids (Puncak 3–4 Januari)',
        meta: 'Induk: Asteroid 2003 EH1 · Tepat di awal Tahun Baru!',
        body: 'Hujan meteor pembuka tahun dengan puncak singkat namun tajam. Berasal dari puing objek 2003 EH1 yang diduga sisa komet punah, paling baik diamati menjelang fajar di langit utara-timur laut.',
      },
      {
        heading: 'Perseids (Puncak 12–13 Agustus)',
        meta: 'Induk: Komet 109P/Swift–Tuttle · Hingga 60–100 meteor/jam di langit gelap',
        body: 'Salah satu hujan meteor paling populer karena meteornya melaju cepat (~59 km/detik) dan sering meninggalkan jejak cahaya terang sesaat.',
      },
      {
        heading: 'Orionids (Puncak 21–22 Oktober)',
        meta: 'Induk: Komet 1P/Halley',
        body: 'Terjadi setiap kali Bumi melintasi aliran debu yang ditinggalkan Komet Halley. Titik radiannya berada di dekat rasi Orion.',
      },
      {
        heading: 'Geminids (Puncak 13–14 Desember)',
        meta: 'Induk: Asteroid 3200 Phaethon · Hujan meteor terkuat setiap tahun',
        body: 'Unik karena berasal dari asteroid berbatu 3200 Phaethon, bukan komet es biasa. Di langit Indonesia yang gelap tanpa polusi cahaya, Geminids dapat menampilkan puluhan hingga lebih dari 100 meteor per jam.',
      },
    ],
  },

  {
    id: 'celestial-bodies',
    title: 'Bintang, Planet, dan Satelit',
    subtitle: 'Membedakan sumber cahaya sejati dan pengembara di langit malam',
    intro:
      'Di langit malam yang cerah, bintang dan planet sama-sama tampak seperti titik cahaya. Namun sifat fisika keduanya sangat berbeda, dan kamu bahkan bisa membedakannya langsung dengan mata telanjang.',
    type: 'articles',
    items: [
      {
        heading: 'Bintang: Tungku Fusi Nuklir',
        meta: 'Memancarkan cahaya & energi sendiri',
        body: 'Bintang adalah bola plasma raksasa (terutama hidrogen dan helium) yang menghasilkan cahaya melalui reaksi fusi nuklir di intinya. Warnanya menunjukkan suhu permukaan: biru paling panas (>10.000 K), kuning seperti Matahari (~5.800 K), hingga merah lebih dingin (~3.000 K).',
      },
      {
        heading: 'Planet: Memantulkan Sinar Bintang Induk',
        meta: 'Mengorbit bintang & membersihkan jalur orbitnya',
        body: 'Planet tidak menghasilkan fusi nuklir seperti bintang; kita melihat planet karena permukaannya atau atmosfernya memantulkan cahaya Matahari. Kata “planet” berasal dari bahasa Yunani planētēs yang berarti “pengembara”.',
      },
      {
        heading: 'Satelit Alami & Satelit Buatan',
        meta: 'Mengorbit planet, bukan langsung mengorbit Matahari',
        body: 'Bulan, Europa, dan Titan adalah satelit alami. Sementara Stasiun Luar Angkasa Internasional (ISS) dan satelit cuaca/komunikasi adalah satelit buatan manusia yang sering terlihat melintas perlahan sebagai titik terang stabil di langit senja.',
      },
      {
        heading: 'Mengapa Bintang Berkelip Sedangkan Planet Lebih Stabil?',
        meta: 'Efek turbulensi atmosfer Bumi (Scintillation)',
        body: 'Karena bintang sangat jauh, cahayanya tiba di Bumi sebagai titik geometris sangat sempit yang mudah dibelokkan lapisan udara bergerak. Planet jauh lebih dekat sehingga memiliki cakram sudut sedikit lebih lebar. Cahayanya merata-ratakan turbulensi udara dan tampak lebih tenang.',
      },
    ],
  },
]);
