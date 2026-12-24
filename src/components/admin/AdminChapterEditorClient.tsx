"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ADMIN_ROLE_PROFILES } from "@/data/admin-mock";
import type {
  ChapterPublishStatus,
  MockChapter,
  SeaAnimalKind,
} from "@/data/dive-map";
import type {
  BantuOption,
  BantuQuestion,
  BantuQuestionType,
} from "@/data/bantu-questions";
import type { IntipSlide } from "@/data/intip-lessons";
import {
  getUtakAtikConfigForChapter,
  type UtakAtikConfig,
  type UtakAtikToyItem,
} from "@/data/utak-atik-sandbox";
import AdminShell from "@/components/admin/AdminShell";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import type { ChapterReadinessSnapshot } from "@/components/admin/AdminMateriClient";
import {
  resolveChapterIntipSlides,
  resolveChapterQuestions,
  saveAdminChapterIntipSlides,
  saveAdminChapterQuestions,
  upsertAdminChapter,
  useAdminLocalState,
} from "@/lib/admin-local-state";
import { speakGuidance } from "@/lib/speech";

interface AdminChapterEditorClientProps {
  initialChapter: MockChapter;
}

const QUESTION_TYPES: Array<{ value: BantuQuestionType; label: string }> = [
  { value: "pilih_gambar", label: "Pilih Gambar (PAUD)" },
  { value: "ketuk_hitung", label: "Ketuk & Hitung (PAUD)" },
  { value: "pilih_jawaban", label: "Pilih Jawaban (TK A/B)" },
  { value: "urutkan", label: "Urutkan Benda (TK A)" },
  { value: "ambil_sejumlah", label: "Ambil Sejumlah (TK B)" },
  { value: "susun_suku_kata", label: "Susun Suku Kata Bersuara (TK B)" },
];

