import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export interface IntipSlide {
  id: string;
  title: string;
  shortLine: string;
  narration: string;
  badge: string;
  animalKind: SeaAnimalKind;
  accentColor: string;
  backdropGradient: string;
}

const SPECIFIC_INTIP_SLIDES: Record<string, IntipSlide[]> = {
  "paud-penyu-warna": [
    {
      id: "penyu-1",
      title: "Penyu Hijau di Laguna",
      shortLine: "Tempurung penyu bulat dan hangat.",
      narration:
        "Ini Penyu Hijau! Lihat tempurungnya yang bulat. Penyu berenang pelan di laguna dangkal.",
      badge: "Kenalan 1 dari 3",
      animalKind: "penyu",
      accentColor: "#2C9B78",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #D9F7EA 68%, #A6E8CF 100%)",
    },
    {
      id: "penyu-2",
      title: "Warna Cerah Karang",
      shortLine: "Ada kuning, koral, dan biru laut.",
      narration:
        "Di rumah penyu, ada warna kuning seperti matahari, koral seperti syal Duma, dan biru laut.",
      badge: "Kenalan 2 dari 3",
      animalKind: "bintang-laut",
      accentColor: "#F2A03D",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 68%, #F9CE8B 100%)",
    },
    {
      id: "penyu-3",
      title: "Makan Lamun Hijau",
      shortLine: "Penyu suka daun lamun yang segar.",
      narration:
        "Penyu makan daun lamun hijau supaya kuat berenang. Yuk, nanti kita coba bermain warna di Utak-atik!",
      badge: "Kenalan 3 dari 3",
      animalKind: "penyu",
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #98D7ED 100%)",
    },
  ],
  "paud-ikan-hitung": [
    {
      id: "ikan-1",
      title: "Ikan Badut Belang",
      shortLine: "Oranye cerah dengan garis putih.",
      narration:
        "Halo, ini Ikan Badut! Tubuhnya berwarna oranye cerah dengan garis putih seperti pita.",
      badge: "Kenalan 1 dari 3",
      animalKind: "ikan-badut",
      accentColor: "#E66D4B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF6 0%, #FFE4DA 70%, #FFC3AE 100%)",
    },
    {
      id: "ikan-2",
      title: "Satu, Dua, Tiga Ikan",
      shortLine: "Hitung pelan sambil menunjuk.",
      narration:
        "Kalau ada teman ikan datang, kita bisa menghitungnya pelan-pelan: satu, dua, tiga!",
      badge: "Kenalan 2 dari 3",
      animalKind: "ikan-badut",
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #99D9EE 100%)",
    },
    {
      id: "ikan-3",
      title: "Bersembunyi di Anemon",
      shortLine: "Anemon lembut menjaga ikan badut.",
      narration:
        "Ikan badut tinggal di anemon yang lembut bergoyang. Sebentar lagi kita utak-atik bersama ya!",
      badge: "Kenalan 3 dari 3",
      animalKind: "kuda-laut",
      accentColor: "#F2A03D",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 70%, #FAD196 100%)",
    },
  ],
  "tka-gurita-urut": [
    {
      id: "gurita-1",
      title: "Gurita Punya Delapan Lengan",
      shortLine: "Lentur, ramah, dan suka menyusun.",
      narration:
        "Ini Gurita Ramah! Ia punya delapan lengan lentur untuk merapikan batu karang.",
      badge: "Kenalan 1 dari 3",
      animalKind: "gurita",
      accentColor: "#9D65C9",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #EFE0FB 70%, #D9B8F7 100%)",
    },
    {
      id: "gurita-2",
      title: "Dari Kecil ke Besar",
      shortLine: "Batu kecil dulu, lalu batu besar.",
      narration:
        "Lihat batunya: ada yang kecil, sedang, dan besar. Mengurutkan membuat rumah gurita rapi!",
      badge: "Kenalan 2 dari 3",
      animalKind: "kerang-mutiara",
      accentColor: "#E56B8B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF8 0%, #FFE0E7 70%, #F9BAC9 100%)",
    },
    {
      id: "gurita-3",
      title: "Siap Menyusun Sendiri",
      shortLine: "Semua urutan boleh dicoba di Utak-atik.",
      narration:
        "Di Utak-atik nanti, kamu bebas mencoba menyusun batu karang bersama gurita!",
      badge: "Kenalan 3 dari 3",
      animalKind: "gurita",
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #99D9EE 100%)",
    },
  ],
  "tkb-pari-suku-kata": [
    {
      id: "pari-1",
      title: "Pari Manta Meluncur",
      shortLine: "Sayapnya lebar seperti layangan laut.",
      narration:
        "Lihat Pari Manta meluncur anggun di laut biru! Sayapnya lebar dan gerakannya tenang.",
      badge: "Kenalan 1 dari 3",
      animalKind: "pari-manta",
      accentColor: "#2673A8",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #D5EEFC 70%, #9FD4F4 100%)",
    },
    {
      id: "pari-2",
      title: "Mendengar Suku Kata",
      shortLine: "Pa-ri, La-ut, Bi-ru — sentuh untuk dengar.",
      narration:
        "Setiap kata punya potongan bunyi: pa-ri, la-ut, bi-ru. Kamu cukup mendengar bunyinya!",
      badge: "Kenalan 2 dari 3",
      animalKind: "ubur-ubur",
      accentColor: "#9D65C9",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #EFE0FB 70%, #D6B5F6 100%)",
    },
    {
      id: "pari-3",
      title: "Menjelajah Gua Cahaya",
      shortLine: "Yuk coba mainkan bunyi di Utak-atik.",
      narration:
        "Bagus sekali! Di bagian Utak-atik nanti, kita bisa menyentuh gelembung suku kata sesuka hati.",
      badge: "Kenalan 3 dari 3",
      animalKind: "pari-manta",
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #98D7ED 100%)",
    },
  ],
};

export function getIntipSlidesForChapter(chapter: MockChapter): IntipSlide[] {
  const custom = SPECIFIC_INTIP_SLIDES[chapter.id];
  if (custom) return custom;

  return [
    {
      id: `${chapter.id}-1`,
      title: `Kenalan dengan ${chapter.animalName}`,
      shortLine: `Tinggal di ${chapter.habitatNote}.`,
      narration: `Hai! Ini ${chapter.animalName} yang tinggal di ${chapter.habitatNote}. Mari kita lihat lebih dekat di bab ${chapter.title}.`,
      badge: "Kenalan 1 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #98D7ED 100%)",
    },
    {
      id: `${chapter.id}-2`,
      title: `Kebiasaan ${chapter.animalName}`,
      shortLine: "Bergerak pelan dan tenang di arus laut.",
      narration: `${chapter.animalName} suka bergerak pelan di air yang hangat. Amati bentuk dan warnanya ya.`,
      badge: "Kenalan 2 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#F2A03D",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 70%, #FAD196 100%)",
    },
    {
      id: `${chapter.id}-3`,
      title: "Siap ke Utak-atik",
      shortLine: "Sekarang waktunya mencoba bebas!",
      narration: `Hebat! Kamu sudah mengenal ${chapter.animalName}. Sekarang yuk lanjut ke bagian Utak-atik bersama Duma.`,
      badge: "Kenalan 3 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#2C9B78",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #D9F7EA 70%, #A6E8CF 100%)",
    },
  ];
}
