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
  topic: string;
  difficulty: 1 | 2 | 3;
  isActive: boolean;
  isBackup: boolean;
  variantGroup: string;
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

const ANIMAL_LABELS: Record<SeaAnimalKind, string> = {
  penyu: "Penyu Hijau",
  "ikan-badut": "Ikan Badut",
  "bintang-laut": "Bintang Laut",
  "kuda-laut": "Kuda Laut",
  kepiting: "Kepiting Kecil",
  "ubur-ubur": "Ubur-Ubur",
  "lumba-kecil": "Lumba Kecil",
  gurita: "Gurita Ramah",
  "ikan-buntal": "Ikan Buntal",
  "kerang-mutiara": "Kerang Mutiara",
  "pari-manta": "Pari Manta",
  lobster: "Lobster Karang",
  dugong: "Dugong Sahabat",
  "belut-pita": "Belut Pita",
  "ikan-kupukupu": "Ikan Kupu-Kupu",
  "anjing-laut": "Anjing Laut",
  nautilus: "Nautilus",
  "hiu-paus": "Hiu Paus",
};

const ALL_KINDS: SeaAnimalKind[] = [
  "penyu",
  "ikan-badut",
  "bintang-laut",
  "kuda-laut",
  "kepiting",
  "ubur-ubur",
  "lumba-kecil",
  "gurita",
  "ikan-buntal",
  "kerang-mutiara",
  "pari-manta",
  "lobster",
  "dugong",
  "belut-pita",
  "ikan-kupukupu",
  "anjing-laut",
  "nautilus",
  "hiu-paus",
];

function pickDistractors(
  exclude: SeaAnimalKind,
  altA: SeaAnimalKind,
  altB: SeaAnimalKind
): [SeaAnimalKind, SeaAnimalKind] {
  const first =
    altA !== exclude
      ? altA
      : ALL_KINDS.find((k) => k !== exclude && k !== altB) ?? "penyu";
  const second =
    altB !== exclude && altB !== first
      ? altB
      : ALL_KINDS.find((k) => k !== exclude && k !== first) ?? "bintang-laut";
  return [first, second];
}

function makePickQuestion(input: {
  id: string;
  sortOrder: number;
  type: "pilih_gambar" | "pilih_jawaban";
  topic: string;
  difficulty: 1 | 2 | 3;
  isBackup: boolean;
  variantGroup: string;
  targetKind: SeaAnimalKind;
  targetName: string;
  distractorA: SeaAnimalKind;
  distractorB: SeaAnimalKind;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
}): BantuQuestion {
  const [dA, dB] = pickDistractors(
    input.targetKind,
    input.distractorA,
    input.distractorB
  );
  return {
    id: input.id,
    sortOrder: input.sortOrder,
    type: input.type,
    topic: input.topic,
    difficulty: input.difficulty,
    isActive: !input.isBackup,
    isBackup: input.isBackup,
    variantGroup: input.variantGroup,
    helpedAnimal: input.targetKind,
    helpedAnimalName: input.targetName,
    shortPrompt: input.shortPrompt,
    voicePrompt: input.voicePrompt,
    praiseFeedback: input.praiseFeedback,
    gentleRetryFeedback: input.gentleRetryFeedback,
    options: [
      {
        id: `${input.id}-ok`,
        label: input.targetName,
        animalKind: input.targetKind,
        isCorrect: true,
      },
      {
        id: `${input.id}-d1`,
        label: ANIMAL_LABELS[dA],
        animalKind: dA,
        isCorrect: false,
      },
      {
        id: `${input.id}-d2`,
        label: ANIMAL_LABELS[dB],
        animalKind: dB,
        isCorrect: false,
      },
    ],
  };
}

function makeCountQuestion(input: {
  id: string;
  sortOrder: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  isBackup: boolean;
  variantGroup: string;
  animalKind: SeaAnimalKind;
  animalName: string;
  itemLabelPrefix: string;
  count: number;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
}): BantuQuestion {
  return {
    id: input.id,
    sortOrder: input.sortOrder,
    type: "ketuk_hitung",
    topic: input.topic,
    difficulty: input.difficulty,
    isActive: !input.isBackup,
    isBackup: input.isBackup,
    variantGroup: input.variantGroup,
    helpedAnimal: input.animalKind,
    helpedAnimalName: input.animalName,
    shortPrompt: input.shortPrompt,
    voicePrompt: input.voicePrompt,
    praiseFeedback: input.praiseFeedback,
    gentleRetryFeedback: input.gentleRetryFeedback,
    targetCount: input.count,
    options: Array.from({ length: input.count }, (_, idx) => ({
      id: `${input.id}-cnt-${idx + 1}`,
      label: `${input.itemLabelPrefix} ${idx + 1}`,
      animalKind: input.animalKind,
      isCorrect: true,
    })),
  };
}

function makeOrderQuestion(input: {
  id: string;
  sortOrder: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  isBackup: boolean;
  variantGroup: string;
  helpedAnimal: SeaAnimalKind;
  helpedAnimalName: string;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
  steps: Array<{
    key: string;
    label: string;
    kind: SeaAnimalKind;
    sizeScale: number;
  }>;
}): BantuQuestion {
  const orderedIds = input.steps.map((s) => `${input.id}-${s.key}`);
  // Display initially scrambled order deterministically
  const displaySteps = [input.steps[1], input.steps[2], input.steps[0]];
  return {
    id: input.id,
    sortOrder: input.sortOrder,
    type: "urutkan",
    topic: input.topic,
    difficulty: input.difficulty,
    isActive: !input.isBackup,
    isBackup: input.isBackup,
    variantGroup: input.variantGroup,
    helpedAnimal: input.helpedAnimal,
    helpedAnimalName: input.helpedAnimalName,
    shortPrompt: input.shortPrompt,
    voicePrompt: input.voicePrompt,
    praiseFeedback: input.praiseFeedback,
    gentleRetryFeedback: input.gentleRetryFeedback,
    targetOrderIds: orderedIds,
    options: displaySteps.map((s) => ({
      id: `${input.id}-${s.key}`,
      label: s.label,
      animalKind: s.kind,
      sizeScale: s.sizeScale,
      isCorrect: true,
    })),
  };
}

function makeTakeQuestion(input: {
  id: string;
  sortOrder: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  isBackup: boolean;
  variantGroup: string;
  animalKind: SeaAnimalKind;
  animalName: string;
  itemPrefix: string;
  targetCount: number;
  poolSize: number;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
}): BantuQuestion {
  return {
    id: input.id,
    sortOrder: input.sortOrder,
    type: "ambil_sejumlah",
    topic: input.topic,
    difficulty: input.difficulty,
    isActive: !input.isBackup,
    isBackup: input.isBackup,
    variantGroup: input.variantGroup,
    helpedAnimal: input.animalKind,
    helpedAnimalName: input.animalName,
    shortPrompt: input.shortPrompt,
    voicePrompt: input.voicePrompt,
    praiseFeedback: input.praiseFeedback,
    gentleRetryFeedback: input.gentleRetryFeedback,
    targetCount: input.targetCount,
    options: Array.from({ length: input.poolSize }, (_, idx) => ({
      id: `${input.id}-take-${idx + 1}`,
      label: `${input.itemPrefix} ${idx + 1}`,
      animalKind: input.animalKind,
      isCorrect: true,
    })),
  };
}

