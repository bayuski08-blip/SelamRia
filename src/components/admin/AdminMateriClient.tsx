"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ADMIN_ROLE_PROFILES } from "@/data/admin-mock";
import {
  DIVE_CLASSES,
  type ChapterPublishStatus,
  type DiveClassId,
  type MockChapter,
  type SeaAnimalKind,
} from "@/data/dive-map";
import AdminShell from "@/components/admin/AdminShell";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import {
  reorderAdminChapterInClass,
  upsertAdminChapter,
  useAdminLocalState,
} from "@/lib/admin-local-state";

const ANIMAL_CHOICES: Array<{ kind: SeaAnimalKind; label: string }> = [
  { kind: "penyu", label: "Penyu Hijau" },
  { kind: "ikan-badut", label: "Ikan Badut" },
  { kind: "bintang-laut", label: "Bintang Laut" },
  { kind: "kuda-laut", label: "Kuda Laut" },
  { kind: "kepiting", label: "Kepiting" },
  { kind: "ubur-ubur", label: "Ubur-ubur" },
  { kind: "lumba-kecil", label: "Lumba-lumba Kecil" },
  { kind: "gurita", label: "Gurita" },
  { kind: "ikan-buntal", label: "Ikan Buntal" },
  { kind: "kerang-mutiara", label: "Kerang Mutiara" },
  { kind: "pari-manta", label: "Pari Manta" },
  { kind: "lobster", label: "Lobster" },
];

