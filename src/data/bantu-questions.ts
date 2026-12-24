import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export type BantuQuestionType =
  | "pilih_gambar"
  | "ketuk_hitung"
  | "pilih_jawaban"
  | "urutkan"
  | "ambil_sejumlah"
  | "susun_suku_kata";

export interface BantuOption {
  id: string;
  label: string;
  animalKind: SeaAnimalKind;
  tintColor?: string;
  sizeScale?: number;
  syllable?: string;
  isCorrect: boolean;
}

export interface BantuQuestion {
  id: string;
  sortOrder: number;
  type: BantuQuestionType;
  helpedAnimal: SeaAnimalKind;
  helpedAnimalName: string;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
  targetCount?: number;
  targetSyllables?: string[];
  targetOrderIds?: string[];
  options: BantuOption[];
}

function buildPaudQuestions(chapter: MockChapter): BantuQuestion[] {
  return [
    {
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_gambar",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Pilih gambar ${chapter.animalName} untuk menolongnya!`,
      voicePrompt: `Soal satu. Mana gambar ${chapter.animalName}? Ketuk gambarnya ya.`,
      praiseFeedback: `Hebat! Itu benar-benar ${chapter.animalName}!`,
      gentleRetryFeedback: `Wah hampir! Ayo cari gambar ${chapter.animalName} pelan-pelan ya.`,
      options: [
        {
          id: "opt-1",
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "opt-2",
          label: "Bintang Laut",
          animalKind:
            chapter.animalKind === "bintang-laut" ? "kepiting" : "bintang-laut",
          isCorrect: false,
        },
        {
          id: "opt-3",
          label: "Ubur-Ubur",
          animalKind:
            chapter.animalKind === "ubur-ubur" ? "kuda-laut" : "ubur-ubur",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      type: "ketuk_hitung",
      helpedAnimal: "ikan-badut",
      helpedAnimalName: "Ikan Badut",
      shortPrompt: "Ketuk sambil hitung 3 teman ikan!",
      voicePrompt:
        "Soal dua. Ayo ketuk tiga teman ikan satu per satu sambil berhitung!",
      praiseFeedback: "Satu, dua, tiga! Pintar sekali berhitung!",
      gentleRetryFeedback: "Teruskan ketuk sampai tiga teman ikan ya.",
      targetCount: 3,
      options: [
        {
          id: "cnt-1",
          label: "Ikan Satu",
          animalKind: "ikan-badut",
          isCorrect: true,
        },
        {
          id: "cnt-2",
          label: "Ikan Dua",
          animalKind: "ikan-badut",
          isCorrect: true,
        },
        {
          id: "cnt-3",
          label: "Ikan Tiga",
          animalKind: "ikan-badut",
          isCorrect: true,
        },
      ],
    },
    {
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      type: "pilih_gambar",
      helpedAnimal: "bintang-laut",
      helpedAnimalName: "Bintang Laut",
      shortPrompt: "Pilih gambar Bintang Laut yang berkilau!",
      voicePrompt: "Soal tiga. Bintang Laut mencari temannya. Mana Bintang Laut?",
      praiseFeedback: "Hore! Bintang Laut senang bertemu temannya!",
      gentleRetryFeedback: "Yuk coba lagi! Cari teman yang berbentuk bintang.",
      options: [
        {
          id: "opt-3a",
          label: "Kerang Mutiara",
          animalKind: "kerang-mutiara",
          isCorrect: false,
        },
        {
          id: "opt-3b",
          label: "Bintang Laut",
          animalKind: "bintang-laut",
          isCorrect: true,
        },
        {
          id: "opt-3c",
          label: "Kepiting",
          animalKind: "kepiting",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      type: "ketuk_hitung",
      helpedAnimal: "penyu",
      helpedAnimalName: "Penyu Hijau",
      shortPrompt: "Ketuk sambil hitung 4 daun lamun untuk penyu!",
      voicePrompt:
        "Soal empat. Penyu lapar nih. Ketuk empat benda laut sambil dihitung ya!",
      praiseFeedback: "Empat benda sudah dihitung! Penyu kenyang dan senang!",
      gentleRetryFeedback: "Ayo ketuk lagi sampai empat ya!",
      targetCount: 4,
      options: [
        { id: "cnt-4a", label: "Satu", animalKind: "penyu", isCorrect: true },
        { id: "cnt-4b", label: "Dua", animalKind: "penyu", isCorrect: true },
        { id: "cnt-4c", label: "Tiga", animalKind: "penyu", isCorrect: true },
        { id: "cnt-4d", label: "Empat", animalKind: "penyu", isCorrect: true },
      ],
    },
    {
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      type: "pilih_gambar",
      helpedAnimal: "kuda-laut",
      helpedAnimalName: "Kuda Laut",
      shortPrompt: "Pilih gambar Kuda Laut kuning!",
      voicePrompt: "Soal lima. Mana teman kita Kuda Laut?",
      praiseFeedback: "Bagus sekali! Itu dia Kuda Laut!",
      gentleRetryFeedback: "Pelan-pelan ya, coba lihat bentuk Kuda Laut.",
      options: [
        {
          id: "opt-5a",
          label: "Ikan Buntal",
          animalKind: "ikan-buntal",
          isCorrect: false,
        },
        {
          id: "opt-5b",
          label: "Kuda Laut",
          animalKind: "kuda-laut",
          isCorrect: true,
        },
        {
          id: "opt-5c",
          label: "Gurita",
          animalKind: "gurita",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      type: "ketuk_hitung",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: "Ketuk 2 gelembung hadiah untuk sahabat laut!",
      voicePrompt:
        "Soal terakhir! Ketuk dua sahabat laut untuk merayakan tugas selesai!",
      praiseFeedback: "Yey! Semua enam tugas selesai! Yuk buka Jurnal!",
      gentleRetryFeedback: "Satu lagi ya, ketuk dua sahabat laut.",
      targetCount: 2,
      options: [
        {
          id: "cnt-6a",
          label: "Sahabat Satu",
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "cnt-6b",
          label: "Sahabat Dua",
          animalKind: "lumba-kecil",
          isCorrect: true,
        },
      ],
    },
  ];
}

function buildTkaQuestions(chapter: MockChapter): BantuQuestion[] {
  return [
    {
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_jawaban",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Mana rumah yang cocok untuk ${chapter.animalName}?`,
      voicePrompt: `Soal satu. ${chapter.animalName} tinggal di ${chapter.habitatNote}. Mana gambar ${chapter.animalName}?`,
      praiseFeedback: `Tepat sekali! ${chapter.animalName} berterima kasih padamu!`,
      gentleRetryFeedback: "Hampir pas! Yuk coba ketuk pilihan lainnya bersama Duma!",
      options: [
        {
          id: "tka-1a",
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "tka-1b",
          label: "Kepiting Pantai",
          animalKind:
            chapter.animalKind === "kepiting" ? "bintang-laut" : "kepiting",
          isCorrect: false,
        },
        {
          id: "tka-1c",
          label: "Ikan Buntal",
          animalKind:
            chapter.animalKind === "ikan-buntal" ? "penyu" : "ikan-buntal",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      type: "urutkan",
      helpedAnimal: "gurita",
      helpedAnimalName: "Gurita Ramah",
      shortPrompt: "Urutkan dari ukuran KECIL ke BESAR!",
      voicePrompt:
        "Soal dua. Ayo bantu Gurita mengetuk hewan mulai dari yang paling kecil ke yang paling besar!",
      praiseFeedback: "Rapi sekali! Dari kecil, sedang, lalu besar!",
      gentleRetryFeedback: "Yuk mulai dari yang paling kecil dulu ya!",
      targetOrderIds: ["ord-small", "ord-mid", "ord-big"],
      options: [
        {
          id: "ord-big",
          label: "Besar",
          animalKind: "gurita",
          sizeScale: 1.24,
          isCorrect: true,
        },
        {
          id: "ord-small",
          label: "Kecil",
          animalKind: "kuda-laut",
          sizeScale: 0.72,
          isCorrect: true,
        },
        {
          id: "ord-mid",
          label: "Sedang",
          animalKind: "kerang-mutiara",
          sizeScale: 0.96,
          isCorrect: true,
        },
      ],
    },
    {
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      type: "pilih_jawaban",
      helpedAnimal: "kerang-mutiara",
      helpedAnimalName: "Kerang Mutiara",
      shortPrompt: "Hewan mana yang membawa mutiara?",
      voicePrompt: "Soal tiga. Hewan laut mana yang menyimpan mutiara berkilau?",
      praiseFeedback: "Benar! Kerang Mutiara berkilau indah!",
      gentleRetryFeedback: "Ayo coba lagi! Cari gambar kerang yang terbuka.",
      options: [
        {
          id: "tka-3a",
          label: "Lobster Karang",
          animalKind: "lobster",
          isCorrect: false,
        },
        {
          id: "tka-3b",
          label: "Kerang Mutiara",
          animalKind: "kerang-mutiara",
          isCorrect: true,
        },
        {
          id: "tka-3c",
          label: "Ikan Badut",
          animalKind: "ikan-badut",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      type: "urutkan",
      helpedAnimal: "penyu",
      helpedAnimalName: "Penyu Karang",
      shortPrompt: "Urutkan dari ukuran BESAR ke KECIL!",
      voicePrompt:
        "Soal empat. Sekarang ketuk mulai dari yang paling besar menuju yang paling kecil!",
      praiseFeedback: "Luar biasa! Besar, sedang, kecil berurutan rapi!",
      gentleRetryFeedback: "Coba pilih yang paling besar lebih dulu ya!",
      targetOrderIds: ["ord2-big", "ord2-mid", "ord2-small"],
      options: [
        {
          id: "ord2-small",
          label: "Kecil",
          animalKind: "bintang-laut",
          sizeScale: 0.72,
          isCorrect: true,
        },
        {
          id: "ord2-big",
          label: "Besar",
          animalKind: "penyu",
          sizeScale: 1.24,
          isCorrect: true,
        },
        {
          id: "ord2-mid",
          label: "Sedang",
          animalKind: "ikan-buntal",
          sizeScale: 0.96,
          isCorrect: true,
        },
      ],
    },
    {
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      type: "pilih_jawaban",
      helpedAnimal: "lobster",
      helpedAnimalName: "Lobster Karang",
      shortPrompt: "Pilih hewan yang punya capit besar!",
      voicePrompt: "Soal lima. Mana sahabat laut yang punya dua capit?",
      praiseFeedback: "Sip! Lobster Karang tersenyum senang!",
      gentleRetryFeedback: "Yuk lihat lagi yang punya dua capit merah.",
      options: [
        {
          id: "tka-5a",
          label: "Ubur-Ubur",
          animalKind: "ubur-ubur",
          isCorrect: false,
        },
        {
          id: "tka-5b",
          label: "Lobster Karang",
          animalKind: "lobster",
          isCorrect: true,
        },
        {
          id: "tka-5c",
          label: "Kuda Laut",
          animalKind: "kuda-laut",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      type: "pilih_jawaban",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: "Mana hewan yang menemanimu di bab ini?",
      voicePrompt: `Soal keenam! Mana gambar ${chapter.animalName} sahabat kita di bab ini?`,
      praiseFeedback: "Hore! Enam soal selesai! Ayo lihat stikermu di Jurnal!",
      gentleRetryFeedback: `Cari ${chapter.animalName} ya, kamu pasti bisa!`,
      options: [
        {
          id: "tka-6a",
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "tka-6b",
          label: "Lumba Kecil",
          animalKind:
            chapter.animalKind === "lumba-kecil" ? "penyu" : "lumba-kecil",
          isCorrect: false,
        },
      ],
    },
  ];
}

function buildTkbQuestions(chapter: MockChapter): BantuQuestion[] {
  return [
    {
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_jawaban",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Bantu temukan ${chapter.animalName} di laut biru!`,
      voicePrompt: `Soal satu. Ketuk gambar ${chapter.animalName} untuk memulai petualangan!`,
      praiseFeedback: `Keren! ${chapter.animalName} siap dibantu!`,
      gentleRetryFeedback: `Yuk cari gambar ${chapter.animalName} pelan-pelan.`,
      options: [
        {
          id: "tkb-1a",
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "tkb-1b",
          label: "Ikan Buntal",
          animalKind:
            chapter.animalKind === "ikan-buntal" ? "kepiting" : "ikan-buntal",
          isCorrect: false,
        },
        {
          id: "tkb-1c",
          label: "Bintang Laut",
          animalKind:
            chapter.animalKind === "bintang-laut" ? "penyu" : "bintang-laut",
          isCorrect: false,
        },
      ],
    },
    {
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      type: "ambil_sejumlah",
      helpedAnimal: "gurita",
      helpedAnimalName: "Gurita Biru",
      shortPrompt: "Ambil tepat 3 kerang mutiara untuk Gurita!",
      voicePrompt:
        "Soal dua. Gurita butuh tiga mutiara. Ketuk tiga benda lalu tekan Selesai Ambil!",
      praiseFeedback: "Pas tiga! Gurita senang sekali!",
      gentleRetryFeedback: "Hitung lagi pelan-pelan ya, Gurita butuh tiga mutiara.",
      targetCount: 3,
      options: [
        { id: "tkb-2a", label: "Mutiara 1", animalKind: "kerang-mutiara", isCorrect: true },
        { id: "tkb-2b", label: "Mutiara 2", animalKind: "kerang-mutiara", isCorrect: true },
        { id: "tkb-2c", label: "Mutiara 3", animalKind: "kerang-mutiara", isCorrect: true },
        { id: "tkb-2d", label: "Mutiara 4", animalKind: "kerang-mutiara", isCorrect: true },
        { id: "tkb-2e", label: "Mutiara 5", animalKind: "kerang-mutiara", isCorrect: true },
      ],
    },
    {
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      type: "susun_suku_kata",
      helpedAnimal: "pari-manta",
      helpedAnimalName: "Pari Manta",
      shortPrompt: "Susun suku kata menjadi kata: PA - RI",
      voicePrompt:
        "Soal tiga. Ketuk suku kata PA lalu RI untuk menyusun kata Pari!",
      praiseFeedback: "PA - RI, Pari! Kamu hebat menyusun bunyi!",
      gentleRetryFeedback: "Dengarkan bunyinya lagi ya: PA dulu, lalu RI.",
      targetSyllables: ["PA", "RI"],
      options: [
        { id: "syl-ri", label: "RI", syllable: "RI", animalKind: "pari-manta", isCorrect: true },
        { id: "syl-pa", label: "PA", syllable: "PA", animalKind: "pari-manta", isCorrect: true },
        { id: "syl-ku", label: "KU", syllable: "KU", animalKind: "kuda-laut", isCorrect: false },
      ],
    },
    {
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      type: "ambil_sejumlah",
      helpedAnimal: "ubur-ubur",
      helpedAnimalName: "Ubur-Ubur Cahaya",
      shortPrompt: "Ambil tepat 4 lampu ubur-ubur!",
      voicePrompt:
        "Soal empat. Ayo ambil empat ubur-ubur cahaya lalu tekan Selesai Ambil!",
      praiseFeedback: "Empat cahaya menyala terang! Bagus sekali!",
      gentleRetryFeedback: "Coba hitung lagi sampai berjumlah empat ya.",
      targetCount: 4,
      options: [
        { id: "tkb-4a", label: "Lampu 1", animalKind: "ubur-ubur", isCorrect: true },
        { id: "tkb-4b", label: "Lampu 2", animalKind: "ubur-ubur", isCorrect: true },
        { id: "tkb-4c", label: "Lampu 3", animalKind: "ubur-ubur", isCorrect: true },
        { id: "tkb-4d", label: "Lampu 4", animalKind: "ubur-ubur", isCorrect: true },
        { id: "tkb-4e", label: "Lampu 5", animalKind: "ubur-ubur", isCorrect: true },
        { id: "tkb-4f", label: "Lampu 6", animalKind: "ubur-ubur", isCorrect: true },
      ],
    },
    {
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      type: "susun_suku_kata",
      helpedAnimal: "lumba-kecil",
      helpedAnimalName: "Sahabat Laut",
      shortPrompt: "Susun suku kata menjadi kata: LA - UT",
      voicePrompt:
        "Soal lima. Ketuk suku kata LA lalu UT supaya menjadi kata Laut!",
      praiseFeedback: "LA - UT, Laut! Pintar sekali!",
      gentleRetryFeedback: "Yuk coba lagi: ketuk LA dulu, lalu UT.",
      targetSyllables: ["LA", "UT"],
      options: [
        { id: "syl-ut", label: "UT", syllable: "UT", animalKind: "ubur-ubur", isCorrect: true },
        { id: "syl-bi", label: "BI", syllable: "BI", animalKind: "ikan-buntal", isCorrect: false },
        { id: "syl-la", label: "LA", syllable: "LA", animalKind: "lumba-kecil", isCorrect: true },
      ],
    },
    {
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      type: "pilih_jawaban",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: "Pilih sahabat laut yang kita bantu hari ini!",
      voicePrompt: `Soal keenam! Mana ${chapter.animalName} yang kita temani hari ini?`,
      praiseFeedback: "Selesai semua! Yuk buka Buku Kerang Jurnalmu!",
      gentleRetryFeedback: `Cari ${chapter.animalName} ya, hampir selesai!`,
      options: [
        {
          id: "tkb-6a",
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: "tkb-6b",
          label: "Kepiting",
          animalKind:
            chapter.animalKind === "kepiting" ? "penyu" : "kepiting",
          isCorrect: false,
        },
      ],
    },
  ];
}

export function getBantuQuestionsForChapter(
  chapter: MockChapter
): BantuQuestion[] {
  if (chapter.classId === "paud") return buildPaudQuestions(chapter);
  if (chapter.classId === "tka") return buildTkaQuestions(chapter);
  return buildTkbQuestions(chapter);
}