function makeSyllableQuestion(input: {
  id: string;
  sortOrder: number;
  topic: string;
  difficulty: 1 | 2 | 3;
  isBackup: boolean;
  variantGroup: string;
  helpedAnimal: SeaAnimalKind;
  helpedAnimalName: string;
  targetSyllables: string[];
  distractorSyllable: string;
  shortPrompt: string;
  voicePrompt: string;
  praiseFeedback: string;
  gentleRetryFeedback: string;
}): BantuQuestion {
  const opts: BantuOption[] = [
    ...input.targetSyllables.map((syl, idx) => ({
      id: `${input.id}-syl-${idx + 1}`,
      label: syl,
      syllable: syl,
      animalKind: input.helpedAnimal,
      isCorrect: true,
    })),
    {
      id: `${input.id}-syl-dist`,
      label: input.distractorSyllable,
      syllable: input.distractorSyllable,
      animalKind:
        input.helpedAnimal === "kuda-laut" ? "ubur-ubur" : "kuda-laut",
      isCorrect: false,
    },
  ];
  // Put last syllable first by default so children actively order it
  const reordered = [...opts.slice(1), opts[0]];

  return {
    id: input.id,
    sortOrder: input.sortOrder,
    type: "susun_suku_kata",
    topic: input.topic,
    difficulty: input.difficulty,
    isActive: !input.isBackup,
    isBackup: input.isBackup,
    variantGroup: input.variantGroup,
    helpedAnimal: input.helpedAnimal,
    helpedAnimalName: input.helpedAnimalName,
    shortPrompt: input.shortPrompt,
    voicePrompt: input.voicePrompt,
    praiseFeedback: input.praiseFeedback,
    gentleRetryFeedback: input.gentleRetryFeedback,
    targetSyllables: input.targetSyllables,
    options: reordered,
  };
}

interface PaudChapterSpec {
  topic: string;
  countRange: [number, number, number, number, number]; // 5 distinct counts across active/backup
  itemName: string;
  companionKind: SeaAnimalKind;
  extraKinds: [SeaAnimalKind, SeaAnimalKind, SeaAnimalKind, SeaAnimalKind];
  colorOrCluePrompt: string;
}

const PAUD_CHAPTER_SPECS: Record<string, PaudChapterSpec> = {
  "paud-penyu-warna": {
    topic: "warna-laguna-penyu",
    countRange: [2, 3, 4, 2, 3],
    itemName: "Daun Lamun",
    companionKind: "bintang-laut",
    extraKinds: ["ikan-badut", "kuda-laut", "ubur-ubur", "dugong"],
    colorOrCluePrompt: "bertempurung hijau cerah",
  },
  "paud-ikan-hitung": {
    topic: "hitung-anemon-ikan",
    countRange: [1, 2, 3, 4, 3],
    itemName: "Ikan Anemon",
    companionKind: "lumba-kecil",
    extraKinds: ["kerang-mutiara", "kuda-laut", "penyu", "kepiting"],
    colorOrCluePrompt: "bergaris oranye putih",
  },
  "paud-bintang-bentuk": {
    topic: "bentuk-pasir-bintang",
    countRange: [2, 4, 5, 3, 4],
    itemName: "Bintang Pasir",
    companionKind: "kerang-mutiara",
    extraKinds: ["ikan-buntal", "nautilus", "kepiting", "penyu"],
    colorOrCluePrompt: "bersudut lima di pasir",
  },
  "paud-kuda-laut-suara": {
    topic: "bunyi-rumput-laut",
    countRange: [3, 2, 4, 5, 2],
    itemName: "Nada Gelembung",
    companionKind: "ubur-ubur",
    extraKinds: ["lumba-kecil", "kerang-mutiara", "ikan-badut", "belut-pita"],
    colorOrCluePrompt: "berbunyi tik-tik lembut",
  },
  "paud-kepiting-kiri-kanan": {
    topic: "arah-kiri-kanan-pantai",
    countRange: [2, 5, 3, 4, 5],
    itemName: "Langkah Pantai",
    companionKind: "lobster",
    extraKinds: ["bintang-laut", "penyu", "kerang-mutiara", "anjing-laut"],
    colorOrCluePrompt: "berjalan ke samping di batu",
  },
  "paud-ubur-pelan": {
    topic: "irama-tenang-ubur",
    countRange: [3, 4, 2, 5, 3],
    itemName: "Tari Pelan",
    companionKind: "belut-pita",
    extraKinds: ["pari-manta", "kuda-laut", "penyu", "nautilus"],
    colorOrCluePrompt: "mengapung lembut seperti payung",
  },
  "paud-dugong-lamun": {
    topic: "bekal-padang-lamun",
    countRange: [4, 5, 3, 2, 4],
    itemName: "Ikat Lamun",
    companionKind: "penyu",
    extraKinds: ["ikan-kupukupu", "nautilus", "ikan-badut", "bintang-laut"],
    colorOrCluePrompt: "makan daun lamun hijau segar",
  },
  "paud-belut-gua": {
    topic: "panjang-pendek-gua",
    countRange: [2, 3, 5, 4, 2],
    itemName: "Kristal Gua",
    companionKind: "gurita",
    extraKinds: ["kerang-mutiara", "kepiting", "ubur-ubur", "kuda-laut"],
    colorOrCluePrompt: "panjang biru bergaris kuning",
  },
  "paud-kupukupu-kapal": {
    topic: "pasangan-perahu-kayu",
    countRange: [3, 5, 4, 2, 5],
    itemName: "Dek Perahu",
    companionKind: "anjing-laut",
    extraKinds: ["ikan-badut", "bintang-laut", "penyu", "lumba-kecil"],
    colorOrCluePrompt: "berwarna kuning di perahu kayu",
  },
};

