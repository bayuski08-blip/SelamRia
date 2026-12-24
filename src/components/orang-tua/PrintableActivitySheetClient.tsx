"use client";

import Link from "next/link";
import type { ActivitySheetItem } from "@/data/activity-sheets";

interface PrintableActivitySheetClientProps {
  sheet: ActivitySheetItem;
}

function SheetLineArt({ sheet }: { sheet: ActivitySheetItem }) {
  if (sheet.category === "Berhitung") {
    return (
      <svg
        viewBox="0 0 640 280"
        className="h-auto w-full"
        role="img"
        aria-label={`Ilustrasi mewarnai dan berhitung untuk ${sheet.title}`}
      >
        <rect
          x="8"
          y="8"
          width="624"
          height="264"
          rx="18"
          fill="#FFFFFF"
          stroke="#0E2F44"
          strokeWidth="3"
          strokeDasharray="10 8"
        />
        {[120, 290, 460].map((cx, i) => (
          <g
            key={cx}
            transform={`translate(${cx}, 135)`}
            fill="none"
            stroke="#0E2F44"
            strokeWidth="4"
          >
            <ellipse cx="0" cy="0" rx="48" ry="30" />
            <path d="M-48 0 L-78 -22 L-78 22 Z" />
            <circle cx="24" cy="-8" r="4" fill="#0E2F44" />
            <path d="M-8 -28 C-2 -6 2 6 -8 28" />
            <text
              x="-6"
              y="62"
              fontSize="20"
              fontWeight="800"
              fill="#0E2F44"
              stroke="none"
            >
              {i + 1}
            </text>
          </g>
        ))}
        <circle cx="565" cy="60" r="18" fill="none" stroke="#0E2F44" strokeWidth="3.5" />
        <circle cx="592" cy="96" r="11" fill="none" stroke="#0E2F44" strokeWidth="3.5" />
      </svg>
    );
  }

  if (sheet.category === "Menggaris") {
    return (
      <svg
        viewBox="0 0 640 280"
        className="h-auto w-full"
        role="img"
        aria-label={`Ilustrasi menebalkan garis untuk ${sheet.title}`}
      >
        <rect
          x="8"
          y="8"
          width="624"
          height="264"
          rx="18"
          fill="#FFFFFF"
          stroke="#0E2F44"
          strokeWidth="3"
          strokeDasharray="10 8"
        />
        {/* Sea creature on left */}
        <g
          transform="translate(95, 130)"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4"
        >
          <circle cx="0" cy="-16" r="34" />
          <circle cx="-11" cy="-22" r="4" fill="#0E2F44" />
          <circle cx="11" cy="-22" r="4" fill="#0E2F44" />
          <path d="M-10 -6 C-4 2 4 2 10 -6" strokeLinecap="round" />
          <path d="M-24 14 C-42 36 -30 56 -16 48" strokeLinecap="round" />
          <path d="M0 18 C-4 46 8 62 18 46" strokeLinecap="round" />
          <path d="M24 14 C44 34 38 56 24 46" strokeLinecap="round" />
        </g>
        {/* Dotted wave paths to trace */}
        <path
          d="M170 85 Q260 35 350 85 T515 85"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4"
          strokeDasharray="10 10"
          strokeLinecap="round"
        />
        <path
          d="M170 185 Q260 135 350 185 T515 185"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4"
          strokeDasharray="10 10"
          strokeLinecap="round"
        />
        {/* Coral targets on right */}
        <path
          d="M540 112 V65 M540 85 L522 70 M540 82 L558 68"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle
          cx="545"
          cy="185"
          r="26"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4"
        />
      </svg>
    );
  }

  if (sheet.category === "Suku Kata") {
    return (
      <svg
        viewBox="0 0 640 280"
        className="h-auto w-full"
        role="img"
        aria-label={`Lembar tebalkan suku kata untuk ${sheet.title}`}
      >
        <rect
          x="8"
          y="8"
          width="624"
          height="264"
          rx="18"
          fill="#FFFFFF"
          stroke="#0E2F44"
          strokeWidth="3"
          strokeDasharray="10 8"
        />
        {[
          { x: 64, y: 42, label: "PA" },
          { x: 204, y: 42, label: "RI" },
          { x: 356, y: 42, label: "LA" },
          { x: 496, y: 42, label: "UT" },
        ].map((box) => (
          <g key={box.label} transform={`translate(${box.x}, ${box.y})`}>
            <rect
              width="104"
              height="82"
              rx="16"
              fill="#FFFFFF"
              stroke="#0E2F44"
              strokeWidth="3"
            />
            <text
              x="52"
              y="55"
              textAnchor="middle"
              fontSize="40"
              fontWeight="800"
              fill="none"
              stroke="#0E2F44"
              strokeWidth="2"
              strokeDasharray="4 3"
            >
              {box.label}
            </text>
          </g>
        ))}
        {/* Friendly Manta Ray Outline below */}
        <g
          transform="translate(320, 200)"
          fill="none"
          stroke="#0E2F44"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M-120 0 C-70 -50 70 -50 120 0 C70 28 30 34 0 38 C-30 34 -70 28 -120 0 Z" />
          <path d="M0 38 L0 64" />
          <circle cx="-18" cy="-8" r="3.5" fill="#0E2F44" />
          <circle cx="18" cy="-8" r="3.5" fill="#0E2F44" />
        </g>
      </svg>
    );
  }

  // Default: large Duma / sea creature coloring outline
  return (
    <svg
      viewBox="0 0 640 280"
      className="h-auto w-full"
      role="img"
      aria-label={`Gambar mewarnai untuk ${sheet.title}`}
    >
      <rect
        x="8"
        y="8"
        width="624"
        height="264"
        rx="18"
        fill="#FFFFFF"
        stroke="#0E2F44"
        strokeWidth="3"
        strokeDasharray="10 8"
      />
      <g
        transform="translate(155, 42)"
        fill="none"
        stroke="#0E2F44"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M40 120 C48 55 115 25 185 35 C242 42 280 80 280 122 C280 166 238 196 175 198 C110 200 34 166 40 120 Z" />
        <path d="M42 122 C16 108 0 82 -8 96 C-14 110 6 128 20 136 C4 148 -10 164 2 174 C16 182 36 156 50 142 Z" />
        <ellipse cx="255" cy="128" rx="30" ry="22" fill="#FFFFFF" />
        <circle cx="222" cy="90" r="7" fill="#0E2F44" />
        <path d="M240 138 C248 146 264 146 272 138" />
        <path d="M174 42 C192 82 204 132 188 176" strokeDasharray="8 6" />
        <ellipse
          cx="212"
          cy="166"
          rx="26"
          ry="14"
          transform="rotate(24 212 166)"
          fill="#FFFFFF"
        />
        <circle cx="332" cy="48" r="22" />
        <circle cx="368" cy="18" r="14" />
        <circle cx="310" cy="12" r="10" />
      </g>
    </svg>
  );
}

