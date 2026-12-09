import type { Locale } from './i18n';

export type GuideCategory = 'reading' | 'audio' | 'personal' | 'worship' | 'account';

export interface GuideTopic {
  id: string;
  category: GuideCategory;
  title: string;
  summary: string;
  steps: string[];
  notes?: string[];
}

export interface GuideCopy {
  categories: Record<GuideCategory, string>;
  topics: Record<string, { title: string; summary: string; steps: string[]; notes?: string[] }>;
}

export const GUIDE_CATEGORY_ORDER: readonly GuideCategory[] = [
  'reading',
  'audio',
  'personal',
  'worship',
  'account',
];

/** Static Indonesian guide content. Titles, summaries and steps are replaced at runtime with the active locale. */
export const GUIDE_TOPICS: readonly GuideTopic[] = [
  {
    id: 'membaca-alquran',
    category: 'reading',
    title: 'Membaca Al-Qur’an per Surah, Juz, dan Halaman Mushaf',
    summary: 'Buka bacaan dari indeks 114 surah, 30 juz, 604 halaman standar Madinah, 7 manzil, 556 ruku, atau 15 ayat sajdah.',
    steps: [
      'Pilih menu Surah, Juz, atau Halaman pada bilah sisi (atau tekan Ctrl+K untuk lompat cepat).',
      'Di halaman baca, gunakan tombol Tampilan di bagian atas untuk beralih antara mode Kartu per ayat dan mode Halaman Mushaf.',
      'Ketuk ikon Pengaturan Tampilan untuk mengubah ukuran teks Arab (22–44px), menampilkan transliterasi, mengganti bahasa terjemahan (Indonesia/English), atau menyalakan Warna Tajwid.',
    ],
    notes: [
      'Membaca tidak membutuhkan akun. Semua preferensi tampilan otomatis tersimpan di perangkat ini.',
    ],
  },
  {
    id: 'tajwid-dan-tafsir',
    category: 'reading',
    title: 'Warna Tajwid, Latihan Tajwid, dan Tafsir Kemenag RI',
    summary: 'Pelajari 12 hukum tajwid berwarna serta baca Tafsir Ringkas (Wajiz) dan Lengkap (Tahlili) pada setiap ayat.',
    steps: [
      'Aktifkan sakelar Warna Tajwid di Pengaturan Tampilan untuk melihat kode 12 warna pada teks Arab.',
      'Di desktop, arahkan kursor ke bagian huruf berwarna untuk melihat nama dan cara baca hukum tajwidnya.',
      'Buka menu Tajwid di sidebar untuk mempelajari setiap hukum beserta contoh audio dan mengikuti Latihan tebak hukum tajwid.',
      'Untuk membaca tafsir suatu ayat, ketuk tombol menu (⋮) pada ayat lalu pilih “Buka tafsir”.',
    ],
    notes: [
      'Warna tajwid dibuat secara otomatis sebagai alat bantu belajar. Tetap pastikan kebenaran bacaan bersama guru atau ustadz.',
    ],
  },
  {
    id: 'pencarian-pintar',
    category: 'reading',
    title: 'Mencari Kata atau Langsung Lompat ke Ayat',
    summary: 'Cari kata dalam terjemahan Indonesia, Inggris, teks Arab (tanpa perlu harakat), atau bacaan latin.',
    steps: [
      'Buka halaman Cari Ayat, lalu ketik minimal 3 huruf kata yang ingin dicari.',
      'Gunakan tanda kutip ganda (mis. “sabar dan shalat”) untuk mencari frasa persis.',
      'Untuk melompat langsung ke ayat tertentu, ketik referensi seperti 2:255, QS 18:10, atau yasin 1 lalu tekan Enter.',
    ],
  },
  {
    id: 'audio-murottal',
    category: 'audio',
    title: 'Pemutar Murottal, Pengulangan Hafalan, dan Unduh Offline',
    summary: 'Dengarkan 8 pilihan qari (Murattal & Mujawwad) dengan pengulangan ayat, pengulangan rentang, jeda talaqqi, dan timer tidur.',
    steps: [
      'Ketuk tombol Putar pada header surah atau pada kartu ayat mana pun. Pemutar audio di bagian bawah tetap aktif walau kamu berpindah halaman.',
      'Ketuk tombol Opsi Audio pada pemutar untuk mengganti qari, mengatur kecepatan (0.75x–1.5x), mengulang satu ayat (2x/3x/5x/tanpa batas), atau mengulang rentang ayat tertentu.',
      'Atur Jeda antar ayat menjadi “Sepanjang ayat” untuk menirukan bacaan qari setelah setiap ayat selesai.',
      'Ketuk “Unduh surah ini” di Opsi Audio untuk menyimpan murottal surah di perangkat agar bisa diputar tanpa internet.',
    ],
  },
  {
    id: 'alquran-offline',
    category: 'audio',
    title: 'Menyimpan Seluruh Teks Al-Qur’an untuk Dibaca Offline',
    summary: 'Simpan seluruh 114 surah ke Cache perangkat agar tetap dapat dibuka saat sinyal lemah atau mode pesawat.',
    steps: [
      'Buka Pengaturan → tab Tampilan, lalu gulir ke kartu “Al-Qur’an offline”.',
      'Ketuk “Simpan Al-Qur’an” dan tunggu hingga seluruh berkas selesai disimpan.',
      'Kamu dapat menghapus data offline kapan saja dari kartu yang sama untuk menghemat ruang penyimpanan.',
    ],
  },
  {
    id: 'catatan-koleksi',
    category: 'personal',
    title: 'Bacaan Terakhir, Favorit, Koleksi, dan Catatan Ayat',
    summary: 'Simpan penanda tilawah, kumpulkan ayat favorit ke koleksi bertema, dan tulis renungan pribadi.',
    steps: [
      'Ketuk ikon hati pada ayat untuk menyimpannya di Tersimpan → Favorit.',
      'Buka menu (⋮) pada ayat untuk menandai “Tandai bacaan terakhir”, menulis “Catatan”, atau memilih “Tambah ke koleksi” (mis. Doa, Ayat Harian).',
      'Di halaman detail Koleksi, tekan “Putar semua” untuk mendengarkan seluruh ayat dalam koleksi secara berurutan.',
    ],
  },
  {
    id: 'progres-khatam',
    category: 'personal',
    title: 'Target Harian, Hari Beruntun, dan Pelacakan Khatam',
    summary: 'Pantau konsistensi tilawah harian dan kemajuan membaca 30 juz menuju khatam.',
    steps: [
      'Buka menu Progres, lalu tekan “Atur target” untuk menentukan target harian (ayat, halaman, atau juz) serta tanggal target khatam opsional.',
      'Saat kamu membaca ayat atau menyelesaikan pemutaran audio, progres harian dan grid 30 juz tercatat otomatis.',
      'Setelah mencapai 100% atau ingin memulai siklus baru, tekan “Mulai khatam baru”.',
    ],
  },
  {
    id: 'hafalan-murajaah',
    category: 'personal',
    title: 'Hafalan, Jadwal Murajaah Otomatis, dan Latihan Sambung Ayat',
    summary: 'Catat rentang ayat yang telah dihafal agar sistem menjadwalkan murajaah dengan metode pengulangan berjarak (SM-2).',
    steps: [
      'Tandai hafalan lewat menu (⋮) pada ayat → “Tandai hafalan”, atau buka halaman Hafalan → “Tandai surah/juz” untuk menandai satu surah atau juz sekaligus.',
      'Setiap hari, buka tab “Hari ini” di halaman Hafalan lalu tekan “Mulai murajaah”. Uji hafalanmu dan beri nilai: Lupa, Sulit, Lancar, atau Sangat lancar.',
      'Gunakan tombol “Latihan sambung ayat” untuk berlatih melanjutkan ayat secara acak dari surah pilihan atau dari daftar hafalanmu.',
    ],
  },
  {
    id: 'khataman-bersama',
    category: 'personal',
    title: 'Khataman Bersama 30 Juz',
    summary: 'Buat grup khataman bersama keluarga atau teman — setiap anggota mengambil jatah juz masing-masing.',
    steps: [
      'Buka menu Khataman, masukkan nama grup (mis. ODOJ Keluarga), lalu tekan “Buat khataman”.',
      'Bagikan tautan grup kepada keluarga atau teman agar mereka bisa bergabung dan memilih juz yang masih kosong.',
      'Tandai “Selesai” setelah menuntaskan juz bagianmu. Setelah ke-30 juz selesai, tekan “Mulai putaran baru”.',
    ],
  },
  {
    id: 'jadwal-sholat-kiblat',
    category: 'worship',
    title: 'Jadwal Sholat Kemenag RI, Kalender Hijriah, dan Kompas Kiblat',
    summary: 'Hitung jadwal sholat dan arah kiblat langsung di perangkat tanpa mengirim lokasi ke server.',
    steps: [
      'Buka Jadwal Sholat atau Kiblat, lalu pilih “Gunakan lokasi saya” (GPS) atau “Pilih kota” dari daftar kota/kabupaten Indonesia.',
      'Di Jadwal Sholat, lihat hitung mundur sholat berikutnya, jadwal bulanan lengkap, serta sesuaikan tanggal Hijriah (-2 sampai +2 hari) sesuai penetapan rukyat.',
      'Di halaman Kiblat, ketuk “Aktifkan kompas” pada ponsel untuk memutar dial kompas secara langsung mengikuti arah perangkatmu.',
    ],
  },
  {
    id: 'tasbih-digital',
    category: 'worship',
    title: 'Tasbih Digital & Custom Jumlah Dzikir',
    summary: 'Hitung dzikir dengan satu sentuhan, target hitungan kustom, rangkaian dzikir ba’da sholat, dan umpan balik suara/getar.',
    steps: [
      'Buka menu Ibadah → Tasbih, pilih bacaan dzikir yang diinginkan atau aktifkan mode rangkaian “Dzikir Ba’da Sholat” (33→33→33→1 otomatis).',
      'Pilih target cepat (33, 99, 100, 1000, Tanpa batas) atau masukkan angka target custom berapa pun (1 sampai 10.000).',
      'Ketuk lingkaran besar di tengah layar (atau tekan Spasi di keyboard) untuk menambah hitungan. Gunakan tombol -1 jika kelebihan ketuk.',
      'Tekan “Tambah dzikir” untuk membuat bacaan dzikir custom milikmu sendiri lengkap dengan teks Arab, latin, arti, dan target masing-masing.',
    ],
    notes: [
      'Suara klik dihasilkan langsung oleh browser (tanpa unduhan audio) dan bisa dimatikan kapan saja, begitu pula getaran haptik.',
    ],
  },
  {
    id: 'akun-privasi',
    category: 'account',
    title: 'Sinkronisasi Akun, Ekspor Data, dan Hapus Akun',
    summary: 'Data bacaanmu tetap milikmu — dapat diunduh sebagai berkas JSON atau dihapus permanen kapan saja.',
    steps: [
      'Masuk dengan Google atau Email di halaman Masuk agar bacaan terakhir, favorit, koleksi, catatan, progres, hafalan, dan tasbih tersinkronisasi antar perangkat.',
      'Buka Pengaturan → tab Akun atau Privasi → “Unduh data saya” untuk menyimpan cadangan data pribadimu dalam format JSON.',
      'Untuk menghapus akun dan seluruh data secara permanen, buka Pengaturan → tab Zona bahaya dan ikuti 3 langkah konfirmasi.',
    ],
  },
];

