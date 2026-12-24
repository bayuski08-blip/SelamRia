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
import AdminShell from "@/components/admin/AdminShell";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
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
];

export default function AdminChapterEditorClient({
  initialChapter,
}: AdminChapterEditorClientProps) {
  const { activeRole, chapters, questionsByChapter, intipSlidesByChapter } =
    useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];
  const chapter =
    chapters.find((c) => c.id === initialChapter.id) ?? initialChapter;

  const [tab, setTab] = useState<"bantu" | "intip" | "aset">("bantu");
  const [questionsDraft, setQuestionsDraft] = useState<BantuQuestion[]>(() =>
    resolveChapterQuestions(chapter, questionsByChapter)
  );
  const [slidesDraft, setSlidesDraft] = useState<IntipSlide[]>(() =>
    resolveChapterIntipSlides(chapter, intipSlidesByChapter)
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
            questions?: BantuQuestion[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.chapter?.statusTerbit)
            setLiveStatus(data.chapter.statusTerbit);
          if (data.chapter?.versiNaskah) setLiveVersion(data.chapter.versiNaskah);
          if (data.intipSlides && data.intipSlides.length > 0) {
            setSlidesDraft(data.intipSlides);
          }
          if (data.questions && data.questions.length > 0) {
            setQuestionsDraft(data.questions);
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

  function updateQuestion(patch: Partial<BantuQuestion>) {
    if (!activeQuestion) return;
    setQuestionsDraft((prev) =>
      prev.map((q, i) => (i === activeQuestionIdx ? { ...q, ...patch } : q))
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
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setSaveMessage(err.error ?? "Gagal menyimpan soal ke server.");
        return;
      }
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
      `Berhasil menyimpan ${questionsDraft.length} soal Bantu & pilihan jawaban ke basis data untuk "${chapter.title}".`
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
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setSaveMessage(err.error ?? "Gagal menyimpan slide ke server.");
        return;
      }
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
      `Berhasil menyimpan ${slidesDraft.length} slide media & audio narasi Intip ke basis data untuk "${chapter.title}".`
    );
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
                ← Kembali ke Daftar Bab Materi
              </Link>
              <h1 className="sr-display mt-2 text-[26px] font-extrabold text-[#0E2F44] sm:text-[32px]">
                Editor Soal, Pilihan &amp; Media · {chapter.title}
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Kelola 6 soal Bantu bersuara, opsi jawaban, umpan balik positif, serta slide gambar &amp; audio narasi Intip.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-[18px] bg-[#E4F1F8] px-4 py-2">
              <SeaAnimalIllustration kind={chapter.animalKind} size={42} />
              <span className="text-[14px] font-extrabold text-[#0E2F44]">
                {chapter.animalName}
              </span>
            </div>
          </div>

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
              Soal &amp; Pilihan Jawaban Bantu ({questionsDraft.length})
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
              Media &amp; Narasi Slide Intip ({slidesDraft.length})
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
              Aset Suara Manusia &amp; Status Bab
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

          {tab === "bantu" && activeQuestion ? (
            <div className="mt-6 space-y-5">
              {/* Question Selector 1..6 */}
              <div className="flex flex-wrap gap-2">
                {questionsDraft.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQuestionIdx(idx)}
                    aria-pressed={idx === activeQuestionIdx}
                    className={`min-h-[42px] cursor-pointer rounded-full border-2 px-4 py-1 text-[14px] font-extrabold transition ${
                      idx === activeQuestionIdx
                        ? "border-[#F2A03D] bg-[#FDE7C6] text-[#3A2000]"
                        : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B]"
                    }`}
                  >
                    Soal {idx + 1}
                  </button>
                ))}
              </div>

              {/* Active Question Fields */}
              <div className="rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

                  <label className="block sm:col-span-2">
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

                  <label className="block sm:col-span-2">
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

                  <label className="block">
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
                Simpan Semua Soal &amp; Pilihan Bab Ini
              </button>
            </div>
          ) : (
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

          {tab === "aset" && (
            <div className="mt-6 space-y-5">
              <div className="rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <strong className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                      Status Penerbitan Bab (v{liveVersion}: Draf → Ditinjau → Terbit)
                    </strong>
                    <p className="mt-0.5 text-[13px] font-semibold text-[#4A6B80]">
                      Hanya bab berstatus <strong>Terbit</strong> dengan seluruh aset final yang bisa dimainkan anak.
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
                    title: "Narasi Suara Manusia · Soal Bantu (1–6)",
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

                        <label className="min-h-[38px] inline-flex cursor-pointer items-center rounded-full border-2 border-[#C6DEEB] bg-[#F2F8FB] px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]">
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