export default function PrintableActivitySheetClient({
  sheet,
}: PrintableActivitySheetClientProps) {
  function handleDownloadSvg() {
    const anchor = document.createElement("a");
    anchor.href = `/api/parent/activity-sheets/${encodeURIComponent(
      sheet.id
    )}/download`;
    anchor.download = `${sheet.id}.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  return (
    <div className="min-h-screen bg-[#E4F1F8] px-4 py-6 text-[#0E2F44] print:bg-white print:p-0">
      {/* Screen-only toolbar (hidden when printing) */}
      <div className="mx-auto mb-6 flex max-w-[794px] flex-wrap items-center justify-between gap-3 rounded-[20px] border-2 border-[#C6DEEB] bg-white px-5 py-3.5 shadow-sm print:hidden">
        <Link
          href="/orang-tua/lembar-aktivitas"
          className="sr-tap-btn inline-flex min-h-[44px] items-center rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
        >
          ← Daftar Lembar Aktivitas
        </Link>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="sr-tap-btn min-h-[44px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
          >
            Unduh Berkas (.svg)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="sr-tap-btn min-h-[44px] cursor-pointer rounded-full bg-[#0E7C9B] px-5 py-2 text-[15px] font-extrabold text-white shadow-[0_4px_0_-2px_#08556B] hover:bg-[#0B6782]"
          >
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article className="mx-auto max-w-[794px] rounded-[24px] border-3 border-[#0E2F44] bg-white p-6 shadow-xl sm:p-10 print:max-w-none print:rounded-none print:border-2 print:p-6 print:shadow-none">
        <header className="border-b-2 border-[#C6DEEB] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
              SelamRia · Lembar Aktivitas Cetak ({sheet.category})
            </span>
            <span className="text-[13px] font-bold text-[#4A6B80]">
              {sheet.levelLabel}
            </span>
          </div>
          <h1 className="sr-display mt-2 text-[28px] font-extrabold leading-tight text-[#0E2F44] sm:text-[32px]">
            {sheet.title}
          </h1>
          <p className="mt-1 text-[14px] font-bold text-[#4A6B80]">
            Tanpa skor, tanpa batas waktu, dan tanpa data pribadi anak.
          </p>
        </header>

        <div className="my-6">
          <SheetLineArt sheet={sheet} />
        </div>

        <section aria-label="Langkah aktivitas anak" className="space-y-3">
          <h2 className="sr-display text-[20px] font-extrabold text-[#0E7C9B]">
            Langkah Bermain di Rumah
          </h2>
          <ol className="space-y-2 text-[16px] font-bold text-[#0E2F44]">
            {sheet.promptItems.map((line, idx) => (
              <li key={line} className="flex items-start gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#0E2F44] text-[14px] font-extrabold">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{line}</span>
              </li>
            ))}
          </ol>
        </section>

        <aside className="mt-6 rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4 print:bg-white">
          <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
            Tips Hangat untuk Ayah &amp; Bunda:
          </strong>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            {sheet.parentTip}
          </p>
        </aside>

        <footer className="mt-8 flex items-center justify-between border-t border-[#C6DEEB] pt-3 text-[12px] font-bold text-[#4A6B80]">
          <span>SelamRia · Belajar Laut Bersama Duma (selamria.com)</span>
          <span>Ilustrasi Orisinal Berbahasa Indonesia</span>
        </footer>
      </article>
    </div>
  );
}
