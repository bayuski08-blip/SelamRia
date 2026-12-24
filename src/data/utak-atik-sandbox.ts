import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export interface UtakAtikToyItem {
  id: string;
  label: string;
  kind: SeaAnimalKind;
  colorTag: string;
  sizeScale: number;
  pitchOffset: number;
  voiceReaction: string;
  initialZoneId: "tray" | "zone-a" | "zone-b";
}

export interface UtakAtikZone {
  id: "zone-a" | "zone-b";
  title: string;
  hint: string;
  bgGradient: string;
  borderColor: string;
}

export interface UtakAtikConfig {
  introNarration: string;
  shortPrompt: string;
  zones: [UtakAtikZone, UtakAtikZone];
  items: UtakAtikToyItem[];
}

const SPECIFIC_SANDBOXES: Record<string, UtakAtikConfig> = {
  "paud-penyu-warna": {
    introNarration:
      "Selamat datang di Peti Mainan Utak-atik! Sentuh, geser, dan taruh hewan laut ke taman mana saja sesukamu. Semua pilihan boleh!",
    shortPrompt:
      "Sentuh dan geser hewan laut warna-warni ke taman mana saja — semua susunan boleh dicoba!",
    zones: [
      {
        id: "zone-a",
        title: "Taman Karang Hangat",
        hint: "Taruh teman laut warna cerah di sini",
        bgGradient: "linear-gradient(180deg, #FFFDF4 0%, #FDE7C6 100%)",
        borderColor: "#F2A03D",
      },
      {
        id: "zone-b",
        title: "Laguna Rumput Lamun",
        hint: "Atau kumpulkan teman laut di laguna ini",
        bgGradient: "linear-gradient(180deg, #F5FDFB 0%, #D4F5EA 100%)",
        borderColor: "#2C9B78",
      },
    ],
    items: [
      {
        id: "toy-penyu-1",
        label: "Penyu Hijau",
        kind: "penyu",
        colorTag: "Hijau Lamun",
        sizeScale: 1,
        pitchOffset: 1,
        voiceReaction: "Halo! Aku Penyu Hijau yang hangat.",
        initialZoneId: "tray",
      },
      {
        id: "toy-bintang-1",
        label: "Bintang Laut",
        kind: "bintang-laut",
        colorTag: "Oranye Cerah",
        sizeScale: 0.92,
        pitchOffset: 2,
        voiceReaction: "Kilau! Aku Bintang Laut oranye.",
        initialZoneId: "tray",
      },
      {
        id: "toy-ikan-1",
        label: "Ikan Badut",
        kind: "ikan-badut",
        colorTag: "Koral Garis",
        sizeScale: 0.95,
        pitchOffset: 3,
        voiceReaction: "Blub blub! Aku Ikan Badut belang.",
        initialZoneId: "tray",
      },
      {
        id: "toy-kuda-1",
        label: "Kuda Laut",
        kind: "kuda-laut",
        colorTag: "Kuning Emas",
        sizeScale: 0.9,
        pitchOffset: 4,
        voiceReaction: "Aku Kuda Laut kuning emas!",
        initialZoneId: "tray",
      },
      {
        id: "toy-ubur-1",
        label: "Ubur-Ubur",
        kind: "ubur-ubur",
        colorTag: "Ungu Lembut",
        sizeScale: 0.94,
        pitchOffset: 5,
        voiceReaction: "Wussh! Aku Ubur-Ubur lembut.",
        initialZoneId: "tray",
      },
    ],
  },
  "paud-ikan-hitung": {
    introNarration:
      "Ayo main hitung bebas bersama Ikan Badut! Pindahkan ikan dan bintang laut ke anemon mana pun sesukamu.",
    shortPrompt:
      "Geser ikan dan teman laut ke anemon kiri atau kanan — coba hitung pelan sambil bermain!",
    zones: [
      {
        id: "zone-a",
        title: "Anemon Hangat",
        hint: "Kumpulkan ikan yang kamu mau di sini",
        bgGradient: "linear-gradient(180deg, #FFF8F5 0%, #FFE0D5 100%)",
        borderColor: "#E66D4B",
      },
      {
        id: "zone-b",
        title: "Batu Pasir Putih",
        hint: "Atau ajak teman laut main di pasir",
        bgGradient: "linear-gradient(180deg, #FFFFFF 0%, #CBEBF6 100%)",
        borderColor: "#0E7C9B",
      },
    ],
    items: [
      {
        id: "ikan-h-1",
        label: "Ikan Badut Satu",
        kind: "ikan-badut",
        colorTag: "Kecil",
        sizeScale: 0.88,
        pitchOffset: 2,
        voiceReaction: "Satu ikan badut berenang!",
        initialZoneId: "tray",
      },
      {
        id: "ikan-h-2",
        label: "Ikan Badut Dua",
        kind: "ikan-badut",
        colorTag: "Sedang",
        sizeScale: 1,
        pitchOffset: 3,
        voiceReaction: "Dua ikan badut senang sekali!",
        initialZoneId: "tray",
      },
      {
        id: "ikan-h-3",
        label: "Bintang Laut",
        kind: "bintang-laut",
        colorTag: "Teman",
        sizeScale: 0.92,
        pitchOffset: 4,
        voiceReaction: "Bintang laut ikut menemani!",
        initialZoneId: "tray",
      },
      {
        id: "ikan-h-4",
        label: "Kepiting Kecil",
        kind: "kepiting",
        colorTag: "Cepat",
        sizeScale: 0.9,
        pitchOffset: 1,
        voiceReaction: "Klik klak! Aku kepiting kecil.",
        initialZoneId: "tray",
      },
    ],
  },
  "tka-gurita-urut": {
    introNarration:
      "Ini Peti Mainan Gurita Ramah! Coba geser dan kelompokkan hewan laut kecil dan besar sesuka hatimu.",
    shortPrompt:
      "Bandingkan ukuran besar dan kecil dengan menggeser teman laut ke kelompok mana saja.",
    zones: [
      {
        id: "zone-a",
        title: "Celah Karang Kecil",
        hint: "Tempat bermain yang mungil dan hangat",
        bgGradient: "linear-gradient(180deg, #FAF6FF 0%, #EFE0FB 100%)",
        borderColor: "#9D65C9",
      },
      {
        id: "zone-b",
        title: "Teras Karang Luas",
        hint: "Tempat bermain yang lega dan cerah",
        bgGradient: "linear-gradient(180deg, #FFFDF4 0%, #FDE7C6 100%)",
        borderColor: "#F2A03D",
      },
    ],
    items: [
      {
        id: "gurita-u-1",
        label: "Gurita Besar",
        kind: "gurita",
        colorTag: "Besar",
        sizeScale: 1.12,
        pitchOffset: 0,
        voiceReaction: "Aku Gurita besar dengan delapan tangan!",
        initialZoneId: "tray",
      },
      {
        id: "gurita-u-2",
        label: "Kerang Mutiara",
        kind: "kerang-mutiara",
        colorTag: "Sedang",
        sizeScale: 0.96,
        pitchOffset: 2,
        voiceReaction: "Kilau mutiara! Aku ukuran sedang.",
        initialZoneId: "tray",
      },
      {
        id: "gurita-u-3",
        label: "Kuda Laut Mungil",
        kind: "kuda-laut",
        colorTag: "Kecil",
        sizeScale: 0.82,
        pitchOffset: 4,
        voiceReaction: "Aku Kuda Laut mungil!",
        initialZoneId: "tray",
      },
      {
        id: "gurita-u-4",
        label: "Lobster Karang",
        kind: "lobster",
        colorTag: "Besar",
        sizeScale: 1.06,
        pitchOffset: 1,
        voiceReaction: "Halo! Aku Lobster Karang yang kuat.",
        initialZoneId: "tray",
      },
    ],
  },
  "tkb-pari-suku-kata": {
    introNarration:
      "Yuk main suku kata bebas bersama Pari Manta! Sentuh kartu lautnya untuk mendengar bunyi suku kata dan pindahkan sesukamu.",
    shortPrompt:
      "Sentuh teman laut untuk mendengar bunyinya, lalu pindahkan ke gua cahaya atau arus biru!",
    zones: [
      {
        id: "zone-a",
        title: "Gua Cahaya Biru",
        hint: "Bunyi suku kata awalan pa, la, bi",
        bgGradient: "linear-gradient(180deg, #F3FAFF 0%, #D5EEFC 100%)",
        borderColor: "#2673A8",
      },
      {
        id: "zone-b",
        title: "Arus Laut Dalam",
        hint: "Bunyi suku kata teman laut lainnya",
        bgGradient: "linear-gradient(180deg, #FAF6FF 0%, #E7D5FA 100%)",
        borderColor: "#8A56C2",
      },
    ],
    items: [
      {
        id: "pari-sk-1",
        label: "Pa-ri Man-ta",
        kind: "pari-manta",
        colorTag: "Pa - ri",
        sizeScale: 1.08,
        pitchOffset: 1,
        voiceReaction: "Pa-ri! Pari Manta meluncur tenang.",
        initialZoneId: "tray",
      },
      {
        id: "pari-sk-2",
        label: "U-bur Ca-ha-ya",
        kind: "ubur-ubur",
        colorTag: "U - bur",
        sizeScale: 0.96,
        pitchOffset: 3,
        voiceReaction: "U-bur! Ubur-ubur menyala lembut.",
        initialZoneId: "tray",
      },
      {
        id: "pari-sk-3",
        label: "Ke-rang Mu-ti-a-ra",
        kind: "kerang-mutiara",
        colorTag: "Ke - rang",
        sizeScale: 0.95,
        pitchOffset: 4,
        voiceReaction: "Ke-rang! Kerang menyimpan mutiara.",
        initialZoneId: "tray",
      },
      {
        id: "pari-sk-4",
        label: "Lob-ster La-ut",
        kind: "lobster",
        colorTag: "Lob - ster",
        sizeScale: 1,
        pitchOffset: 2,
        voiceReaction: "Lob-ster! Lobster menjaga taman batu.",
        initialZoneId: "tray",
      },
    ],
  },
};