function buildPaudBank(chapter: MockChapter): BantuQuestion[] {
  const spec = PAUD_CHAPTER_SPECS[chapter.id] ?? {
    topic: chapter.themeKey || chapter.id,
    countRange: [2, 3, 4, 5, 3] as [number, number, number, number, number],
    itemName: "Sahabat Laut",
    companionKind: "lumba-kecil" as SeaAnimalKind,
    extraKinds: ["bintang-laut", "kerang-mutiara", "ubur-ubur", "penyu"] as [
      SeaAnimalKind,
      SeaAnimalKind,
      SeaAnimalKind,
      SeaAnimalKind,
    ],
    colorOrCluePrompt: `tinggal di ${chapter.habitatNote}`,
  };

  const [c1, c2, c3, c4, c5] = spec.countRange;
  const compName = ANIMAL_LABELS[spec.companionKind];

  return [
    // 6 Active Questions (sortOrder 1..6)
    makePickQuestion({
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_gambar",
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "identitas-utama",
      targetKind: chapter.animalKind,
      targetName: chapter.animalName,
      distractorA: spec.extraKinds[0],
      distractorB: spec.extraKinds[1],
      shortPrompt: `Pilih gambar ${chapter.animalName} (${spec.colorOrCluePrompt})!`,
      voicePrompt: `Ayo temukan gambar ${chapter.animalName} yang ${spec.colorOrCluePrompt}!`,
      praiseFeedback: `Hebat! Itu benar-benar ${chapter.animalName}!`,
      gentleRetryFeedback: `Hampir! Yuk cari gambar ${chapter.animalName} pelan-pelan.`,
    }),
    makeCountQuestion({
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "hitung-utama",
      animalKind: chapter.animalKind,
      animalName: chapter.animalName,
      itemLabelPrefix: spec.itemName,
      count: c1,
      shortPrompt: `Ketuk sambil hitung ${c1} ${spec.itemName}!`,
      voicePrompt: `Ayo ketuk ${c1} ${spec.itemName} satu per satu sambil berhitung pelan!`,
      praiseFeedback: `Pas ${c1}! Pintar sekali berhitung di ${chapter.habitatNote}!`,
      gentleRetryFeedback: `Teruskan ketuk sampai ${c1} ya!`,
    }),
    makePickQuestion({
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      type: "pilih_gambar",
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "teman-sehabitat",
      targetKind: spec.companionKind,
      targetName: compName,
      distractorA: spec.extraKinds[2],
      distractorB: spec.extraKinds[3],
      shortPrompt: `Temani ${chapter.animalName}: pilih gambar ${compName}!`,
      voicePrompt: `${chapter.animalName} mengundang ${compName}. Mana gambar ${compName}?`,
      praiseFeedback: `Hore! ${compName} senang diajak bermain!`,
      gentleRetryFeedback: `Pelan-pelan ya, coba cari gambar ${compName}.`,
    }),
    makeCountQuestion({
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "hitung-kedua",
      animalKind: spec.extraKinds[0],
      animalName: ANIMAL_LABELS[spec.extraKinds[0]],
      itemLabelPrefix: ANIMAL_LABELS[spec.extraKinds[0]],
      count: c2,
      shortPrompt: `Hitung ${c2} ${ANIMAL_LABELS[spec.extraKinds[0]]} di ${chapter.habitatNote}!`,
      voicePrompt: `Mari ketuk ${c2} ${ANIMAL_LABELS[spec.extraKinds[0]]} satu demi satu!`,
      praiseFeedback: `Bagus! Tepat ${c2} teman sudah terhitung!`,
      gentleRetryFeedback: `Ayo ketuk terus hingga berjumlah ${c2}.`,
    }),
    makePickQuestion({
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      type: "pilih_gambar",
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "cari-ekstra",
      targetKind: spec.extraKinds[1],
      targetName: ANIMAL_LABELS[spec.extraKinds[1]],
      distractorA: chapter.animalKind,
      distractorB: spec.companionKind,
      shortPrompt: `Mana ${ANIMAL_LABELS[spec.extraKinds[1]]} yang ada di bab ${chapter.title}?`,
      voicePrompt: `Cari gambar ${ANIMAL_LABELS[spec.extraKinds[1]]} yang bermain di sekitar sini ya.`,
      praiseFeedback: `Tepat sekali! Itu ${ANIMAL_LABELS[spec.extraKinds[1]]}!`,
      gentleRetryFeedback: `Belum tepat, yuk coba pilih ${ANIMAL_LABELS[spec.extraKinds[1]]}.`,
    }),
    makeCountQuestion({
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      topic: spec.topic,
      difficulty: 3,
      isBackup: false,
      variantGroup: "hitung-tantangan",
      animalKind: spec.companionKind,
      animalName: compName,
      itemLabelPrefix: spec.itemName,
      count: c3,
      shortPrompt: `Ketuk sambil hitung ${c3} ${spec.itemName} bersama ${compName}!`,
      voicePrompt: `Hitung pelan sampai ${c3} ya, lalu lihat kejutannya!`,
      praiseFeedback: `Luar biasa! Kamu berhasil menghitung ${c3} dengan tenang!`,
      gentleRetryFeedback: `Sedikit lagi sampai ${c3} ya.`,
    }),

    // 4 Backup Questions for Anti-Memorization Rotation (sortOrder 7..10)
    makePickQuestion({
      id: `${chapter.id}-b1`,
      sortOrder: 7,
      type: "pilih_gambar",
      topic: spec.topic,
      difficulty: 1,
      isBackup: true,
      variantGroup: "identitas-utama",
      targetKind: chapter.animalKind,
      targetName: chapter.animalName,
      distractorA: spec.companionKind,
      distractorB: spec.extraKinds[2],
      shortPrompt: `Siapa tuan rumah di ${chapter.habitatNote}? Pilih ${chapter.animalName}!`,
      voicePrompt: `Siapa sahabat utama di ${chapter.habitatNote}? Ketuk gambar ${chapter.animalName}!`,
      praiseFeedback: `Benar! ${chapter.animalName} menyambutmu dengan ramah!`,
      gentleRetryFeedback: `Coba lihat lagi gambar ${chapter.animalName} ya.`,
    }),
    makeCountQuestion({
      id: `${chapter.id}-b2`,
      sortOrder: 8,
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "hitung-utama",
      animalKind: spec.extraKinds[2],
      animalName: ANIMAL_LABELS[spec.extraKinds[2]],
      itemLabelPrefix: ANIMAL_LABELS[spec.extraKinds[2]],
      count: c4,
      shortPrompt: `Ketuk ${c4} ${ANIMAL_LABELS[spec.extraKinds[2]]} yang muncul!`,
      voicePrompt: `Ada ${c4} ${ANIMAL_LABELS[spec.extraKinds[2]]} lewat di sini. Ayo ketuk sambil berhitung!`,
      praiseFeedback: `Pintar! ${c4} sahabat laut sudah dihitung rapi!`,
      gentleRetryFeedback: `Lanjutkan ketuk hingga mencapai angka ${c4}.`,
    }),
    makePickQuestion({
      id: `${chapter.id}-b3`,
      sortOrder: 9,
      type: "pilih_gambar",
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "cari-ekstra",
      targetKind: spec.extraKinds[3],
      targetName: ANIMAL_LABELS[spec.extraKinds[3]],
      distractorA: spec.extraKinds[0],
      distractorB: spec.extraKinds[1],
      shortPrompt: `Temukan ${ANIMAL_LABELS[spec.extraKinds[3]]} di antara teman laut!`,
      voicePrompt: `Mana gambar ${ANIMAL_LABELS[spec.extraKinds[3]]}? Ketuk pelan-pelan ya.`,
      praiseFeedback: `Asyik! Kamu menemukan ${ANIMAL_LABELS[spec.extraKinds[3]]}!`,
      gentleRetryFeedback: `Belum ketemu? Yuk cari ${ANIMAL_LABELS[spec.extraKinds[3]]} lagi.`,
    }),
    makeCountQuestion({
      id: `${chapter.id}-b4`,
      sortOrder: 10,
      topic: spec.topic,
      difficulty: 3,
      isBackup: true,
      variantGroup: "hitung-tantangan",
      animalKind: chapter.animalKind,
      animalName: chapter.animalName,
      itemLabelPrefix: spec.itemName,
      count: c5,
      shortPrompt: `Hitung ${c5} gelembung ${spec.itemName} untuk ${chapter.animalName}!`,
      voicePrompt: `Ketuk ${c5} gelembung ${spec.itemName} satu per satu bersama Duma!`,
      praiseFeedback: `Hebat! Semua ${c5} gelembung sudah dihitung!`,
      gentleRetryFeedback: `Ayo hitung sampai ${c5} dengan tenang.`,
    }),
  ];
}

interface TkaChapterSpec {
  topic: string;
  orderAscLabel: [string, string, string];
  orderAscKinds: [SeaAnimalKind, SeaAnimalKind, SeaAnimalKind];
  orderDescLabel: [string, string, string];
  orderDescKinds: [SeaAnimalKind, SeaAnimalKind, SeaAnimalKind];
  clueQuestionPrompt: string;
  clueQuestionVoice: string;
  clueTarget: SeaAnimalKind;
  clueDistractors: [SeaAnimalKind, SeaAnimalKind];
  secondaryPrompt: string;
  secondaryVoice: string;
  secondaryTarget: SeaAnimalKind;
  secondaryDistractors: [SeaAnimalKind, SeaAnimalKind];
}

