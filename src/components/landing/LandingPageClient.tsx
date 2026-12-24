"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CHAPTER_OBJECTS,
  DIVE_CLASSES,
  type SeaAnimalKind,
} from "@/data/dive-map";
import { LEGAL_DOCUMENTS } from "@/data/legal-documents";
import {
  PARENT_PLANS,
  PURCHASE_POLICY_RULES,
  type ParentPlanPackage,
} from "@/data/parent-area";
import {
  ChapterObjectIllustration,
  ClassSceneIllustration,
  DumaMascot,
  OceanBackdrop,
  SeaAnimalIllustration,
} from "@/components/dive-map/OceanIllustrations";
import { setLocalReducedMotion, useDiveLocalState } from "@/lib/local-progress";
import {
  playGentleWaveChime,
  playStickerSparkleChime,
  speakGuidance,
} from "@/lib/speech";

interface LandingPageClientProps {
  plans?: ParentPlanPackage[];
}

interface MiniTrialChoice {
  id: string;
  label: string;
  animalKind: SeaAnimalKind;
  isCorrect: boolean;
  feedbackText: string;
}

const MINI_TRIAL_CHOICES: MiniTrialChoice[] = [
  {
    id: "penyu",
    label: "Penyu Hijau",
    animalKind: "penyu",
    isCorrect: true,
    feedbackText:
      "Hore! Betul sekali, itu Penyu Hijau bertempurung bulat. Salah atau benar tetap seru belajar pelan-pelan bersama Duma!",
  },
  {
    id: "ikan-badut",
    label: "Ikan Badut",
    animalKind: "ikan-badut",
    isCorrect: false,
    feedbackText:
      "Salah juga boleh! Yang ini Ikan Badut belang putih-jingga. Yuk ketuk hewan bertempurung hijau!",
  },
  {
    id: "bintang-laut",
    label: "Bintang Laut",
    animalKind: "bintang-laut",
    isCorrect: false,
    feedbackText:
      "Belum tepat, itu Bintang Laut berlengan lima. Tidak ada hukuman atau nyawa berkurang—yuk coba lagi!",
  },
];

const LANDING_FAQS = [
  {
    q: "Usia berapa yang cocok bermain SelamRia?",
    a: "SelamRia disusun untuk anak usia 3–6 tahun dengan tiga arus bertahap: PAUD (3–4 tahun), TK A (4–5 tahun), dan TK B (5–6 tahun).",
  },
  {
    q: "Perangkat apa saja yang bisa dipakai?",
    a: "Bisa langsung dibuka dari peramban ponsel, tablet, maupun laptop orang tua tanpa perlu memasang aplikasi berat.",
  },
  {
    q: "Apakah SelamRia meminta nama, foto, atau data pribadi anak?",
    a: "Tidak pernah. Anak hanya memilih gambar hewan laut sebagai penanda teman selam. Kami tidak menyimpan nama asli, tanggal lahir, foto, ataupun profil perilaku anak.",
  },
  {
    q: "Bagaimana jika orang tua ingin membuka akses di perangkat lain?",
    a: "Setelah pembayaran paket Lunas, orang tua menerima kode akses keluarga ke email terdaftar dan bisa mengaktifkannya di perangkat lain lewat Gerbang Orang Tua.",
  },
  {
    q: "Apakah masa aktif diperpanjang otomatis tiap bulan?",
    a: "Tidak ada perpanjangan otomatis diam-diam. Sistem hanya mengirim pengingat tenang ke email orang tua menjelang masa aktif habis.",
  },
  {
    q: "Bagaimana aturan pengembalian dana?",
    a: "Tidak ada pengembalian dana bila pembeli berubah pikiran. Pengembalian dana penuh (100%) tetap kami proses untuk kasus pembayaran ganda atau akses gagal aktif.",
  },
];

const ORGANIC_PEBBLE_RADII = [
  "34px 28px 36px 26px",
  "28px 36px 26px 34px",
  "32px 26px 34px 28px",
  "26px 34px 30px 32px",
];