export default function AdminMateriClient() {
  const { activeRole, chapters } = useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];

  const [selectedLevel, setSelectedLevel] = useState<DiveClassId>("paud");
  const [editingChapter, setEditingChapter] = useState<MockChapter | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);

  const [titleDraft, setTitleDraft] = useState("");
  const [animalNameDraft, setAnimalNameDraft] = useState("");
  const [animalKindDraft, setAnimalKindDraft] =
    useState<SeaAnimalKind>("penyu");
  const [habitatDraft, setHabitatDraft] = useState("");
  const [voiceTextDraft, setVoiceTextDraft] = useState("");
  const [stickerLabelDraft, setStickerLabelDraft] = useState("");
  const [isFreeTrialDraft, setIsFreeTrialDraft] = useState(false);
  const [publishStatusDraft, setPublishStatusDraft] =
    useState<ChapterPublishStatus>("draf");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [serverChapters, setServerChapters] = useState<MockChapter[] | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/chapters", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            chapters?: Array<{
              id: string;
              levelId: DiveClassId;
              sortOrder: number;
              title: string;
              animalName: string;
              animalKind: SeaAnimalKind;
              habitatNote: string;
              voiceText: string;
              stickerLabel: string;
              isFreeTrial: boolean;
              statusTerbit?: ChapterPublishStatus;
              versiNaskah?: number;
            }>;
          } | null
        ) => {
          if (!active || !data?.chapters) return;
          setServerChapters(
            data.chapters.map((c) => ({
              id: c.id,
              classId: c.levelId,
              sortOrder: c.sortOrder,
              title: c.title,
              animalName: c.animalName,
              animalKind: c.animalKind,
              habitatNote: c.habitatNote,
              voiceText: c.voiceText,
              isFreeTrial: c.isFreeTrial,
              isLockedMock: !c.isFreeTrial,
              doneParts: 0,
              stickerLabel: c.stickerLabel,
              publishStatus: c.statusTerbit ?? "terbit",
              scriptVersion: c.versiNaskah ?? 1,
            }))
          );
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const displayedChapters = serverChapters ?? chapters;
  const classChapters = displayedChapters
    .filter((ch) => ch.classId === selectedLevel)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  function openEditModal(ch: MockChapter) {
    setIsCreating(false);
    setEditingChapter(ch);
    setTitleDraft(ch.title);
    setAnimalNameDraft(ch.animalName);
    setAnimalKindDraft(ch.animalKind);
    setHabitatDraft(ch.habitatNote);
    setVoiceTextDraft(ch.voiceText);
    setStickerLabelDraft(ch.stickerLabel ?? `Stiker ${ch.animalName}`);
    setIsFreeTrialDraft(ch.isFreeTrial);
    setPublishStatusDraft(ch.publishStatus ?? "terbit");
    setStatusNotice(null);
  }

  function openCreateModal() {
    setIsCreating(true);
    setEditingChapter(null);
    setTitleDraft("");
    setAnimalNameDraft("Sahabat Laut Baru");
    setAnimalKindDraft("penyu");
    setHabitatDraft("Terumbu karang cerah");
    setVoiceTextDraft("Ayo belajar tenang bersama sahabat laut baru!");
    setStickerLabelDraft("Stiker Sahabat Laut");
    setIsFreeTrialDraft(false);
    setPublishStatusDraft("draf");
    setStatusNotice(null);
  }

  async function handleSaveChapter(e: React.FormEvent) {
    e.preventDefault();
    if (!titleDraft.trim() || !animalNameDraft.trim()) return;

    const id = editingChapter
      ? editingChapter.id
      : `${selectedLevel}-${titleDraft
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-3)}`;

    const nextChapter: MockChapter = {
      id,
      classId: editingChapter?.classId ?? selectedLevel,
      sortOrder: editingChapter
        ? editingChapter.sortOrder
        : classChapters.length + 1,
      title: titleDraft.trim(),
      animalName: animalNameDraft.trim(),
      animalKind: animalKindDraft,
      habitatNote: habitatDraft.trim() || "Laut tenang",
      voiceText: voiceTextDraft.trim() || titleDraft.trim(),
      isFreeTrial: isFreeTrialDraft,
      isLockedMock: !isFreeTrialDraft,
      doneParts: editingChapter?.doneParts ?? 0,
      stickerLabel: stickerLabelDraft.trim() || `Stiker ${animalNameDraft.trim()}`,
      publishStatus: publishStatusDraft,
      scriptVersion: editingChapter
        ? (editingChapter.scriptVersion ?? 1) + 1
        : 1,
    };

    try {
      if (isCreating) {
        const res = await fetch("/api/admin/chapters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: nextChapter.id,
            levelId: nextChapter.classId,
            title: nextChapter.title,
            animalName: nextChapter.animalName,
            animalKind: nextChapter.animalKind,
            habitatNote: nextChapter.habitatNote,
            voiceText: nextChapter.voiceText,
            stickerLabel: nextChapter.stickerLabel,
            isFreeTrial: nextChapter.isFreeTrial,
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          setStatusNotice(err.error ?? "Gagal menambahkan bab ke server.");
          return;
        }
      } else if (editingChapter) {
        const patchRes = await fetch(
          `/api/admin/chapters/${encodeURIComponent(nextChapter.id)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: nextChapter.title,
              animalName: nextChapter.animalName,
              animalKind: nextChapter.animalKind,
              habitatNote: nextChapter.habitatNote,
              voiceText: nextChapter.voiceText,
              stickerLabel: nextChapter.stickerLabel,
              isFreeTrial: nextChapter.isFreeTrial,
            }),
          }
        );
        if (!patchRes.ok) {
          const err = (await patchRes.json().catch(() => ({}))) as { error?: string };
          setStatusNotice(err.error ?? "Gagal memperbarui bab di server.");
          return;
        }

        if (publishStatusDraft !== (editingChapter.publishStatus ?? "terbit")) {
          const stRes = await fetch(
            `/api/admin/chapters/${encodeURIComponent(nextChapter.id)}/status`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ statusTerbit: publishStatusDraft }),
            }
          );
          if (!stRes.ok) {
            const err = (await stRes.json().catch(() => ({}))) as {
              error?: string;
            };
            setStatusNotice(
              err.error ?? "Metadata tersimpan, tetapi status terbit gagal diubah."
            );
            return;
          }
        }
      }
    } catch {
      setStatusNotice("Gagal menghubungi API bab admin.");
      return;
    }

    upsertAdminChapter(nextChapter, profile.name);
    setServerChapters((prev) => {
      if (!prev) return null;
      const exists = prev.some((c) => c.id === nextChapter.id);
      return exists
        ? prev.map((c) => (c.id === nextChapter.id ? nextChapter : c))
        : [...prev, nextChapter];
    });
    setStatusNotice(
      isCreating
        ? `Bab baru "${nextChapter.title}" disimpan ke basis data pada jenjang ${nextChapter.classId.toUpperCase()}.`
        : `Perubahan bab "${nextChapter.title}" tersimpan ke basis data.`
    );
    setIsCreating(false);
    setEditingChapter(null);
  }

  async function handleReorderChapter(
    ch: MockChapter,
    direction: "up" | "down"
  ) {
    const idx = classChapters.findIndex((c) => c.id === ch.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= classChapters.length) return;

    const reordered = [...classChapters];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    try {
      const res = await fetch("/api/admin/chapters/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelId: selectedLevel,
          chapterIds: reordered.map((c) => c.id),
        }),
      });
      if (!res.ok) {
        setStatusNotice("Gagal memperbarui urutan bab di server.");
        return;
      }
    } catch {
      setStatusNotice("Gagal terhubung ke API urutan bab.");
      return;
    }

    reorderAdminChapterInClass(ch.id, direction, profile.name);
    setServerChapters((prev) => {
      if (!prev) return null;
      const orderMap = new Map(reordered.map((item, i) => [item.id, i + 1]));
      return prev.map((item) =>
        orderMap.has(item.id)
          ? { ...item, sortOrder: orderMap.get(item.id)! }
          : item
      );
    });
    setStatusNotice(
      `Urutan bab "${ch.title}" digeser ${direction === "up" ? "naik" : "turun"} dan disimpan.`
    );
  }

  return (
    <AdminShell activeSection="materi">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E2F44]">
                Editor Materi · Kurikulum Bebas Data Pembeli
              </span>
              <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                Daftar &amp; Urutan Bab Materi
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Tambah, ubah, atur urutan bab tiap jenjang, atau buka editor soal Bantu &amp; media. Data pembeli tidak pernah ditampilkan di area ini.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full bg-[#0E7C9B] px-5 py-2.5 text-[15px] font-extrabold text-white shadow-[0_5px_0_-2px_#08556B] hover:bg-[#0B6782]"
            >
              + Tambah Bab Baru
            </button>
          </div>

          {/* Level Tabs */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {DIVE_CLASSES.map((cls) => {
              const active = cls.id === selectedLevel;
              const countInLevel = chapters.filter(
                (c) => c.classId === cls.id
              ).length;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setSelectedLevel(cls.id);
                    setIsCreating(false);
                    setEditingChapter(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] cursor-pointer rounded-full border-2 px-4 py-1.5 text-[14px] font-extrabold transition ${
                    active
                      ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                      : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44] hover:border-[#0E7C9B]"
                  }`}
                >
                  {cls.ageGroup} · {cls.levelName} ({countInLevel})
                </button>
              );
            })}
          </div>

          {statusNotice && (
            <p
              role="status"
              className="mt-4 rounded-[16px] border border-[#2BA699] bg-[#ECFCF6] px-4 py-3 text-[14px] font-bold text-[#0E4A36]"
            >
              {statusNotice}
            </p>
          )}

          {/* Create / Edit Chapter Form */}
          {(isCreating || editingChapter) && (
            <form
              onSubmit={handleSaveChapter}
              className="mt-5 rounded-[22px] border-2 border-[#0E7C9B] bg-[#F2F8FB] p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="sr-display text-[21px] font-extrabold text-[#0E2F44]">
                  {isCreating
                    ? `Tambah Bab Baru (${selectedLevel.toUpperCase()})`
                    : `Ubah Bab: ${editingChapter?.title}`}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingChapter(null);
                  }}
                  className="cursor-pointer rounded-full border border-[#C6DEEB] bg-white px-3 py-1 text-[13px] font-extrabold text-[#0E2F44]"
                >
                  Batal
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Judul Bab
                  </span>
                  <input
                    type="text"
                    required
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    placeholder="Contoh: Penyu dan Warna Laut"
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  />
                </label>

                <label className="block">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Nama Sahabat Laut
                  </span>
                  <input
                    type="text"
                    required
                    value={animalNameDraft}
                    onChange={(e) => setAnimalNameDraft(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  />
                </label>

                <label className="block">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Ilustrasi Hewan Laut
                  </span>
                  <select
                    value={animalKindDraft}
                    onChange={(e) =>
                      setAnimalKindDraft(e.target.value as SeaAnimalKind)
                    }
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  >
                    {ANIMAL_CHOICES.map((opt) => (
                      <option key={opt.kind} value={opt.kind}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Habitat &amp; Label Stiker
                  </span>
                  <input
                    type="text"
                    value={habitatDraft}
                    onChange={(e) => setHabitatDraft(e.target.value)}
                    placeholder="Laguna lamun dangkal"
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Teks Narasi Suara Duma
                  </span>
                  <textarea
                    rows={2}
                    value={voiceTextDraft}
                    onChange={(e) => setVoiceTextDraft(e.target.value)}
                    className="mt-1 w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  />
                </label>

                <label className="block">
                  <span className="text-[13px] font-extrabold text-[#0E2F44]">
                    Status Kelengkapan Bab (K4)
                  </span>
                  <select
                    value={publishStatusDraft}
                    onChange={(e) =>
                      setPublishStatusDraft(
                        e.target.value as ChapterPublishStatus
                      )
                    }
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[15px] font-bold text-[#0E2F44]"
                  >
                    <option value="draf">
                      Draf (belum terbuka untuk anak)
                    </option>
                    <option value="ditinjau">
                      Ditinjau (pemeriksaan audio &amp; gambar)
                    </option>
                    <option value="terbit">
                      Terbit (tampil &amp; dapat dimainkan anak)
                    </option>
                  </select>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={isFreeTrialDraft}
                    onChange={(e) => setIsFreeTrialDraft(e.target.checked)}
                    className="h-5 w-5 accent-[#0E7C9B]"
                  />
                  <span className="text-[14px] font-extrabold text-[#0E2F44]">
                    Jadikan bab Coba Gratis (terbuka tanpa paket berbayar)
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="sr-tap-btn mt-4 min-h-[48px] cursor-pointer rounded-full bg-[#2BA699] px-6 py-2 text-[15px] font-extrabold text-white"
              >
                Simpan Bab
              </button>
            </form>
          )}

          {/* Ordered Chapter Rows */}
          <div className="mt-6 space-y-3">
            {classChapters.map((ch, idx) => (
              <article
                key={ch.id}
                className="flex flex-col justify-between gap-4 rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E7C9B] text-[16px] font-extrabold text-white">
                    {ch.sortOrder}
                  </span>
                  <div className="rounded-[16px] border border-[#C6DEEB] bg-white p-1.5">
                    <SeaAnimalIllustration kind={ch.animalKind} size={52} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                        {ch.title}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          (ch.publishStatus ?? "terbit") === "terbit"
                            ? "bg-[#DCFCE7] text-[#14532D]"
                            : (ch.publishStatus ?? "terbit") === "ditinjau"
                              ? "bg-[#FEF3C7] text-[#78350F]"
                              : "bg-[#E2E8F0] text-[#334155]"
                        }`}
                      >
                        {(ch.publishStatus ?? "terbit") === "terbit"
                          ? `Terbit · v${ch.scriptVersion ?? 1}`
                          : (ch.publishStatus ?? "terbit") === "ditinjau"
                            ? `Ditinjau · v${ch.scriptVersion ?? 1}`
                            : `Draf · v${ch.scriptVersion ?? 1}`}
                      </span>
                      {ch.isFreeTrial && (
                        <span className="rounded-full bg-[#D7F5EA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0E4A36]">
                          Coba Gratis
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] font-bold text-[#4A6B80]">
                      {ch.animalName} · {ch.habitatNote}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorderChapter(ch, "up")}
                    aria-label={`Geser naik ${ch.title}`}
                    className="min-h-[40px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-3 py-1 text-[13px] font-extrabold text-[#0E2F44] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    ↑ Naik
                  </button>
                  <button
                    type="button"
                    disabled={idx === classChapters.length - 1}
                    onClick={() => handleReorderChapter(ch, "down")}
                    aria-label={`Geser turun ${ch.title}`}
                    className="min-h-[40px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-3 py-1 text-[13px] font-extrabold text-[#0E2F44] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    ↓ Turun
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(ch)}
                    className="min-h-[40px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-4 py-1 text-[13px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                  >
                    Ubah Bab
                  </button>
                  <Link
                    href={`/admin/materi/${ch.id}`}
                    className="inline-flex min-h-[40px] items-center rounded-full bg-[#0E7C9B] px-4 py-1 text-[13px] font-extrabold text-white hover:bg-[#0B6782]"
                  >
                    Kelola Soal &amp; Media →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