const TKA_CHAPTER_SPECS: Record<string, TkaChapterSpec> = {
  "tka-gurita-urut": {
    topic: "urut-ukuran-batu-gurita",
    orderAscLabel: ["Kecil", "Sedang", "Besar"],
    orderAscKinds: ["kuda-laut", "kerang-mutiara", "gurita"],
    orderDescLabel: ["Besar", "Sedang", "Kecil"],
    orderDescKinds: ["penyu", "ikan-buntal", "bintang-laut"],
    clueQuestionPrompt: "Mana hewan yang punya delapan lengan lentur?",
    clueQuestionVoice: "Teman mana yang memakai delapan lengan lentur untuk menyusun batu?",
    clueTarget: "gurita",
    clueDistractors: ["kepiting", "lobster"],
    secondaryPrompt: "Pilih penghuni celah karang yang menyimpan mutiara!",
    secondaryVoice: "Hewan karang mana yang membuka cangkangnya memperlihatkan mutiara?",
    secondaryTarget: "kerang-mutiara",
    secondaryDistractors: ["ikan-badut", "penyu"],
  },
  "tka-kerang-besar-kecil": {
    topic: "banding-ukuran-mutiara",
    orderAscLabel: ["Mungil", "Tanggung", "Jumbo"],
    orderAscKinds: ["ikan-badut", "kerang-mutiara", "dugong"],
    orderDescLabel: ["Jumbo", "Tanggung", "Mungil"],
    orderDescKinds: ["hiu-paus", "penyu", "kuda-laut"],
    clueQuestionPrompt: "Siapa pembuat mutiara di Teras Karang?",
    clueQuestionVoice: "Pilih hewan cangkang yang membuat mutiara berkilau!",
    clueTarget: "kerang-mutiara",
    clueDistractors: ["ubur-ubur", "ikan-kupukupu"],
    secondaryPrompt: "Mana teman bertubuh paling besar di teras karang?",
    secondaryVoice: "Antara teman berikut, mana yang tubuhnya paling besar?",
    secondaryTarget: "dugong",
    secondaryDistractors: ["bintang-laut", "kepiting"],
  },
  "tka-buntal-pola": {
    topic: "pola-kipas-laut",
    orderAscLabel: ["Pendek", "Sedang", "Panjang"],
    orderAscKinds: ["bintang-laut", "ikan-buntal", "belut-pita"],
    orderDescLabel: ["Lebar", "Sedang", "Ramping"],
    orderDescKinds: ["pari-manta", "ikan-buntal", "kuda-laut"],
    clueQuestionPrompt: "Hewan mana yang bisa menggembung bulat seperti bola?",
    clueQuestionVoice: "Teman laut mana yang bisa menggembung bulat di Taman Kipas?",
    clueTarget: "ikan-buntal",
    clueDistractors: ["belut-pita", "lobster"],
    secondaryPrompt: "Pilih teman bertubuh panjang seperti pita warna!",
    secondaryVoice: "Mana sahabat yang tubuhnya panjang menyerupai pita?",
    secondaryTarget: "belut-pita",
    secondaryDistractors: ["kepiting", "kerang-mutiara"],
  },
  "tka-kuda-pasang": {
    topic: "pasangan-terumbu-pelangi",
    orderAscLabel: ["Tipis", "Sedang", "Tebal"],
    orderAscKinds: ["kuda-laut", "ikan-kupukupu", "anjing-laut"],
    orderDescLabel: ["Tinggi", "Sedang", "Rendah"],
    orderDescKinds: ["pari-manta", "ikan-badut", "kepiting"],
    clueQuestionPrompt: "Mana hewan yang ekornya melingkar memegang terumbu?",
    clueQuestionVoice: "Hewan mana di Terumbu Pelangi yang berpegangan memakai ekor mungilnya?",
    clueTarget: "kuda-laut",
    clueDistractors: ["ikan-buntal", "kerang-mutiara"],
    secondaryPrompt: "Pilih ikan kuning bergaris yang suka berpasangan dua-dua!",
    secondaryVoice: "Mana ikan kuning bergaris hitam yang berenang berpasangan?",
    secondaryTarget: "ikan-kupukupu",
    secondaryDistractors: ["gurita", "nautilus"],
  },
  "tka-lobster-kelompok": {
    topic: "kelompok-ciri-tubuh",
    orderAscLabel: ["Ringan", "Sedang", "Berat"],
    orderAscKinds: ["ubur-ubur", "kepiting", "lobster"],
    orderDescLabel: ["Bercapit Besar", "Sedang", "Mungil"],
    orderDescKinds: ["lobster", "kepiting", "ikan-badut"],
    clueQuestionPrompt: "Pilih teman piknik yang memiliki dua capit merah kuat!",
    clueQuestionVoice: "Siapa ketua piknik Lengkung Batu yang mempunyai dua capit besar?",
    clueTarget: "lobster",
    clueDistractors: ["lumba-kecil", "ubur-ubur"],
    secondaryPrompt: "Mana hewan lain yang juga berjalan dengan capit di lantai batu?",
    secondaryVoice: "Selain lobster, hewan mana yang juga punya capit dan berjalan ke samping?",
    secondaryTarget: "kepiting",
    secondaryDistractors: ["pari-manta", "dugong"],
  },
  "tka-penyu-jejak": {
    topic: "jejak-arus-gerbang",
    orderAscLabel: ["Gerbang 1", "Gerbang 2", "Gerbang 3"],
    orderAscKinds: ["ikan-badut", "penyu", "lumba-kecil"],
    orderDescLabel: ["Terakhir", "Tengah", "Pertama"],
    orderDescKinds: ["hiu-paus", "penyu", "kuda-laut"],
    clueQuestionPrompt: "Pilih penunjuk jalan yang punya tempurung kuat!",
    clueQuestionVoice: "Siapa penunjuk jalan bertempurung yang membaca gelembung di gerbang karang?",
    clueTarget: "penyu",
    clueDistractors: ["ubur-ubur", "ikan-kupukupu"],
    secondaryPrompt: "Mana sahabat lincah yang melompat di atas gelombang arus?",
    secondaryVoice: "Teman mana yang suka melompat lincah bersama arus penyu?",
    secondaryTarget: "lumba-kecil",
    secondaryDistractors: ["kerang-mutiara", "kepiting"],
  },
  "tka-anjing-laut-rumput": {
    topic: "tinggi-pendek-ladang-rumput",
    orderAscLabel: ["Pendek", "Sedang", "Tinggi"],
    orderAscKinds: ["bintang-laut", "kuda-laut", "anjing-laut"],
    orderDescLabel: ["Paling Tinggi", "Sedang", "Paling Pendek"],
    orderDescKinds: ["anjing-laut", "belut-pita", "kerang-mutiara"],
    clueQuestionPrompt: "Siapa sahabat ceria yang meluncur di ladang rumput tinggi?",
    clueQuestionVoice: "Mana Anjing Laut yang senang melompat di ladang rumput laut?",
    clueTarget: "anjing-laut",
    clueDistractors: ["lobster", "ikan-buntal"],
    secondaryPrompt: "Pilih teman yang bersembunyi di antara akar rumput laut!",
    secondaryVoice: "Hewan panjang warna biru kuning mana yang suka bersembunyi di dasar ladang?",
    secondaryTarget: "belut-pita",
    secondaryDistractors: ["pari-manta", "penyu"],
  },
  "tka-nautilus-kolam": {
    topic: "bilik-spiral-kolam-hangat",
    orderAscLabel: ["Bilik 1", "Bilik 2", "Bilik 3"],
    orderAscKinds: ["ubur-ubur", "nautilus", "dugong"],
    orderDescLabel: ["Kamar Luar", "Tengah", "Kamar Dalam"],
    orderDescKinds: ["nautilus", "kerang-mutiara", "bintang-laut"],
    clueQuestionPrompt: "Hewan mana yang rumahnya berbentuk cangkang spiral persik?",
    clueQuestionVoice: "Cari hewan laut yang memiliki cangkang melingkar spiral di kolam hangat!",
    clueTarget: "nautilus",
    clueDistractors: ["ikan-badut", "anjing-laut"],
    secondaryPrompt: "Mana hewan lembut yang ikut menari di gelembung hangat?",
    secondaryVoice: "Teman mana yang berenang lembut dengan tentakel ungu di kolam hangat?",
    secondaryTarget: "ubur-ubur",
    secondaryDistractors: ["lobster", "kepiting"],
  },
  "tka-kupukupu-terumbu": {
    topic: "antrean-jembatan-terumbu",
    orderAscLabel: ["Baris 1", "Baris 2", "Baris 3"],
    orderAscKinds: ["ikan-kupukupu", "penyu", "pari-manta"],
    orderDescLabel: ["Rombongan 3", "Rombongan 2", "Rombongan 1"],
    orderDescKinds: ["dugong", "ikan-kupukupu", "ikan-badut"],
    clueQuestionPrompt: "Pilih penjaga jembatan terumbu berwarna kuning garis!",
    clueQuestionVoice: "Mana Ikan Kupu-Kupu yang menjaga lalu lintas jembatan terumbu?",
    clueTarget: "ikan-kupukupu",
    clueDistractors: ["gurita", "nautilus"],
    secondaryPrompt: "Mana teman bertubuh sayap lebar yang meluncur di atas jembatan?",
    secondaryVoice: "Siapa yang meluncur di atas jembatan karang dengan sayap lebarnya?",
    secondaryTarget: "pari-manta",
    secondaryDistractors: ["kepiting", "kuda-laut"],
  },
};