export default function LandingPageClient({
  plans = PARENT_PLANS,
}: LandingPageClientProps) {
  const { reducedMotion } = useDiveLocalState();
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [trialMatched, setTrialMatched] = useState(false);

  const selectedChoice = MINI_TRIAL_CHOICES.find(
    (c) => c.id === selectedChoiceId
  );
  const paidPlans = plans.filter((p) => !p.isFreeTrial);
  const freePlan = plans.find((p) => p.isFreeTrial);

  function handleMiniChoice(choice: MiniTrialChoice) {
    setSelectedChoiceId(choice.id);
    if (choice.isCorrect) {
      setTrialMatched(true);
      playStickerSparkleChime(true);
      speakGuidance(choice.feedbackText, true);
    } else {
      playGentleWaveChime(true);
      speakGuidance(choice.feedbackText, true);
    }
  }

  return (
    <div
      className="sr-ocean-world text-[#0E2F44]"
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      {/* Continuous Multi-Depth Ocean Scenery matching /menyelam */}
      <OceanBackdrop reducedMotion={reducedMotion} />

      {/* Public Parent Header matching OceanHeader style (Zero Admin Links) */}
      <header className="sticky top-0 z-30 border-b-2 border-white/60 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0E7C9B] text-white shadow-sm sm:h-11 sm:w-11"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 14C5.5 11.5 8 11.5 10.5 14C13 16.5 15.5 16.5 18 14C19.5 12.5 20.5 12.2 21.5 12.5"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="7.5" r="2.6" fill="#F2A03D" />
              </svg>
            </span>
            <div>
              <strong className="sr-display block text-[20px] font-extrabold leading-none text-[#0E2F44] sm:text-[21px]">
                SelamRia
              </strong>
              <span className="hidden text-[12px] font-bold text-[#4A6B80] sm:block">
                Belajar Tenang PAUD &amp; TK Bersama Duma
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi halaman depan"
            className="hidden items-center gap-5 text-[15px] font-extrabold text-[#0E2F44] lg:flex"
          >
            <a href="#coba-mini" className="hover:text-[#0E7C9B]">
              Coba Mini
            </a>
            <a href="#cara-kerja" className="hover:text-[#0E7C9B]">
              Cara Kerja
            </a>
            <a href="#untuk-orang-tua" className="hover:text-[#0E7C9B]">
              Privasi Anak
            </a>
            <a href="#harga" className="hover:text-[#0E7C9B]">
              Harga
            </a>
            <a href="#tanya-jawab" className="hover:text-[#0E7C9B]">
              Tanya-Jawab
            </a>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLocalReducedMotion(!reducedMotion)}
              aria-pressed={reducedMotion}
              className="sr-icon-btn inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-full border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6] sm:min-h-[44px] sm:px-3.5 sm:text-[13px]"
            >
              {reducedMotion ? "Tenang: Aktif" : "Kurangi Gerak"}
            </button>

            <Link
              href="/orang-tua"
              className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full border-2 border-[#C6DEEB] bg-white px-3.5 py-1.5 text-[13px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8] sm:min-h-[44px] sm:px-4 sm:text-[14px]"
            >
              Area Orang Tua
            </Link>

            <Link
              href="/menyelam"
              className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full bg-[#F2A03D] px-4 py-1.5 text-[13px] font-extrabold text-[#3A2000] shadow-[0_4px_0_-1px_#B96F17] hover:bg-[#F7AE52] sm:min-h-[44px] sm:px-5 sm:text-[14px]"
            >
              Coba Bab Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1200px] space-y-10 px-3.5 pb-14 pt-6 sm:space-y-16 sm:px-6 sm:pb-16 sm:pt-10 lg:space-y-20">
        {/* 1. SAPAAN PEMBUKA (Air-surface ocean hero mirroring DumaWelcomeHero) */}
        <section
          aria-labelledby="landing-hero-title"
          className="relative overflow-hidden rounded-[28px] border-2 border-white/75 p-5 shadow-[0_24px_56px_-22px_rgba(8,33,56,0.45)] sm:rounded-[38px] sm:p-8 lg:p-10"
          style={{
            background:
              "radial-gradient(circle at 22% 18%, rgba(255,255,255,0.92) 0%, rgba(232,248,255,0.88) 54%, rgba(201,238,249,0.9) 100%)",
          }}
        >
          <div className="relative grid items-center gap-6 sm:gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="sr-wood-sign inline-flex max-w-full rounded-[16px] p-1">
                <div className="sr-plaque rounded-[12px] px-3.5 py-1.5 text-[12px] font-extrabold leading-snug text-[#3A2000] sm:px-4 sm:text-[13px]">
                  Usia 3–6 Tahun · Bahasa Indonesia Penuh
                </div>
              </div>

              <h1
                id="landing-hero-title"
                className="sr-display mt-4 text-[28px] font-extrabold leading-[1.2] text-[#0E2F44] [text-wrap:balance] sm:mt-5 sm:text-[38px] sm:leading-[1.15] lg:text-[44px]"
              >
                Si kecil cepat bosan atau tertekan saat belajar di layar?
              </h1>

              <p className="mt-3.5 text-[16px] font-bold leading-[1.6] text-[#27485E] sm:mt-4 sm:text-[18px] lg:text-[20px]">
                SelamRia mengajak anak menyelam pelan bersama dugong lembut{" "}
                <strong className="text-[#0E7C9B]">Duma</strong>—semua instruksi bersuara, tanpa nilai angka, tanpa batas waktu, dan bebas iklan.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <Link
                  href="/menyelam"
                  className="sr-tap-btn inline-flex min-h-[60px] w-full items-center justify-center rounded-full bg-[#F2A03D] px-6 py-3 text-center text-[17px] font-extrabold text-[#3A2000] shadow-[0_7px_0_-2px_#AE6510] hover:bg-[#F7AE52] sm:min-h-[64px] sm:w-auto sm:px-8 sm:text-[18px]"
                >
                  Coba bab gratis
                </Link>
                <a
                  href="#coba-mini"
                  className="sr-tap-btn inline-flex min-h-[60px] w-full items-center justify-center rounded-full border-2 border-[#0E7C9B] bg-white/95 px-6 py-3 text-center text-[16px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6] sm:min-h-[64px] sm:w-auto sm:px-7 sm:text-[17px]"
                >
                  Coba mini di halaman ini ↓
                </a>
              </div>

              <p className="mt-4 text-[13px] font-bold leading-relaxed text-[#375A70] sm:text-[14px]">
                Langsung main tanpa daftar akun anak dan tanpa memasukkan email.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center text-center">
              <div
                className="relative flex max-w-full items-center justify-center rounded-full p-4 sm:p-6"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(169,235,248,0.34) 70%, rgba(255,255,255,0) 100%)",
                }}
              >
                <DumaMascot
                  size={250}
                  pose="sapa"
                  reducedMotion={reducedMotion}
                />
              </div>
              <div className="sr-plaque mt-2 max-w-full rounded-full px-4 py-1.5 text-[13px] font-extrabold leading-snug text-[#0E2F44] sm:px-5 sm:py-2 sm:text-[14px]">
                Duma si Dugong · Pemandu Bersuara Ramah Anak
              </div>
            </div>
          </div>
        </section>

        {/* 2. COBA LANGSUNG DI HALAMAN (Organic Clay Stage) */}
        <section
          id="coba-mini"
          className="sr-clay-panel relative rounded-[28px] p-5 sm:rounded-[38px] sm:p-8 lg:p-10"
        >
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E2F44]">
                Coba Langsung Tanpa Daftar
              </span>
              <h2 className="sr-display mt-2 text-[24px] font-extrabold leading-[1.22] text-[#0E2F44] [text-wrap:balance] sm:text-[32px] lg:text-[36px]">
                Coba 1 Tugas Mini Bersama Duma Sekarang
              </h2>
              <p className="mt-1.5 text-[15px] font-bold leading-relaxed text-[#4A6B80] sm:text-[16px]">
                Rasakan cara SelamRia membimbing anak: salah pun disambut lembut tanpa hukuman.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speakGuidance(
                  "Yuk bantu Duma mencari Penyu Hijau bertempurung bulat! Salah juga boleh kok, coba ketuk gambarnya.",
                  true
                )
              }
              className="sr-tap-btn inline-flex min-h-[60px] w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0E7C9B] px-6 py-3 text-[16px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B] hover:bg-[#0B6782] sm:min-h-[64px] sm:w-auto"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                <path
                  d="M16.5 8.5c1.5 1.8 1.5 5.2 0 7"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Dengar Soal</span>
            </button>
          </div>

          <div
            className="mt-5 rounded-[24px] border-2 border-white/80 p-4 sm:mt-6 sm:rounded-[30px] sm:p-7"
            style={{
              background:
                "linear-gradient(155deg, rgba(212,243,252,0.92) 0%, rgba(235,248,255,0.95) 100%)",
            }}
          >
            <p className="sr-display text-[19px] font-extrabold leading-[1.35] text-[#0E2F44] [text-wrap:balance] sm:text-[22px]">
              “Ketuk teman laut yang punya tempurung hijau bulat untuk membantu Duma!”
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:mt-5 sm:grid-cols-3 sm:gap-5">
              {MINI_TRIAL_CHOICES.map((choice, idx) => {
                const isSelected = selectedChoiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleMiniChoice(choice)}
                    aria-pressed={isSelected}
                    style={{
                      borderRadius:
                        ORGANIC_PEBBLE_RADII[idx % ORGANIC_PEBBLE_RADII.length],
                    }}
                    className={`sr-animal-node flex min-h-[144px] cursor-pointer flex-col items-center justify-center gap-2.5 border-3 p-4 transition sm:min-h-[168px] sm:p-5 ${
                      isSelected && choice.isCorrect
                        ? "border-[#2BA699] bg-[#DCFCE7] shadow-md"
                        : isSelected
                          ? "border-[#F2A03D] bg-[#FFF8EB]"
                          : "border-white/95 bg-white/90 hover:border-[#0E7C9B] hover:bg-white"
                    }`}
                  >
                    <SeaAnimalIllustration kind={choice.animalKind} size={76} />
                    <span className="sr-display text-[19px] font-extrabold leading-tight text-[#0E2F44] sm:text-[20px]">
                      {choice.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div
                role="status"
                className={`mt-4 flex flex-col items-start justify-between gap-3.5 rounded-[20px] border-2 p-4 sm:mt-5 sm:flex-row sm:items-center sm:rounded-[22px] ${
                  selectedChoice.isCorrect
                    ? "border-[#2BA699] bg-white text-[#14532D]"
                    : "border-[#F2A03D] bg-[#FFF8EB] text-[#3A2000]"
                }`}
              >
                <p className="text-[15px] font-extrabold leading-relaxed sm:text-[16px]">
                  {selectedChoice.feedbackText}
                </p>
                {trialMatched && (
                  <Link
                    href="/bab/paud-penyu-warna"
                    className="sr-tap-btn inline-flex min-h-[48px] w-full shrink-0 items-center justify-center rounded-full bg-[#2BA699] px-6 py-2.5 text-[15px] font-extrabold text-white hover:bg-[#228C81] sm:w-auto"
                  >
                    Mainkan Bab Gratis Penuh →
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 3. CARA KERJANYA (Ocean Current Depth — no white flat wall!) */}
        <section id="cara-kerja" className="relative py-1 sm:py-2">
          <div className="text-center">
            <div className="sr-wood-sign inline-flex max-w-full rounded-[20px] p-1 sm:rounded-[22px] sm:p-1.5">
              <div className="sr-plaque rounded-[15px] px-4 py-2 sm:px-6 sm:py-2.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0E7C9B] sm:text-[12px]">
                  Cara Kerja SelamRia
                </span>
                <h2 className="sr-display mt-0.5 text-[22px] font-extrabold leading-[1.24] text-[#0E2F44] [text-wrap:balance] sm:text-[30px] lg:text-[36px]">
                  3 Kedalaman Jenjang &amp; 4 Langkah Lembut Tiap Bab
                </h2>
              </div>
            </div>
            <p className="mx-auto mt-3 max-w-[680px] px-2 text-[15px] font-extrabold leading-relaxed text-white drop-shadow-[0_2px_6px_rgba(8,33,56,0.45)] sm:text-[17px]">
              Anak memilih arus sesuai usianya, lalu menjelajahi setiap bab lewat urutan alami yang menenangkan.
            </p>
          </div>

          {/* 3 Floating Island Level Cards (2 cols on tablet, 3 on desktop) */}
          <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {DIVE_CLASSES.map((cls, idx) => (
              <article
                key={cls.id}
                style={{
                  borderRadius: "34px 24px 36px 24px",
                }}
                className={`sr-scene-card sr-clay-panel flex flex-col justify-between p-5 sm:p-6 ${
                  idx === 1 ? "lg:translate-y-4" : ""
                }`}
              >
                <div>
                  <ClassSceneIllustration theme={cls.sceneTheme} />
                  <span className="mt-3 inline-flex rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44]">
                    {cls.ageRange} · {cls.depthLabel}
                  </span>
                  <h3 className="sr-display mt-2 text-[23px] font-extrabold leading-tight text-[#0E2F44] sm:text-[25px]">
                    {cls.levelName} ({cls.ageGroup})
                  </h3>
                  <p className="mt-1.5 text-[15px] font-bold leading-relaxed text-[#4A6B80]">
                    {cls.placeSummary}
                  </p>
                </div>
                <Link
                  href={`/kelas/${cls.id}`}
                  className="sr-tap-btn mt-5 inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-[#0E7C9B] bg-[#F2F8FB] px-5 py-2.5 text-[15px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                >
                  Lihat 6 Bab {cls.ageGroup}
                </Link>
              </article>
            ))}
          </div>

          {/* 4 Chapter Objects floating on soft deep water */}
          <div className="mt-9 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {CHAPTER_OBJECTS.map((part, idx) => (
              <div
                key={part.kind}
                style={{
                  borderRadius:
                    ORGANIC_PEBBLE_RADII[idx % ORGANIC_PEBBLE_RADII.length],
                }}
                className={`sr-clay-panel flex flex-col items-center p-5 text-center sm:p-6 ${
                  idx % 2 === 1 ? "lg:translate-y-4" : ""
                }`}
              >
                <ChapterObjectIllustration kind={part.kind} lit={true} />
                <span className="mt-2 inline-block text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                  Langkah {idx + 1} · {part.objectName}
                </span>
                <h3 className="sr-display mt-1 text-[21px] font-extrabold leading-tight text-[#0E2F44] sm:text-[22px]">
                  {part.title}
                </h3>
                <p className="mt-1.5 text-[14px] font-bold leading-relaxed text-[#4A6B80]">
                  {part.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. UNTUK ORANG TUA (Translucent Coral Lagoon Stage) */}
        <section
          id="untuk-orang-tua"
          className="sr-clay-panel relative rounded-[28px] p-5 sm:rounded-[38px] sm:p-8 lg:p-10"
        >
          <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div
              className="flex flex-col items-center rounded-[26px] border-2 border-white/80 p-5 text-center text-white shadow-inner sm:rounded-[32px] sm:p-6"
              style={{
                background:
                  "linear-gradient(170deg, #4FD0C9 0%, #1C9DB8 55%, #0F5C8C 100%)",
              }}
            >
              <DumaMascot
                size={205}
                pose="puji"
                reducedMotion={reducedMotion}
              />
              <h3 className="sr-display mt-3 text-[23px] font-extrabold sm:text-[25px]">
                Siapa Duma?
              </h3>
              <p className="mt-1.5 text-[14px] font-bold leading-relaxed text-white/95 sm:text-[15px]">
                Duma adalah dugong abu-abu kebiruan bersyal koral yang membacakan setiap petunjuk dan memuji usaha anak tanpa membanding-bandingkan.
              </p>
            </div>

            <div>
              <span className="inline-flex rounded-full bg-[#DCFCE7] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#14532D]">
                Untuk Orang Tua · Aman &amp; Tenang
              </span>
              <h2 className="sr-display mt-2 text-[24px] font-extrabold leading-[1.22] text-[#0E2F44] [text-wrap:balance] sm:text-[32px] lg:text-[34px]">
                Dirancang agar Orang Tua Tidak Perlu Cemas Soal Layar
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                {[
                  {
                    title: "Nol Data Pribadi Anak",
                    desc: "Tidak pernah meminta nama asli anak, tanggal lahir, foto, ataupun pelacakan perilaku.",
                  },
                  {
                    title: "Semua Instruksi Bersuara",
                    desc: "Anak yang belum lancar membaca tetap mandiri dengan tombol Dengar Lagi besar (min. 64 px).",
                  },
                  {
                    title: "Tanpa Nyawa & Tanpa Timer",
                    desc: "Tidak ada suara salah yang keras, poin dikurangi, atau hitungan mundur yang membuat panik.",
                  },
                  {
                    title: "Gerbang Orang Tua & Tanpa Iklan",
                    desc: "Pembelian paket, kode akses, dan lembar aktivitas cetak terlindung di balik hitungan dewasa.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB]/90 p-4 sm:rounded-[24px]"
                  >
                    <h3 className="sr-display text-[17px] font-extrabold leading-snug text-[#0E2F44] sm:text-[18px]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[14px] font-bold leading-relaxed text-[#4A6B80]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. HARGA FINAL + ATURAN PENGEMBALIAN + TAUTAN LEGAL */}
        <section id="harga" className="relative py-1 sm:py-2">
          <div className="text-center">
            <div className="sr-wood-sign inline-flex max-w-full rounded-[20px] p-1 sm:rounded-[22px] sm:p-1.5">
              <div className="sr-plaque rounded-[15px] px-4 py-2 sm:px-6 sm:py-2.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0E7C9B] sm:text-[12px]">
                  Harga Final &amp; Transparan
                </span>
                <h2 className="sr-display mt-0.5 text-[22px] font-extrabold leading-[1.24] text-[#0E2F44] [text-wrap:balance] sm:text-[30px] lg:text-[36px]">
                  Pilih Paket Akses Keluarga
                </h2>
              </div>
            </div>
            <p className="mx-auto mt-3 max-w-[680px] px-2 text-[15px] font-extrabold leading-relaxed text-white drop-shadow-[0_2px_6px_rgba(8,33,56,0.45)] sm:text-[16px]">
              Harga di bawah persis sama dengan halaman pembelian dan email konfirmasi. Tidak ada perpanjangan otomatis.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-9 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {freePlan && (
              <article className="sr-clay-panel flex flex-col justify-between rounded-[26px] p-5 sm:rounded-[30px] sm:p-6">
                <div>
                  <span className="inline-flex rounded-full bg-[#DCFCE7] px-3 py-1 text-[12px] font-extrabold text-[#14532D]">
                    {freePlan.badgeText ?? "Coba Dulu"}
                  </span>
                  <h3 className="sr-display mt-3 text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[26px]">
                    Paket {freePlan.name}
                  </h3>
                  <strong className="sr-display mt-2 block text-[30px] font-extrabold leading-none text-[#0E2F44] sm:text-[32px]">
                    {freePlan.priceLabel}
                  </strong>
                  <p className="mt-2 text-[13px] font-bold leading-snug text-[#4A6B80]">
                    {freePlan.coverageLabel}
                  </p>
                  <ul className="mt-4 space-y-2 text-[14px] font-bold leading-relaxed text-[#27485E]">
                    {freePlan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/menyelam"
                  className="sr-tap-btn mt-6 inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-[#0E7C9B] bg-[#F2F8FB] px-5 py-2.5 text-[15px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                >
                  Coba Bab Gratis
                </Link>
              </article>
            )}

            {paidPlans.map((plan) => (
              <article
                key={plan.id}
                className={`sr-clay-panel flex flex-col justify-between rounded-[26px] p-5 sm:rounded-[30px] sm:p-6 ${
                  plan.id === "semester"
                    ? "ring-4 ring-[#F2A03D]/80"
                    : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-extrabold text-[#0E7C9B]">
                      {plan.durationDays} hari
                    </span>
                    {plan.badgeText && (
                      <span className="rounded-full bg-[#FDE7C6] px-3 py-1 text-[12px] font-extrabold text-[#3A2000]">
                        {plan.badgeText}
                      </span>
                    )}
                  </div>
                  <h3 className="sr-display mt-2 text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[26px]">
                    Paket {plan.name}
                  </h3>
                  <strong className="sr-display mt-2 block text-[30px] font-extrabold leading-none text-[#0E2F44] sm:text-[32px]">
                    {plan.priceLabel}
                  </strong>
                  <p className="mt-2 text-[13px] font-bold leading-snug text-[#4A6B80]">
                    {plan.coverageLabel}
                  </p>
                  <ul className="mt-4 space-y-2 text-[14px] font-bold leading-relaxed text-[#27485E]">
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span aria-hidden="true">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/orang-tua/paket"
                  className="sr-tap-btn mt-6 inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#0E7C9B] px-5 py-2.5 text-[15px] font-extrabold text-white shadow-[0_5px_0_-2px_#08556B] hover:bg-[#0B6782]"
                >
                  Beli Paket {plan.name}
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-[24px] border-2 border-[#F2A03D] bg-[#FFF8EB]/95 p-4 text-[#3A2000] shadow-sm sm:mt-7 sm:rounded-[28px] sm:p-5">
            <p className="text-[14px] font-extrabold leading-relaxed sm:text-[15px]">
              Aturan Pembayaran &amp; Pengembalian Dana:{" "}
              {PURCHASE_POLICY_RULES.summary}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-extrabold text-[#0E7C9B] sm:text-[14px]">
              <Link href="/legal/privasi" className="underline">
                Kebijakan Privasi (Privasi Anak)
              </Link>
              <Link href="/legal/syarat" className="underline">
                Syarat &amp; Ketentuan
              </Link>
              <Link href="/legal/pembayaran" className="underline">
                Aturan Pembayaran &amp; Pengembalian
              </Link>
            </div>
          </div>
        </section>

        {/* 6. PERTANYAAN YANG SERING DIAJUKAN */}
        <section id="tanya-jawab" className="relative py-1 sm:py-2">
          <div className="text-center">
            <div className="sr-wood-sign inline-flex max-w-full rounded-[20px] p-1 sm:rounded-[22px] sm:p-1.5">
              <div className="sr-plaque rounded-[15px] px-4 py-2 sm:px-6 sm:py-2.5">
                <h2 className="sr-display text-[22px] font-extrabold leading-[1.24] text-[#0E2F44] [text-wrap:balance] sm:text-[30px] lg:text-[34px]">
                  Pertanyaan yang Sering Diajukan
                </h2>
              </div>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-8 md:grid-cols-2 md:gap-5">
            {LANDING_FAQS.map((item) => (
              <article
                key={item.q}
                className="sr-clay-panel rounded-[24px] p-5 sm:rounded-[26px] sm:p-6"
              >
                <h3 className="sr-display text-[18px] font-extrabold leading-[1.35] text-[#0E2F44] sm:text-[20px]">
                  {item.q}
                </h3>
                <p className="mt-2 text-[14px] font-bold leading-[1.6] text-[#4A6B80] sm:text-[15px]">
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* 7. PENUTUP & FOOTER LEGAL (Deep Ocean Floor, Zero Admin Links) */}
      <footer className="relative z-10 border-t-2 border-white/25 bg-[#0A3B5E]/92 px-4 py-10 text-white backdrop-blur-sm sm:px-6 sm:py-12">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/20 pb-8 md:flex-row md:items-center">
            <div className="max-w-[580px]">
              <h2 className="sr-display text-[24px] font-extrabold leading-[1.2] sm:text-[30px] lg:text-[34px]">
                Siap Mengajak Si Kecil Menyelam Bersama Duma?
              </h2>
              <p className="mt-2 text-[15px] font-semibold leading-relaxed text-[#CBEBF6] sm:text-[16px]">
                Mulai dari bab gratis hari ini tanpa daftar akun anak, atau buka Gerbang Orang Tua kapan saja untuk paket keluarga.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href="/menyelam"
                className="sr-tap-btn inline-flex min-h-[56px] w-full items-center justify-center rounded-full bg-[#F2A03D] px-7 py-3 text-[16px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#AE6510] hover:bg-[#F7AE52] sm:w-auto sm:text-[17px]"
              >
                Coba bab gratis
              </Link>
              <Link
                href="/orang-tua"
                className="sr-tap-btn inline-flex min-h-[56px] w-full items-center justify-center rounded-full border-2 border-white/45 bg-white/10 px-6 py-3 text-[15px] font-extrabold text-white hover:bg-white/20 sm:w-auto sm:text-[16px]"
              >
                Area Orang Tua
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 text-[13px] font-bold text-[#CBEBF6] sm:mt-7 sm:flex-row sm:items-center sm:text-[14px]">
            <div>
              © 2026 SelamRia · Belajar Tenang untuk Anak Usia 3–6 Tahun
            </div>
            <nav
              aria-label="Tautan dokumen legal"
              className="flex flex-wrap gap-x-5 gap-y-2.5"
            >
              {LEGAL_DOCUMENTS.map((doc) => (
                <Link
                  key={doc.slug}
                  href={`/legal/${doc.slug}`}
                  className="hover:text-white hover:underline"
                >
                  {doc.shortTitle}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