export const GUIDE_COPY: Record<Locale, GuideCopy> = {
  id: {
    categories: {
      reading: 'Membaca',
      audio: 'Audio & Offline',
      personal: 'Pribadi & Hafalan',
      worship: 'Ibadah & Tasbih',
      account: 'Akun & Privasi',
    },
    topics: {
    'membaca-alquran': {
      title: 'Membaca Al-Qur’an per Surah, Juz, dan Halaman Mushaf',
      summary: 'Buka bacaan dari indeks 114 surah, 30 juz, 604 halaman standar Madinah, 7 manzil, 556 ruku, atau 15 ayat sajdah.',
      steps: [
        'Pilih menu Surah, Juz, atau Halaman pada bilah sisi (atau tekan Ctrl+K untuk lompat cepat).',
        'Di halaman baca, gunakan tombol Tampilan di bagian atas untuk beralih antara mode Kartu per ayat dan mode Halaman Mushaf.',
        'Ketuk ikon Pengaturan Tampilan untuk mengubah ukuran teks Arab (22–44px), menampilkan transliterasi, mengganti bahasa terjemahan (Indonesia/English), atau menyalakan Warna Tajwid.',
      ],
      notes: [
        'Membaca tidak membutuhkan akun. Semua preferensi tampilan otomatis tersimpan di perangkat ini.',
      ],
    },
    'tajwid-dan-tafsir': {
      title: 'Warna Tajwid, Latihan Tajwid, dan Tafsir Kemenag RI',
      summary: 'Pelajari 12 hukum tajwid berwarna serta baca Tafsir Ringkas (Wajiz) dan Lengkap (Tahlili) pada setiap ayat.',
      steps: [
        'Aktifkan sakelar Warna Tajwid di Pengaturan Tampilan untuk melihat kode 12 warna pada teks Arab.',
        'Di desktop, arahkan kursor ke bagian huruf berwarna untuk melihat nama dan cara baca hukum tajwidnya.',
        'Buka menu Tajwid di sidebar untuk mempelajari setiap hukum beserta contoh audio dan mengikuti Latihan tebak hukum tajwid.',
        'Untuk membaca tafsir suatu ayat, ketuk tombol menu (⋮) pada ayat lalu pilih “Buka tafsir”.',
      ],
      notes: [
        'Warna tajwid dibuat secara otomatis sebagai alat bantu belajar. Tetap pastikan kebenaran bacaan bersama guru atau ustadz.',
      ],
    },
    'pencarian-pintar': {
      title: 'Mencari Kata atau Langsung Lompat ke Ayat',
      summary: 'Cari kata dalam terjemahan Indonesia, Inggris, teks Arab (tanpa perlu harakat), atau bacaan latin.',
      steps: [
        'Buka halaman Cari Ayat, lalu ketik minimal 3 huruf kata yang ingin dicari.',
        'Gunakan tanda kutip ganda (mis. “sabar dan shalat”) untuk mencari frasa persis.',
        'Untuk melompat langsung ke ayat tertentu, ketik referensi seperti 2:255, QS 18:10, atau yasin 1 lalu tekan Enter.',
      ],
    },
    'audio-murottal': {
      title: 'Pemutar Murottal, Pengulangan Hafalan, dan Unduh Offline',
      summary: 'Dengarkan 8 pilihan qari (Murattal & Mujawwad) dengan pengulangan ayat, pengulangan rentang, jeda talaqqi, dan timer tidur.',
      steps: [
        'Ketuk tombol Putar pada header surah atau pada kartu ayat mana pun. Pemutar audio di bagian bawah tetap aktif walau kamu berpindah halaman.',
        'Ketuk tombol Opsi Audio pada pemutar untuk mengganti qari, mengatur kecepatan (0.75x–1.5x), mengulang satu ayat (2x/3x/5x/tanpa batas), atau mengulang rentang ayat tertentu.',
        'Atur Jeda antar ayat menjadi “Sepanjang ayat” untuk menirukan bacaan qari setelah setiap ayat selesai.',
        'Ketuk “Unduh surah ini” di Opsi Audio untuk menyimpan murottal surah di perangkat agar bisa diputar tanpa internet.',
      ],
    },
    'alquran-offline': {
      title: 'Menyimpan Seluruh Teks Al-Qur’an untuk Dibaca Offline',
      summary: 'Simpan seluruh 114 surah ke Cache perangkat agar tetap dapat dibuka saat sinyal lemah atau mode pesawat.',
      steps: [
        'Buka Pengaturan → tab Tampilan, lalu gulir ke kartu “Al-Qur’an offline”.',
        'Ketuk “Simpan Al-Qur’an” dan tunggu hingga seluruh berkas selesai disimpan.',
        'Kamu dapat menghapus data offline kapan saja dari kartu yang sama untuk menghemat ruang penyimpanan.',
      ],
    },
    'catatan-koleksi': {
      title: 'Bacaan Terakhir, Favorit, Koleksi, dan Catatan Ayat',
      summary: 'Simpan penanda tilawah, kumpulkan ayat favorit ke koleksi bertema, dan tulis renungan pribadi.',
      steps: [
        'Ketuk ikon hati pada ayat untuk menyimpannya di Tersimpan → Favorit.',
        'Buka menu (⋮) pada ayat untuk menandai “Tandai bacaan terakhir”, menulis “Catatan”, atau memilih “Tambah ke koleksi” (mis. Doa, Ayat Harian).',
        'Di halaman detail Koleksi, tekan “Putar semua” untuk mendengarkan seluruh ayat dalam koleksi secara berurutan.',
      ],
    },
    'progres-khatam': {
      title: 'Target Harian, Hari Beruntun, dan Pelacakan Khatam',
      summary: 'Pantau konsistensi tilawah harian dan kemajuan membaca 30 juz menuju khatam.',
      steps: [
        'Buka menu Progres, lalu tekan “Atur target” untuk menentukan target harian (ayat, halaman, atau juz) serta tanggal target khatam opsional.',
        'Saat kamu membaca ayat atau menyelesaikan pemutaran audio, progres harian dan grid 30 juz tercatat otomatis.',
        'Setelah mencapai 100% atau ingin memulai siklus baru, tekan “Mulai khatam baru”.',
      ],
    },
    'hafalan-murajaah': {
      title: 'Hafalan, Jadwal Murajaah Otomatis, dan Latihan Sambung Ayat',
      summary: 'Catat rentang ayat yang telah dihafal agar sistem menjadwalkan murajaah dengan metode pengulangan berjarak (SM-2).',
      steps: [
        'Tandai hafalan lewat menu (⋮) pada ayat → “Tandai hafalan”, atau buka halaman Hafalan → “Tandai surah/juz” untuk menandai satu surah atau juz sekaligus.',
        'Setiap hari, buka tab “Hari ini” di halaman Hafalan lalu tekan “Mulai murajaah”. Uji hafalanmu dan beri nilai: Lupa, Sulit, Lancar, atau Sangat lancar.',
        'Gunakan tombol “Latihan sambung ayat” untuk berlatih melanjutkan ayat secara acak dari surah pilihan atau dari daftar hafalanmu.',
      ],
    },
    'khataman-bersama': {
      title: 'Khataman Bersama 30 Juz',
      summary: 'Buat grup khataman bersama keluarga atau teman — setiap anggota mengambil jatah juz masing-masing.',
      steps: [
        'Buka menu Khataman, masukkan nama grup (mis. ODOJ Keluarga), lalu tekan “Buat khataman”.',
        'Bagikan tautan grup kepada keluarga atau teman agar mereka bisa bergabung dan memilih juz yang masih kosong.',
        'Tandai “Selesai” setelah menuntaskan juz bagianmu. Setelah ke-30 juz selesai, tekan “Mulai putaran baru”.',
      ],
    },
    'jadwal-sholat-kiblat': {
      title: 'Jadwal Sholat Kemenag RI, Kalender Hijriah, dan Kompas Kiblat',
      summary: 'Hitung jadwal sholat dan arah kiblat langsung di perangkat tanpa mengirim lokasi ke server.',
      steps: [
        'Buka Jadwal Sholat atau Kiblat, lalu pilih “Gunakan lokasi saya” (GPS) atau “Pilih kota” dari daftar kota/kabupaten Indonesia.',
        'Di Jadwal Sholat, lihat hitung mundur sholat berikutnya, jadwal bulanan lengkap, serta sesuaikan tanggal Hijriah (-2 sampai +2 hari) sesuai penetapan rukyat.',
        'Di halaman Kiblat, ketuk “Aktifkan kompas” pada ponsel untuk memutar dial kompas secara langsung mengikuti arah perangkatmu.',
      ],
    },
    'tasbih-digital': {
      title: 'Tasbih Digital & Custom Jumlah Dzikir',
      summary: 'Hitung dzikir dengan satu sentuhan, target hitungan kustom, rangkaian dzikir ba’da sholat, dan umpan balik suara/getar.',
      steps: [
        'Buka menu Ibadah → Tasbih, pilih bacaan dzikir yang diinginkan atau aktifkan mode rangkaian “Dzikir Ba’da Sholat” (33→33→33→1 otomatis).',
        'Pilih target cepat (33, 99, 100, 1000, Tanpa batas) atau masukkan angka target custom berapa pun (1 sampai 10.000).',
        'Ketuk lingkaran besar di tengah layar (atau tekan Spasi di keyboard) untuk menambah hitungan. Gunakan tombol -1 jika kelebihan ketuk.',
        'Tekan “Tambah dzikir” untuk membuat bacaan dzikir custom milikmu sendiri lengkap dengan teks Arab, latin, arti, dan target masing-masing.',
      ],
      notes: [
        'Suara klik dihasilkan langsung oleh browser (tanpa unduhan audio) dan bisa dimatikan kapan saja, begitu pula getaran haptik.',
      ],
    },
    'akun-privasi': {
      title: 'Sinkronisasi Akun, Ekspor Data, dan Hapus Akun',
      summary: 'Data bacaanmu tetap milikmu — dapat diunduh sebagai berkas JSON atau dihapus permanen kapan saja.',
      steps: [
        'Masuk dengan Google atau Email di halaman Masuk agar bacaan terakhir, favorit, koleksi, catatan, progres, hafalan, dan tasbih tersinkronisasi antar perangkat.',
        'Buka Pengaturan → tab Akun atau Privasi → “Unduh data saya” untuk menyimpan cadangan data pribadimu dalam format JSON.',
        'Untuk menghapus akun dan seluruh data secara permanen, buka Pengaturan → tab Zona bahaya dan ikuti 3 langkah konfirmasi.',
      ],
    },
    },
  },
  en: {
    categories: {
      reading: 'Reading',
      audio: 'Audio & Offline',
      personal: 'Personal & Memorisation',
      worship: 'Worship & Tasbih',
      account: 'Account & Privacy',
    },
    topics: {
    'membaca-alquran': {
      title: 'Reading the Qur’an by Surah, Juz, and Mushaf Page',
      summary: 'Open the text from the 114 surahs, 30 juz, 604 standard Madinah pages, 7 manzils, 556 rukus, or 15 sajdah verses.',
      steps: [
        'Pick Surahs, Juz, or Pages in the sidebar (or press Ctrl+K to jump quickly).',
        'On the reading page, use the View button at the top to switch between verse Card mode and Mushaf Page mode.',
        'Tap the Display Settings icon to change the Arabic text size (22–44px), show the transliteration, switch the translation language (Indonesian/English), or turn on Tajwid Colours.',
      ],
      notes: [
        'Reading needs no account. All display preferences are saved on this device automatically.',
      ],
    },
    'tajwid-dan-tafsir': {
      title: 'Tajwid Colours, Tajwid Practice, and Kemenag RI Tafsir',
      summary: 'Learn the 12 colour-coded tajwid rules and read the Concise (Wajiz) and Complete (Tahlili) tafsir for every verse.',
      steps: [
        'Turn on the Tajwid Colours switch in Display Settings to see the 12 colour codes on the Arabic text.',
        'On desktop, hover over a coloured letter to see the rule’s name and how to read it.',
        'Open the Tajwid menu in the sidebar to study each rule with audio examples and try the quiz.',
        'To read a verse’s tafsir, tap the verse’s (⋮) menu and choose “Open tafsir”.',
      ],
      notes: [
        'Tajwid colours are generated automatically as a learning aid. Always confirm your recitation with a teacher.',
      ],
    },
    'pencarian-pintar': {
      title: 'Search for a Word or Jump Straight to a Verse',
      summary: 'Search the Indonesian and English translations, the Arabic text (harakat optional), or the Latin transliteration.',
      steps: [
        'Open Search Verses, then type at least 3 characters of the word you are looking for.',
        'Use double quotes (e.g. “patience and prayer”) to search for an exact phrase.',
        'To jump straight to a verse, type a reference such as 2:255, QS 18:10, or yasin 1 and press Enter.',
      ],
    },
    'audio-murottal': {
      title: 'Murottal Player, Memorisation Repeats, and Offline Downloads',
      summary: 'Listen to 8 reciters (Murattal & Mujawwad) with verse repeat, range repeat, talaqqi pauses, and a sleep timer.',
      steps: [
        'Tap Play in the surah header or on any verse card. The player at the bottom keeps running as you move between pages.',
        'Tap the Audio Options button in the player to change reciter, set the speed (0.75×–1.5×), repeat one verse (2×/3×/5×/endless), or repeat a chosen verse range.',
        'Set the pause between verses to “Verse length” to imitate the reciter after each verse ends.',
        'Tap “Download this surah” in Audio Options to save the surah audio on your device so it plays without internet.',
      ],
    },
    'alquran-offline': {
      title: 'Saving the Whole Qur’an for Offline Reading',
      summary: 'Store all 114 surahs in the device cache so they stay available on weak signals or in aeroplane mode.',
      steps: [
        'Open Settings → Appearance tab, then scroll to the “Offline Qur’an” card.',
        'Tap “Save Qur’an” and wait until every file has finished saving.',
        'You can clear the offline data from the same card at any time to free up storage.',
      ],
    },
    'catatan-koleksi': {
      title: 'Last Read, Favourites, Collections, and Verse Notes',
      summary: 'Bookmark where you stopped, group favourite verses into themed collections, and write personal reflections.',
      steps: [
        'Tap the heart icon on a verse to save it under Saved → Favourites.',
        'Open the verse’s (⋮) menu to mark “Set as last read”, write a “Note”, or pick “Add to collection” (e.g. Duas, Daily Verses).',
        'On a collection’s detail page, press “Play all” to listen to every verse in order.',
      ],
    },
    'progres-khatam': {
      title: 'Daily Target, Streaks, and Khatam Tracking',
      summary: 'Follow your daily reading consistency and your progress through the 30 juz towards completing the Qur’an.',
      steps: [
        'Open the Progress menu, then press “Set target” to choose a daily target (verses, pages, or juz) and an optional completion date.',
        'As you read verses or finish audio playback, your daily progress and the 30-juz grid update automatically.',
        'Once you reach 100%—or want to start a fresh round—press “Start new khatam”.',
      ],
    },
    'hafalan-murajaah': {
      title: 'Memorisation, Automatic Review Schedule, and Verse-Linking Practice',
      summary: 'Log the verse ranges you have memorised so the app can schedule reviews with spaced repetition (SM-2).',
      steps: [
        'Mark memorisation from a verse’s (⋮) menu → “Mark as memorised”, or open Memorisation → “Mark surah/juz” to mark a whole surah or juz at once.',
        'Each day, open the “Today” tab on the Memorisation page and press “Start review”. Test yourself and grade it: Forgot, Hard, Good, or Easy.',
        'Use the “Verse-linking practice” button to practise continuing verses at random from your favourite surahs or your memorisation list.',
      ],
    },
    'khataman-bersama': {
      title: 'Group Khataman of the 30 Juz',
      summary: 'Create a khataman group with family or friends—each member claims their own juz portions.',
      steps: [
        'Open the Khataman menu, enter a group name (e.g. Family ODOJ), then press “Create khataman”.',
        'Share the group link with family or friends so they can join and claim juz that are still free.',
        'Mark “Done” when you finish your juz. Once all 30 juz are complete, press “Start a new round”.',
      ],
    },
    'jadwal-sholat-kiblat': {
      title: 'Kemenag RI Prayer Times, Hijri Calendar, and Qibla Compass',
      summary: 'Calculate prayer times and the qibla direction right on the device without sending your location to a server.',
      steps: [
        'Open Prayer Times or Qibla, then choose “Use my location” (GPS) or “Choose a city” from the list of Indonesian cities and regencies.',
        'In Prayer Times, see the countdown to the next prayer, the full monthly schedule, and adjust the Hijri date (−2 to +2 days) to match the local sighting.',
        'On the Qibla page, tap “Enable compass” on a phone to rotate the compass dial live with the direction you are facing.',
      ],
    },
    'tasbih-digital': {
      title: 'Digital Tasbih & Custom Dhikr Counts',
      summary: 'Count dhikr with a single tap, custom targets, the post-prayer dhikr sequence, and sound/haptic feedback.',
      steps: [
        'Open Worship → Tasbih, pick the dhikr you want, or turn on the “Post-Prayer Dhikr” sequence mode (33→33→33→1 automatically).',
        'Pick a quick target (33, 99, 100, 1000, Unlimited) or enter any custom target from 1 to 10,000.',
        'Tap the large circle in the centre (or press Space) to add a count. Use the −1 button if you tap too many times.',
        'Press “Add dhikr” to create your own custom dhikr with Arabic text, Latin transliteration, meaning, and its own target.',
      ],
      notes: [
        'The click sound is generated by the browser itself (no audio downloads) and can be muted at any time—as can haptic vibration.',
      ],
    },
    'akun-privasi': {
      title: 'Account Sync, Data Export, and Account Deletion',
      summary: 'Your reading data stays yours—download it as a JSON file or delete it permanently at any time.',
      steps: [
        'Sign in with Google or Email on the Sign in page so your last read, favourites, collections, notes, progress, memorisation, and tasbih sync across devices.',
        'Open Settings → Account or Privacy tab → “Download my data” to save a backup of your personal data as JSON.',
        'To delete your account and all data permanently, open Settings → Danger zone tab and follow the 3 confirmation steps.',
      ],
    },
    },
  },
};