function buildTkaBank(chapter: MockChapter): BantuQuestion[] {
  const spec = TKA_CHAPTER_SPECS[chapter.id] ?? {
    topic: chapter.themeKey || chapter.id,
    orderAscLabel: ["Kecil", "Sedang", "Besar"] as [string, string, string],
    orderAscKinds: ["kuda-laut", "kerang-mutiara", "penyu"] as [
      SeaAnimalKind,
      SeaAnimalKind,
      SeaAnimalKind,
    ],
    orderDescLabel: ["Besar", "Sedang", "Kecil"] as [string, string, string],
    orderDescKinds: ["pari-manta", "ikan-buntal", "bintang-laut"] as [
      SeaAnimalKind,
      SeaAnimalKind,
      SeaAnimalKind,
    ],
    clueQuestionPrompt: `Mana teman utama di ${chapter.habitatNote}?`,
    clueQuestionVoice: `${chapter.animalName} tinggal di ${chapter.habitatNote}. Mana gambarnya?`,
    clueTarget: chapter.animalKind,
    clueDistractors: ["kepiting", "ubur-ubur"] as [SeaAnimalKind, SeaAnimalKind],
    secondaryPrompt: `Pilih teman yang ikut membantu di ${chapter.title}!`,
    secondaryVoice: `Ketuk sahabat karang di bab ${chapter.title}!`,
    secondaryTarget: "kerang-mutiara" as SeaAnimalKind,
    secondaryDistractors: ["lobster", "penyu"] as [SeaAnimalKind, SeaAnimalKind],
  };

  return [
    // 6 Active Questions
    makePickQuestion({
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "ciri-utama",
      targetKind: spec.clueTarget,
      targetName: ANIMAL_LABELS[spec.clueTarget],
      distractorA: spec.clueDistractors[0],
      distractorB: spec.clueDistractors[1],
      shortPrompt: spec.clueQuestionPrompt,
      voicePrompt: spec.clueQuestionVoice,
      praiseFeedback: `Tepat sekali! ${ANIMAL_LABELS[spec.clueTarget]} berterima kasih padamu!`,
      gentleRetryFeedback: "Hampir pas! Yuk coba pilihan lain bersama Duma!",
    }),
    makeOrderQuestion({
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "urut-naik",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Urutkan dari ${spec.orderAscLabel[0].toUpperCase()} ke ${spec.orderAscLabel[2].toUpperCase()}!`,
      voicePrompt: `Ayo ketuk berurutan mulai dari ${spec.orderAscLabel[0]}, ${spec.orderAscLabel[1]}, lalu ${spec.orderAscLabel[2]}!`,
      praiseFeedback: `Rapi sekali! Urutan ${spec.orderAscLabel.join(" → ")} tepat!`,
      gentleRetryFeedback: `Yuk mulai dari ${spec.orderAscLabel[0]} dulu ya!`,
      steps: [
        { key: "s1", label: spec.orderAscLabel[0], kind: spec.orderAscKinds[0], sizeScale: 0.72 },
        { key: "s2", label: spec.orderAscLabel[1], kind: spec.orderAscKinds[1], sizeScale: 0.96 },
        { key: "s3", label: spec.orderAscLabel[2], kind: spec.orderAscKinds[2], sizeScale: 1.24 },
      ],
    }),
    makePickQuestion({
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "teman-karang",
      targetKind: spec.secondaryTarget,
      targetName: ANIMAL_LABELS[spec.secondaryTarget],
      distractorA: spec.secondaryDistractors[0],
      distractorB: spec.secondaryDistractors[1],
      shortPrompt: spec.secondaryPrompt,
      voicePrompt: spec.secondaryVoice,
      praiseFeedback: `Benar! ${ANIMAL_LABELS[spec.secondaryTarget]} tersenyum senang!`,
      gentleRetryFeedback: `Coba cari gambar ${ANIMAL_LABELS[spec.secondaryTarget]} pelan-pelan.`,
    }),
    makeOrderQuestion({
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "urut-turun",
      helpedAnimal: spec.orderDescKinds[0],
      helpedAnimalName: ANIMAL_LABELS[spec.orderDescKinds[0]],
      shortPrompt: `Urutkan dari ${spec.orderDescLabel[0].toUpperCase()} ke ${spec.orderDescLabel[2].toUpperCase()}!`,
      voicePrompt: `Sekarang ketuk mulai dari ${spec.orderDescLabel[0]}, ${spec.orderDescLabel[1]}, lalu ${spec.orderDescLabel[2]}!`,
      praiseFeedback: `Luar biasa! Susunanmu rapi sekali!`,
      gentleRetryFeedback: `Mulai dari ${spec.orderDescLabel[0]} lebih dulu ya!`,
      steps: [
        { key: "d1", label: spec.orderDescLabel[0], kind: spec.orderDescKinds[0], sizeScale: 1.24 },
        { key: "d2", label: spec.orderDescLabel[1], kind: spec.orderDescKinds[1], sizeScale: 0.96 },
        { key: "d3", label: spec.orderDescLabel[2], kind: spec.orderDescKinds[2], sizeScale: 0.72 },
      ],
    }),
    makePickQuestion({
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "habitat-check",
      targetKind: chapter.animalKind,
      targetName: chapter.animalName,
      distractorA: spec.orderDescKinds[2],
      distractorB: spec.orderAscKinds[0],
      shortPrompt: `Siapa yang tinggal di ${chapter.habitatNote}?`,
      voicePrompt: `Di ${chapter.habitatNote}, siapa sahabat utama kita hari ini?`,
      praiseFeedback: `Sip! ${chapter.animalName} memang tinggal di ${chapter.habitatNote}!`,
      gentleRetryFeedback: `Ingat cerita Intip tadi di ${chapter.habitatNote} ya.`,
    }),
    makeOrderQuestion({
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      topic: spec.topic,
      difficulty: 3,
      isBackup: false,
      variantGroup: "urut-gabung",
      helpedAnimal: spec.secondaryTarget,
      helpedAnimalName: ANIMAL_LABELS[spec.secondaryTarget],
      shortPrompt: `Susun lagi dari ukuran KECIL ke BESAR di ${chapter.habitatNote}!`,
      voicePrompt: `Ketuk dari yang paling kecil ke yang paling besar untuk menutup perjalanan ini!`,
      praiseFeedback: "Hebat! Semua perbandingan dan urutan selesai rapi!",
      gentleRetryFeedback: "Cari ukuran yang paling kecil terlebih dahulu ya!",
      steps: [
        { key: "m1", label: "Kecil", kind: spec.orderAscKinds[0], sizeScale: 0.72 },
        { key: "m2", label: "Sedang", kind: spec.secondaryTarget, sizeScale: 0.96 },
        { key: "m3", label: "Besar", kind: spec.orderDescKinds[0], sizeScale: 1.24 },
      ],
    }),

    // 4 Backup Questions
    makePickQuestion({
      id: `${chapter.id}-b1`,
      sortOrder: 7,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: true,
      variantGroup: "ciri-utama",
      targetKind: spec.orderAscKinds[0],
      targetName: ANIMAL_LABELS[spec.orderAscKinds[0]],
      distractorA: spec.orderDescKinds[0],
      distractorB: spec.secondaryTarget,
      shortPrompt: `Pilih teman yang paling ${spec.orderAscLabel[0].toLowerCase()} di antara pilihan ini!`,
      voicePrompt: `Dari tiga gambar ini, mana teman yang ukurannya ${spec.orderAscLabel[0].toLowerCase()}?`,
      praiseFeedback: `Tepat! ${ANIMAL_LABELS[spec.orderAscKinds[0]]} memang pas!`,
      gentleRetryFeedback: `Yuk bandingkan bentuk ketiganya pelan-pelan.`,
    }),
    makeOrderQuestion({
      id: `${chapter.id}-b2`,
      sortOrder: 8,
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "urut-naik",
      helpedAnimal: spec.orderAscKinds[2],
      helpedAnimalName: ANIMAL_LABELS[spec.orderAscKinds[2]],
      shortPrompt: `Susun tiga sahabat dari KECIL ke BESAR!`,
      voicePrompt: `Ayo urutkan tiga teman laut berikut dari kecil sampai besar!`,
      praiseFeedback: "Bagus sekali! Urutannya sangat tepat!",
      gentleRetryFeedback: "Pilih gambar yang terlihat paling kecil dulu ya.",
      steps: [
        { key: "b2a", label: "Kecil", kind: spec.orderAscKinds[0], sizeScale: 0.72 },
        { key: "b2b", label: "Sedang", kind: spec.clueTarget, sizeScale: 0.96 },
        { key: "b2c", label: "Besar", kind: spec.orderDescKinds[0], sizeScale: 1.24 },
      ],
    }),
    makePickQuestion({
      id: `${chapter.id}-b3`,
      sortOrder: 9,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "teman-karang",
      targetKind: spec.orderDescKinds[0],
      targetName: ANIMAL_LABELS[spec.orderDescKinds[0]],
      distractorA: spec.orderAscKinds[0],
      distractorB: spec.clueDistractors[0],
      shortPrompt: `Siapa yang paling ${spec.orderDescLabel[0].toLowerCase()} di Taman Karang?`,
      voicePrompt: `Antara sahabat ini, mana yang paling ${spec.orderDescLabel[0].toLowerCase()}?`,
      praiseFeedback: `Keren! Itu ${ANIMAL_LABELS[spec.orderDescKinds[0]]}!`,
      gentleRetryFeedback: `Coba lihat ukuran masing-masing gambar ya.`,
    }),
    makeOrderQuestion({
      id: `${chapter.id}-b4`,
      sortOrder: 10,
      topic: spec.topic,
      difficulty: 3,
      isBackup: true,
      variantGroup: "urut-turun",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Urutkan dari BESAR ke KECIL bersama ${chapter.animalName}!`,
      voicePrompt: `Ketuk mulai dari ukuran terbesar menuju yang terkecil ya!`,
      praiseFeedback: "Sempurna! Besar, sedang, kecil tersusun apik!",
      gentleRetryFeedback: "Mulai dari sahabat yang ukurannya paling besar dulu.",
      steps: [
        { key: "b4a", label: "Besar", kind: spec.orderDescKinds[0], sizeScale: 1.24 },
        { key: "b4b", label: "Sedang", kind: chapter.animalKind, sizeScale: 0.96 },
        { key: "b4c", label: "Kecil", kind: spec.orderDescKinds[2], sizeScale: 0.72 },
      ],
    }),
  ];
}

