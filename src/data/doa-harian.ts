import type { WorshipTextItem } from '@/lib/worship/worship-collections';

export type DoaCategoryId =
  | 'pagi-tidur'
  | 'aktivitas-makan'
  | 'wudhu-masjid'
  | 'perjalanan-sosial'
  | 'keluarga-ilmu';

export interface DoaCategoryMeta {
  id: DoaCategoryId;
  label: string;
}

export interface DoaHarianItem extends WorshipTextItem {
  category: DoaCategoryId;
  note?: string;
}

export const DOA_CATEGORIES: readonly DoaCategoryMeta[] = [
  { id: 'pagi-tidur', label: 'Pagi & Tidur' },
  { id: 'aktivitas-makan', label: 'Aktivitas & Makan' },
  { id: 'wudhu-masjid', label: 'Wudhu & Masjid' },
  { id: 'perjalanan-sosial', label: 'Perjalanan & Sosial' },
  { id: 'keluarga-ilmu', label: 'Keluarga & Ilmu' },
] as const;

export const DOA_HARIAN: readonly DoaHarianItem[] = [
  // ===================== PAGI, MALAM & TIDUR =====================
  {
    id: 'doa-bangun-tidur',
    title: 'Doa Bangun Tidur',
    category: 'pagi-tidur',
    arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُوْرُ',
    latin: 'Alḥamdulillāhillażī aḥyānā ba‘da mā amātanā wa ilaihin-nusyūr.',
    translation:
      'Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami (tidur), dan hanya kepada-Nya kami dibangkitkan.',
    source: 'HR. al-Bukhari no. 6312',
  },
  {
    id: 'doa-sebelum-tidur',
    title: 'Doa Sebelum Tidur',
    category: 'pagi-tidur',
    arabic: 'بِاسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا',
    latin: 'Bismikallāhumma amūtu wa aḥyā.',
    translation: 'Dengan nama-Mu ya Allah, aku mati (tidur) dan aku hidup.',
    source: 'HR. al-Bukhari no. 6324',
  },
  {
    id: 'doa-terbangun-malam',
    title: 'Doa Ketika Terbangun di Malam Hari',
    category: 'pagi-tidur',
    arabic:
      'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ، اَلْحَمْدُ لِلّٰهِ، وَسُبْحَانَ اللّٰهِ، وَلَا إِلٰهَ إِلَّا اللّٰهُ، وَاللّٰهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ، اَللّٰهُمَّ اغْفِرْ لِيْ',
    latin:
      'Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr. Alḥamdulillāh, wa subḥānallāh, wa lā ilāha illallāh, wallāhu akbar, wa lā ḥaula wa lā quwwata illā billāh. Allāhummagfir lī.',
    translation:
      'Tiada Tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu. Segala puji bagi Allah, Mahasuci Allah, tiada Tuhan selain Allah, Allah Mahabesar, tiada daya dan upaya melainkan dengan pertolongan Allah. Ya Allah, ampunilah aku.',
    source: 'HR. al-Bukhari no. 1154',
  },
  {
    id: 'doa-mimpi-buruk',
    title: 'Doa Ketika Bermimpi Buruk',
    category: 'pagi-tidur',
    arabic: 'أَعُوْذُ بِاللّٰهِ مِنَ الشَّيْطَانِ وَمِنْ شَرِّ مَا رَأَيْتُ',
    latin: 'A‘ūżu billāhi minasy-syaiṭāni wa min syarri mā ra’ait.',
    translation: 'Aku berlindung kepada Allah dari godaan setan dan dari keburukan apa yang aku lihat dalam mimpi.',
    source: 'HR. Muslim no. 2261',
    note: 'Disunnahkan meludah ringan ke kiri tiga kali, mengubah posisi tidur, dan tidak menceritakannya kepada orang lain.',
  },
  {
    id: 'doa-waktu-pagi',
    title: 'Doa Memasuki Waktu Pagi',
    category: 'pagi-tidur',
    arabic: 'اَللّٰهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوْتُ وَإِلَيْكَ النُّشُوْرُ',
    latin: 'Allāhumma bika aṣbaḥnā wa bika amsainā wa bika naḥyā wa bika namūtu wa ilaikan-nusyūr.',
    translation:
      'Ya Allah, dengan rahmat dan pertolongan-Mu kami memasuki waktu pagi, dengan-Mu kami memasuki waktu petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.',
    source: 'HR. at-Tirmidzi no. 3391 & Abu Dawud no. 5068',
  },
  {
    id: 'doa-waktu-petang',
    title: 'Doa Memasuki Waktu Petang',
    category: 'pagi-tidur',
    arabic: 'اَللّٰهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوْتُ وَإِلَيْكَ الْمَصِيْرُ',
    latin: 'Allāhumma bika amsainā wa bika aṣbaḥnā wa bika naḥyā wa bika namūtu wa ilaikal-maṣīr.',
    translation:
      'Ya Allah, dengan rahmat dan pertolongan-Mu kami memasuki waktu petang, dengan-Mu kami memasuki waktu pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.',
    source: 'HR. at-Tirmidzi no. 3391',
  },
  {
    id: 'doa-sayyidul-istighfar',
    title: 'Sayyidul Istighfar (Induk Istighfar)',
    category: 'pagi-tidur',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘tu, a‘ūżu bika min syarri mā ṣana‘tu, abū’u laka bini‘matika ‘alayya, wa abū’u biżambī fagfir lī fa innahū lā yagfiruż-żunūba illā anta.',
    translation:
      'Ya Allah, Engkaulah Tuhanku, tiada Tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku setia pada perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan mengakui dosaku, maka ampunilah aku karena tiada yang dapat mengampuni dosa selain Engkau.',
    source: 'HR. al-Bukhari no. 6306',
    note: 'Sangat utama dibaca pada waktu pagi dan petang dengan penuh keyakinan.',
  },
  {
    id: 'doa-masuk-kamar-mandi',
    title: 'Doa Masuk Kamar Mandi',
    category: 'pagi-tidur',
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    latin: 'Allāhumma innī a‘ūżu bika minal-khubuṡi wal-khabā’iṡ.',
    translation: 'Ya Allah, sesungguhnya aku berlindung kepada-Mu dari godaan setan laki-laki dan setan perempuan.',
    source: 'HR. al-Bukhari no. 142 & Muslim no. 375',
  },
  {
    id: 'doa-keluar-kamar-mandi',
    title: 'Doa Keluar Kamar Mandi',
    category: 'pagi-tidur',
    arabic: 'غُفْرَانَكَ',
    latin: 'Gufrānaka.',
    translation: 'Aku memohon ampunan-Mu (ya Allah).',
    source: 'HR. Abu Dawud no. 30 & at-Tirmidzi no. 7',
  },

  // ===================== AKTIVITAS & MAKAN =====================
  {
    id: 'doa-sebelum-makan',
    title: 'Doa Sebelum Makan',
    category: 'aktivitas-makan',
    arabic: 'بِسْمِ اللّٰهِ، اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
    latin: 'Bismillāh, Allāhumma bārik lanā fīmā razaqtanā wa qinā ‘ażāban-nār.',
    translation:
      'Dengan menyebut nama Allah. Ya Allah, berkahilah kami dalam rezeki yang telah Engkau berikan kepada kami dan peliharalah kami dari siksa api neraka.',
    source: 'HR. al-Bukhari no. 5376 (Bismillah) & Ibnu as-Sunni',
  },
  {
    id: 'doa-lupa-bismillah',
    title: 'Doa Ketika Lupa Membaca Bismillah',
    category: 'aktivitas-makan',
    arabic: 'بِسْمِ اللّٰهِ فِيْ أَوَّلِهِ وَآخِرِهِ',
    latin: 'Bismillāhi fī awwalihī wa ākhirih.',
    translation: 'Dengan menyebut nama Allah di awal dan di akhirnya.',
    source: 'HR. Abu Dawud no. 3767 & at-Tirmidzi no. 1858',
  },
  {
    id: 'doa-sesudah-makan',
    title: 'Doa Sesudah Makan',
    category: 'aktivitas-makan',
    arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَطْعَمَنِيْ هٰذَا وَرَزَقَنِيْهِ مِنْ غَيْرِ حَوْلٍ مِنِّيْ وَلَا قُوَّةٍ',
    latin: 'Alḥamdulillāhillażī aṭ‘amanī hāżā wa razaqanīhi min gairi ḥaulin minnī wa lā quwwah.',
    translation:
      'Segala puji bagi Allah yang telah memberiku makanan ini dan mengaruniakannya kepadaku tanpa daya dan kekuatan dariku.',
    source: 'HR. Abu Dawud no. 4023 & at-Tirmidzi no. 3458',
  },
  {
    id: 'doa-berbuka-puasa',
    title: 'Doa Berbuka Puasa',
    category: 'aktivitas-makan',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوْقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللّٰهُ',
    latin: 'Żahabaẓ-ẓama’u wabtallatil-‘urūqu wa ṡabatal-ajru in syā’allāh.',
    translation: 'Telah hilang rasa haus, urat-urat telah basah, dan pahala telah ditetapkan, insya Allah.',
    source: 'HR. Abu Dawud no. 2357',
  },
  {
    id: 'doa-tuan-rumah',
    title: 'Doa Untuk Orang yang Memberi Jamuan',
    category: 'aktivitas-makan',
    arabic: 'اَللّٰهُمَّ بَارِكْ لَهُمْ فِيْمَا رَزَقْتَهُمْ وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ',
    latin: 'Allāhumma bārik lahum fīmā razaqtahum wagfir lahum warḥamhum.',
    translation: 'Ya Allah, berkahilah mereka pada rezeki yang telah Engkau berikan kepada mereka, ampunilah mereka, dan rahmatilah mereka.',
    source: 'HR. Muslim no. 2042',
  },
  {
    id: 'doa-memakai-pakaian',
    title: 'Doa Memakai Pakaian',
    category: 'aktivitas-makan',
    arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ كَسَانِيْ هٰذَا وَرَزَقَنِيْهِ مِنْ غَيْرِ حَوْلٍ مِنِّيْ وَلَا قُوَّةٍ',
    latin: 'Alḥamdulillāhillażī kasānī hāżā wa razaqanīhi min gairi ḥaulin minnī wa lā quwwah.',
    translation:
      'Segala puji bagi Allah yang telah memakaikan pakaian ini kepadaku dan mengaruniakannya tanpa daya dan kekuatan dariku.',
    source: 'HR. Abu Dawud no. 4023',
  },
  {
    id: 'doa-pakaian-baru',
    title: 'Doa Memakai Pakaian Baru',
    category: 'aktivitas-makan',
    arabic:
      'اَللّٰهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيْهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوْذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ',
    latin:
      'Allāhumma lakal-ḥamdu anta kasautanīhi, as’aluka min khairihī wa khairi mā ṣuni‘a lah, wa a‘ūżu bika min syarrihī wa syarri mā ṣuni‘a lah.',
    translation:
      'Ya Allah, segala puji bagi-Mu, Engkaulah yang memakaikannya kepadaku. Aku memohon kebaikannya dan kebaikan tujuannya dibuat, dan aku berlindung kepada-Mu dari keburukannya dan keburukan tujuannya dibuat.',
    source: 'HR. Abu Dawud no. 4020 & at-Tirmidzi no. 1767',
  },
  {
    id: 'doa-bercermin',
    title: 'Doa Ketika Bercermin',
    category: 'aktivitas-makan',
    arabic: 'اَللّٰهُمَّ كَمَا حَسَّنْتَ خَلْقِيْ فَحَسِّنْ خُلُقِيْ',
    latin: 'Allāhumma kamā ḥassanta khalqī faḥassin khuluqī.',
    translation: 'Ya Allah, sebagaimana Engkau telah memperindah penciptaanku, maka perindahlah pula akhlakku.',
    source: 'HR. Ahmad no. 24392 & Ibnu Hibban no. 959',
  },
  {
    id: 'doa-keluar-rumah',
    title: 'Doa Keluar Rumah',
    category: 'aktivitas-makan',
    arabic: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',
    latin: 'Bismillāhi tawakkaltu ‘alallāh, lā ḥaula wa lā quwwata illā billāh.',
    translation: 'Dengan nama Allah, aku bertawakal kepada Allah. Tiada daya dan kekuatan kecuali dengan pertolongan Allah.',
    source: 'HR. Abu Dawud no. 5095 & at-Tirmidzi no. 3426',
  },
  {
    id: 'doa-masuk-rumah',
    title: 'Doa Masuk Rumah',
    category: 'aktivitas-makan',
    arabic: 'بِسْمِ اللّٰهِ وَلَجْنَا، وَبِسْمِ اللّٰهِ خَرَجْنَا، وَعَلَى اللّٰهِ رَبِّنَا تَوَكَّلْنَا',
    latin: 'Bismillāhi walajnā, wa bismillāhi kharajnā, wa ‘alallāhi rabbinā tawakkalnā.',
    translation:
      'Dengan nama Allah kami masuk, dengan nama Allah kami keluar, dan kepada Allah Tuhan kami, kami bertawakal.',
    source: 'HR. Abu Dawud no. 5096',
    note: 'Kemudian dianjurkan mengucapkan salam kepada penghuni rumah.',
  },

  // ===================== WUDHU, MASJID & SHOLAT =====================
  {
    id: 'doa-sebelum-wudhu',
    title: 'Doa Sebelum Wudhu',
    category: 'wudhu-masjid',
    arabic: 'بِسْمِ اللّٰهِ',
    latin: 'Bismillāh.',
    translation: 'Dengan menyebut nama Allah.',
    source: 'HR. Abu Dawud no. 101 & at-Tirmidzi no. 25',
  },
  {
    id: 'doa-sesudah-wudhu',
    title: 'Doa Sesudah Wudhu',
    category: 'wudhu-masjid',
    arabic:
      'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُوْلُهُ، اَللّٰهُمَّ اجْعَلْنِيْ مِنَ التَّوَّابِيْنَ وَاجْعَلْنِيْ مِنَ الْمُتَطَهِّرِيْنَ',
    latin:
      'Asyhadu allā ilāha illallāhu waḥdahū lā syarīka lah, wa asyhadu anna muḥammadan ‘abduhū wa rasūluh. Allāhummaj‘alnī minat-tawwābīna waj‘alnī minal-mutaṭahhirīn.',
    translation:
      'Aku bersaksi bahwa tiada Tuhan selain Allah semata tiada sekutu bagi-Nya, dan aku bersaksi bahwa Muhammad adalah hamba dan utusan-Nya. Ya Allah, jadikanlah aku termasuk orang-orang yang bertobat dan orang-orang yang menyucikan diri.',
    source: 'HR. Muslim no. 234 & at-Tirmidzi no. 55',
  },
  {
    id: 'doa-menuju-masjid',
    title: 'Doa Berjalan Menuju Masjid',
    category: 'wudhu-masjid',
    arabic:
      'اَللّٰهُمَّ اجْعَلْ فِيْ قَلْبِيْ نُوْرًا، وَفِيْ لِسَانِيْ نُوْرًا، وَفِيْ سَمْعِيْ نُوْرًا، وَفِيْ بَصَرِيْ نُوْرًا، وَمِنْ فَوْقِيْ نُوْرًا، وَمِنْ تَحْتِيْ نُوْرًا، وَعَنْ يَمِيْنِيْ نُوْرًا، وَعَنْ شِمَالِيْ نُوْرًا، وَمِنْ أَمَامِيْ نُوْرًا، وَمِنْ خَلْفِيْ نُوْرًا',
    latin:
      'Allāhummaj‘al fī qalbī nūrā, wa fī lisānī nūrā, wa fī sam‘ī nūrā, wa fī baṣarī nūrā, wa min fauqī nūrā, wa min taḥtī nūrā, wa ‘an yamīnī nūrā, wa ‘an syimālī nūrā, wa min amāmī nūrā, wa min khalfī nūrā.',
    translation:
      'Ya Allah, jadikanlah cahaya di hatiku, di lisanku, di pendengaranku, di penglihatanku, di atasku, di bawahku, di kananku, di kiriku, di depanku, dan di belakangku.',
    source: 'HR. al-Bukhari no. 6316 & Muslim no. 763',
  },
  {
    id: 'doa-masuk-masjid',
    title: 'Doa Masuk Masjid',
    category: 'wudhu-masjid',
    arabic: 'اَللّٰهُمَّ افْتَحْ لِيْ أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allāhummaftaḥ lī abwāba raḥmatik.',
    translation: 'Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu.',
    source: 'HR. Muslim no. 713',
  },
  {
    id: 'doa-keluar-masjid',
    title: 'Doa Keluar Masjid',
    category: 'wudhu-masjid',
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: 'Allāhumma innī as’aluka min faḍlik.',
    translation: 'Ya Allah, sesungguhnya aku memohon kepada-Mu sebagian dari karunia-Mu.',
    source: 'HR. Muslim no. 713',
  },
  {
    id: 'doa-sesudah-adzan',
    title: 'Doa Sesudah Mendengar Adzan',
    category: 'wudhu-masjid',
    arabic:
      'اَللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيْلَةَ وَالْفَضِيْلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُوْدًا الَّذِيْ وَعَدْتَهُ',
    latin:
      'Allāhumma rabba hāżihid-da‘watit-tāmmati waṣ-ṣalātil-qā’imah, āti muḥammadanil-wasīlata wal-faḍīlah, wab‘aṡhu maqāmam maḥmūdanillażī wa‘adtah.',
    translation:
      'Ya Allah, Tuhan pemilik seruan yang sempurna ini dan sholat yang akan ditegakkan, berikanlah kepada Nabi Muhammad al-wasilah (kedudukan tinggi) dan keutamaan, serta bangkitkanlah beliau pada kedudukan yang terpuji sebagaimana telah Engkau janjikan.',
    source: 'HR. al-Bukhari no. 614',
  },
  {
    id: 'doa-iftitah',
    title: 'Doa Iftitah dalam Sholat',
    category: 'wudhu-masjid',
    arabic:
      'اَللّٰهُمَّ بَاعِدْ بَيْنِيْ وَبَيْنَ خَطَايَايَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اَللّٰهُمَّ نَقِّنِيْ مِنْ خَطَايَايَ كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، اَللّٰهُمَّ اغْسِلْنِيْ مِنْ خَطَايَايَ بِالثَّلْجِ وَالْمَاءِ وَالْبَرَدِ',
    latin:
      'Allāhumma bā‘id bainī wa baina khaṭāyāya kamā bā‘adta bainal-masyriqi wal-magrib. Allāhumma naqqinī min khaṭāyāya kamā yunaqqaṡ-ṡaubul-abyaḍu minad-danas. Allāhummagsilnī min khaṭāyāya biṡ-ṡalji wal-mā’i wal-barad.',
    translation:
      'Ya Allah, jauhkanlah antara aku dan kesalahan-kesalahanku sebagaimana Engkau menjauhkan antara timur dan barat. Ya Allah, bersihkanlah aku dari kesalahanku sebagaimana kain putih dibersihkan dari kotoran. Ya Allah, cucilah kesalahanku dengan salju, air, dan embun.',
    source: 'HR. al-Bukhari no. 744 & Muslim no. 598',
  },
  {
    id: 'doa-antara-dua-sujud',
    title: 'Doa Duduk di Antara Dua Sujud',
    category: 'wudhu-masjid',
    arabic: 'رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ',
    latin: 'Rabbigfir lī warḥamnī wajburnī warfa‘nī warzuqnī wahdinī wa ‘āfinī.',
    translation:
      'Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupkanlah kekuranganku, angkatlah derajatku, berilah aku rezeki, tunjukilah aku, dan berilah aku kesehatan.',
    source: 'HR. Abu Dawud no. 850 & at-Tirmidzi no. 284',
  },
  {
    id: 'doa-qunut',
    title: 'Doa Qunut',
    category: 'wudhu-masjid',
    arabic:
      'اَللّٰهُمَّ اهْدِنِيْ فِيْمَنْ هَدَيْتَ، وَعَافِنِيْ فِيْمَنْ عَافَيْتَ، وَتَوَلَّنِيْ فِيْمَنْ تَوَلَّيْتَ، وَبَارِكْ لِيْ فِيْمَا أَعْطَيْتَ، وَقِنِيْ شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِيْ وَلَا يُقْضٰى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، وَلَا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ',
    latin:
      'Allāhummahdinī fīman hadait, wa ‘āfinī fīman ‘āfait, wa tawallanī fīman tawallait, wa bārik lī fīmā a‘ṭait, wa qinī syarra mā qaḍait, fa innaka taqḍī wa lā yuqḍā ‘alaik, wa innahū lā yażillu man wālait, wa lā ya‘izzu man ‘ādait, tabārakta rabbanā wa ta‘ālait.',
    translation:
      'Ya Allah, berilah aku petunjuk bersama orang-orang yang Engkau beri petunjuk, berilah aku keselamatan bersama orang-orang yang Engkau beri keselamatan, lindungilah aku bersama orang-orang yang Engkau lindungi, berkahilah apa yang Engkau karuniakan kepadaku, dan lindungilah aku dari keburukan ketetapan-Mu. Sungguh Engkau yang menetapkan dan tidak ada yang menetapkan atas-Mu. Tidak akan hina orang yang Engkau bela dan tidak akan mulia orang yang Engkau musuhi. Mahasuci Engkau wahai Tuhan kami dan Mahatinggi Engkau.',
    source: 'HR. Abu Dawud no. 1425 & at-Tirmidzi no. 464',
  },
  {
    id: 'doa-sebelum-salam',
    title: 'Doa Berlindung dari Empat Perkara Sebelum Salam',
    category: 'wudhu-masjid',
    arabic:
      'اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ، وَمِنْ عَذَابِ الْقَبْرِ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيْحِ الدَّجَّالِ',
    latin:
      'Allāhumma innī a‘ūżu bika min ‘ażābi jahannam, wa min ‘ażābil-qabr, wa min fitnatil-maḥyā wal-mamāt, wa min syarri fitnatil-masīḥid-dajjāl.',
    translation:
      'Ya Allah, aku berlindung kepada-Mu dari azab neraka Jahanam, dari azab kubur, dari fitnah kehidupan dan kematian, serta dari keburukan fitnah al-Masih Dajjal.',
    source: 'HR. Muslim no. 588',
  },

  // ===================== PERJALANAN, ALAM & SOSIAL =====================
  {
    id: 'doa-naik-kendaraan',
    title: 'Doa Naik Kendaraan',
    category: 'perjalanan-sosial',
    arabic: 'سُبْحَانَ الَّذِيْ سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِنِيْنَ، وَإِنَّا إِلٰى رَبِّنَا لَمُنْقَلِبُوْنَ',
    latin: 'Subḥānallażī sakhkhara lanā hāżā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn.',
    translation:
      'Mahasuci Allah yang telah menundukkan kendaraan ini bagi kami, padahal sebelumnya kami tidak mampu menguasainya, dan sesungguhnya hanya kepada Tuhan kami, kami akan kembali.',
    source: 'QS. az-Zukhruf: 13–14 & HR. Muslim no. 1342',
  },
  {
    id: 'doa-safar',
    title: 'Doa Bepergian Jauh (Safar)',
    category: 'perjalanan-sosial',
    arabic:
      'اَللّٰهُمَّ إِنَّا نَسْأَلُكَ فِيْ سَفَرِنَا هٰذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اَللّٰهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هٰذَا وَاطْوِ عَنَّا بُعْدَهُ، اَللّٰهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيْفَةُ فِي الْأَهْلِ',
    latin:
      'Allāhumma innā nas’aluka fī safarinā hāżal-birra wat-taqwā, wa minal-‘amali mā tarḍā. Allāhumma hawwin ‘alainā safaranā hāżā waṭwi ‘annā bu‘dah. Allāhumma antaṣ-ṣāḥibu fis-safari wal-khalīfatu fil-ahl.',
    translation:
      'Ya Allah, kami memohon kepada-Mu kebaikan, ketakwaan, dan amal yang Engkau ridai dalam perjalanan kami ini. Ya Allah, mudahkanlah perjalanan kami dan dekatkanlah jaraknya. Ya Allah, Engkaulah pendamping dalam perjalanan dan penjaga keluarga yang ditinggalkan.',
    source: 'HR. Muslim no. 1342',
  },
  {
    id: 'doa-masuk-pasar',
    title: 'Doa Masuk Pasar atau Pusat Perbelanjaan',
    category: 'perjalanan-sosial',
    arabic:
      'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِيْ وَيُمِيْتُ وَهُوَ حَيٌّ لَا يَمُوْتُ، بِيَدِهِ الْخَيْرُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu, yuḥyī wa yumītu wa huwa ḥayyun lā yamūt, biyadihil-khairu wa huwa ‘alā kulli syai’in qadīr.',
    translation:
      'Tiada Tuhan selain Allah semata tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian. Dia menghidupkan dan mematikan, dan Dia Mahahidup tidak pernah mati. Di tangan-Nya segala kebaikan, dan Dia Mahakuasa atas segala sesuatu.',
    source: 'HR. at-Tirmidzi no. 3428 & Ibnu Majah no. 2235',
  },
  {
    id: 'doa-turun-hujan',
    title: 'Doa Ketika Turun Hujan',
    category: 'perjalanan-sosial',
    arabic: 'اَللّٰهُمَّ صَيِّبًا نَافِعًا',
    latin: 'Allāhumma ṣayyiban nāfi‘ā.',
    translation: 'Ya Allah, turunkanlah hujan yang lebat lagi membawa manfaat.',
    source: 'HR. al-Bukhari no. 1032',
  },
  {
    id: 'doa-hujan-lebat',
    title: 'Doa Ketika Hujan Terlalu Lebat',
    category: 'perjalanan-sosial',
    arabic: 'اَللّٰهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا، اَللّٰهُمَّ عَلَى الْآكَامِ وَالظِّرَابِ وَبُطُوْنِ الْأَوْدِيَةِ وَمَنَابِتِ الشَّجَرِ',
    latin:
      'Allāhumma ḥawālainā wa lā ‘alainā. Allāhumma ‘alal-ākāmi waẓ-ẓirābi wa buṭūnil-audiyati wa manābitisy-syajar.',
    translation:
      'Ya Allah, turunkanlah hujan di sekitar kami dan bukan yang memudaratkan kami. Ya Allah, turunkanlah di bukit-bukit, perbukitan, lembah-lembah, dan tempat tumbuhnya pepohonan.',
    source: 'HR. al-Bukhari no. 1014',
  },
  {
    id: 'doa-mendengar-petir',
    title: 'Doa Ketika Mendengar Petir',
    category: 'perjalanan-sosial',
    arabic: 'سُبْحَانَ الَّذِيْ يُسَبِّحُ الرَّعْدُ بِحَمْدِهِ وَالْمَلَائِكَةُ مِنْ خِيْفَتِهِ',
    latin: 'Subḥānallażī yusabbiḥur-ra‘du biḥamdihī wal-malā’ikatu min khīfatih.',
    translation: 'Mahasuci Allah yang guruh bertasbih memuji-Nya dan para malaikat pun bertasbih karena takut kepada-Nya.',
    source: 'Al-Muwaththa’ Imam Malik no. 1828 & al-Adabul Mufrad no. 723',
  },
  {
    id: 'doa-menjenguk-sakit',
    title: 'Doa Menjenguk Orang Sakit',
    category: 'perjalanan-sosial',
    arabic: 'لَا بَأْسَ طَهُوْرٌ إِنْ شَاءَ اللّٰهُ، أَسْأَلُ اللّٰهَ الْعَظِيْمَ رَبَّ الْعَرْشِ الْعَظِيْمِ أَنْ يَشْفِيَكَ',
    latin: 'Lā ba’sa ṭahūrun in syā’allāh. As’alullāhal-‘aẓīma rabbal-‘arsyil-‘aẓīmi an yasyfiyak.',
    translation:
      'Tidak mengapa, semoga menjadi pembersih (dosa), insya Allah. Aku memohon kepada Allah Yang Mahaagung, Tuhan pemilik ‘Arsy yang agung, agar menyembuhkanmu.',
    source: 'HR. al-Bukhari no. 3616 & at-Tirmidzi no. 2083',
    note: 'Bagian kedua dianjurkan dibaca sebanyak tujuh kali di sisi orang yang sakit.',
  },
  {
    id: 'doa-tertimpa-musibah',
    title: 'Doa Ketika Tertimpa Musibah',
    category: 'perjalanan-sosial',
    arabic: 'إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُوْنَ، اَللّٰهُمَّ أْجُرْنِيْ فِيْ مُصِيْبَتِيْ وَأَخْلِفْ لِيْ خَيْرًا مِنْهَا',
    latin: 'Innā lillāhi wa innā ilaihi rāji‘ūn. Allāhummajurnī fī muṣībatī wa akhlif lī khairan minhā.',
    translation:
      'Sesungguhnya kami milik Allah dan hanya kepada-Nya kami kembali. Ya Allah, berilah aku pahala atas musibah ini dan gantilah untukku dengan yang lebih baik darinya.',
    source: 'HR. Muslim no. 918',
  },
  {
    id: 'doa-terima-kasih',
    title: 'Doa Untuk Orang yang Berbuat Baik',
    category: 'perjalanan-sosial',
    arabic: 'جَزَاكَ اللّٰهُ خَيْرًا',
    latin: 'Jazākallāhu khairā.',
    translation: 'Semoga Allah membalasmu dengan kebaikan.',
    source: 'HR. at-Tirmidzi no. 2035',
    note: 'Untuk perempuan dibaca "Jazākillāhu khairā", untuk banyak orang "Jazākumullāhu khairā".',
  },

  // ===================== KELUARGA, ILMU & PERLINDUNGAN =====================
  {
    id: 'doa-orang-tua',
    title: 'Doa Untuk Kedua Orang Tua',
    category: 'keluarga-ilmu',
    arabic: 'رَبِّ اغْفِرْ لِيْ وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِيْ صَغِيْرًا',
    latin: 'Rabbigfir lī wa liwālidayya warḥamhumā kamā rabbayānī ṣagīrā.',
    translation:
      'Ya Tuhanku, ampunilah aku dan kedua orang tuaku, serta sayangilah keduanya sebagaimana mereka mendidikku waktu kecil.',
    source: 'QS. Nuh: 28 & QS. al-Isra’: 24',
  },
  {
    id: 'doa-sapu-jagat',
    title: 'Doa Kebaikan Dunia & Akhirat',
    category: 'keluarga-ilmu',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin: 'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ‘ażāban-nār.',
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta peliharalah kami dari siksa api neraka.',
    source: 'QS. al-Baqarah: 201 & HR. al-Bukhari no. 4522',
  },
  {
    id: 'doa-keluarga-sakinah',
    title: 'Doa Keluarga Penyejuk Hati',
    category: 'keluarga-ilmu',
    arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِيْنَ إِمَامًا',
    latin: 'Rabbanā hab lanā min azwājinā wa żurriyyātinā qurrata a‘yunin waj‘alnā lil-muttaqīna imāmā.',
    translation:
      'Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan kami sebagai penyejuk hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
    source: 'QS. al-Furqan: 74',
  },
  {
    id: 'doa-ilmu-rezeki',
    title: 'Doa Memohon Ilmu Bermanfaat & Rezeki Halal',
    category: 'keluarga-ilmu',
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    latin: 'Allāhumma innī as’aluka ‘ilman nāfi‘ā, wa rizqan ṭayyibā, wa ‘amalan mutaqabbalā.',
    translation:
      'Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang halal lagi baik, dan amal yang diterima.',
    source: 'HR. Ibnu Majah no. 925',
    note: 'Diutamakan dibaca setelah salam sholat Subuh.',
  },
  {
    id: 'doa-sebelum-belajar',
    title: 'Doa Sebelum Belajar',
    category: 'keluarga-ilmu',
    arabic: 'رَبِّ زِدْنِيْ عِلْمًا وَارْزُقْنِيْ فَهْمًا',
    latin: 'Rabbi zidnī ‘ilman warzuqnī fahmā.',
    translation: 'Ya Tuhanku, tambahkanlah kepadaku ilmu pengetahuan dan karuniakanlah kepadaku pemahaman.',
    source: 'QS. Thaha: 114 & doa masyhur penuntut ilmu',
  },
  {
    id: 'doa-kemudahan-urusan',
    title: 'Doa Memohon Kemudahan Urusan',
    category: 'keluarga-ilmu',
    arabic: 'اَللّٰهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    latin: 'Allāhumma lā sahla illā mā ja‘altahū sahlā, wa anta taj‘alul-ḥazna iżā syi’ta sahlā.',
    translation:
      'Ya Allah, tiada kemudahan kecuali yang Engkau jadikan mudah, dan Engkau menjadikan kesulitan itu mudah jika Engkau menghendaki.',
    source: 'HR. Ibnu Hibban no. 974',
  },
  {
    id: 'doa-kelapangan-dada',
    title: 'Doa Kelapangan Dada & Kelancaran Bicara',
    category: 'keluarga-ilmu',
    arabic: 'رَبِّ اشْرَحْ لِيْ صَدْرِيْ، وَيَسِّرْ لِيْ أَمْرِيْ، وَاحْلُلْ عُقْدَةً مِنْ لِسَانِيْ، يَفْقَهُوْا قَوْلِيْ',
    latin: 'Rabbisyraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ‘uqdatan min lisānī, yafqahū qaulī.',
    translation:
      'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah urusanku, dan lepaskanlah kekakuan dari lidahku agar mereka mengerti perkataanku.',
    source: 'QS. Thaha: 25–28',
  },
  {
    id: 'doa-hilangkan-gelisah',
    title: 'Doa Berlindung dari Gelisah, Sedih & Lilitan Utang',
    category: 'keluarga-ilmu',
    arabic:
      'اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    latin:
      'Allāhumma innī a‘ūżu bika minal-hammi wal-ḥazan, wal-‘ajzi wal-kasal, wal-bukhli wal-jubn, wa ḍala‘id-daini wa galabatir-rijāl.',
    translation:
      'Ya Allah, aku berlindung kepada-Mu dari rasa gelisah dan sedih, dari kelemahan dan kemalasan, dari sifat kikir dan pengecut, serta dari lilitan utang dan penindasan orang lain.',
    source: 'HR. al-Bukhari no. 6369',
  },
  {
    id: 'doa-keteguhan-hati',
    title: 'Doa Memohon Keteguhan Hati',
    category: 'keluarga-ilmu',
    arabic: 'يَا مُقَلِّبَ الْقُلُوْبِ ثَبِّتْ قَلْبِيْ عَلٰى دِيْنِكَ',
    latin: 'Yā muqallibal-qulūbi ṡabbit qalbī ‘alā dīnik.',
    translation: 'Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.',
    source: 'HR. at-Tirmidzi no. 2140',
  },
  {
    id: 'doa-kafaratul-majelis',
    title: 'Doa Penutup Majelis (Kafaratul Majelis)',
    category: 'keluarga-ilmu',
    arabic: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوْبُ إِلَيْكَ',
    latin: 'Subḥānakallāhumma wa biḥamdika, asyhadu allā ilāha illā anta, astagfiruka wa atūbu ilaik.',
    translation:
      'Mahasuci Engkau ya Allah dan dengan memuji-Mu, aku bersaksi bahwa tiada Tuhan selain Engkau, aku memohon ampunan-Mu dan bertobat kepada-Mu.',
    source: 'HR. at-Tirmidzi no. 3433 & Abu Dawud no. 4859',
  },
] as const;