const MEDIA_ANIMALS: SeaAnimalKind[] = [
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

export default function AdminChapterEditorClient({
  initialChapter,
}: AdminChapterEditorClientProps) {
  const { activeRole, chapters, questionsByChapter, intipSlidesByChapter } =
    useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];
  const chapter =
    chapters.find((c) => c.id === initialChapter.id) ?? initialChapter;

  const [tab, setTab] = useState<"bantu" | "intip" | "utak-atik" | "aset">(
    "bantu"
  );
  const [questionsDraft, setQuestionsDraft] = useState<BantuQuestion[]>(() =>
    resolveChapterQuestions(chapter, questionsByChapter)
  );
  const [slidesDraft, setSlidesDraft] = useState<IntipSlide[]>(() =>
    resolveChapterIntipSlides(chapter, intipSlidesByChapter)
  );
  const [utakAtikDraft, setUtakAtikDraft] = useState<UtakAtikConfig>(() =>
    getUtakAtikConfigForChapter(chapter)
  );
  const [readiness, setReadiness] = useState<ChapterReadinessSnapshot | null>(
    null
  );
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<ChapterPublishStatus>(
    chapter.publishStatus ?? "terbit"
  );
  const [liveVersion, setLiveVersion] = useState<number>(
    chapter.scriptVersion ?? 1
  );
  const [assetStates, setAssetStates] = useState<
    Record<string, { fileName: string; url?: string; status: "draf" | "final" }>
  >(() => ({
    intipAudio: {
      fileName: `${chapter.id}-intip-narasi`,
      status: "final",
    },
    bantuAudio: {
      fileName: `${chapter.id}-bantu-suara`,
      status: "final",
    },
    jurnalAudio: {
      fileName: `${chapter.id}-jurnal-pujian`,
      status: "final",
    },
    ilustrasiUtama: {
      fileName: `${chapter.id}-ilustrasi-natural`,
      status: "final",
    },
  }));

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/chapters/${encodeURIComponent(initialChapter.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            chapter?: {
              statusTerbit?: ChapterPublishStatus;
              versiNaskah?: number;
            };
            intipSlides?: IntipSlide[];
            utakAtik?: UtakAtikConfig | null;
            questions?: BantuQuestion[];
            readiness?: ChapterReadinessSnapshot;
          } | null
        ) => {
          if (!active || !data) return;
          if (data.chapter?.statusTerbit)
            setLiveStatus(data.chapter.statusTerbit);
          if (data.chapter?.versiNaskah) setLiveVersion(data.chapter.versiNaskah);
          if (data.intipSlides && data.intipSlides.length > 0) {
            setSlidesDraft(data.intipSlides);
          }
          if (data.utakAtik && data.utakAtik.items.length > 0) {
            setUtakAtikDraft(data.utakAtik);
          }
          if (data.questions && data.questions.length > 0) {
            setQuestionsDraft(data.questions);
          }
          if (data.readiness) {
            setReadiness(data.readiness);
          }
        }
      )
      .catch(() => {});

    fetch(
      `/api/admin/chapters/${encodeURIComponent(initialChapter.id)}/assets`,
      { cache: "no-store" }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            assets?: Array<{
              jenis: string;
              bagian: string;
              kunci: string;
              url: string;
              status: "draf" | "final";
            }>;
          } | null
        ) => {
          if (!active || !data?.assets?.length) return;
          setAssetStates((prev) => {
            const next = { ...prev };
            for (const ast of data.assets!) {
              const slotKey =
                ast.jenis === "gambar"
                  ? "ilustrasiUtama"
                  : ast.bagian === "bantu"
                    ? "bantuAudio"
                    : ast.bagian === "jurnal"
                      ? "jurnalAudio"
                      : "intipAudio";
              next[slotKey] = {
                fileName: `${ast.kunci} (${ast.url})`,
                url: ast.url,
                status: ast.status,
              };
            }
            return next;
          });
        }
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialChapter.id]);

  const activeQuestion =
    questionsDraft[activeQuestionIdx] ?? questionsDraft[0];

  const activePoolCount = questionsDraft.filter((q) => !q.isBackup).length;
  const backupPoolCount = questionsDraft.filter((q) => q.isBackup).length;

  function updateQuestion(patch: Partial<BantuQuestion>) {
    if (!activeQuestion) return;
    setQuestionsDraft((prev) =>
      prev.map((q, i) => (i === activeQuestionIdx ? { ...q, ...patch } : q))
    );
    setSaveMessage(null);
  }

  function handleAddBankQuestion(asBackup: boolean) {
    const nextNum = questionsDraft.length + 1;
    const defaultType: BantuQuestionType =
      chapter.classId === "paud"
        ? "pilih_gambar"
        : chapter.classId === "tka"
          ? "pilih_jawaban"
          : "pilih_jawaban";
    const newId = `${chapter.id}-${asBackup ? "b" : "q"}${Date.now().toString(36).slice(-4)}`;
    const newQuestion: BantuQuestion = {
      id: newId,
      sortOrder: nextNum,
      type: defaultType,
      topic: chapter.themeKey ?? chapter.id,
      difficulty: 2,
      isActive: !asBackup,
      isBackup: asBackup,
      variantGroup: asBackup ? "cadangan-baru" : "tambahan",
      helpedAnimal: chapter.animalKind,
      helpedAnimalName: chapter.animalName,
      shortPrompt: `Tugas baru #${nextNum} bersama ${chapter.animalName}`,
      voicePrompt: `Ayo bantu ${chapter.animalName} di ${chapter.habitatNote}!`,
      praiseFeedback: `Hebat! ${chapter.animalName} senang sekali!`,
      gentleRetryFeedback: `Hampir pas! Yuk coba pelan-pelan bersama Duma.`,
      options: [
        {
          id: `${newId}-opt1`,
          label: chapter.animalName,
          animalKind: chapter.animalKind,
          isCorrect: true,
        },
        {
          id: `${newId}-opt2`,
          label: "Bintang Laut",
          animalKind:
            chapter.animalKind === "bintang-laut" ? "kepiting" : "bintang-laut",
          isCorrect: false,
        },
      ],
    };
    setQuestionsDraft((prev) => [...prev, newQuestion]);
    setActiveQuestionIdx(questionsDraft.length);
    setSaveMessage(null);
  }

  function handleDeleteQuestion(idx: number) {
    if (questionsDraft.length <= 1) return;
    setQuestionsDraft((prev) =>
      prev
        .filter((_, i) => i !== idx)
        .map((q, i) => ({ ...q, sortOrder: i + 1 }))
    );
    setActiveQuestionIdx((prevIdx) =>
      Math.max(0, Math.min(questionsDraft.length - 2, prevIdx))
    );
    setSaveMessage(null);
  }

  function updateOption(optIndex: number, patch: Partial<BantuOption>) {
    if (!activeQuestion) return;
    const nextOptions = activeQuestion.options.map((opt, idx) =>
      idx === optIndex ? { ...opt, ...patch } : opt
    );
    updateQuestion({ options: nextOptions });
  }

  function handleAddOption() {
    if (!activeQuestion) return;
    const nextId = `opt-${activeQuestion.options.length + 1}`;
    updateQuestion({
      options: [
        ...activeQuestion.options,
        {
          id: nextId,
          label: "Pilihan Baru",
          animalKind: chapter.animalKind,
          isCorrect: false,
        },
      ],
    });
  }

  function handleRemoveOption(optIndex: number) {
    if (!activeQuestion || activeQuestion.options.length <= 2) return;
    updateQuestion({
      options: activeQuestion.options.filter((_, idx) => idx !== optIndex),
    });
  }

  async function handleSaveQuestions() {
    try {
      const res = await fetch(
        `/api/admin/chapters/${encodeURIComponent(chapter.id)}/content`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questions: questionsDraft }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        readiness?: ChapterReadinessSnapshot;
      };
      if (!res.ok) {
        setSaveMessage(data.error ?? "Gagal menyimpan soal ke server.");
        return;
      }
      if (data.readiness) setReadiness(data.readiness);
    } catch {
      setSaveMessage("Gagal menghubungi server untuk menyimpan soal.");
      return;
    }

    saveAdminChapterQuestions(
      chapter.id,
      chapter.title,
      questionsDraft,
      profile.name
    );
    setSaveMessage(
      `Berhasil menyimpan ${questionsDraft.length} soal (${activePoolCount} tayang, ${backupPoolCount} cadangan) ke basis data.`
    );
  }

  function updateSlide(slideIdx: number, patch: Partial<IntipSlide>) {
    setSlidesDraft((prev) =>
      prev.map((s, idx) => (idx === slideIdx ? { ...s, ...patch } : s))
    );
    setSaveMessage(null);
  }

  async function handleSaveSlides() {
    try {
      const res = await fetch(
        `/api/admin/chapters/${encodeURIComponent(chapter.id)}/content`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ intipSlides: slidesDraft }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        readiness?: ChapterReadinessSnapshot;
      };
      if (!res.ok) {
        setSaveMessage(data.error ?? "Gagal menyimpan slide ke server.");
        return;
      }
      if (data.readiness) setReadiness(data.readiness);
    } catch {
      setSaveMessage("Gagal menghubungi server untuk menyimpan slide Intip.");
      return;
    }

    saveAdminChapterIntipSlides(
      chapter.id,
      chapter.title,
      slidesDraft,
      profile.name
    );
    setSaveMessage(
      `Berhasil menyimpan ${slidesDraft.length} slide cerita & audio narasi Intip ke basis data.`
    );
  }

  function updateUtakAtikItem(idx: number, patch: Partial<UtakAtikToyItem>) {
    setUtakAtikDraft((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
    setSaveMessage(null);
  }

  function handleAddUtakAtikItem() {
    const nextIdx = utakAtikDraft.items.length + 1;
    setUtakAtikDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `${chapter.id}-toy-${Date.now().toString(36).slice(-4)}`,
          label: `Teman Laut #${nextIdx}`,
          kind: chapter.animalKind,
          colorTag: "Khas Bab",
          sizeScale: 1,
          pitchOffset: nextIdx,
          voiceReaction: `Halo! Aku teman laut baru di ${chapter.title}.`,
          initialZoneId: "tray",
        },
      ],
    }));
    setSaveMessage(null);
  }

  async function handleSaveUtakAtik() {
    try {
      const res = await fetch(
        `/api/admin/chapters/${encodeURIComponent(chapter.id)}/content`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ utakAtik: utakAtikDraft }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        readiness?: ChapterReadinessSnapshot;
      };
      if (!res.ok) {
        setSaveMessage(data.error ?? "Gagal menyimpan objek Utak-atik ke server.");
        return;
      }
      if (data.readiness) setReadiness(data.readiness);
      setSaveMessage(
        `Berhasil menyimpan set Utak-atik (${utakAtikDraft.items.length} objek laut khas bab) ke basis data.`
      );
    } catch {
      setSaveMessage("Gagal menghubungi server untuk menyimpan Utak-atik.");
    }
  }

  return (
    <AdminShell activeSection="materi">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <Link
                href="/admin/materi"
                className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0E7C9B] hover:underline"
              >
                ← Kembali ke Daftar 27 Bab Materi
              </Link>
              <h1 className="sr-display mt-2 text-[26px] font-extrabold text-[#0E2F44] sm:text-[32px]">
                Editor Bab &amp; Bank Soal · {chapter.title}
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Kelola bank soal Bantu ({activePoolCount} tayang + {backupPoolCount} cadangan), cerita Intip, objek Utak-atik, serta aset gambar &amp; suara manusia.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-[18px] bg-[#E4F1F8] px-4 py-2">
              <SeaAnimalIllustration kind={chapter.animalKind} size={42} />
              <span className="text-[14px] font-extrabold text-[#0E2F44]">
                {chapter.animalName}
              </span>
            </div>
          </div>

          {readiness && (
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[18px] border border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 text-[12px] font-extrabold">
              <span className="text-[#0E2F44]">Status Kelengkapan Bab:</span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.hasIntip ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                {readiness.hasIntip ? "✓ Cerita Intip" : "○ Cerita Intip"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.hasUtakAtik ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                {readiness.hasUtakAtik ? "✓ Objek Utak-atik" : "○ Objek Utak-atik"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.activeQuestionCount >= 6 ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                Soal Tayang {readiness.activeQuestionCount}/6
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.backupQuestionCount >= 4 ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                Cadangan {readiness.backupQuestionCount}/4
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.hasIllustration ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                {readiness.hasIllustration ? "✓ Ilustrasi" : "○ Ilustrasi"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.hasAudio ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                {readiness.hasAudio ? "✓ Audio" : "○ Audio"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${readiness.hasJurnal ? "bg-[#DCFCE7] text-[#14532D]" : "bg-[#FEF3C7] text-[#92400E]"}`}
              >
                {readiness.hasJurnal ? "✓ Jurnal" : "○ Jurnal"}
              </span>
            </div>
          )}

          {/* Editor Tabs */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setTab("bantu");
                setSaveMessage(null);
              }}
              aria-pressed={tab === "bantu"}
              className={`min-h-[44px] cursor-pointer rounded-full border-2 px-5 py-1.5 text-[14px] font-extrabold transition ${
                tab === "bantu"
                  ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                  : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44]"
              }`}
            >
              Bank Soal Bantu ({questionsDraft.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("intip");
                setSaveMessage(null);
              }}
              aria-pressed={tab === "intip"}
              className={`min-h-[44px] cursor-pointer rounded-full border-2 px-5 py-1.5 text-[14px] font-extrabold transition ${
                tab === "intip"
                  ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                  : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44]"
              }`}
            >
              Cerita Intip ({slidesDraft.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("utak-atik");
                setSaveMessage(null);
              }}
              aria-pressed={tab === "utak-atik"}
              className={`min-h-[44px] cursor-pointer rounded-full border-2 px-5 py-1.5 text-[14px] font-extrabold transition ${
                tab === "utak-atik"
                  ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                  : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44]"
              }`}
            >
              Objek Utak-atik ({utakAtikDraft.items.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("aset");
                setSaveMessage(null);
              }}
              aria-pressed={tab === "aset"}
              className={`min-h-[44px] cursor-pointer rounded-full border-2 px-5 py-1.5 text-[14px] font-extrabold transition ${
                tab === "aset"
                  ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                  : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44]"
              }`}
            >
              Aset Suara &amp; Status Bab
            </button>
          </div>

          {saveMessage && (
            <p
              role="status"
              className="mt-4 rounded-[16px] border border-[#2BA699] bg-[#ECFCF6] px-4 py-3 text-[14px] font-bold text-[#0E4A36]"
            >
              {saveMessage}
            </p>
          )}

          {tab === "bantu" && activeQuestion && (
            <div className="mt-6 space-y-5">
              {/* Question Bank Selector + Add Active/Backup Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {questionsDraft.map((q, idx) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveQuestionIdx(idx)}
                      aria-pressed={idx === activeQuestionIdx}
                      className={`min-h-[40px] cursor-pointer rounded-full border-2 px-3.5 py-1 text-[13px] font-extrabold transition ${
                        idx === activeQuestionIdx
                          ? "border-[#F2A03D] bg-[#FDE7C6] text-[#3A2000]"
                          : q.isBackup
                            ? "border-[#C6DEEB] bg-[#E4F1F8] text-[#27485E]"
                            : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B]"
                      }`}
                    >
                      {q.isBackup ? `Cadangan #${idx + 1}` : `Tayang #${idx + 1}`}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddBankQuestion(false)}
                    className="min-h-[38px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                  >
                    + Tambah Soal Tayang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddBankQuestion(true)}
                    className="min-h-[38px] cursor-pointer rounded-full bg-[#0E7C9B] px-3.5 py-1 text-[12px] font-extrabold text-white hover:bg-[#0B6782]"
                  >
                    + Tambah Soal Cadangan
                  </button>
                </div>
              </div>

              {/* Active Question Fields */}
              <div className="space-y-4 rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C6DEEB] pb-3">
                  <strong className="text-[15px] font-extrabold text-[#0E2F44]">
                    Butir #{activeQuestionIdx + 1} · {activeQuestion.isBackup ? "Pool Cadangan" : "Pool Tayang"}
                  </strong>
                  <button
                    type="button"
                    disabled={questionsDraft.length <= 1}
                    onClick={() => handleDeleteQuestion(activeQuestionIdx)}
                    className="cursor-pointer rounded-full border border-[#FCA5A5] bg-white px-3 py-1 text-[12px] font-extrabold text-[#B91C1C] disabled:opacity-40"
                  >
                    Hapus Soal Ini
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Jenis Soal
                    </span>
                    <select
                      value={activeQuestion.type}
                      onChange={(e) =>
                        updateQuestion({
                          type: e.target.value as BantuQuestionType,
                        })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    >
                      {QUESTION_TYPES.map((qt) => (
                        <option key={qt.value} value={qt.value}>
                          {qt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Status Pool (Tayang vs Cadangan)
                    </span>
                    <select
                      value={activeQuestion.isBackup ? "backup" : "active"}
                      onChange={(e) => {
                        const isBackup = e.target.value === "backup";
                        updateQuestion({ isBackup, isActive: !isBackup });
                      }}
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    >
                      <option value="active">Soal Tayang Utama</option>
                      <option value="backup">Soal Cadangan (Rotasi)</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Tingkat Kesulitan (Keseimbangan)
                    </span>
                    <select
                      value={activeQuestion.difficulty ?? 1}
                      onChange={(e) =>
                        updateQuestion({
                          difficulty: Number(e.target.value) as 1 | 2 | 3,
                        })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    >
                      <option value={1}>1 · Mudah (Pembuka)</option>
                      <option value={2}>2 · Sedang (Inti)</option>
                      <option value={3}>3 · Tantangan Ringan</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Hewan Laut yang Dibantu
                    </span>
                    <select
                      value={activeQuestion.helpedAnimal}
                      onChange={(e) =>
                        updateQuestion({
                          helpedAnimal: e.target.value as SeaAnimalKind,
                        })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    >
                      {MEDIA_ANIMALS.map((kind) => (
                        <option key={kind} value={kind}>
                          {kind}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Topik Soal Khas Bab
                    </span>
                    <input
                      type="text"
                      value={activeQuestion.topic ?? ""}
                      onChange={(e) =>
                        updateQuestion({ topic: e.target.value })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Grup Varian (Anti-Duplikat Sesi)
                    </span>
                    <input
                      type="text"
                      value={activeQuestion.variantGroup ?? ""}
                      onChange={(e) =>
                        updateQuestion({ variantGroup: e.target.value })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    />
                  </label>

                  {(activeQuestion.type === "ketuk_hitung" ||
                    activeQuestion.type === "ambil_sejumlah") && (
                    <label className="block">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Jumlah Target Hitungan / Ambil
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={activeQuestion.targetCount ?? 3}
                        onChange={(e) =>
                          updateQuestion({
                            targetCount: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                      />
                    </label>
                  )}

                  {activeQuestion.type === "susun_suku_kata" && (
                    <label className="block">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Suku Kata Target (pisah koma, mis. PA, RI)
                      </span>
                      <input
                        type="text"
                        value={(activeQuestion.targetSyllables ?? []).join(", ")}
                        onChange={(e) =>
                          updateQuestion({
                            targetSyllables: e.target.value
                              .split(",")
                              .map((s) => s.trim().toUpperCase())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                      />
                    </label>
                  )}

                  <label className="block sm:col-span-2 lg:col-span-3">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Teks Singkat Soal (Layar Anak)
                    </span>
                    <input
                      type="text"
                      value={activeQuestion.shortPrompt}
                      onChange={(e) =>
                        updateQuestion({ shortPrompt: e.target.value })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                    />
                  </label>

                  <label className="block sm:col-span-2 lg:col-span-3">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Naskah Audio Pemandu Soal (/api/audio/bantu/{activeQuestion.id})
                    </span>
                    <textarea
                      rows={2}
                      value={activeQuestion.voicePrompt}
                      onChange={(e) =>
                        updateQuestion({ voicePrompt: e.target.value })
                      }
                      className="mt-1 w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-extrabold text-[#0E4A36]">
                      Umpan Balik Pujian (Positif)
                    </span>
                    <input
                      type="text"
                      value={activeQuestion.praiseFeedback}
                      onChange={(e) =>
                        updateQuestion({ praiseFeedback: e.target.value })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#2BA699]/60 bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="text-[13px] font-extrabold text-[#8A4E04]">
                      Ajakan Coba Lagi Lembut (Tanpa Kata Salah/Gagal)
                    </span>
                    <input
                      type="text"
                      value={activeQuestion.gentleRetryFeedback}
                      onChange={(e) =>
                        updateQuestion({ gentleRetryFeedback: e.target.value })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#F2A03D]/70 bg-white px-3.5 py-2 text-[14px] font-bold text-[#0E2F44]"
                    />
                  </label>
                </div>

                {/* Options List */}
                <div className="border-t border-[#C6DEEB] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[16px] font-extrabold text-[#0E2F44]">
                      Pilihan Jawaban ({activeQuestion.options.length})
                    </strong>
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-3.5 py-1 text-[13px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                    >
                      + Tambah Pilihan
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {activeQuestion.options.map((opt, oIdx) => (
                      <div
                        key={opt.id}
                        className="grid grid-cols-1 items-center gap-3 rounded-[16px] border border-[#C6DEEB] bg-white p-3 sm:grid-cols-[1.4fr_1fr_auto_auto]"
                      >
                        <input
                          type="text"
                          value={opt.label}
                          aria-label={`Label pilihan ${oIdx + 1}`}
                          onChange={(e) =>
                            updateOption(oIdx, { label: e.target.value })
                          }
                          className="min-h-[40px] rounded-[12px] border border-[#C6DEEB] bg-[#F2F8FB] px-3 py-1.5 text-[14px] font-bold text-[#0E2F44]"
                        />

                        <select
                          value={opt.animalKind}
                          aria-label={`Media gambar pilihan ${oIdx + 1}`}
                          onChange={(e) =>
                            updateOption(oIdx, {
                              animalKind: e.target.value as SeaAnimalKind,
                            })
                          }
                          className="min-h-[40px] rounded-[12px] border border-[#C6DEEB] bg-[#F2F8FB] px-2.5 py-1.5 text-[13px] font-bold text-[#0E2F44]"
                        >
                          {MEDIA_ANIMALS.map((kind) => (
                            <option key={kind} value={kind}>
                              {kind}
                            </option>
                          ))}
                        </select>

                        <label className="flex cursor-pointer items-center gap-2 text-[13px] font-extrabold text-[#0E4A36]">
                          <input
                            type="checkbox"
                            checked={opt.isCorrect}
                            onChange={(e) =>
                              updateOption(oIdx, { isCorrect: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#2BA699]"
                          />
                          <span>Jawaban Benar</span>
                        </label>

                        <button
                          type="button"
                          disabled={activeQuestion.options.length <= 2}
                          onClick={() => handleRemoveOption(oIdx)}
                          className="cursor-pointer rounded-full border border-[#C6DEEB] px-3 py-1 text-[12px] font-extrabold text-[#7C2412] disabled:opacity-40"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveQuestions}
                className="sr-tap-btn min-h-[52px] cursor-pointer rounded-full bg-[#2BA699] px-7 py-2.5 text-[16px] font-extrabold text-white hover:bg-[#238E82]"
              >
                Simpan Bank Soal ({questionsDraft.length} Butir) Bab Ini
              </button>
            </div>
          )}

          {tab === "intip" && (
            <div className="mt-6 space-y-4">
              {slidesDraft.map((slide, sIdx) => (
                <div
                  key={slide.id}
                  className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#CBEBF6] px-3 py-0.5 text-[12px] font-extrabold text-[#0E2F44]">
                      Slide Intip {sIdx + 1} · /api/audio/intip/{slide.id}
                    </span>
                    <SeaAnimalIllustration kind={slide.animalKind} size={44} />
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Judul Slide
                      </span>
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) =>
                          updateSlide(sIdx, { title: e.target.value })
                        }
                        className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Ilustrasi Media Hewan
                      </span>
                      <select
                        value={slide.animalKind}
                        onChange={(e) =>
                          updateSlide(sIdx, {
                            animalKind: e.target.value as SeaAnimalKind,
                          })
                        }
                        className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                      >
                        {MEDIA_ANIMALS.map((kind) => (
                          <option key={kind} value={kind}>
                            {kind}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Teks Pendek di Layar
                      </span>
                      <input
                        type="text"
                        value={slide.shortLine}
                        onChange={(e) =>
                          updateSlide(sIdx, { shortLine: e.target.value })
                        }
                        className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="text-[13px] font-extrabold text-[#0E2F44]">
                        Narasi Suara Pemandu Duma
                      </span>
                      <textarea
                        rows={2}
                        value={slide.narration}
                        onChange={(e) =>
                          updateSlide(sIdx, { narration: e.target.value })
                        }
                        className="mt-1 w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                      />
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleSaveSlides}
                className="sr-tap-btn min-h-[52px] cursor-pointer rounded-full bg-[#2BA699] px-7 py-2.5 text-[16px] font-extrabold text-white hover:bg-[#238E82]"
              >
                Simpan Slide Media &amp; Audio Intip
              </button>
            </div>
          )}

          {tab === "utak-atik" && (
            <div className="mt-6 space-y-5">
              <div className="space-y-4 rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <strong className="sr-display block text-[19px] font-extrabold text-[#0E2F44]">
                  Pengaturan Peti Mainan &amp; Kelompok Utak-atik
                </strong>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Narasi Pembuka Duma (Utak-atik)
                    </span>
                    <textarea
                      rows={2}
                      value={utakAtikDraft.introNarration}
                      onChange={(e) =>
                        setUtakAtikDraft((prev) => ({
                          ...prev,
                          introNarration: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-2 text-[14px] font-bold"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="text-[13px] font-extrabold text-[#0E2F44]">
                      Ajakan Singkat di Layar
                    </span>
                    <input
                      type="text"
                      value={utakAtikDraft.shortPrompt}
                      onChange={(e) =>
                        setUtakAtikDraft((prev) => ({
                          ...prev,
                          shortPrompt: e.target.value,
                        }))
                      }
                      className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                    />
                  </label>

                  {utakAtikDraft.zones.map((zone, zIdx) => (
                    <div
                      key={zone.id}
                      className="rounded-[16px] border border-[#C6DEEB] bg-white p-3.5"
                    >
                      <span className="text-[12px] font-extrabold uppercase text-[#0E7C9B]">
                        Zona Kelompok {zIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={zone.title}
                        onChange={(e) =>
                          setUtakAtikDraft((prev) => {
                            const nextZones: UtakAtikConfig["zones"] = [
                              { ...prev.zones[0] },
                              { ...prev.zones[1] },
                            ];
                            nextZones[zIdx] = {
                              ...nextZones[zIdx],
                              title: e.target.value,
                            };
                            return { ...prev, zones: nextZones };
                          })
                        }
                        className="mt-1 min-h-[38px] w-full rounded-[10px] border border-[#C6DEEB] px-3 text-[13px] font-bold"
                      />
                      <input
                        type="text"
                        value={zone.hint}
                        onChange={(e) =>
                          setUtakAtikDraft((prev) => {
                            const nextZones: UtakAtikConfig["zones"] = [
                              { ...prev.zones[0] },
                              { ...prev.zones[1] },
                            ];
                            nextZones[zIdx] = {
                              ...nextZones[zIdx],
                              hint: e.target.value,
                            };
                            return { ...prev, zones: nextZones };
                          })
                        }
                        className="mt-2 min-h-[38px] w-full rounded-[10px] border border-[#C6DEEB] px-3 text-[12px] font-semibold text-[#4A6B80]"
                      />
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#C6DEEB] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-[16px] font-extrabold text-[#0E2F44]">
                      Daftar Objek Laut Khas Bab ({utakAtikDraft.items.length})
                    </strong>
                    <button
                      type="button"
                      onClick={handleAddUtakAtikItem}
                      className="cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-3.5 py-1 text-[13px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                    >
                      + Tambah Objek Laut
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {utakAtikDraft.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 items-center gap-2.5 rounded-[16px] border border-[#C6DEEB] bg-white p-3 md:grid-cols-[1.2fr_1fr_0.9fr_1.5fr_auto]"
                      >
                        <input
                          type="text"
                          value={item.label}
                          aria-label={`Nama objek ${idx + 1}`}
                          onChange={(e) =>
                            updateUtakAtikItem(idx, { label: e.target.value })
                          }
                          className="min-h-[38px] rounded-[10px] border border-[#C6DEEB] bg-[#F2F8FB] px-2.5 text-[13px] font-bold"
                        />
                        <select
                          value={item.kind}
                          aria-label={`Ilustrasi objek ${idx + 1}`}
                          onChange={(e) =>
                            updateUtakAtikItem(idx, {
                              kind: e.target.value as SeaAnimalKind,
                            })
                          }
                          className="min-h-[38px] rounded-[10px] border border-[#C6DEEB] bg-[#F2F8FB] px-2 text-[13px] font-bold"
                        >
                          {MEDIA_ANIMALS.map((kind) => (
                            <option key={kind} value={kind}>
                              {kind}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={item.colorTag}
                          aria-label={`Tag warna atau ciri objek ${idx + 1}`}
                          onChange={(e) =>
                            updateUtakAtikItem(idx, {
                              colorTag: e.target.value,
                            })
                          }
                          className="min-h-[38px] rounded-[10px] border border-[#C6DEEB] bg-[#F2F8FB] px-2.5 text-[13px] font-bold"
                        />
                        <input
                          type="text"
                          value={item.voiceReaction}
                          aria-label={`Suara reaksi objek ${idx + 1}`}
                          onChange={(e) =>
                            updateUtakAtikItem(idx, {
                              voiceReaction: e.target.value,
                            })
                          }
                          className="min-h-[38px] rounded-[10px] border border-[#C6DEEB] bg-[#F2F8FB] px-2.5 text-[13px] font-semibold"
                        />
                        <button
                          type="button"
                          disabled={utakAtikDraft.items.length <= 2}
                          onClick={() =>
                            setUtakAtikDraft((prev) => ({
                              ...prev,
                              items: prev.items.filter((_, i) => i !== idx),
                            }))
                          }
                          className="cursor-pointer rounded-full border border-[#FCA5A5] px-3 py-1 text-[12px] font-extrabold text-[#B91C1C] disabled:opacity-40"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveUtakAtik}
                className="sr-tap-btn min-h-[52px] cursor-pointer rounded-full bg-[#2BA699] px-7 py-2.5 text-[16px] font-extrabold text-white hover:bg-[#238E82]"
              >
                Simpan Objek &amp; Kelompok Utak-atik
              </button>
            </div>
          )}

          {tab === "aset" && (
            <div className="mt-6 space-y-5">
              <div className="rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <strong className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                      Status Penerbitan Bab (v{liveVersion}: Draf → Ditinjau → Terbit)
                    </strong>
                    <p className="mt-0.5 text-[13px] font-semibold text-[#4A6B80]">
                      Hanya bab berstatus <strong>Terbit</strong> dengan seluruh aset final dan bank soal lengkap yang terbuka ke anak.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { key: "draf", label: "Draf" },
                        { key: "ditinjau", label: "Ditinjau" },
                        { key: "terbit", label: "Terbit" },
                      ] as Array<{ key: ChapterPublishStatus; label: string }>
                    ).map((st) => {
                      const active = liveStatus === st.key;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          aria-pressed={active}
                          onClick={async () => {
                            try {
                              const res = await fetch(
                                `/api/admin/chapters/${encodeURIComponent(chapter.id)}/status`,
                                {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ statusTerbit: st.key }),
                                }
                              );
                              const data = (await res.json().catch(() => ({}))) as {
                                ok?: boolean;
                                error?: string;
                                statusTerbit?: ChapterPublishStatus;
                                versiNaskah?: number;
                              };
                              if (!res.ok || !data.ok) {
                                setSaveMessage(
                                  data.error ?? "Gagal memperbarui status bab."
                                );
                                return;
                              }
                              setLiveStatus(data.statusTerbit ?? st.key);
                              if (data.versiNaskah) setLiveVersion(data.versiNaskah);
                              upsertAdminChapter(
                                {
                                  ...chapter,
                                  publishStatus: data.statusTerbit ?? st.key,
                                  scriptVersion:
                                    data.versiNaskah ?? liveVersion + 1,
                                },
                                profile.name
                              );
                              setSaveMessage(
                                `Status bab "${chapter.title}" diperbarui menjadi ${st.label} (v${data.versiNaskah ?? liveVersion}).`
                              );
                            } catch {
                              setSaveMessage(
                                "Gagal terhubung ke API status penerbitan bab."
                              );
                            }
                          }}
                          className={`min-h-[42px] cursor-pointer rounded-full border-2 px-4 py-1.5 text-[13px] font-extrabold transition ${
                            active
                              ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                              : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B]"
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    key: "intipAudio",
                    title: "Narasi Suara Manusia · Intip",
                    previewText:
                      slidesDraft[0]?.narration ?? chapter.voiceText,
                    accept: "audio/*",
                  },
                  {
                    key: "bantuAudio",
                    title: "Narasi Suara Manusia · Bank Soal Bantu",
                    previewText:
                      activeQuestion?.voicePrompt ?? chapter.voiceText,
                    accept: "audio/*",
                  },
                  {
                    key: "jurnalAudio",
                    title: "Narasi Pujian Duma · Jurnal",
                    previewText: `Hore! Bab ${chapter.title} bersama ${chapter.animalName} selesai dengan gembira!`,
                    accept: "audio/*",
                  },
                  {
                    key: "ilustrasiUtama",
                    title: "Ilustrasi Orisinal Bab & Stiker",
                    previewText: "",
                    accept: "image/*",
                  },
                ].map((slot) => {
                  const slotState = assetStates[slot.key];
                  return (
                    <div
                      key={slot.key}
                      className="rounded-[22px] border-2 border-[#C6DEEB] bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-[15px] font-extrabold text-[#0E2F44]">
                          {slot.title}
                        </strong>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            slotState?.status === "final"
                              ? "bg-[#DCFCE7] text-[#14532D]"
                              : "bg-[#FEF3C7] text-[#78350F]"
                          }`}
                        >
                          {slotState?.status === "final" ? "Final" : "Draf"}
                        </span>
                      </div>

                      <p className="mt-1.5 font-mono text-[12px] font-bold text-[#4A6B80]">
                        {slotState?.fileName}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {slot.previewText && (
                          <button
                            type="button"
                            onClick={() => speakGuidance(slot.previewText, true)}
                            className="min-h-[38px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-[#E4F1F8] px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44]"
                          >
                            Putar Pratinjau Audio
                          </button>
                        )}

                        <label className="inline-flex min-h-[38px] cursor-pointer items-center rounded-full border-2 border-[#C6DEEB] bg-[#F2F8FB] px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]">
                          <span>Ganti Berkas</span>
                          <input
                            type="file"
                            accept={slot.accept}
                            className="sr-only"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const form = new FormData();
                              form.append("file", file);
                              form.append(
                                "jenis",
                                slot.key === "ilustrasiUtama" ? "gambar" : "audio"
                              );
                              form.append(
                                "bagian",
                                slot.key === "bantuAudio"
                                  ? "bantu"
                                  : slot.key === "jurnalAudio"
                                    ? "jurnal"
                                    : slot.key === "intipAudio"
                                      ? "intip"
                                      : "umum"
                              );
                              form.append("kunci", `${chapter.id}-${slot.key}`);
                              form.append("status", "final");

                              try {
                                const res = await fetch(
                                  `/api/admin/chapters/${encodeURIComponent(chapter.id)}/assets`,
                                  {
                                    method: "POST",
                                    body: form,
                                  }
                                );
                                const data = (await res.json().catch(() => ({}))) as {
                                  ok?: boolean;
                                  error?: string;
                                  asset?: { url: string; versi: number };
                                };
                                if (!res.ok || !data.ok) {
                                  setSaveMessage(
                                    data.error ?? "Gagal mengunggah berkas ke server."
                                  );
                                  return;
                                }
                                setAssetStates((prev) => ({
                                  ...prev,
                                  [slot.key]: {
                                    fileName: `${file.name} (v${data.asset?.versi ?? 1})`,
                                    url: data.asset?.url,
                                    status: "final",
                                  },
                                }));
                                setSaveMessage(
                                  `Berkas "${file.name}" berhasil diunggah untuk ${slot.title} (${data.asset?.url ?? ""}).`
                                );
                              } catch {
                                setSaveMessage(
                                  "Gagal menghubungi API unggah aset bab."
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
