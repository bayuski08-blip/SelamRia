export type DiveClassId = "paud" | "tka" | "tkb";

export type ChapterPartKind = "intip" | "utak-atik" | "bantu" | "jurnal";

export type ChapterPublishStatus = "draf" | "ditinjau" | "terbit";

export type SeaAnimalKind =
  | "penyu"
  | "ikan-badut"
  | "bintang-laut"
  | "kuda-laut"
  | "kepiting"
  | "ubur-ubur"
  | "lumba-kecil"
  | "gurita"
  | "ikan-buntal"
  | "kerang-mutiara"
  | "pari-manta"
  | "lobster";

export interface AnimalAvatar {
  id: string;
  label: string;
  animal: SeaAnimalKind;
  accentColor: string;
  softBg: string;
  voiceText: string;
}

export interface DiveClassPlace {
  id: DiveClassId;
  levelName: string;
  ageGroup: string;
  ageRange: string;
  placeTitle: string;
  placeSummary: string;
  voiceText: string;
  depthLabel: string;
  sceneTheme: "laguna-kerang" | "taman-karang" | "kapal-selam";
}

export interface MockChapter {
  id: string;
  classId: DiveClassId;
  sortOrder: number;
  title: string;
  animalName: string;
  animalKind: SeaAnimalKind;
  habitatNote: string;
  voiceText: string;
  isFreeTrial: boolean;
  isLockedMock: boolean;
  doneParts: number; // 0..4 (Intip, Utak-atik, Bantu, Jurnal)
  stickerLabel: string | null;
  publishStatus?: ChapterPublishStatus;
  scriptVersion?: number;
}

export function isChapterPublished(chapter: MockChapter): boolean {
  return (chapter.publishStatus ?? "terbit") === "terbit";
}

export interface ChapterObjectGuide {
  kind: ChapterPartKind;
  title: string;
  objectName: string;
  subtitle: string;
  voiceText: string;
}

export const ANIMAL_AVATARS: AnimalAvatar[] = [
  {
    id: "avatar-penyu",
    label: "Penyu Ceria",
    animal: "penyu",
    accentColor: "#2C9B78",
    softBg: "#D7F5EA",
    voiceText: "Aku Penyu Ceria! Ayo kita berenang pelan bersama!",
  },
  {
    id: "avatar-kuda-laut",
    label: "Kuda Laut",
    animal: "kuda-laut",
    accentColor: "#E58B35",
    softBg: "#FDE7C6",
    voiceText: "Aku Kuda Laut! Siap menemanimu menyelam!",
  },
  {
    id: "avatar-gurita",
    label: "Gurita Ramah",
    animal: "gurita",
    accentColor: "#9D65C9",
    softBg: "#EFE0FB",
    voiceText: "Aku Gurita Ramah! Delapan tanganku siap membantu!",
  },
  {
    id: "avatar-ikan-badut",
    label: "Ikan Badut",
    animal: "ikan-badut",
    accentColor: "#E66D4B",
    softBg: "#FFE2D9",
    voiceText: "Aku Ikan Badut! Ayo main di antara anemon!",
  },
  {
    id: "avatar-bintang-laut",
    label: "Bintang Laut",
    animal: "bintang-laut",
    accentColor: "#D88224",
    softBg: "#FFF1CE",
    voiceText: "Aku Bintang Laut! Berkilau di dasar pasir putih!",
  },
  {
    id: "avatar-pari-manta",
    label: "Pari Manta",
    animal: "pari-manta",
    accentColor: "#2673A8",
    softBg: "#D5EEFC",
    voiceText: "Aku Pari Manta! Ayo meluncur di laut biru!",
  },
];

export const DIVE_CLASSES: DiveClassPlace[] = [
  {
    id: "paud",
    levelName: "Pantai Dangkal",
    ageGroup: "PAUD",
    ageRange: "3–4 tahun",
    placeTitle: "Rumah Kerang Raksasa",
    placeSummary: "Laguna hangat penuh warna, bentuk dasar, dan berhitung pelan.",
    voiceText: "Kelas PAUD, Pantai Dangkal, usia tiga sampai empat tahun.",
    depthLabel: "Permukaan Cerah",
    sceneTheme: "laguna-kerang",
  },
  {
    id: "tka",
    levelName: "Taman Karang",
    ageGroup: "TK A",
    ageRange: "4–5 tahun",
    placeTitle: "Gerbang Taman Karang",
    placeSummary: "Taman karang warna-warni untuk mengurutkan ukuran dan pola laut.",
    voiceText: "Kelas TK A, Taman Karang, usia empat sampai lima tahun.",
    depthLabel: "Biru Laguna",
    sceneTheme: "taman-karang",
  },
  {
    id: "tkb",
    levelName: "Laut Biru",
    ageGroup: "TK B",
    ageRange: "5–6 tahun",
    placeTitle: "Kapal Selam Kunyit",
    placeSummary: "Kapal selam kuning kunyit dekat gua bercahaya untuk suku kata dan jumlah.",
    voiceText: "Kelas TK B, Laut Biru, usia lima sampai enam tahun.",
    depthLabel: "Laut Dalam Hangat",
    sceneTheme: "kapal-selam",
  },
];

