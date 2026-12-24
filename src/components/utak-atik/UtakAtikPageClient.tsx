"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import {
  getUtakAtikConfigForChapter,
  type UtakAtikConfig,
  type UtakAtikToyItem,
} from "@/data/utak-atik-sandbox";
import {
  ChapterObjectIllustration,
  DumaMascot,
  OceanBackdrop,
} from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import DraggableSeaItem, {
  type DropZoneId,
} from "@/components/utak-atik/DraggableSeaItem";
import FreeGroupingZone from "@/components/utak-atik/FreeGroupingZone";
import {
  markChapterPartDone,
  setLocalChapterSelectedPart,
  setLocalSoundOn,
  useDiveLocalState,
} from "@/lib/local-progress";
import {
  playBubbleChime,
  speakGuidance,
  useSpeechStatus,
} from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

const POSITIVE_PRAISES = [
  "Keren! Semua susunan boleh dicoba.",
  "Asyik! Teman laut senang bermain bersamamu.",
  "Bagus sekali! Kamu bebas berkreasi sesuka hati.",
  "Seru! Semua pilihan selalu menyenangkan.",
];

interface UtakAtikPageClientProps {
  diveClass: DiveClassPlace;
  chapter: MockChapter;
}

export default function UtakAtikPageClient({
  diveClass,
  chapter,
}: UtakAtikPageClientProps) {
  const { avatarId, soundOn, reducedMotion, familyAccessActive } =
    useDiveLocalState();
  const isChapterLocked = chapter.isLockedMock && !familyAccessActive;
  const { isSpeaking } = useSpeechStatus();
  const [config, setConfig] = useState<UtakAtikConfig>(() =>
    getUtakAtikConfigForChapter(chapter)
  );

  const [itemZoneMap, setItemZoneMap] = useState<
    Record<string, UtakAtikToyItem["initialZoneId"]>
  >(() =>
    Object.fromEntries(config.items.map((it) => [it.id, it.initialZoneId]))
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [justPlacedItemId, setJustPlacedItemId] = useState<string | null>(null);
  const [hoveredZoneId, setHoveredZoneId] = useState<DropZoneId | null>(null);
  const [trayResetPulse, setTrayResetPulse] = useState(false);
  const [playNote, setPlayNote] = useState<string>(config.shortPrompt);

  useEffect(() => {
    let active = true;
    fetch(`/api/chapters/${encodeURIComponent(chapter.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { utakAtik?: UtakAtikConfig | null } | null) => {
        if (!active || !data?.utakAtik || data.utakAtik.items.length === 0) {
          return;
        }
        const liveCfg = data.utakAtik;
        setConfig(liveCfg);
        setItemZoneMap(
          Object.fromEntries(
            liveCfg.items.map((it) => [it.id, it.initialZoneId])
          )
        );
        setPlayNote(liveCfg.shortPrompt);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapter.id]);

  const { markSpoken } = useAutoSpeakGuidance(config.introNarration, soundOn, {
    disabled: isChapterLocked,
    delayMs: 240,
  });

  function handleReplayIntro() {
    if (!soundOn) {
      setLocalSoundOn(true);
    }
    markSpoken();
    playBubbleChime(true, 1);
    speakGuidance(config.introNarration, true, { onStart: markSpoken });
  }

  function handleTapToy(item: UtakAtikToyItem) {
    setSelectedItemId(item.id);
    setPlayNote(item.voiceReaction);
    playBubbleChime(soundOn, item.pitchOffset);
    speakGuidance(item.voiceReaction, soundOn);
  }

  function moveToyToZone(item: UtakAtikToyItem, zoneId: DropZoneId) {
    setItemZoneMap((prev) => ({ ...prev, [item.id]: zoneId }));
    setSelectedItemId(null);
    setHoveredZoneId(null);
    setJustPlacedItemId(item.id);
    window.setTimeout(() => {
      setJustPlacedItemId((prev) => (prev === item.id ? null : prev));
    }, 850);
    playBubbleChime(soundOn, item.pitchOffset + 1);
    const targetName =
      zoneId === "tray"
        ? "Peti Mainan"
        : config.zones.find((z) => z.id === zoneId)?.title ?? "kelompok";
    const praise =
      POSITIVE_PRAISES[
        (item.pitchOffset + Object.keys(itemZoneMap).length) %
          POSITIVE_PRAISES.length
      ];
    const note = `${item.label} berenang ke ${targetName}. ${praise}`;
    setPlayNote(note);
    speakGuidance(note, soundOn);
    markChapterPartDone(chapter.id, "utak-atik");
  }

  function handlePlaceInZone(zoneId: DropZoneId) {
    if (!selectedItemId) return;
    const item = config.items.find((it) => it.id === selectedItemId);
    if (item) {
      moveToyToZone(item, zoneId);
    }
  }

  function handleResetToys() {
    setItemZoneMap(
      Object.fromEntries(config.items.map((it) => [it.id, it.initialZoneId]))
    );
    setSelectedItemId(null);
    setJustPlacedItemId(null);
    setHoveredZoneId(null);
    setTrayResetPulse(true);
    window.setTimeout(() => setTrayResetPulse(false), 500);
    setPlayNote("Semua mainan kembali rapi ke peti! Ayo coba susun sesukamu.");
    playBubbleChime(soundOn, 1);
    speakGuidance("Semua mainan kembali ke peti! Ayo coba susun lagi.", soundOn);
  }

  return (
    <main
      className="sr-ocean-world text-[#0E2F44]"
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <OceanBackdrop reducedMotion={reducedMotion} />

      <OceanHeader
        avatarId={avatarId}
        soundOn={soundOn}
        reducedMotion={reducedMotion}
        backHref={`/bab/${chapter.id}`}
        backLabel="Halaman Bab"
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-3.5 pb-16 pt-5 sm:px-6 sm:pt-8">
        <DumaNarrationStrip
          screenKind="utak-atik"
          contextTitle={chapter.title}
          customDefaultText={config.introNarration}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {isChapterLocked ? (
          <section className="sr-clay-panel mt-6 rounded-[32px] p-6 text-center sm:p-10">
            <span className="inline-flex rounded-full bg-[#FDE7C6] px-4 py-1 text-[14px] font-extrabold text-[#3A2000]">
              Beristirahat di Balik Kerang
            </span>
            <h1 className="sr-display mt-3 text-[30px] font-extrabold text-[#0E2F44]">
              {chapter.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-[17px] font-bold text-[#4A6B80]">
              Peti Mainan Utak-atik bab ini menunggu akses keluarga dari orang tua.
            </p>
            <Link
              href="/menyelam"
              onClick={() => playBubbleChime(soundOn, 1)}
              className="sr-tap-btn mt-6 inline-flex min-h-[64px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[17px] font-extrabold text-white"
            >
              Kembali ke Peta Penyelaman
            </Link>
          </section>
        ) : (
          <>
            {/* Header bar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="sr-wood-sign rounded-[20px] p-1.5">
                <div className="sr-plaque rounded-[14px] px-4 py-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                    Utak-atik (Peti Mainan) · {diveClass.ageGroup}{" "}
                    {diveClass.levelName}
                  </span>
                  <h1 className="sr-display text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]">
                    {chapter.title}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {soundOn && isSpeaking && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FDE7C6] px-4 py-2 text-[14px] font-extrabold text-[#3A2000] shadow-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full bg-[#F2A03D]"
                    />
                    Duma memandu…
                  </span>
                )}
                <span className="rounded-full border-2 border-white/80 bg-white/92 px-4 py-2 text-[14px] font-extrabold text-[#0E2F44]">
                  Eksplorasi Bebas · Tanpa Skor
                </span>
              </div>
            </div>

            <section className="sr-clay-panel rounded-[32px] p-5 sm:p-8">
              <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                <p
                  role="status"
                  className="flex-1 rounded-[18px] bg-[#E4F1F8] px-5 py-3.5 text-[18px] font-bold text-[#0E2F44]"
                >
                  {playNote}
                </p>
                <DengarLagiButton
                  soundOn={soundOn}
                  onReplay={handleReplayIntro}
                  ariaLabel="Dengar lagi panduan Utak-atik"
                  className="bg-[#E4F1F8]"
                />
              </div>

              {/* Toy Tray */}
              <div
                data-drop-zone="tray"
                onClick={() => {
                  if (selectedItemId) {
                    handlePlaceInZone("tray");
                  }
                }}
                className={`mt-6 rounded-[24px] border-2 border-dashed p-4 transition-colors sm:p-5 ${
                  trayResetPulse && !reducedMotion ? "sr-bounce-pop" : ""
                } ${selectedItemId ? "cursor-pointer" : ""}`}
                style={{
                  background:
                    hoveredZoneId === "tray" || trayResetPulse
                      ? "#DFF3FA"
                      : "#F2F8FB",
                  borderColor:
                    hoveredZoneId === "tray" || trayResetPulse
                      ? "#0E7C9B"
                      : "#C6DEEB",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <strong className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                    Peti Mainan Laut
                  </strong>
                  {selectedItemId && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlaceInZone("tray");
                      }}
                      className="sr-tap-btn min-h-[64px] w-full cursor-pointer rounded-full bg-[#CBEBF6] px-5 py-2.5 text-[16px] font-extrabold text-[#0E2F44] sm:w-auto"
                    >
                      Taruh balik ke peti
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                  {config.items
                    .filter((it) => itemZoneMap[it.id] === "tray")
                    .map((it) => (
                      <div key={it.id} onClick={(e) => e.stopPropagation()}>
                        <DraggableSeaItem
                          item={it}
                          isSelected={selectedItemId === it.id}
                          justPlaced={justPlacedItemId === it.id}
                          reducedMotion={reducedMotion}
                          onTapSelect={handleTapToy}
                          onHoverZoneChange={setHoveredZoneId}
                          onDropToZone={moveToyToZone}
                        />
                      </div>
                    ))}
                </div>
              </div>

              {/* 2 Large Free-grouping zones */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                {config.zones.map((zone) => {
                  const zoneItems = config.items.filter(
                    (it) => itemZoneMap[it.id] === zone.id
                  );
                  return (
                    <FreeGroupingZone
                      key={zone.id}
                      zone={zone}
                      items={zoneItems}
                      selectedItemId={selectedItemId}
                      justPlacedItemId={justPlacedItemId}
                      isHovered={hoveredZoneId === zone.id}
                      soundOn={soundOn}
                      reducedMotion={reducedMotion}
                      onPlaceSelected={handlePlaceInZone}
                      onTapItem={handleTapToy}
                      onHoverZoneChange={setHoveredZoneId}
                      onDropToZone={moveToyToZone}
                    />
                  );
                })}
              </div>

              {/* Action footer: Ulang + Lanjut ke Bantu */}
              <div className="mt-7 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleResetToys}
                  aria-label="Ulang ke susunan awal tanpa memuat ulang halaman"
                  className="sr-tap-btn inline-flex min-h-[68px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-[#0E7C9B]/35 bg-white px-7 py-3.5 text-[18px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 12A9 9 0 1 0 6 5.3L3 8"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M3 3V8H8"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="sr-display">Ulang Susunan</span>
                </button>

                <Link
                  href={`/bab/${chapter.id}/bantu`}
                  onClick={() => {
                    markChapterPartDone(chapter.id, "utak-atik");
                    setLocalChapterSelectedPart(chapter.id, "bantu");
                    playBubbleChime(soundOn, 3);
                  }}
                  aria-label="Lanjut ke bagian Bantu dengan Jaring Penolong"
                  className="sr-tap-btn inline-flex min-h-[72px] items-center justify-center gap-3 rounded-full bg-[#F2A03D] px-8 py-3.5 text-[21px] font-extrabold text-[#3A2000] shadow-[0_7px_0_-2px_#B96D12]"
                >
                  <span className="sr-display">Lanjut ke Bantu</span>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12H19M19 12L13 6M19 12L13 18"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </section>

            {/* Duma pointer card to Bantu (Jaring Penolong) */}
            <section
              aria-labelledby="utak-atik-handoff-title"
              className="sr-clay-panel mt-6 flex flex-col items-center gap-5 rounded-[30px] border-3 border-[#F2A03D]/60 p-5 sm:flex-row sm:p-6"
              style={{
                background:
                  "linear-gradient(165deg, #FFFDF7 0%, #FFF4D6 70%, #FDE7C6 100%)",
              }}
            >
              <div className="flex items-center gap-3">
                <DumaMascot size={115} />
                <div className="sr-bob rounded-[22px] border-2 border-[#2BA699]/40 bg-white p-2.5 shadow-sm">
                  <ChapterObjectIllustration kind="bantu" lit />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <span className="inline-flex rounded-full bg-[#0E7C9B] px-3.5 py-1 text-[13px] font-extrabold text-white">
                  Siap kapan saja
                </span>
                <h2
                  id="utak-atik-handoff-title"
                  className="sr-display mt-1.5 text-[24px] font-extrabold text-[#0E2F44]"
                >
                  Mau bantu {chapter.animalName} dengan Jaring Penolong?
                </h2>
                <p className="mt-0.5 text-[15px] font-bold text-[#4A6B80]">
                  Kamu boleh terus bermain di sini atau langsung lanjut ke bagian Bantu kapan pun kamu mau.
                </p>
              </div>

              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    playBubbleChime(soundOn, 1);
                    speakGuidance(
                      `Kalau sudah puas bermain di Utak-atik, ketuk tombol Lanjut ke Bantu untuk menolong ${chapter.animalName} dengan Jaring Penolong!`,
                      soundOn
                    );
                  }}
                  aria-label="Dengar ajakan Duma menuju bagian Bantu"
                  className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0E7C9B]/35 bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                    <path
                      d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Dengar</span>
                </button>

                <Link
                  href={`/bab/${chapter.id}/bantu`}
                  onClick={() => {
                    markChapterPartDone(chapter.id, "utak-atik");
                    setLocalChapterSelectedPart(chapter.id, "bantu");
                    playBubbleChime(soundOn, 3);
                  }}
                  className="sr-tap-btn inline-flex min-h-[68px] items-center justify-center gap-2 rounded-full bg-[#0E7C9B] px-7 py-3 text-[19px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B]"
                >
                  <span className="sr-display">Lanjut ke Bantu</span>
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