interface TkbChapterSpec {
  topic: string;
  takeItemName: string;
  takeCounts: [number, number, number]; // distinct take targets
  words: [
    { syls: [string, string]; distractor: string; word: string },
    { syls: [string, string]; distractor: string; word: string },
    { syls: [string, string]; distractor: string; word: string },
    { syls: [string, string]; distractor: string; word: string },
  ];
  extraKind: SeaAnimalKind;
}

const TKB_CHAPTER_SPECS: Record<string, TkbChapterSpec> = {
  "tkb-pari-suku-kata": {
    topic: "suku-kata-gua-pari",
    takeItemName: "Lampu Gua",
    takeCounts: [2, 4, 3],
    words: [
      { syls: ["PA", "RI"], distractor: "KU", word: "Pari" },
      { syls: ["LA", "UT"], distractor: "BI", word: "Laut" },
      { syls: ["BI", "RU"], distractor: "MA", word: "Biru" },
      { syls: ["GU", "A"], distractor: "TO", word: "Gua" },
    ],
    extraKind: "ubur-ubur",
  },
  "tkb-gurita-ambil": {
    topic: "ambil-mutiara-kapal-selam",
    takeItemName: "Mutiara Cahaya",
    takeCounts: [3, 5, 4],
    words: [
      { syls: ["KA", "PAL"], distractor: "JU", word: "Kapal" },
      { syls: ["SE", "LAM"], distractor: "RO", word: "Selam" },
      { syls: ["GU", "RI"], distractor: "ME", word: "Guri" },
      { syls: ["BI", "MA"], distractor: "SA", word: "Bima" },
    ],
    extraKind: "kerang-mutiara",
  },
  "tkb-ubur-lampu": {
    topic: "lentera-pos-cahaya",
    takeItemName: "Lentera Ubur",
    takeCounts: [4, 5, 3],
    words: [
      { syls: ["LAM", "PU"], distractor: "KI", word: "Lampu" },
      { syls: ["SI", "NAR"], distractor: "BU", word: "Sinar" },
      { syls: ["U", "BUR"], distractor: "TA", word: "Ubur" },
      { syls: ["CA", "HA"], distractor: "MO", word: "Caha" },
    ],
    extraKind: "nautilus",
  },
  "tkb-lobster-kata": {
    topic: "prasasti-batu-lobster",
    takeItemName: "Batu Prasasti",
    takeCounts: [3, 6, 4],
    words: [
      { syls: ["BA", "TU"], distractor: "SI", word: "Batu" },
      { syls: ["KA", "RANG"], distractor: "LO", word: "Karang" },
      { syls: ["TA", "MAN"], distractor: "NU", word: "Taman" },
      { syls: ["LE", "O"], distractor: "PA", word: "Leo" },
    ],
    extraKind: "pari-manta",
  },
  "tkb-buntal-bekal": {
    topic: "ransel-bekal-dermaga",
    takeItemName: "Kotak Bekal",
    takeCounts: [4, 6, 5],
    words: [
      { syls: ["BE", "KAL"], distractor: "PU", word: "Bekal" },
      { syls: ["LA", "MUN"], distractor: "RI", word: "Lamun" },
      { syls: ["KOM", "PAS"], distractor: "TE", word: "Kompas" },
      { syls: ["BU", "AH"], distractor: "KA", word: "Buah" },
    ],
    extraKind: "dugong",
  },
  "tkb-kerang-kisah": {
    topic: "gulungan-kisah-kerang",
    takeItemName: "Gulungan Kisah",
    takeCounts: [2, 5, 4],
    words: [
      { syls: ["KI", "SAH"], distractor: "PA", word: "Kisah" },
      { syls: ["BU", "KU"], distractor: "LA", word: "Buku" },
      { syls: ["KA", "BAR"], distractor: "RI", word: "Kabar" },
      { syls: ["BI", "JAK"], distractor: "DO", word: "Bijak" },
    ],
    extraKind: "nautilus",
  },
  "tkb-hiu-paus-palung": {
    topic: "plankton-palung-hiu-paus",
    takeItemName: "Plankton Biru",
    takeCounts: [5, 6, 4],
    words: [
      { syls: ["PA", "LUNG"], distractor: "KI", word: "Palung" },
      { syls: ["DA", "LAM"], distractor: "BO", word: "Dalam" },
      { syls: ["HI", "PO"], distractor: "MA", word: "Hipo" },
      { syls: ["BIN", "TIK"], distractor: "SA", word: "Bintik" },
    ],
    extraKind: "ubur-ubur",
  },
  "tkb-lumba-kapal": {
    topic: "peta-bangkai-kapal",
    takeItemName: "Penanda Peta",
    takeCounts: [4, 6, 3],
    words: [
      { syls: ["PE", "TA"], distractor: "RU", word: "Peta" },
      { syls: ["LUM", "BA"], distractor: "KI", word: "Lumba" },
      { syls: ["DEK", "KAP"], distractor: "MO", word: "Dekap" },
      { syls: ["LI", "NO"], distractor: "BA", word: "Lino" },
    ],
    extraKind: "ikan-kupukupu",
  },
  "tkb-nautilus-arus": {
    topic: "pesan-terowongan-arus",
    takeItemName: "Botol Pesan",
    takeCounts: [5, 6, 3],
    words: [
      { syls: ["PE", "SAN"], distractor: "KU", word: "Pesan" },
      { syls: ["A", "RUS"], distractor: "BI", word: "Arus" },
      { syls: ["HA", "NGAT"], distractor: "LO", word: "Hangat" },
      { syls: ["NO", "RI"], distractor: "PA", word: "Nori" },
    ],
    extraKind: "hiu-paus",
  },
};