export const CHAPTER_OBJECTS: ChapterObjectGuide[] = [
  {
    kind: "intip",
    title: "Intip",
    objectName: "Teropong",
    subtitle: "Lihat dan dengar cerita awal",
    voiceText: "Intip dengan teropong, mari kita kenalan dulu.",
  },
  {
    kind: "utak-atik",
    title: "Utak-atik",
    objectName: "Peti Mainan",
    subtitle: "Sentuh dan coba bebas tanpa salah",
    voiceText: "Utak-atik dengan peti mainan, ayo coba sentuh dan mainkan.",
  },
  {
    kind: "bantu",
    title: "Bantu",
    objectName: "Jaring Penolong",
    subtitle: "6 tugas seru menolong hewan laut",
    voiceText: "Bantu dengan jaring penolong, kita selesaikan enam tugas bersama.",
  },
  {
    kind: "jurnal",
    title: "Jurnal",
    objectName: "Buku Kerang",
    subtitle: "Lihat stiker dan pujian Duma",
    voiceText: "Jurnal buku kerang, tempat stiker dan kenangan belajarmu.",
  },
];

export const MOCK_CHAPTERS: Record<DiveClassId, MockChapter[]> = {
  paud: [
    {
      id: "paud-penyu-warna",
      classId: "paud",
      sortOrder: 1,
      title: "Warna Bersama Penyu",
      animalName: "Penyu Hijau",
      animalKind: "penyu",
      habitatNote: "Laguna lamun",
      voiceText: "Bab satu, Warna Bersama Penyu. Bab coba gratis!",
      isFreeTrial: true,
      isLockedMock: false,
      doneParts: 4,
      stickerLabel: "Stiker Penyu Pelangi",
    },
    {
      id: "paud-ikan-hitung",
      classId: "paud",
      sortOrder: 2,
      title: "Hitung Ikan Badut",
      animalName: "Ikan Badut",
      animalKind: "ikan-badut",
      habitatNote: "Anemon hangat",
      voiceText: "Bab dua, Hitung Ikan Badut.",
      isFreeTrial: false,
      isLockedMock: false,
      doneParts: 2,
      stickerLabel: null,
    },
    {
      id: "paud-bintang-bentuk",
      classId: "paud",
      sortOrder: 3,
      title: "Bentuk Bintang Laut",
      animalName: "Bintang Laut",
      animalKind: "bintang-laut",
      habitatNote: "Pasir putih dangkal",
      voiceText: "Bab tiga, Bentuk Bintang Laut.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "paud-kuda-laut-suara",
      classId: "paud",
      sortOrder: 4,
      title: "Bunyi Kuda Laut",
      animalName: "Kuda Laut",
      animalKind: "kuda-laut",
      habitatNote: "Rumpun rumput laut",
      voiceText: "Bab empat, Bunyi Kuda Laut.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "paud-kepiting-kiri-kanan",
      classId: "paud",
      sortOrder: 5,
      title: "Jalan Kepiting Kecil",
      animalName: "Kepiting Kecil",
      animalKind: "kepiting",
      habitatNote: "Batu pantai",
      voiceText: "Bab lima, Jalan Kepiting Kecil.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "paud-ubur-pelan",
      classId: "paud",
      sortOrder: 6,
      title: "Tari Ubur-Ubur",
      animalName: "Ubur-Ubur",
      animalKind: "ubur-ubur",
      habitatNote: "Arus tenang",
      voiceText: "Bab enam, Tari Ubur-Ubur.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
  ],
  tka: [
    {
      id: "tka-gurita-urut",
      classId: "tka",
      sortOrder: 1,
      title: "Urutan Batu Gurita",
      animalName: "Gurita Ramah",
      animalKind: "gurita",
      habitatNote: "Celah karang ungu",
      voiceText: "Bab satu, Urutan Batu Gurita. Bab coba gratis!",
      isFreeTrial: true,
      isLockedMock: false,
      doneParts: 4,
      stickerLabel: "Stiker Gurita Rapi",
    },
    {
      id: "tka-kerang-besar-kecil",
      classId: "tka",
      sortOrder: 2,
      title: "Ukuran Kerang Mutiara",
      animalName: "Kerang Mutiara",
      animalKind: "kerang-mutiara",
      habitatNote: "Teras karang",
      voiceText: "Bab dua, Ukuran Kerang Mutiara.",
      isFreeTrial: false,
      isLockedMock: false,
      doneParts: 1,
      stickerLabel: null,
    },
    {
      id: "tka-buntal-pola",
      classId: "tka",
      sortOrder: 3,
      title: "Pola Ikan Buntal",
      animalName: "Ikan Buntal",
      animalKind: "ikan-buntal",
      habitatNote: "Taman kipas laut",
      voiceText: "Bab tiga, Pola Ikan Buntal.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tka-kuda-pasang",
      classId: "tka",
      sortOrder: 4,
      title: "Pasangan Kuda Laut",
      animalName: "Kuda Laut",
      animalKind: "kuda-laut",
      habitatNote: "Terumbu pelangi",
      voiceText: "Bab empat, Pasangan Kuda Laut.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tka-lobster-kelompok",
      classId: "tka",
      sortOrder: 5,
      title: "Kelompok Lobster Karang",
      animalName: "Lobster Karang",
      animalKind: "lobster",
      habitatNote: "Lengkung batu",
      voiceText: "Bab lima, Kelompok Lobster Karang.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tka-penyu-jejak",
      classId: "tka",
      sortOrder: 6,
      title: "Jejak Arus Penyu",
      animalName: "Penyu Karang",
      animalKind: "penyu",
      habitatNote: "Gerbang karang",
      voiceText: "Bab enam, Jejak Arus Penyu.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
  ],
  tkb: [
    {
      id: "tkb-pari-suku-kata",
      classId: "tkb",
      sortOrder: 1,
      title: "Suku Kata Pari Manta",
      animalName: "Pari Manta",
      animalKind: "pari-manta",
      habitatNote: "Gua biru bercahaya",
      voiceText: "Bab satu, Suku Kata Pari Manta. Bab coba gratis!",
      isFreeTrial: true,
      isLockedMock: false,
      doneParts: 3,
      stickerLabel: null,
    },
    {
      id: "tkb-gurita-ambil",
      classId: "tkb",
      sortOrder: 2,
      title: "Ambil Mutiara Gurita",
      animalName: "Gurita Biru",
      animalKind: "gurita",
      habitatNote: "Dekat kapal selam",
      voiceText: "Bab dua, Ambil Mutiara Gurita.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tkb-ubur-lampu",
      classId: "tkb",
      sortOrder: 3,
      title: "Lampu Ubur-Ubur",
      animalName: "Ubur-Ubur Cahaya",
      animalKind: "ubur-ubur",
      habitatNote: "Palung hangat",
      voiceText: "Bab tiga, Lampu Ubur-Ubur.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tkb-lobster-kata",
      classId: "tkb",
      sortOrder: 4,
      title: "Rangkai Kata Lobster",
      animalName: "Lobster Laut",
      animalKind: "lobster",
      habitatNote: "Taman batu biru",
      voiceText: "Bab empat, Rangkai Kata Lobster.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tkb-buntal-bekal",
      classId: "tkb",
      sortOrder: 5,
      title: "Bekal Ikan Buntal",
      animalName: "Ikan Buntal",
      animalKind: "ikan-buntal",
      habitatNote: "Dermaga selam",
      voiceText: "Bab lima, Bekal Ikan Buntal.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
    {
      id: "tkb-kerang-kisah",
      classId: "tkb",
      sortOrder: 6,
      title: "Kisah Kerang Tua",
      animalName: "Kerang Mutiara",
      animalKind: "kerang-mutiara",
      habitatNote: "Gua berkilau",
      voiceText: "Bab enam, Kisah Kerang Tua.",
      isFreeTrial: false,
      isLockedMock: true,
      doneParts: 0,
      stickerLabel: null,
    },
  ],
};

export function getAllMockChapters(): MockChapter[] {
  return [
    ...MOCK_CHAPTERS.paud,
    ...MOCK_CHAPTERS.tka,
    ...MOCK_CHAPTERS.tkb,
  ];
}

export function getMockChapterById(chapterId: string): {
  chapter: MockChapter;
  diveClass: DiveClassPlace;
} | null {
  const chapter = getAllMockChapters().find((c) => c.id === chapterId);
  if (!chapter) return null;
  const diveClass =
    DIVE_CLASSES.find((cls) => cls.id === chapter.classId) ?? DIVE_CLASSES[0];
  return { chapter, diveClass };
}
