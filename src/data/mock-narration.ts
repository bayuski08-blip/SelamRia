export type ChildScreenKind =
  | "beranda"
  | "kelas"
  | "bab"
  | "intip"
  | "utak-atik"
  | "bantu"
  | "jurnal";

export interface ScreenMockNarration {
  screenKind: ChildScreenKind;
  screenLabel: string;
  defaultVoiceText: string;
  buttonCues: Record<string, string>;
}

export const SCREEN_MOCK_NARRATIONS: Record<
  ChildScreenKind,
  ScreenMockNarration
> = {
  beranda: {
    screenKind: "beranda",
    screenLabel: "Beranda & Peta Penyelaman",
    defaultVoiceText:
      "Hai, aku Duma! Selamat datang di SelamRia. Yuk, pilih teman selam dan kelasmu untuk mulai menyelam!",
    buttonCues: {
      mulaiMenyelam: "Yuk, kita selam bersama ke jalur arus pilihan kelas!",
      pilihKelas: "Ketuk pulau atau kapal selam untuk melihat sembilan bab hewan laut.",
      pilihAvatar: "Pilih sahabat laut kesukaanmu sebagai teman menyelam.",
    },
  },
  kelas: {
    screenKind: "kelas",
    screenLabel: "Peta Bab Kelas",
    defaultVoiceText:
      "Ini sembilan sahabat laut di kelasmu. Ketuk hewan laut untuk membuka empat kegiatan serunya!",
    buttonCues: {
      bukaBab: "Ayo masuk ke halaman bab dan lihat empat benda laut besar!",
      babTerkunci:
        "Bab ini masih beristirahat di balik kerang. Ajak ayah atau bunda membuka akses keluarga ya.",
    },
  },
  bab: {
    screenKind: "bab",
    screenLabel: "Empat Benda Bab",
    defaultVoiceText:
      "Di bab ini ada empat benda seru: Teropong Intip, Peti Utak-atik, Jaring Bantu, dan Buku Kerang Jurnal.",
    buttonCues: {
      intip: "Ayo intip lewat teropong untuk mengenal materi dengan cerita bergambar!",
      "utak-atik": "Sentuh dan geser benda di peti mainan sesuka hatimu!",
      bantu: "Ayo bantu sahabat laut dengan tenang, tanpa skor dan tanpa hukuman.",
      jurnal: "Buka Buku Kerang Jurnal untuk melihat stiker dan pujian Duma!",
    },
  },
  intip: {
    screenKind: "intip",
    screenLabel: "Intip (Teropong)",
    defaultVoiceText:
      "Dengarkan cerita bergambar dari Duma pelan-pelan, lalu ketuk Lanjut saat kamu sudah siap.",
    buttonCues: {
      lanjut: "Bagus! Mari lihat gambar berikutnya.",
      selesaiIntip: "Seru! Sekarang kita siap bermain di Peti Mainan Utak-atik.",
    },
  },
  "utak-atik": {
    screenKind: "utak-atik",
    screenLabel: "Utak-atik (Peti Mainan)",
    defaultVoiceText:
      "Sentuh, geser, atau kelompokkan mainan laut sesukamu. Semua cara bermain selalu benar!",
    buttonCues: {
      kelompok: "Hebat! Kamu bebas mencoba semua kotak kelompok.",
      reset: "Mainan dikembalikan rapi agar kamu bisa mencoba susunan baru.",
    },
  },
  bantu: {
    screenKind: "bantu",
    screenLabel: "Bantu (Jaring Penolong)",
    defaultVoiceText:
      "Dengarkan pertanyaan Duma pelan-pelan, lalu bantu sahabat laut memilih jawaban. Tidak ada nyawa dan tidak ada batas waktu.",
    buttonCues: {
      cobaLagi: "Hampir tepat! Yuk coba sekali lagi dengan tenang.",
      lanjutSoal: "Keren! Sahabat laut senang sekali dibantu olehmu.",
    },
  },
  jurnal: {
    screenKind: "jurnal",
    screenLabel: "Jurnal (Buku Kerang)",
    defaultVoiceText:
      "Wah, kamu hebat sekali hari ini! Ketuk stiker berkilau dan sahabat laut untuk mendengar pujian Duma.",
    buttonCues: {
      stiker: "Ting! Stiker barumu sudah tersimpan di Buku Kerang!",
      hewan: "Sahabat laut melambaikan siripnya penuh rasa terima kasih!",
    },
  },
};

export function buildChildScreenNarration(
  kind: ChildScreenKind,
  contextTitle?: string
): ScreenMockNarration {
  const base = SCREEN_MOCK_NARRATIONS[kind];
  if (!contextTitle) return base;
  return {
    ...base,
    defaultVoiceText: `${contextTitle}: ${base.defaultVoiceText}`,
  };
}
