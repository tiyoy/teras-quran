import type { WorshipTextItem } from '@/lib/worship/worship-collections';

export type SholawatCategoryId = 'matsur' | 'populer';

export interface SholawatCategoryMeta {
  id: SholawatCategoryId;
  label: string;
}

export interface SholawatItem extends WorshipTextItem {
  category: SholawatCategoryId;
  virtue: string;
  recommendedCount: number;
}

export const SHOLAWAT_CATEGORIES: readonly SholawatCategoryMeta[] = [
  { id: 'matsur', label: "Ma'tsur (Hadis)" },
  { id: 'populer', label: 'Populer / Ulama' },
] as const;

export const SHOLAWAT_NABI: readonly SholawatItem[] = [
  // ===================== MA'TSUR (RIWAYAT HADIS) =====================
  {
    id: 'sholawat-ibrahimiyah',
    title: 'Sholawat Ibrahimiyah',
    category: 'matsur',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيْمَ وَعَلٰى آلِ إِبْرَاهِيْمَ إِنَّكَ حَمِيْدٌ مَجِيْدٌ، اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاهِيْمَ وَعَلٰى آلِ إِبْرَاهِيْمَ إِنَّكَ حَمِيْدٌ مَجِيْدٌ',
    latin:
      'Allāhumma ṣalli ‘alā muḥammadin wa ‘alā āli muḥammadin kamā ṣallaita ‘alā ibrāhīma wa ‘alā āli ibrāhīma innaka ḥamīdum majīd. Allāhumma bārik ‘alā muḥammadin wa ‘alā āli muḥammadin kamā bārakta ‘alā ibrāhīma wa ‘alā āli ibrāhīma innaka ḥamīdum majīd.',
    translation:
      'Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad dan keluarga Nabi Muhammad sebagaimana Engkau melimpahkan rahmat kepada Nabi Ibrahim dan keluarga Nabi Ibrahim, sungguh Engkau Maha Terpuji lagi Maha Mulia. Ya Allah, limpahkanlah keberkahan kepada Nabi Muhammad dan keluarga Nabi Muhammad sebagaimana Engkau melimpahkan keberkahan kepada Nabi Ibrahim dan keluarga Nabi Ibrahim, sungguh Engkau Maha Terpuji lagi Maha Mulia.',
    source: 'HR. al-Bukhari no. 3370 & Muslim no. 406',
    virtue: 'Lafal sholawat paling utama yang diajarkan langsung Rasulullah SAW dan dibaca dalam tasyahud akhir sholat.',
    recommendedCount: 10,
  },
  {
    id: 'sholawat-jibril',
    title: 'Sholawat Jibril',
    category: 'matsur',
    arabic: 'صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ',
    latin: 'Ṣallallāhu ‘alā Muḥammad.',
    translation: 'Semoga Allah melimpahkan rahmat dan kasih sayang kepada Nabi Muhammad.',
    source: 'Lafal ringkas sholawat masyhur dalam riwayat para ulama',
    virtue: 'Bacaan sholawat singkat yang mudah diperbanyak setiap saat untuk memohon rahmat dan kelapangan rezeki.',
    recommendedCount: 100,
  },
  {
    id: 'sholawat-ringkas',
    title: 'Sholawat Ringkas',
    category: 'matsur',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ',
    latin: 'Allāhumma ṣalli ‘alā Muḥammadin wa ‘alā āli Muḥammad.',
    translation: 'Ya Allah, limpahkanlah sholawat (rahmat) kepada Nabi Muhammad dan keluarga Nabi Muhammad.',
    source: 'HR. an-Nasa’i no. 1292 (shahih)',
    virtue: 'Barang siapa bersholawat kepada Nabi sekali, Allah membalasnya dengan sepuluh rahmat (HR. Muslim no. 408).',
    recommendedCount: 33,
  },
  {
    id: 'sholawat-nabi-keluarga',
    title: 'Sholawat Nabi, Istri & Keturunannya',
    category: 'matsur',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا صَلَّيْتَ عَلٰى آلِ إِبْرَاهِيْمَ، وَبَارِكْ عَلٰى مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ كَمَا بَارَكْتَ عَلٰى آلِ إِبْرَاهِيْمَ، إِنَّكَ حَمِيْدٌ مَجِيْدٌ',
    latin:
      'Allāhumma ṣalli ‘alā muḥammadin wa azwājihī wa żurriyyatihī kamā ṣallaita ‘alā āli ibrāhīm, wa bārik ‘alā muḥammadin wa azwājihī wa żurriyyatihī kamā bārakta ‘alā āli ibrāhīm, innaka ḥamīdum majīd.',
    translation:
      'Ya Allah, limpahkanlah rahmat kepada Nabi Muhammad, istri-istrinya, dan keturunannya sebagaimana Engkau melimpahkan rahmat kepada keluarga Nabi Ibrahim. Dan berkahilah Nabi Muhammad, istri-istrinya, dan keturunannya sebagaimana Engkau memberkahi keluarga Nabi Ibrahim. Sungguh Engkau Maha Terpuji lagi Maha Mulia.',
    source: 'HR. al-Bukhari no. 3369 & Muslim no. 407',
    virtue: 'Salah satu lafal sholawat shahih yang diajarkan Nabi SAW dari riwayat Abu Humaid as-Sa‘idi RA.',
    recommendedCount: 10,
  },
  {
    id: 'sholawat-ummi',
    title: 'Sholawat Ummi',
    category: 'matsur',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلٰى آلِهِ وَسَلِّمْ تَسْلِيْمًا',
    latin: 'Allāhumma ṣalli ‘alā muḥammadinin-nabiyyil-ummiyyi wa ‘alā ālihī wa sallim taslīmā.',
    translation:
      'Ya Allah, limpahkanlah rahmat dan salam kesejahteraan yang sempurna kepada Nabi Muhammad, Nabi yang ummi, beserta seluruh keluarganya.',
    source: 'Lafal dalam riwayat Ibnu Khuzaimah & ad-Daruquthni',
    virtue: 'Dianjurkan diperbanyak terutama pada malam dan hari Jumat sebagai wujud cinta kepada Rasulullah SAW.',
    recommendedCount: 80,
  },
  {
    id: 'sholawat-salam-rasul',
    title: 'Sholawat & Salam Ringkas',
    category: 'matsur',
    arabic: 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى نَبِيِّنَا مُحَمَّدٍ',
    latin: 'Allāhumma ṣalli wa sallim ‘alā nabiyyinā Muḥammad.',
    translation: 'Ya Allah, limpahkanlah rahmat dan salam kesejahteraan kepada Nabi kami Muhammad.',
    source: 'Mengamalkan perintah QS. al-Ahzab: 56 & HR. ath-Thabrani',
    virtue: 'Ringkas untuk dibaca sepuluh kali di pagi dan petang agar memperoleh syafaat di hari kiamat.',
    recommendedCount: 10,
  },

  // ===================== SHOLAWAT POPULER / GUBAHAN ULAMA =====================
  {
    id: 'sholawat-nariyah',
    title: 'Sholawat Nariyah (Tafrijiyah)',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ صَلَاةً كَامِلَةً وَسَلِّمْ سَلَامًا تَامًّا عَلٰى سَيِّدِنَا مُحَمَّدٍ الَّذِيْ تَنْحَلُّ بِهِ الْعُقَدُ وَتَنْفَرِجُ بِهِ الْكُرَبُ وَتُقْضٰى بِهِ الْحَوَائِجُ وَتُنَالُ بِهِ الرَّغَائِبُ وَحُسْنُ الْخَوَاتِمِ وَيُسْتَسْقَى الْغَمَامُ بِوَجْهِهِ الْكَرِيْمِ وَعَلٰى آلِهِ وَصَحْبِهِ فِيْ كُلِّ لَمْحَةٍ وَنَفَسٍ بِعَدَدِ كُلِّ مَعْلُوْمٍ لَكَ',
    latin:
      'Allāhumma ṣalli ṣalātan kāmilatan wa sallim salāman tāmman ‘alā sayyidinā muḥammadinillażī tanḥallu bihil-‘uqadu wa tanfariju bihil-kurabu wa tuqḍā bihil-ḥawā’iju wa tunālu bihir-ragā’ibu wa ḥusnul-khawātimi wa yustasqal-gamāmu biwajhihil-karīmi wa ‘alā ālihī wa ṣaḥbihī fī kulli lamḥatin wa nafasin bi‘adadi kulli ma‘lūmil lak.',
    translation:
      'Ya Allah, limpahkanlah sholawat yang sempurna dan salam yang utuh kepada junjungan kami Nabi Muhammad, yang dengan keberkahannya terurai segala ikatan, terlapangkan segala kesulitan, terpenuhi segala hajat, tercapai segala cita-cita dan akhir hayat yang baik, serta dicurahkan hujan dari awan karena kemuliaan wajahnya; juga kepada keluarga dan sahabatnya pada setiap kedipan mata dan hembusan napas sebanyak segala yang Engkau ketahui.',
    source: 'Gubahan Syaikh Ibrahim at-Tazi al-Maghribi (Sholawat Tafrijiyah)',
    virtue: 'Populer diamalkan untuk memohon kemudahan urusan, kelapangan hati, dan terpenuhinya hajat baik.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-thibbil-qulub',
    title: 'Sholawat Thibbil Qulub (Syifa)',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ طِبِّ الْقُلُوْبِ وَدَوَائِهَا، وَعَافِيَةِ الْأَبْدَانِ وَشِفَائِهَا، وَنُوْرِ الْأَبْصَارِ وَضِيَائِهَا، وَعَلٰى آلِهِ وَصَحْبِهِ وَسَلِّمْ',
    latin:
      'Allāhumma ṣalli ‘alā sayyidinā muḥammadin ṭibbil-qulūbi wa dawā’ihā, wa ‘āfiyatil-abdāni wa syifā’ihā, wa nūril-abṣāri wa ḍiyā’ihā, wa ‘alā ālihī wa ṣaḥbihī wa sallim.',
    translation:
      'Ya Allah, limpahkanlah rahmat kepada junjungan kami Nabi Muhammad, penyejuk hati dan obatnya, kesehatan badan dan penyembuhnya, cahaya penglihatan dan sinarnya, serta kepada keluarga dan sahabatnya, dan limpahkanlah pula salam kesejahteraan.',
    source: 'Masyhur dalam kitab Sa‘ādatud Dārain karya Syaikh Yusuf an-Nabhani',
    virtue: 'Banyak dibaca sebagai wasilah doa memohon ketenangan batin dan kesembuhan lahir batin atas izin Allah.',
    recommendedCount: 7,
  },
  {
    id: 'sholawat-munjiyat',
    title: 'Sholawat Munjiyat',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةً تُنْجِيْنَا بِهَا مِنْ جَمِيْعِ الْأَهْوَالِ وَالْآفَاتِ، وَتَقْضِيْ لَنَا بِهَا جَمِيْعَ الْحَاجَاتِ، وَتُطَهِّرُنَا بِهَا مِنْ جَمِيْعِ السَّيِّئَاتِ، وَتَرْفَعُنَا بِهَا عِنْدَكَ أَعْلَى الدَّرَجَاتِ، وَتُبَلِّغُنَا بِهَا أَقْصَى الْغَايَاتِ مِنْ جَمِيْعِ الْخَيْرَاتِ فِي الْحَيَاةِ وَبَعْدَ الْمَمَاتِ',
    latin:
      'Allāhumma ṣalli ‘alā sayyidinā muḥammadin ṣalātan tunjīnā bihā min jamī‘il-ahwāli wal-āfāt, wa taqḍī lanā bihā jamī‘al-ḥājāt, wa tuṭahhirunā bihā min jamī‘is-sayyi’āt, wa tarfa‘unā bihā ‘indaka a‘lad-darajāt, wa tuballigunā bihā aqṣal-gāyāti min jamī‘il-khairāti fil-ḥayāti wa ba‘dal-mamāt.',
    translation:
      'Ya Allah, limpahkanlah rahmat kepada junjungan kami Nabi Muhammad dengan sholawat yang dengannya Engkau menyelamatkan kami dari segala ketakutan dan bencana, memenuhi segala kebutuhan kami, menyucikan kami dari segala keburukan, mengangkat derajat kami di sisi-Mu setinggi-tingginya, dan menyampaikan kami pada tujuan tertinggi dari segala kebaikan selama hidup dan setelah wafat.',
    source: 'Gubahan Syaikh Shalih Musa adh-Dharir (termuat dalam Al-Fajrul Munir)',
    virtue: 'Sering dibaca dalam rangkaian doa tahlil dan doa memohon keselamatan dari musibah.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-fatih',
    title: 'Sholawat Fatih',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ الْفَاتِحِ لِمَا أُغْلِقَ، وَالْخَاتِمِ لِمَا سَبَقَ، وَالنَّاصِرِ الْحَقَّ بِالْحَقِّ، وَالْهَادِيْ إِلٰى صِرَاطِكَ الْمُسْتَقِيْمِ، صَلَّى اللّٰهُ عَلَيْهِ وَعَلٰى آلِهِ وَأَصْحَابِهِ حَقَّ قَدْرِهِ وَمِقْدَارِهِ الْعَظِيْمِ',
    latin:
      'Allāhumma ṣalli wa sallim wa bārik ‘alā sayyidinā muḥammadinil-fātiḥi limā ugliq, wal-khātimi limā sabaq, wan-nāṣiril-ḥaqqa bil-ḥaqq, wal-hādī ilā ṣirāṭikal-mustaqīm, ṣallallāhu ‘alaihi wa ‘alā ālihī wa aṣḥābihī ḥaqqa qadrihī wa miqdārihil-‘aẓīm.',
    translation:
      'Ya Allah, limpahkanlah rahmat, salam, dan keberkahan kepada junjungan kami Nabi Muhammad, pembuka segala yang terkunci, penutup para nabi terdahulu, pembela kebenaran dengan kebenaran, dan penunjuk jalan-Mu yang lurus; semoga rahmat Allah tercurah kepadanya, keluarga, dan sahabatnya sesuai derajat dan kedudukannya yang agung.',
    source: 'Gubahan Syaikh Muhammad al-Bakri',
    virtue: 'Diamalkan untuk memohon dibukakan pintu kebaikan, ilmu, dan hidayah di jalan yang lurus.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-badar',
    title: 'Sholawat Badar',
    category: 'populer',
    arabic:
      'صَلَاةُ اللّٰهِ سَلَامُ اللّٰهِ عَلٰى طٰهٰ رَسُوْلِ اللّٰهِ، صَلَاةُ اللّٰهِ سَلَامُ اللّٰهِ عَلٰى يٰسٓ حَبِيْبِ اللّٰهِ، تَوَسَّلْنَا بِبِسْمِ اللّٰهِ وَبِالْهَادِيْ رَسُوْلِ اللّٰهِ، وَكُلِّ مُجَاهِدٍ لِلّٰهِ بِأَهْلِ الْبَدْرِ يَا اللّٰهُ',
    latin:
      'Ṣalātullāhi salāmullāhi ‘alā Ṭāhā rasūlillāh, ṣalātullāhi salāmullāhi ‘alā Yāsīn ḥabībillāh. Tawassalnā bibismillāhi wa bil-hādī rasūlillāh, wa kulli mujāhidin lillāhi bi ahlil-badri yā Allāh.',
    translation:
      'Rahmat dan keselamatan Allah semoga tercurah kepada Thaha utusan Allah; rahmat dan keselamatan Allah semoga tercurah kepada Yasin kekasih Allah. Kami bertawasul dengan Bismillah dan dengan sang pemberi petunjuk utusan Allah, serta seluruh pejuang di jalan Allah bersama para ahli Badar, ya Allah.',
    source: 'Gubahan KH. Ali Manshur (Banyuwangi, 1962)',
    virtue: 'Sholawat Nusantara yang masyhur dibaca dalam majelis dzikir untuk memohon keberkahan dan perlindungan.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-nuril-anwar',
    title: 'Sholawat Nuril Anwar',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى نُوْرِ الْأَنْوَارِ وَسِرِّ الْأَسْرَارِ وَتِرْيَاقِ الْأَغْيَارِ وَمِفْتَاحِ بَابِ الْيَسَارِ سَيِّدِنَا وَمَوْلَانَا مُحَمَّدٍ الْمُخْتَارِ وَآلِهِ الْأَطْهَارِ وَأَصْحَابِهِ الْأَخْيَارِ عَدَدَ نِعَمِ اللّٰهِ وَإِفْضَالِهِ',
    latin:
      'Allāhumma ṣalli ‘alā nūril-anwāri wa sirril-asrāri wa tiryāqil-agyāri wa miftāḥi bābil-yasāri sayyidinā wa maulānā muḥammadinil-mukhtāri wa ālihil-aṭhāri wa aṣḥābihil-akhyāri ‘adada ni‘amillāhi wa ifḍālih.',
    translation:
      'Ya Allah, limpahkanlah rahmat kepada cahaya di atas segala cahaya, rahasia segala rahasia, penawar duka, dan pembuka pintu kemudahan, junjungan kami Nabi Muhammad yang terpilih, beserta keluarganya yang suci dan sahabatnya yang mulia, sebanyak bilangan nikmat dan karunia Allah.',
    source: 'Dinisbatkan kepada Syaikh Ahmad al-Badawi',
    virtue: 'Sering dibaca untuk menenteramkan hati dan memohon terangnya batin dalam menghadapi kesulitan.',
    recommendedCount: 7,
  },
  {
    id: 'sholawat-asyghil',
    title: 'Sholawat Asyghil',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَأَشْغِلِ الظَّالِمِيْنَ بِالظَّالِمِيْنَ، وَأَخْرِجْنَا مِنْ بَيْنِهِمْ سَالِمِيْنَ، وَعَلٰى آلِهِ وَصَحْبِهِ أَجْمَعِيْنَ',
    latin:
      'Allāhumma ṣalli ‘alā sayyidinā muḥammadin wa asygiliẓ-ẓālimīna biẓ-ẓālimīn, wa akhrijnā min bainihim sālimīn, wa ‘alā ālihī wa ṣaḥbihī ajma‘īn.',
    translation:
      'Ya Allah, limpahkanlah sholawat kepada junjungan kami Nabi Muhammad, dan sibukkanlah orang-orang zalim dengan orang-orang zalim lainnya, keluarkanlah kami dari tengah-tengah mereka dalam keadaan selamat, serta limpahkanlah pula sholawat kepada keluarga dan seluruh sahabat beliau.',
    source: 'Masyhur dalam kitab Al-Kawakibul Mudhi’ah (Habib Ahmad bin Umar al-Hinduan)',
    virtue: 'Diamalkan untuk memohon keselamatan dari kezaliman dan ketenteraman umat.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-busyro',
    title: 'Sholawat Busyro',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَاحِبِ الْبُشْرٰى صَلَاةً تُبَشِّرُنَا بِهَا وَأَهْلَنَا وَأَوْلَادَنَا وَجَمِيْعَ مَشَايِخِنَا وَمُعَلِّمِيْنَا وَطَلَبَتَنَا وَطَالِبَاتِنَا مِنْ يَوْمِنَا هٰذَا إِلٰى يَوْمِ الْآخِرَةِ',
    latin:
      'Allāhumma ṣalli wa sallim ‘alā sayyidinā muḥammadin ṣāḥibil-busyrā ṣalātan tubasysyirunā bihā wa ahlanā wa aulādanā wa jamī‘a masyāyikhinā wa mu‘allimīnā wa ṭalabatanā wa ṭālibātinā min yauminā hāżā ilā yaumil-ākhirah.',
    translation:
      'Ya Allah, limpahkanlah sholawat dan salam kepada junjungan kami Nabi Muhammad pembawa kabar gembira, dengan sholawat yang memberikan kabar gembira kepada kami, keluarga kami, anak-anak kami, seluruh guru dan pengajar kami, serta para penuntut ilmu putra dan putri, sejak hari ini hingga hari akhirat.',
    source: 'Ijazah masyhur Habib Segaf bin Hasan Baharun',
    virtue: 'Populer dibaca bakda Subuh (41×) untuk memohon kabar gembira, ketenangan, dan keberkahan keluarga.',
    recommendedCount: 41,
  },
  {
    id: 'sholawat-adrikni',
    title: 'Sholawat Adrikni (Qad Dhaqat)',
    category: 'populer',
    arabic: 'اَلصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا سَيِّدِيْ يَا رَسُوْلَ اللّٰهِ، قَدْ ضَاقَتْ حِيْلَتِيْ أَدْرِكْنِيْ',
    latin: 'Aṣ-ṣalātu was-salāmu ‘alaika yā sayyidī yā rasūlallāh, qad ḍāqat ḥīlatī adriknī.',
    translation:
      'Sholawat dan salam semoga tercurah atasmu wahai junjunganku, wahai Rasulullah; sungguh telah sempit upayaku, maka tolonglah aku (dengan syafaatmu atas izin Allah).',
    source: 'Termuat dalam kitab Afḍalush Ṣalawāt karya Syaikh Yusuf an-Nabhani',
    virtue: 'Sering dibaca saat menghadapi jalan buntu seraya tetap menggantungkan pertolongan hanya kepada Allah.',
    recommendedCount: 33,
  },
  {
    id: 'sholawat-burdah',
    title: 'Sholawat Burdah (Maulaya Shalli)',
    category: 'populer',
    arabic: 'مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا عَلٰى حَبِيْبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ',
    latin: 'Maulāya ṣalli wa sallim dā’iman abadan ‘alā ḥabībika khairil-khalqi kullihim.',
    translation:
      'Wahai Tuhanku, limpahkanlah sholawat dan salam senantiasa selama-lamanya kepada kekasih-Mu, sebaik-baik seluruh makhluk.',
    source: 'Qasidah al-Burdah karya Imam Muhammad al-Bushiri',
    virtue: 'Bait pembuka Qasidah Burdah yang masyhur dilantunkan untuk menumbuhkan mahabbah (cinta) kepada Nabi SAW.',
    recommendedCount: 11,
  },
  {
    id: 'sholawat-ya-nabi',
    title: 'Sholawat Ya Nabi Salam ‘Alaika',
    category: 'populer',
    arabic:
      'يَا نَبِيْ سَلَامٌ عَلَيْكَ، يَا رَسُوْلُ سَلَامٌ عَلَيْكَ، يَا حَبِيْبُ سَلَامٌ عَلَيْكَ، صَلَوَاتُ اللّٰهِ عَلَيْكَ',
    latin: 'Yā nabī salāmun ‘alaika, yā rasūlu salāmun ‘alaika, yā ḥabību salāmun ‘alaika, ṣalawātullāhi ‘alaika.',
    translation:
      'Wahai Nabi, salam sejahtera bagimu; wahai Rasul, salam sejahtera bagimu; wahai kekasih Allah, salam sejahtera bagimu; sholawat Allah semoga tercurah kepadamu.',
    source: 'Masyhur dalam bacaan Mahallul Qiyam (Maulid Barzanji & Simthud Durar)',
    virtue: 'Ungkapan salam penghormatan dan kerinduan kepada Rasulullah SAW yang luas dibaca di majelis maulid.',
    recommendedCount: 7,
  },
  {
    id: 'sholawat-aliyyil-qadri',
    title: 'Sholawat Al-Aliyyil Qadri',
    category: 'populer',
    arabic:
      'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ الْحَبِيْبِ الْعَالِي الْقَدْرِ الْعَظِيْمِ الْجَاهِ وَعَلٰى آلِهِ وَصَحْبِهِ وَسَلِّمْ',
    latin:
      'Allāhumma ṣalli wa sallim wa bārik ‘alā sayyidinā muḥammadinin-nabiyyil-ummiyyil-ḥabībil-‘ālil-qadril-‘aẓīmil-jāhi wa ‘alā ālihī wa ṣaḥbihī wa sallim.',
    translation:
      'Ya Allah, limpahkanlah rahmat, salam, dan keberkahan kepada junjungan kami Nabi Muhammad, Nabi yang ummi, kekasih yang tinggi derajatnya lagi agung kedudukannya, beserta keluarga dan sahabatnya, dan limpahkanlah pula salam kesejahteraan.',
    source: 'Termuat dalam kitab Afḍalush Ṣalawāt karya Syaikh Yusuf an-Nabhani',
    virtue: 'Lazim diamalkan para ulama pada malam Jumat untuk memohon keberkahan dan husnul khatimah.',
    recommendedCount: 10,
  },
] as const;
