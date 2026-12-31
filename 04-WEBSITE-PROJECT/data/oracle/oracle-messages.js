/**
 * MIDNIGHT CARNIVAL - Oracle Corner Dataset (48 Modern Oracle Cards across 6 Categories)
 * Completely independent from the 78-card Tarot Parlour deck.
 * Iconic Oracle card titles paired with casual, grounded Indonesian messages and reflections.
 */

export const ORACLE_CATEGORIES = Object.freeze([
  { id: 'awal-baru', title: 'New Chapter', ornament: 'orn_shooting_star' },
  { id: 'ketenangan', title: 'Slow Down', ornament: 'orn_crescent_filigree' },
  { id: 'kehangatan', title: 'Love & People', ornament: 'orn_single_blossom' },
  { id: 'karya', title: 'Work & Craft', ornament: 'orn_antique_key' },
  { id: 'keajaiban', title: 'Little Signs', ornament: 'orn_vintage_lantern' },
  { id: 'cakrawala', title: '2027 Ahead', ornament: 'orn_vintage_compass' },
]);

export const ORACLE_MESSAGES = Object.freeze([
  // 1. New Chapter (8)
  { id: 'ora-01', category: 'awal-baru', title: 'Start Quietly', message: 'Nggak semua hal baru harus diumumin dulu. Mulai aja pelan-pelan dari satu langkah kecil yang bikin kamu nyaman.', reflection: 'Hal kecil apa yang sebenarnya udah siap kamu mulai di minggu pertama Januari?' },
  { id: 'ora-02', category: 'awal-baru', title: 'No Permission Needed', message: 'Kamu nggak perlu nunggu semua orang setuju baru berani ganti arah. Keputusan soal hidupmu tetap ada di tanganmu.', reflection: 'Percaya aja sama pilihanmu sendiri buat satu hal yang sempat kamu tunda.' },
  { id: 'ora-03', category: 'awal-baru', title: 'Be a Beginner', message: 'Canggung di hari pertama itu wajar banget. Semua orang yang sekarang jago juga pernah kelihatan bingung waktu baru mulai.', reflection: 'Izinin dirimu nyoba satu hal baru di 2027 tanpa langsung nuntut hasil bagus.' },
  { id: 'ora-04', category: 'awal-baru', title: 'Side Door', message: 'Kalau jalan utama lagi buntu, coba lihat ke samping. Sering kali opsi yang nggak masuk rencana awal malah jauh lebih pas.', reflection: 'Buka mata buat peluang kecil yang awalnya nggak ada di daftar rencanamu.' },
  { id: 'ora-05', category: 'awal-baru', title: 'Start Before Ready', message: 'Perasaan siap 100% itu hampir nggak pernah datang. Biasanya pede baru muncul justru setelah kamu udah mulai jalan.', reflection: 'Luangin 10 menit aja buat mulai sesuatu yang selama ini kerasa terlalu gede.' },
  { id: 'ora-06', category: 'awal-baru', title: 'Clean Page', message: 'Tahun baru nggak bikin kamu jadi orang lain, tapi kasih ruang bersih buat nulis ulang kebiasaan yang lebih enak dijalanin.', reflection: 'Satu kebiasaan capek apa yang mau kamu tinggalin di 2026?' },
  { id: 'ora-07', category: 'awal-baru', title: 'New Territory', message: 'Sesuatu yang hari ini kerasa asing bisa jadi malah jadi tempat ternyamanmu enam bulan lagi.', reflection: 'Coba hadapi satu perubahan kecil pakai rasa penasaran, bukan langsung panik.' },
  { id: 'ora-08', category: 'awal-baru', title: 'Next Step Only', message: 'Kamu nggak harus lihat ujung jalan sekarang juga. Cukup tahu satu atau dua langkah terdekat dulu.', reflection: 'Fokus aja ke hal terdekat yang beneran bisa kamu atur hari ini.' },

  // 2. Slow Down (8)
  { id: 'ora-09', category: 'ketenangan', title: 'Take a Breather', message: 'Berhenti sebentar bukan berarti kamu ketinggalan. HP aja butuh di-charge, apalagi kamu.', reflection: 'Kosongin satu sore di awal tahun tanpa agenda atau target apa-apa.' },
  { id: 'ora-10', category: 'ketenangan', title: 'Unclench', message: 'Coba cek bahumu sekarang, lagi tegang kan? Minum air dulu, tarik napas pelan, nggak semuanya harus beres malam ini.', reflection: 'Lepasin satu hal yang lagi bikin kepalamu penuh sebelum tidur.' },
  { id: 'ora-11', category: 'ketenangan', title: 'Own Your Pace', message: 'Timeline orang lain bukan patokan hidupmu. Jalan pelan tapi sehat jauh lebih masuk akal daripada ngebut tapi tumbang.', reflection: 'Stop ngebandingin prosesmu sama hasil akhir orang lain.' },
  { id: 'ora-12', category: 'ketenangan', title: 'Enough for Today', message: 'Yang udah kamu kerjain hari ini cukup. Sisanya bisa banget nunggu besok pagi.', reflection: 'Tutup hari ini tanpa nyalahin diri sendiri soal to-do list yang belum centang.' },
  { id: 'ora-13', category: 'ketenangan', title: 'Empty Space', message: 'Jadwal yang penuh banget nggak selalu berarti produktif. Otakmu juga butuh jam kosong buat mikir jernih.', reflection: 'Sisain waktu santai di kalendermu minggu depan tanpa diisi acara tambahan.' },
  { id: 'ora-14', category: 'ketenangan', title: 'Let It Be', message: 'Hal yang di luar kendalimu nggak bakal beres lebih cepat cuma gara-gara kamu overthinking semalaman.', reflection: 'Pisahin mana yang bisa kamu kerjain sekarang dan mana yang harus kamu lepas.' },
  { id: 'ora-15', category: 'ketenangan', title: 'Sleep on It', message: 'Banyak masalah yang kerasa ribet jam 11 malam ternyata kelihatan jauh lebih gampang setelah tidur 8 jam.', reflection: 'Prioritasin tidur cukup sebagai resolusi paling realistis di 2027.' },
  { id: 'ora-16', category: 'ketenangan', title: 'No Rush', message: 'Lebih enak jalan santai sambil beneran hadir daripada buru-buru tapi lupa ngerasain apa-apa.', reflection: 'Nikmatin satu hal simpel besok, kayak sarapan atau jalan sore, tanpa buru-buru.' },

  // 3. Love & People (8)
  { id: 'ora-17', category: 'kehangatan', title: 'Send That Text', message: 'Ada satu orang yang pasti senang banget kalau tiba-tiba dapat chat singkat darimu malam ini.', reflection: 'Kirim pesan duluan ke satu nama yang barusan lewat di kepalamu.' },
  { id: 'ora-18', category: 'kehangatan', title: 'Be Present', message: 'Kadang hal terbaik yang bisa kamu kasih ke orang terdekat cuma satu: beneran dengerin tanpa sambil lihat layar.', reflection: 'Taruh HP sebentar pas lagi ngobrol sama orang yang penting buatmu.' },
  { id: 'ora-19', category: 'kehangatan', title: 'Kind Boundaries', message: 'Bilang "nggak bisa dulu ya" dengan jujur dan sopan itu bukan jahat. Justru itu yang bikin hubungan tetap awet.', reflection: 'Jaga batas energimu sendiri sama seriusnya kamu jaga perasaan orang lain.' },
  { id: 'ora-20', category: 'kehangatan', title: 'Good Laugh', message: 'Ketawa lepas bareng orang yang nyambung kadang jauh lebih manjur daripada dengerin seribu nasihat.', reflection: 'Atur satu jadwal nongkrong atau makan santai bareng teman dekat di Januari.' },
  { id: 'ora-21', category: 'kehangatan', title: 'Soft Forgiveness', message: 'Memaafkan nggak selalu berarti balik akrab lagi. Kadang cuma biar kamu sendiri nggak capek bawa kesel terus.', reflection: 'Mulai dari maafin diri sendiri dulu atas hal-hal yang meleset di 2026.' },
  { id: 'ora-22', category: 'kehangatan', title: 'Your People', message: 'Tahun 2027 bakal ngenalin kamu sama orang-orang yang bikin kamu nggak perlu jaim buat jadi diri sendiri.', reflection: 'Tetap terbuka buat obrolan baru yang santai dan satu frekuensi.' },
  { id: 'ora-23', category: 'kehangatan', title: 'Say Thanks', message: 'Ucapan makasih yang simpel dan spesifik bisa langsung bikin mood seseorang bagus seharian.', reflection: 'Inget satu orang yang banyak bantu kamu tahun ini, lalu bilang makasih.' },
  { id: 'ora-24', category: 'kehangatan', title: 'Small Kindness', message: 'Sikap ramah yang kamu anggap sepele sering kali jadi hal yang paling diingat orang lain dari kamu.', reflection: 'Lakuin satu hal baik kecil buat orang sekitar besok tanpa perlu dipikirin ribet.' },

  // 4. Work & Craft (8)
  { id: 'ora-25', category: 'karya', title: 'Keep Showing Up', message: 'Hasil yang keren jarang datang dari sekali lembur. Biasanya dari kebiasaan kecil yang kamu ulang pelan-pelan.', reflection: 'Pilih satu skill yang mau kamu latih 15 menit sehari di 2027.' },
  { id: 'ora-26', category: 'karya', title: 'Done Is Better', message: 'Karya yang selesai meskipun belum sempurna jauh lebih berguna daripada ide jenius yang cuma nongkrong di notes.', reflection: 'Beresin dan rilis satu hal yang kemarin sempat ketahan karena perfeksionis.' },
  { id: 'ora-27', category: 'karya', title: 'Try Weird Ideas', message: 'Kalau kerjaan lagi buntu, ganti pertanyaan "gimana cara benarnya?" jadi "gimana kalau dicoba gini aja?".', reflection: 'Eksperimen kecil sering nemuin solusi yang nggak ada di buku teori.' },
  { id: 'ora-28', category: 'karya', title: 'Clear the Desk', message: 'Kadang pikiran mampet cuma butuh hal paling receh: beresin meja dan potong to-do list jadi tiga hal aja.', reflection: 'Pilih maksimal 3 prioritas minggu ini, sisanya pindahin ke nanti.' },
  { id: 'ora-29', category: 'karya', title: 'Your Own Voice', message: 'Nggak usah maksa niru gaya orang lain biar kelihatan aman. Ciri khasmu sendiri justru yang bikin hasilmu beda.', reflection: 'Pertahanin satu gaya atau selera pribadimu tanpa ragu kelihatan beda.' },
  { id: 'ora-30', category: 'karya', title: 'Use the Feedback', message: 'Kritik yang masuk akal bukan berarti karyamu jelek. Ambil bagian yang berguna buat upgrade, sisanya skip aja.', reflection: 'Baca masukan dengan kepala dingin tanpa langsung masukin ke hati.' },
  { id: 'ora-31', category: 'karya', title: 'Quiet Progress', message: 'Usahamu beberapa bulan terakhir nggak hilang ke mana-mana. Hasilnya cuma lagi ngumpulin momentum aja.', reflection: 'Percaya sama progres kecil yang udah kamu bangun sejauh ini.' },
  { id: 'ora-32', category: 'karya', title: 'Step Away', message: 'Ide terbaik hampir selalu muncul pas lagi mandi atau jalan santai, bukan pas melototin layar berjam-jam.', reflection: 'Kalau lagi mentok, tinggalin dulu 20 menit lalu balik lagi dengan kepala segar.' },

  // 5. Little Signs (8)
  { id: 'ora-33', category: 'keajaiban', title: 'Coffee & Rain', message: 'Minuman hangat, lagu enak, atau sore yang adem sering udah cukup buat bikin hari biasa terasa layak dinikmati.', reflection: 'Inget satu detail kecil hari ini yang sempat bikin kamu senyum.' },
  { id: 'ora-34', category: 'keajaiban', title: 'Good Coincidence', message: 'Ada kebetulan seru yang lagi nunggu kamu dalam waktu dekat. Nggak perlu ditebak, nikmatin aja pas datang.', reflection: 'Tetap santai kalau ada rencana spontan yang ternyata seru.' },
  { id: 'ora-35', category: 'keajaiban', title: 'Green Light', message: 'Kalau dari tadi kamu nyari tanda buat lanjutin sesuatu yang baik, anggap aja kartu ini lampu hijaunya.', reflection: 'Lanjutin satu hal yang sebenarnya udah lama pengen kamu iyain.' },
  { id: 'ora-36', category: 'keajaiban', title: 'Behind the Clouds', message: 'Walaupun hari ini lagi terasa mendung atau datar, bukan berarti nggak ada hal baik yang lagi jalan ke arahmu.', reflection: 'Simpan optimisme yang santai aja, nggak usah dipaksain heboh.' },
  { id: 'ora-37', category: 'keajaiban', title: 'Random Line', message: 'Kadang satu kalimat acak dari obrolan, buku, atau lirik lagu bisa ngejawab hal yang lagi kamu pikirin.', reflection: 'Catat satu kalimat menarik yang kamu temuin minggu ini.' },
  { id: 'ora-38', category: 'keajaiban', title: 'Stay Curious', message: 'Hidup kerasa jauh lebih seru waktu kamu masih nyisain rasa penasaran buat nyoba tempat atau hal baru.', reflection: 'Datangin satu tempat baru di kotamu bulan depan, sendirian atau bareng teman.' },
  { id: 'ora-39', category: 'keajaiban', title: 'Right Timing', message: 'Beberapa hal bukan telat, cuma nunggu timing yang pas biar kamu beneran siap waktu ketemu.', reflection: 'Nggak semua yang tertunda itu berarti gagal.' },
  { id: 'ora-40', category: 'keajaiban', title: 'Soft Closing', message: 'Tutup tahun nggak harus meriah atau penuh acara. Yang penting kamu merasa jujur dan cukup lega sama perjalananmu.', reflection: 'Rayain akhir 2026 pakai cara yang paling bikin kamu betah.' },

  // 6. 2027 Ahead (8)
  { id: 'ora-41', category: 'cakrawala', title: 'Lighter Year', message: 'Semoga 2027 ngajak kamu bawa beban lebih sedikit dan nyisain lebih banyak ruang buat hal yang beneran kamu suka.', reflection: 'Pilih satu kata yang paling pengen kamu rasain sepanjang 2027.' },
  { id: 'ora-42', category: 'cakrawala', title: 'Peace Test', message: 'Kalau bingung milih jalan di tahun baru, pilih opsi yang bikin kamu bisa tidur paling nyenyak di malam hari.', reflection: 'Jadikan rasa tenang sebagai salah satu tolok ukur keputusanmu.' },
  { id: 'ora-43', category: 'cakrawala', title: 'Unwritten Part', message: 'Salah satu momen terbaikmu di 2027 mungkin bakal melibatkan tempat atau teman yang hari ini belum kamu kenal.', reflection: 'Sisain ruang buat kejutan baik di luar daftar resolusimu.' },
  { id: 'ora-44', category: 'cakrawala', title: 'Real Upgrade', message: 'Tahun depan nggak nyuruh kamu berubah total jadi orang lain. Cukup jadi versi dirimu yang lebih santai dan jernih.', reflection: 'Apresiasi dulu sejauh mana kamu udah bertumbuh dari awal 2026.' },
  { id: 'ora-45', category: 'cakrawala', title: 'Make It Real', message: 'Rencana panjang yang kemarin masih ngawang akhirnya mulai kelihatan bentuk nyatanya buat dijalanin.', reflection: 'Pecah satu target gede 2027 jadi langkah kecil per tiga bulan.' },
  { id: 'ora-46', category: 'cakrawala', title: 'Early Spark', message: 'Kabar segar yang bikin semangat balik lagi kelihatannya bakal mampir lebih cepat di awal tahun.', reflection: 'Jaga mood tetap terbuka dari minggu pertama Januari.' },
  { id: 'ora-47', category: 'cakrawala', title: 'Take Care First', message: 'Mau sepadat apa pun agendamu di 2027, kesehatan badan dan kewarasan tetap jadi modal nomor satu.', reflection: 'Cek ulang kebiasaan makan, tidur, dan istirahatmu mulai awal tahun.' },
  { id: 'ora-48', category: 'cakrawala', title: 'Hello 2027', message: 'Tahun baru siap jalan. Masuk aja pelan-pelan, bawa rasa penasaran, dan nggak usah terlalu keras sama diri sendiri.', reflection: 'Simpan satu niat paling jujur buat nemenin kamu lewat tengah malam nanti.' },
]);
