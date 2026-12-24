"use client";

import Link from "next/link";
import {
  LEGAL_DOCUMENTS,
  type LegalDocumentItem,
} from "@/data/legal-documents";

interface LegalDocumentClientProps {
  doc: LegalDocumentItem;
}

export default function LegalDocumentClient({ doc }: LegalDocumentClientProps) {
  return (
    <div className="min-h-screen bg-[#F2F8FB] text-[#0E2F44]">
      <header className="sticky top-0 z-20 border-b-2 border-[#C6DEEB] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#0E2F44]"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0E7C9B] text-white"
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
            <span className="sr-display">SelamRia · Dokumen Resmi</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/orang-tua/paket"
              className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8]"
            >
              Lihat Paket Keluarga
            </Link>
            <Link
              href="/menyelam"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#0E7C9B] px-5 py-2 text-[14px] font-extrabold text-white hover:bg-[#0B6782]"
            >
              Coba Bab Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 sm:py-10">
        {/* 4 Legal Tabs */}
        <nav
          aria-label="Navigasi dokumen legal"
          className="flex flex-wrap gap-2"
        >
          {LEGAL_DOCUMENTS.map((item) => {
            const active = item.slug === doc.slug;
            return (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-full border-2 px-4 py-2 text-[14px] font-extrabold transition ${
                  active
                    ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                    : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8]"
                }`}
              >
                {item.shortTitle}
              </Link>
            );
          })}
        </nav>

        <article className="mt-6 rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-22px_rgba(14,47,68,0.2)] sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#E4F1F8] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E2F44]">
              Versi {doc.version}
            </span>
            <span className="rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[12px] font-extrabold text-[#3A2000]">
              Berlaku mulai {doc.effectiveDateLabel}
            </span>
          </div>

          <h1 className="sr-display mt-3 text-[30px] font-extrabold leading-tight text-[#0E2F44] sm:text-[38px]">
            {doc.title}
          </h1>

          <p className="mt-3 text-[17px] font-bold leading-relaxed text-[#4A6B80]">
            {doc.summary}
          </p>

          <div className="mt-8 space-y-6 border-t-2 border-[#E4F1F8] pt-6">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                  {section.heading}
                </h2>
                <p className="mt-2 text-[16px] font-semibold leading-relaxed text-[#27485E]">
                  {section.body}
                </p>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2 rounded-[20px] bg-[#F2F8FB] p-4 text-[15px] font-bold text-[#0E2F44]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-[#0E7C9B]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {doc.disclaimerNote && (
            <aside className="mt-7 rounded-[20px] border-2 border-[#F2A03D] bg-[#FFF8EB] p-4 text-[14px] font-bold text-[#3A2000]">
              {doc.disclaimerNote}
            </aside>
          )}
        </article>
      </main>
    </div>
  );
}