function buildTkbBank(chapter: MockChapter): BantuQuestion[] {
  const spec = TKB_CHAPTER_SPECS[chapter.id] ?? {
    topic: chapter.themeKey || chapter.id,
    takeItemName: "Mutiara",
    takeCounts: [3, 4, 5] as [number, number, number],
    words: [
      { syls: ["LA", "UT"] as [string, string], distractor: "BI", word: "Laut" },
      { syls: ["KA", "RANG"] as [string, string], distractor: "PO", word: "Karang" },
      { syls: ["BA", "TU"] as [string, string], distractor: "SA", word: "Batu" },
      { syls: ["GU", "A"] as [string, string], distractor: "MI", word: "Gua" },
    ] as [
      { syls: [string, string]; distractor: string; word: string },
      { syls: [string, string]; distractor: string; word: string },
      { syls: [string, string]; distractor: string; word: string },
      { syls: [string, string]; distractor: string; word: string },
    ],
    extraKind: "pari-manta" as SeaAnimalKind,
  };

  const [t1, t2, t3] = spec.takeCounts;
  const [w1, w2, w3, w4] = spec.words;

  return [
    // 6 Active Questions
    makePickQuestion({
      id: `${chapter.id}-q1`,
      sortOrder: 1,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "identitas-tkb",
      targetKind: chapter.animalKind,
      targetName: chapter.animalName,
      distractorA: spec.extraKind,
      distractorB: "ikan-buntal",
      shortPrompt: `Bantu temukan ${chapter.animalName} di ${chapter.habitatNote}!`,
      voicePrompt: `Ketuk gambar ${chapter.animalName} untuk memulai petualangan di ${chapter.habitatNote}!`,
      praiseFeedback: `Keren! ${chapter.animalName} siap dibantu!`,
      gentleRetryFeedback: `Yuk cari gambar ${chapter.animalName} pelan-pelan.`,
    }),
    makeTakeQuestion({
      id: `${chapter.id}-q2`,
      sortOrder: 2,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "ambil-utama",
      animalKind: spec.extraKind,
      animalName: ANIMAL_LABELS[spec.extraKind],
      itemPrefix: spec.takeItemName,
      targetCount: t1,
      poolSize: Math.max(t1 + 2, 5),
      shortPrompt: `Ambil tepat ${t1} ${spec.takeItemName} untuk ${chapter.animalName}!`,
      voicePrompt: `${chapter.animalName} butuh ${t1} ${spec.takeItemName}. Ketuk ${t1} benda lalu tekan Selesai Ambil!`,
      praiseFeedback: `Pas ${t1}! ${chapter.animalName} senang sekali!`,
      gentleRetryFeedback: `Hitung lagi pelan-pelan ya, butuhnya tepat ${t1}.`,
    }),
    makeSyllableQuestion({
      id: `${chapter.id}-q3`,
      sortOrder: 3,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "suku-utama",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      targetSyllables: w1.syls,
      distractorSyllable: w1.distractor,
      shortPrompt: `Susun suku kata menjadi kata: ${w1.syls.join(" - ")}`,
      voicePrompt: `Ketuk suku kata ${w1.syls[0]} lalu ${w1.syls[1]} untuk menyusun kata ${w1.word}!`,
      praiseFeedback: `${w1.syls.join(" - ")}, ${w1.word}! Kamu hebat menyusun bunyi!`,
      gentleRetryFeedback: `Dengarkan bunyinya lagi: ${w1.syls[0]} dulu, lalu ${w1.syls[1]}.`,
    }),
    makeTakeQuestion({
      id: `${chapter.id}-q4`,
      sortOrder: 4,
      topic: spec.topic,
      difficulty: 3,
      isBackup: false,
      variantGroup: "ambil-besar",
      animalKind: chapter.animalKind,
      animalName: chapter.animalName,
      itemPrefix: spec.takeItemName,
      targetCount: t2,
      poolSize: Math.max(t2 + 1, 6),
      shortPrompt: `Ambil tepat ${t2} ${spec.takeItemName}!`,
      voicePrompt: `Ayo ambil tepat ${t2} ${spec.takeItemName} lalu tekan Selesai Ambil!`,
      praiseFeedback: `Tepat ${t2}! Ketelitianmu luar biasa!`,
      gentleRetryFeedback: `Coba hitung isi keranjang hingga pas ${t2} ya.`,
    }),
    makeSyllableQuestion({
      id: `${chapter.id}-q5`,
      sortOrder: 5,
      topic: spec.topic,
      difficulty: 2,
      isBackup: false,
      variantGroup: "suku-kedua",
      helpedAnimal: spec.extraKind,
      helpedAnimalName: ANIMAL_LABELS[spec.extraKind],
      targetSyllables: w2.syls,
      distractorSyllable: w2.distractor,
      shortPrompt: `Susun suku kata menjadi kata: ${w2.syls.join(" - ")}`,
      voicePrompt: `Ketuk suku kata ${w2.syls[0]} lalu ${w2.syls[1]} supaya menjadi kata ${w2.word}!`,
      praiseFeedback: `${w2.syls.join(" - ")}, ${w2.word}! Pintar sekali!`,
      gentleRetryFeedback: `Yuk coba lagi: ketuk ${w2.syls[0]} dulu, lalu ${w2.syls[1]}.`,
    }),
    makePickQuestion({
      id: `${chapter.id}-q6`,
      sortOrder: 6,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: false,
      variantGroup: "teman-penutup",
      targetKind: spec.extraKind,
      targetName: ANIMAL_LABELS[spec.extraKind],
      distractorA: "kepiting",
      distractorB: "kuda-laut",
      shortPrompt: `Pilih ${ANIMAL_LABELS[spec.extraKind]} yang ikut membantu di ${chapter.title}!`,
      voicePrompt: `Mana ${ANIMAL_LABELS[spec.extraKind]} sahabat kita di bab ini?`,
      praiseFeedback: `Mantap! Yuk lanjut ke Buku Kerang Jurnalmu!`,
      gentleRetryFeedback: `Cari ${ANIMAL_LABELS[spec.extraKind]} ya, hampir selesai!`,
    }),

    // 4 Backup Questions
    makeSyllableQuestion({
      id: `${chapter.id}-b1`,
      sortOrder: 7,
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "suku-utama",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      targetSyllables: w3.syls,
      distractorSyllable: w3.distractor,
      shortPrompt: `Rangkai bunyi kata baru: ${w3.syls.join(" - ")}`,
      voicePrompt: `Susun suku kata ${w3.syls[0]} diikuti ${w3.syls[1]} untuk kata ${w3.word}!`,
      praiseFeedback: `${w3.syls.join(" - ")}, ${w3.word}! Bagus sekali!`,
      gentleRetryFeedback: `Mulai dari suku kata ${w3.syls[0]} ya.`,
    }),
    makeTakeQuestion({
      id: `${chapter.id}-b2`,
      sortOrder: 8,
      topic: spec.topic,
      difficulty: 2,
      isBackup: true,
      variantGroup: "ambil-utama",
      animalKind: chapter.animalKind,
      animalName: chapter.animalName,
      itemPrefix: spec.takeItemName,
      targetCount: t3,
      poolSize: Math.max(t3 + 2, 5),
      shortPrompt: `Ambil tepat ${t3} ${spec.takeItemName} ke jaring penolong!`,
      voicePrompt: `Kali ini masukkan tepat ${t3} ${spec.takeItemName} ke keranjang lalu tekan Selesai Ambil!`,
      praiseFeedback: `Tepat ${t3}! Hebat berhitung!`,
      gentleRetryFeedback: `Pastikan jumlah di keranjang sama dengan ${t3}.`,
    }),
    makeSyllableQuestion({
      id: `${chapter.id}-b3`,
      sortOrder: 9,
      topic: spec.topic,
      difficulty: 3,
      isBackup: true,
      variantGroup: "suku-kedua",
      helpedAnimal: spec.extraKind,
      helpedAnimalName: ANIMAL_LABELS[spec.extraKind],
      targetSyllables: w4.syls,
      distractorSyllable: w4.distractor,
      shortPrompt: `Susun suku kata penutup: ${w4.syls.join(" - ")}`,
      voicePrompt: `Ketuk suku kata ${w4.syls[0]} lalu ${w4.syls[1]} menjadi ${w4.word}!`,
      praiseFeedback: `${w4.syls.join(" - ")}, ${w4.word}! Kamu cerdas!`,
      gentleRetryFeedback: `Coba dengarkan lagi suku kata ${w4.syls[0]}.`,
    }),
    makePickQuestion({
      id: `${chapter.id}-b4`,
      sortOrder: 10,
      type: "pilih_jawaban",
      topic: spec.topic,
      difficulty: 1,
      isBackup: true,
      variantGroup: "identitas-tkb",
      targetKind: chapter.animalKind,
      targetName: chapter.animalName,
      distractorA: "bintang-laut",
      distractorB: "lobster",
      shortPrompt: `Siapa tokoh utama di ${chapter.habitatNote}?`,
      voicePrompt: `Siapa teman laut utama yang tinggal di ${chapter.habitatNote}?`,
      praiseFeedback: `Benar! Itu ${chapter.animalName}!`,
      gentleRetryFeedback: `Pilih ${chapter.animalName} ya.`,
    }),
  ];
}

