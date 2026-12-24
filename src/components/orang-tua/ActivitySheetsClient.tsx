"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ACTIVITY_SHEETS,
  type ActivitySheetItem,
} from "@/data/activity-sheets";
import type { DiveClassId } from "@/data/dive-map";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import {
  unlockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";

type FilterKey = "semua" | DiveClassId;

export default function ActivitySheetsClient() {
  const { gateUnlocked } = useParentLocalState();
  const [filter, setFilter] = useState<FilterKey>("semua");
  const [sheets, setSheets] = useState<ActivitySheetItem[]>(ACTIVITY_SHEETS);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    if (!gateUnlocked) return;
    let active = true;
    fetch("/api/parent/activity-sheets", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { sheets?: ActivitySheetItem[] } | null) => {
        if (active && data?.sheets && data.sheets.length > 0) {
          setSheets(data.sheets);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [gateUnlocked]);

  const visibleSheets =
    filter === "semua"
      ? sheets
      : sheets.filter((s) => s.levelId === filter);

  function handleDownloadSvg(sheet: ActivitySheetItem) {
    const anchor = document.createElement("a");
    anchor.href = `/api/parent/activity-sheets/${encodeURIComponent(
      sheet.id
    )}/download`;
    anchor.download = `${sheet.id}.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setDownloadedId(sheet.id);
  }

  return (
    <ParentAreaShell subtitle="Lembar Aktivitas Cetak untuk di Rumah">
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : (
        <div className="space-y-6">
          <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.22)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
              <div>
                <Link
                  href="/orang-tua"
                  className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0E7C9B] hover:underline"
                >
                  ← Kembali ke Menu Orang Tua
                </Link>
                <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                  Lembar Aktivitas &amp; Mewarnai
                </h1>
                <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
                  Unduh atau cetak lembar mewarnai dan aktivitas laut berbahasa Indonesia untuk pendamping belajar anak di rumah — tanpa data pribadi anak.
                </p>
              </div>
              <span className="rounded-full bg-[#D7F5EA] px-4 py-2 text-[13px] font-extrabold text-[#0E4A36]">
                Orisinal · Siap Cetak
              </span>
            </div>

            {/* Level Filters */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {[
                { key: "semua" as const, label: "Semua Jenjang (6)" },
                { key: "paud" as const, label: "PAUD · Pantai Dangkal" },
                { key: "tka" as const, label: "TK A · Taman Karang" },
                { key: "tkb" as const, label: "TK B · Laut Biru" },
              ].map((tab) => {
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    aria-pressed={active}
                    className={`sr-tap-btn min-h-[44px] cursor-pointer rounded-full border-2 px-4 py-1.5 text-[14px] font-extrabold transition ${
                      active
                        ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                        : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44] hover:border-[#0E7C9B]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Sheet Cards */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleSheets.map((sheet) => (
                <article
                  key={sheet.id}
                  className="flex flex-col justify-between rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex rounded-full bg-[#CBEBF6] px-3 py-0.5 text-[12px] font-extrabold text-[#0E2F44]">
                          {sheet.category}
                        </span>
                        <h2 className="sr-display mt-2 text-[22px] font-extrabold leading-snug text-[#0E2F44]">
                          {sheet.title}
                        </h2>
                        <p className="text-[13px] font-bold text-[#0E7C9B]">
                          {sheet.levelLabel}
                        </p>
                      </div>
                      <div className="shrink-0 rounded-[18px] border border-[#C6DEEB] bg-white p-2">
                        <SeaAnimalIllustration
                          kind={sheet.animalKind}
                          size={56}
                        />
                      </div>
                    </div>

                    <p className="mt-3 text-[15px] font-semibold text-[#375A70]">
                      {sheet.summary}
                    </p>

                    <div className="mt-3 rounded-[16px] bg-white p-3.5 text-[13px] font-bold text-[#4A6B80]">
                      Tips Orang Tua: {sheet.parentTip}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Link
                      href={`/orang-tua/lembar-aktivitas/${sheet.id}`}
                      className="sr-tap-btn inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-[#0E7C9B] px-5 py-2.5 text-[15px] font-extrabold text-white hover:bg-[#0B6782]"
                    >
                      Buka Tampilan Cetak
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(sheet)}
                      className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-5 py-2.5 text-[15px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                    >
                      {downloadedId === sheet.id
                        ? "Terunduh (.svg) ✓"
                        : "Unduh (.svg)"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </ParentAreaShell>
  );
}