export function getUtakAtikConfigForChapter(
  chapter: MockChapter
): UtakAtikConfig {
  const custom = SPECIFIC_SANDBOXES[chapter.id];
  if (custom) return custom;

  return {
    introNarration: `Ini Peti Mainan Utak-atik untuk bab ${chapter.title}. Sentuh, geser, dan kelompokkan ${chapter.animalName} serta sahabat lautnya sesuka hatimu!`,
    shortPrompt: `Sentuh dan pindahkan ${chapter.animalName} serta teman-temannya ke area mana pun sesukamu.`,
    zones: [
      {
        id: "zone-a",
        title: "Kerang Sisi Kiri",
        hint: "Kelompok bebas pertama",
        bgGradient: "linear-gradient(180deg, #FFFFFF 0%, #CBEBF6 100%)",
        borderColor: "#0E7C9B",
      },
      {
        id: "zone-b",
        title: "Taman Karang Kanan",
        hint: "Kelompok bebas kedua",
        bgGradient: "linear-gradient(180deg, #FFFDF4 0%, #FDE7C6 100%)",
        borderColor: "#F2A03D",
      },
    ],
    items: [
      {
        id: `${chapter.id}-toy-1`,
        label: chapter.animalName,
        kind: chapter.animalKind,
        colorTag: "Sahabat Utama",
        sizeScale: 1.05,
        pitchOffset: 1,
        voiceReaction: `Halo! Aku ${chapter.animalName}!`,
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-2`,
        label: "Bintang Laut Kecil",
        kind: "bintang-laut",
        colorTag: "Kecil",
        sizeScale: 0.85,
        pitchOffset: 3,
        voiceReaction: "Aku Bintang Laut kecil!",
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-3`,
        label: "Kerang Mutiara",
        kind: "kerang-mutiara",
        colorTag: "Merah Muda",
        sizeScale: 0.95,
        pitchOffset: 4,
        voiceReaction: "Klik! Ini Kerang Mutiara.",
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-4`,
        label: "Ikan Buntal",
        kind: "ikan-buntal",
        colorTag: "Bulat",
        sizeScale: 1,
        pitchOffset: 2,
        voiceReaction: "Puff! Aku Ikan Buntal bulat.",
        initialZoneId: "tray",
      },
    ],
  };
}
