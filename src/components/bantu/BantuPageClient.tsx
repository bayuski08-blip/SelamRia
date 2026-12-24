"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import {
  getBantuQuestionsForChapter,
  pickVariedSessionQuestions,
  type BantuOption,
  type BantuQuestion,
} from "@/data/bantu-questions";
import {
  ChapterObjectIllustration,
  DumaMascot,
  OceanBackdrop,
  SeaAnimalIllustration,
} from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import PaudQuestionStage from "@/components/bantu/PaudQuestionStage";
import TkaQuestionStage from "@/components/bantu/TkaQuestionStage";
import TkbQuestionStage from "@/components/bantu/TkbQuestionStage";
import {
  markChapterPartDone,
  resetBantuChapterProgress,
  saveBantuChapterProgress,
  setLocalChapterSelectedPart,
  setLocalSoundOn,
  useDiveLocalState,
} from "@/lib/local-progress";
import {
  playBubbleChime,
  playGentleWaveChime,
  playOriginalSoundEffect,
  speakAssembledWordFeedback,
  speakGuidance,
  speakSyllableSound,
  useSpeechStatus,
} from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

interface BantuPageClientProps {
  diveClass: DiveClassPlace;
  chapter: MockChapter;
}

export default function BantuPageClient({
  diveClass,
  chapter,
}: BantuPageClientProps) {
  const router = useRouter();
  const {
    avatarId,
    soundOn,
    reducedMotion,
    familyAccessActive,
    bantuProgressByChapter,
  } = useDiveLocalState();
  const isChapterLocked = chapter.isLockedMock && !familyAccessActive;
  const { isSpeaking } = useSpeechStatus();
  const [questions, setQuestions] = useState<BantuQuestion[]>(() =>
    getBantuQuestionsForChapter(chapter)
      .filter((q) => !q.isBackup)
      .slice(0, 6)
  );

  const savedProgress = bantuProgressByChapter[chapter.id];
  const questionIndex = Math.max(
    0,
    Math.min(questions.length - 1, savedProgress?.currentIndex ?? 0)
  );
  const allDone = Boolean(savedProgress?.completed);

  const [feedback, setFeedback] = useState<{
    kind: "praise" | "retry";
    text: string;
  } | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);

  // Interactive per-question states for count/take/order/syllable questions
  const [tappedIds, setTappedIds] = useState<string[]>([]);
  const [pickedSyllables, setPickedSyllables] = useState<string[]>([]);
  const [softNudgeOptionId, setSoftNudgeOptionId] = useState<string | null>(
    null
  );
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/chapters/${encodeURIComponent(chapter.id)}/bantu`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            recordedAudioUrl?: string | null;
            questions?: BantuQuestion[];
          } | null
        ) => {
          if (!active || !data) return;
          if (typeof data.recordedAudioUrl === "string") {
            setRecordedAudioUrl(data.recordedAudioUrl);
          }
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            setQuestions(data.questions);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapter.id]);

  const currentQuestion = questions[questionIndex] ?? questions[0];

  const { needsTapToSpeak, markSpoken } = useAutoSpeakGuidance(
    currentQuestion.voicePrompt,
    soundOn,
    {
      disabled: isChapterLocked || allDone,
      delayMs: 240,
      audioUrl: recordedAudioUrl,
    }
  );

  function handleReplayQuestion() {
    if (!soundOn) {
      setLocalSoundOn(true);
    }
    markSpoken();
    playBubbleChime(true, 1);
    speakGuidance(
      currentQuestion.voicePrompt,
      true,
      {
        onStart: markSpoken,
      },
      recordedAudioUrl
    );
  }

  function handleQuestionSolved(
    praiseText: string,
    options?: {
      assembledWord?: string;
    }
  ) {
    setSolvedCurrent(true);
    setSoftNudgeOptionId(null);
    const displayText = options?.assembledWord
      ? `Kata "${options.assembledWord.toUpperCase()}" tersusun! ${praiseText}`
      : praiseText;
    setFeedback({ kind: "praise", text: displayText });

    const existingSolved = savedProgress?.solvedIds ?? [];
    const nextSolved = existingSolved.includes(currentQuestion.id)
      ? existingSolved
      : [...existingSolved, currentQuestion.id];
    saveBantuChapterProgress(chapter.id, {
      currentIndex: questionIndex,
      solvedIds: nextSolved,
      completed: false,
    });

    // Sync zero-penalty progress to SQLite backend in the background
    void fetch(`/api/chapters/${encodeURIComponent(chapter.id)}/bantu/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId: currentQuestion.id,
        completed: nextSolved.length >= questions.length,
      }),
    }).catch(() => {});

    if (options?.assembledWord) {
      const formedWord = options.assembledWord;
      window.setTimeout(() => {
        speakAssembledWordFeedback(formedWord, praiseText, soundOn);
      }, 520);
      return;
    }

    playOriginalSoundEffect("coral_praise", soundOn);
    speakGuidance(praiseText, soundOn);
  }

  function handleGentleRetry(retryText: string, optionId?: string) {
    setFeedback({ kind: "retry", text: retryText });
    if (optionId) {
      setSoftNudgeOptionId(optionId);
      window.setTimeout(() => {
        setSoftNudgeOptionId((prev) => (prev === optionId ? null : prev));
      }, 900);
    }
    playGentleWaveChime(soundOn);
    speakGuidance(retryText, soundOn);
  }

  function handleOptionTap(opt: BantuOption) {
    if (currentQuestion.type === "susun_suku_kata") {
      const syl = opt.syllable ?? opt.label;
      // Always speak the touched syllable clearly, even if already solved or tapped repeatedly
      speakSyllableSound(syl, soundOn);

      if (solvedCurrent) return;

      const expected = currentQuestion.targetSyllables ?? [];
      const expectedNext = expected[pickedSyllables.length];
      if (syl === expectedNext) {
        const nextSyls = [...pickedSyllables, syl];
        setPickedSyllables(nextSyls);
        setFeedback(null);
        if (nextSyls.length >= expected.length) {
          handleQuestionSolved(currentQuestion.praiseFeedback, {
            assembledWord: nextSyls.join("").toLowerCase(),
          });
        }
      } else {
        setFeedback({ kind: "retry", text: currentQuestion.gentleRetryFeedback });
        setSoftNudgeOptionId(opt.id);
        window.setTimeout(() => {
          setSoftNudgeOptionId((prev) => (prev === opt.id ? null : prev));
        }, 900);
        // Gentle ripple nudge after syllable is heard so pronunciation isn't cut off
        window.setTimeout(() => {
          playGentleWaveChime(soundOn);
        }, 550);
      }
      return;
    }

    if (solvedCurrent) return;

    if (
      currentQuestion.type === "pilih_gambar" ||
      currentQuestion.type === "pilih_jawaban"
    ) {
      if (opt.isCorrect) {
        handleQuestionSolved(currentQuestion.praiseFeedback);
      } else {
        handleGentleRetry(currentQuestion.gentleRetryFeedback, opt.id);
      }
      return;
    }

    if (currentQuestion.type === "ketuk_hitung") {
      if (tappedIds.includes(opt.id)) return;
      const nextTapped = [...tappedIds, opt.id];
      setTappedIds(nextTapped);
      playBubbleChime(soundOn, nextTapped.length);
      speakGuidance(`${nextTapped.length}`, soundOn);
      if (nextTapped.length >= (currentQuestion.targetCount ?? 3)) {
        handleQuestionSolved(currentQuestion.praiseFeedback);
      }
      return;
    }

    if (currentQuestion.type === "ambil_sejumlah") {
      const exists = tappedIds.includes(opt.id);
      const nextTapped = exists
        ? tappedIds.filter((id) => id !== opt.id)
        : [...tappedIds, opt.id];
      setTappedIds(nextTapped);
      setFeedback(null);
      playBubbleChime(soundOn, nextTapped.length);
      speakGuidance(`${nextTapped.length}`, soundOn);
      return;
    }

    if (currentQuestion.type === "urutkan") {
      if (tappedIds.includes(opt.id)) return;
      const expectedIds = currentQuestion.targetOrderIds ?? [];
      const expectedNextId = expectedIds[tappedIds.length];
      if (opt.id === expectedNextId) {
        const nextTapped = [...tappedIds, opt.id];
        setTappedIds(nextTapped);
        setFeedback(null);
        playBubbleChime(soundOn, nextTapped.length + 1);
        if (nextTapped.length >= expectedIds.length) {
          handleQuestionSolved(currentQuestion.praiseFeedback);
        }
      } else {
        handleGentleRetry(currentQuestion.gentleRetryFeedback, opt.id);
      }
      return;
    }
  }

  function handleCheckTakeCount() {
    const target = currentQuestion.targetCount ?? 3;
    if (tappedIds.length === target) {
      handleQuestionSolved(currentQuestion.praiseFeedback);
    } else {
      handleGentleRetry(currentQuestion.gentleRetryFeedback);
    }
  }

  function handleAdvanceQuestion() {
    const existingSolved = savedProgress?.solvedIds ?? [];
    const nextSolved = existingSolved.includes(currentQuestion.id)
      ? existingSolved
      : [...existingSolved, currentQuestion.id];

    if (questionIndex + 1 >= questions.length) {
      markChapterPartDone(chapter.id, "bantu");
      markChapterPartDone(chapter.id, "jurnal");
      setLocalChapterSelectedPart(chapter.id, "jurnal");
      saveBantuChapterProgress(chapter.id, {
        currentIndex: questions.length - 1,
        solvedIds: nextSolved,
        completed: true,
      });
      void fetch(
        `/api/chapters/${encodeURIComponent(chapter.id)}/bantu/complete`,
        { method: "POST" }
      ).catch(() => {});
      playBubbleChime(soundOn, 5);
      router.push(`/bab/${chapter.id}/jurnal`);
      return;
    }

    const nextIdx = questionIndex + 1;
    saveBantuChapterProgress(chapter.id, {
      currentIndex: nextIdx,
      solvedIds: nextSolved,
      completed: false,
    });
    setTappedIds([]);
    setPickedSyllables([]);
    setFeedback(null);
    setSolvedCurrent(false);
    playBubbleChime(soundOn, 2);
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

      <div className="relative z-10 mx-auto max-w-[1140px] px-3.5 pb-16 pt-5 sm:px-6 sm:pt-8">
        <DumaNarrationStrip
          screenKind="bantu"
          contextTitle={chapter.title}
          customDefaultText={currentQuestion.voicePrompt}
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
              Jaring Penolong Bantu bab ini menunggu akses keluarga dari orang tua.
            </p>
            <Link
              href="/menyelam"
              onClick={() => playBubbleChime(soundOn, 1)}
              className="sr-tap-btn mt-6 inline-flex min-h-[64px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[17px] font-extrabold text-white"
            >
              Kembali ke Peta Penyelaman
            </Link>
          </section>
        ) : allDone ? (
          <section
            aria-labelledby="bantu-done-title"
            className="sr-clay-panel mt-6 rounded-[32px] border-3 border-[#F2A03D] p-6 text-center sm:p-10"
            style={{
              background:
                "linear-gradient(165deg, #FFFDF7 0%, #FFF4D6 70%, #FDE7C6 100%)",
            }}
          >
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <DumaMascot size={170} />
              <div
                aria-hidden="true"
                className="flex items-center gap-2"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#F2A03D]/60" />
                <span className="h-4 w-4 rounded-full bg-[#F2A03D]/85" />
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="rotate-90 text-[#0E7C9B] sm:rotate-0"
                >
                  <path
                    d="M5 12H19M19 12L13 6M19 12L13 18"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="sr-bob rounded-[26px] border-3 border-[#F2A03D] bg-white p-4 shadow-[0_8px_0_-2px_rgba(242,160,61,0.45)]">
                <ChapterObjectIllustration kind="jurnal" lit />
                <span className="sr-display mt-1 block text-[18px] font-extrabold text-[#0E2F44]">
                  Buku Kerang
                </span>
              </div>
            </div>

            <span className="mt-4 inline-flex rounded-full bg-[#2BA699] px-4 py-1 text-[14px] font-extrabold text-white">
              6 dari 6 Hewan Laut Terbantu!
            </span>
            <h1
              id="bantu-done-title"
              className="sr-display mt-3 text-[32px] font-extrabold text-[#0E2F44] sm:text-[38px]"
            >
              Terima kasih, Sahabat Laut!
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-[18px] font-bold text-[#4A6B80]">
              Semua enam tugas di bab {chapter.title} sudah selesai. Duma mengajakmu membuka Buku Kerang Jurnal!
            </p>
            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={`/bab/${chapter.id}/jurnal`}
                onClick={() => {
                  markChapterPartDone(chapter.id, "bantu");
                  setLocalChapterSelectedPart(chapter.id, "jurnal");
                  void fetch(
                    `/api/chapters/${encodeURIComponent(chapter.id)}/bantu/complete`,
                    { method: "POST" }
                  ).catch(() => {});
                  playBubbleChime(soundOn, 4);
                }}
                className="sr-tap-btn inline-flex min-h-[68px] items-center justify-center gap-2 rounded-full bg-[#F2A03D] px-8 py-3.5 text-[20px] font-extrabold text-[#3A2000] shadow-[0_7px_0_-2px_#B96D12]"
              >
                <span className="sr-display">Lanjut ke Jurnal</span>
              </Link>

              <button
                type="button"
                onClick={async () => {
                  resetBantuChapterProgress(chapter.id);
                  void fetch(
                    `/api/chapters/${encodeURIComponent(chapter.id)}/bantu/progress`,
                    { method: "DELETE" }
                  ).catch(() => {});
                  setTappedIds([]);
                  setPickedSyllables([]);
                  setFeedback(null);
                  setSolvedCurrent(false);
                  playBubbleChime(soundOn, 1);

                  try {
                    const freshRes = await fetch(
                      `/api/chapters/${encodeURIComponent(chapter.id)}/bantu?fresh=1`,
                      { cache: "no-store" }
                    );
                    if (freshRes.ok) {
                      const freshData = (await freshRes.json()) as {
                        questions?: BantuQuestion[];
                      };
                      if (
                        Array.isArray(freshData.questions) &&
                        freshData.questions.length > 0
                      ) {
                        setQuestions(freshData.questions);
                        return;
                      }
                    }
                  } catch {
                    // Fallback to local picker below
                  }

                  setQuestions((prev) =>
                    pickVariedSessionQuestions(
                      getBantuQuestionsForChapter(chapter),
                      prev.map((q) => q.id),
                      6
                    )
                  );
                }}
                className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center rounded-full border-2 border-[#0E7C9B]/35 bg-white px-6 py-3 text-[17px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
              >
                Main Bantu Lagi
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Top title + calm 6-bubble step indicator (NO lives, NO timer, NO score) */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="sr-wood-sign rounded-[20px] p-1.5">
                <div className="sr-plaque rounded-[14px] px-4 py-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                    Bantu (Jaring Penolong) · {diveClass.ageGroup}{" "}
                    {diveClass.levelName}
                  </span>
                  <h1 className="sr-display text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]">
                    {chapter.title}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {questionIndex > 0 && !solvedCurrent && (
                  <span className="rounded-full bg-[#D7F5EA] px-3.5 py-2 text-[13px] font-extrabold text-[#165C45]">
                    Melanjutkan Soal {questionIndex + 1}
                  </span>
                )}
                {soundOn && isSpeaking && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FDE7C6] px-4 py-2 text-[14px] font-extrabold text-[#3A2000] shadow-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full bg-[#F2A03D]"
                    />
                    Duma membacakan…
                  </span>
                )}
                <div
                  aria-label={`Tugas ${questionIndex + 1} dari ${questions.length}`}
                  className="flex items-center gap-2 rounded-full border-2 border-white/85 bg-white/94 px-4 py-2.5"
                >
                  {questions.map((q, idx) => (
                    <span
                      key={q.id}
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border-2 transition-all"
                      style={{
                        background:
                          idx < questionIndex
                            ? "#2BA699"
                            : idx === questionIndex
                            ? "#F2A03D"
                            : "#E4F1F8",
                        borderColor:
                          idx <= questionIndex ? "#0E2F44" : "#C6DEEB",
                      }}
                    />
                  ))}
                  <span className="ml-1 text-[14px] font-extrabold text-[#0E2F44]">
                    Soal {questionIndex + 1}/6
                  </span>
                </div>
              </div>
            </div>

            {/* 6-Animal Sequential Helper Trail */}
            <div
              aria-label={`Tugas ${questionIndex + 1} dari ${questions.length}`}
              className="mb-5 grid grid-cols-6 gap-2 rounded-[24px] border-2 border-white/75 bg-white/88 p-2.5 shadow-sm sm:gap-3 sm:p-3"
            >
              {questions.map((q, idx) => {
                const done = idx < questionIndex || (idx === questionIndex && solvedCurrent);
                const active = idx === questionIndex;
                return (
                  <div
                    key={q.id}
                    className="flex flex-col items-center justify-center rounded-[18px] border-2 py-1.5 transition-all"
                    style={{
                      background: done
                        ? "#D7F5EA"
                        : active
                        ? "#FFF4D6"
                        : "#F2F8FB",
                      borderColor: done
                        ? "#2BA699"
                        : active
                        ? "#F2A03D"
                        : "#C6DEEB",
                    }}
                  >
                    <SeaAnimalIllustration kind={q.helpedAnimal} size={34} />
                    <span className="mt-0.5 text-[12px] font-extrabold text-[#0E2F44]">
                      {idx + 1}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Question Card (Zero lives, zero countdown timer) */}
            <section className="sr-clay-panel rounded-[32px] p-5 sm:p-8">
              <div className="flex flex-col items-center gap-5 rounded-[24px] bg-[#E4F1F8] p-5 sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-3 border-white bg-white/90 shadow-sm">
                  <SeaAnimalIllustration
                    kind={currentQuestion.helpedAnimal}
                    size={90}
                  />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <span className="rounded-full bg-white px-3 py-1 text-[13px] font-extrabold text-[#0E7C9B]">
                    Bantu {currentQuestion.helpedAnimalName} · Tanpa Batas Waktu
                  </span>
                  <h2 className="sr-display mt-2 text-[26px] font-extrabold leading-tight text-[#0E2F44] sm:text-[32px]">
                    {currentQuestion.shortPrompt}
                  </h2>
                </div>
                <DengarLagiButton
                  soundOn={soundOn}
                  onReplay={handleReplayQuestion}
                  ariaLabel="Dengar lagi soal ini"
                  size="lg"
                  className="w-full sm:w-auto"
                />
              </div>

              {needsTapToSpeak && soundOn && (
                <p className="mt-3 text-center text-[15px] font-bold text-[#0E7C9B]">
                  Ketuk tombol &ldquo;Dengar lagi&rdquo; bila suara soal belum terdengar otomatis.
                </p>
              )}

              {/* Question Stage: specialized PAUD / TK A stage or TK B stage */}
              {currentQuestion.type === "pilih_gambar" ||
              currentQuestion.type === "ketuk_hitung" ? (
                <PaudQuestionStage
                  question={currentQuestion}
                  tappedIds={tappedIds}
                  softNudgeOptionId={softNudgeOptionId}
                  solvedCurrent={solvedCurrent}
                  soundOn={soundOn}
                  reducedMotion={reducedMotion}
                  onTapOption={handleOptionTap}
                />
              ) : currentQuestion.type === "pilih_jawaban" ||
                currentQuestion.type === "urutkan" ? (
                <TkaQuestionStage
                  question={currentQuestion}
                  tappedIds={tappedIds}
                  softNudgeOptionId={softNudgeOptionId}
                  solvedCurrent={solvedCurrent}
                  soundOn={soundOn}
                  reducedMotion={reducedMotion}
                  onTapOption={handleOptionTap}
                  onResetOrder={() => {
                    setTappedIds([]);
                    setFeedback(null);
                    playBubbleChime(soundOn, 1);
                  }}
                />
              ) : (
                <TkbQuestionStage
                  question={currentQuestion}
                  tappedIds={tappedIds}
                  pickedSyllables={pickedSyllables}
                  softNudgeOptionId={softNudgeOptionId}
                  solvedCurrent={solvedCurrent}
                  soundOn={soundOn}
                  reducedMotion={reducedMotion}
                  onTapOption={handleOptionTap}
                  onCheckTakeCount={handleCheckTakeCount}
                  onResetSyllables={() => {
                    setPickedSyllables([]);
                    setFeedback(null);
                    playBubbleChime(soundOn, 1);
                  }}
                />
              )}

              {/* Gentle positive feedback (never red/punitive) */}
              {feedback && (
                <div
                  role="status"
                  className="mt-6 flex flex-col items-center justify-between gap-4 rounded-[24px] border-2 p-5 sm:flex-row"
                  style={{
                    background:
                      feedback.kind === "praise" ? "#E8FBF4" : "#FFF9EC",
                    borderColor:
                      feedback.kind === "praise" ? "#2BA699" : "#F2A03D",
                  }}
                >
                  <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
                    <DumaMascot size={78} />
                    <div>
                      <span
                        className="inline-block rounded-full px-3 py-0.5 text-[12px] font-extrabold"
                        style={{
                          background:
                            feedback.kind === "praise" ? "#2BA699" : "#FDE7C6",
                          color:
                            feedback.kind === "praise" ? "#FFFFFF" : "#3A2000",
                        }}
                      >
                        {feedback.kind === "praise"
                          ? "Hebat sekali!"
                          : "Ayo coba lagi pelan-pelan"}
                      </span>
                      <p className="mt-1 text-[19px] font-extrabold text-[#0E2F44]">
                        {feedback.text}
                      </p>
                    </div>
                  </div>

                  {solvedCurrent ? (
                    <button
                      type="button"
                      onClick={handleAdvanceQuestion}
                      className="sr-tap-btn min-h-[68px] shrink-0 cursor-pointer rounded-full bg-[#F2A03D] px-8 py-3.5 text-[19px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#B96D12]"
                    >
                      <span className="sr-display">
                        {questionIndex + 1 >= questions.length
                          ? "Selesai ke Jurnal"
                          : "Soal Berikutnya"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        playGentleWaveChime(soundOn);
                        speakGuidance(feedback.text, soundOn);
                      }}
                      className="sr-tap-btn inline-flex min-h-[64px] shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 border-[#F2A03D] bg-white px-5 py-3 text-[16px] font-extrabold text-[#3A2000] hover:bg-[#FFF4D6]"
                    >
                      <span>Dengar ajakan</span>
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