export function getBantuQuestionsForChapter(
  chapter: MockChapter
): BantuQuestion[] {
  if (chapter.classId === "paud") return buildPaudBank(chapter);
  if (chapter.classId === "tka") return buildTkaBank(chapter);
  return buildTkbBank(chapter);
}

function shuffleCopy<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles option positions for choice/order/syllable questions so children
 * cannot memorize "rightmost card" or "topmost card".
 * Counting & take-count grids keep identical uniform cards.
 */
export function shuffleQuestionOptions(
  question: BantuQuestion,
  rng: () => number = Math.random
): BantuQuestion {
  if (
    question.type === "pilih_gambar" ||
    question.type === "pilih_jawaban" ||
    question.type === "urutkan" ||
    question.type === "susun_suku_kata"
  ) {
    const shuffled = shuffleCopy(question.options, rng);
    // Avoid keeping the exact same order for 3-option questions when rng produced identity
    if (
      shuffled.length >= 2 &&
      shuffled.every((o, i) => o.id === question.options[i]?.id)
    ) {
      [shuffled[0], shuffled[shuffled.length - 1]] = [
        shuffled[shuffled.length - 1],
        shuffled[0],
      ];
    }
    return { ...question, options: shuffled };
  }
  return question;
}

/**
 * Picks `targetSize` (default 6) questions from a chapter's bank:
 * 1. Prioritizes active/backup questions NOT in `recentlyServedIds`.
 * 2. Balances difficulty across easy/medium/challenge tiers when picking replacements.
 * 3. Prefers distinct `variantGroup` values so similar variants don't appear together.
 * 4. Randomizes question order & option order so repeat plays feel fresh.
 */
export function pickVariedSessionQuestions<
  T extends Pick<
    BantuQuestion,
    "id" | "difficulty" | "isActive" | "isBackup" | "variantGroup" | "type" | "options"
  >,
>(
  bank: T[],
  recentlyServedIds: Iterable<string> = [],
  targetSize = 6,
  rng: () => number = Math.random
): T[] {
  if (bank.length <= targetSize) {
    return shuffleCopy(bank, rng).map((q) =>
      "type" in q && "options" in q
        ? (shuffleQuestionOptions(q as unknown as BantuQuestion, rng) as unknown as T)
        : q
    );
  }

  const seenSet = new Set(recentlyServedIds);
  const unseen = shuffleCopy(
    bank.filter((q) => !seenSet.has(q.id)),
    rng
  );
  const seen = shuffleCopy(
    bank.filter((q) => seenSet.has(q.id)),
    rng
  );

  // Pick from unseen first, preferring unique variantGroups and balanced difficulties
  const selected: T[] = [];
  const usedGroups = new Set<string>();
  const diffCounts = new Map<number, number>([
    [1, 0],
    [2, 0],
    [3, 0],
  ]);

  const tryPickFromPool = (pool: T[], allowDuplicateGroup: boolean) => {
    // Sort candidate pool slightly by preferring underrepresented difficulty
    const sorted = [...pool].sort((a, b) => {
      const da = diffCounts.get(a.difficulty) ?? 0;
      const db = diffCounts.get(b.difficulty) ?? 0;
      return da - db;
    });
    for (const q of sorted) {
      if (selected.length >= targetSize) break;
      if (selected.some((s) => s.id === q.id)) continue;
      if (!allowDuplicateGroup && usedGroups.has(q.variantGroup)) continue;
      selected.push(q);
      usedGroups.add(q.variantGroup);
      diffCounts.set(q.difficulty, (diffCounts.get(q.difficulty) ?? 0) + 1);
    }
  };

  tryPickFromPool(unseen, false);
  tryPickFromPool(unseen, true);
  tryPickFromPool(seen, false);
  tryPickFromPool(seen, true);

  return shuffleCopy(selected, rng).map((q) =>
    "type" in q && "options" in q
      ? (shuffleQuestionOptions(q as unknown as BantuQuestion, rng) as unknown as T)
      : q
  );
}
