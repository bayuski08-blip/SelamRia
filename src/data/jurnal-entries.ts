import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export interface JurnalEntryData {
  stickerTitle: string;
  stickerNote: string;
  stickerVoice: string;
  animalKind: SeaAnimalKind;
  animalName: string;
  animalMemory: string;
  animalVoice: string;
  dumaPraiseTitle: string;
  dumaPraiseText: string;
  dumaPraiseVoice: string;
  accentColor: string;
  softBg: string;
}

const SPECIFIC_JURNAL_ENTRIES: Record<string, JurnalEntryData> = {
  "paud-penyu-warna": {
    stickerTitle: "Stiker Penyu Pelangi",
    stickerNote: "Karang di laguna ikut mekar warna-warni bersamamu!",
    stickerVoice: "Ting! Ini Stiker Penyu Pelangi milikmu!",
    animalKind: "penyu",
    animalName: "Penyu Hijau",
    animalMemory:
      "Penyu Hijau senang kamu sudah mengenal warna laut dan daun lamun.",
    animalVoice: "Ini Penyu Hijau, sahabatmu di Pantai Dangkal!",
    dumaPraiseTitle: "Kamu hebat sekali menyelam hari ini!",
    dumaPraiseText:
      "Duma bangga melihatmu berani mencoba warna dan membantu Penyu Hijau dengan tenang.",
    dumaPraiseVoice:
      "Wah, kamu hebat sekali menyelam hari ini! Duma bangga melihatmu bermain dengan tenang dan membantu Penyu Hijau.",
    accentColor: "#2C9B78",
    softBg: "#D7F5EA",
  },
  "paud-ikan-hitung": {
    stickerTitle: "Stiker Ikan Badut Ceria",
    stickerNote: "Anemon hangat berkilau menyambut hitungan pelanmu.",
    stickerVoice: "Blub! Ini Stiker Ikan Badut Ceria!",
    animalKind: "ikan-badut",
    animalName: "Ikan Badut",
    animalMemory:
      "Ikan Badut senang sekali kamu menghitung pelan satu, dua, tiga!",
    animalVoice: "Halo! Aku Ikan Badut yang ceria!",
    dumaPraiseTitle: "Asyik, kamu sudah berhitung bersama ikan!",
    dumaPraiseText:
      "Duma senang melihatmu menghitung pelan-pelan bersama sahabat ikan di anemon.",
    dumaPraiseVoice:
      "Asyik! Kamu sudah berhitung bersama ikan badut. Duma senang sekali menemanimu hari ini!",
    accentColor: "#E66D4B",
    softBg: "#FFE2D9",
  },
  "tka-gurita-urut": {
    stickerTitle: "Stiker Gurita Rapi",
    stickerNote: "Delapan tangan Gurita bertepuk gembira untukmu.",
    stickerVoice: "Plop! Ini Stiker Gurita Rapi untuk buku kerangmu!",
    animalKind: "gurita",
    animalName: "Gurita Ramah",
    animalMemory:
      "Gurita Ramah berterima kasih karena batu karangnya tersusun rapi.",
    animalVoice: "Aku Gurita Ramah dengan delapan lengan lentur!",
    dumaPraiseTitle: "Rapi sekali susunan karangmu!",
    dumaPraiseText:
      "Duma suka melihat caramu membandingkan ukuran kecil dan besar dengan sabar.",
    dumaPraiseVoice:
      "Rapi sekali! Duma suka melihat caramu mengurutkan benda laut dengan sabar bersama Gurita Ramah.",
    accentColor: "#9D65C9",
    softBg: "#EFE0FB",
  },
  "tkb-pari-suku-kata": {
    stickerTitle: "Stiker Pari Meluncur",
    stickerNote: "Gua cahaya berkilau merayakan kata-kata barumu.",
    stickerVoice: "Wussh! Ini Stiker Pari Meluncur di Laut Biru!",
    animalKind: "pari-manta",
    animalName: "Pari Manta",
    animalMemory:
      "Pari Manta senang meluncur sambil mendengarkan suku kata bersamamu.",
    animalVoice: "Pa-ri Man-ta! Aku Pari Manta di Laut Biru!",
    dumaPraiseTitle: "Hebat, kamu sudah merangkai bunyi kata!",
    dumaPraiseText:
      "Duma bangga kamu mendengarkan bunyi suku kata dengan penuh rasa ingin tahu.",
    dumaPraiseVoice:
      "Hebat sekali! Duma bangga kamu mendengarkan bunyi suku kata dan membantu Pari Manta dengan tenang.",
    accentColor: "#2673A8",
    softBg: "#D5EEFC",
  },
};

export function getJurnalEntryForChapter(
  chapter: MockChapter
): JurnalEntryData {
  const custom = SPECIFIC_JURNAL_ENTRIES[chapter.id];
  if (custom) return custom;

  return {
    stickerTitle: chapter.stickerLabel ?? `Stiker ${chapter.animalName}`,
    stickerNote: `Kenangan hangat dari ${chapter.habitatNote} sudah tersimpan.`,
    stickerVoice: `Ting! Ini ${chapter.stickerLabel ?? `Stiker ${chapter.animalName}`}!`,
    animalKind: chapter.animalKind,
    animalName: chapter.animalName,
    animalMemory: `${chapter.animalName} senang kamu sudah mengenalnya di bab ${chapter.title}.`,
    animalVoice: `Ini ${chapter.animalName}, sahabat lautmu di ${chapter.habitatNote}.`,
    dumaPraiseTitle: "Bagus sekali, kamu sudah menyelesaikan bab ini!",
    dumaPraiseText: `Duma senang sekali menyelam bersamamu di ${chapter.title}. Terus jelajahi laut dengan gembira ya!`,
    dumaPraiseVoice: `Bagus sekali! Kamu sudah menyelesaikan bab ${chapter.title}. Duma senang sekali menyelam bersamamu hari ini!`,
    accentColor: "#0E7C9B",
    softBg: "#CBEBF6",
  };
}
