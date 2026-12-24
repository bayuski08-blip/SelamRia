"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ADULT_GATE_QUESTIONS } from "@/data/parent-area";
import { DumaMascot } from "@/components/dive-map/OceanIllustrations";

interface ParentChallengeGateCardProps {
  onSuccess?: (questionPrompt: string) => void;
}

/**
 * Adult-only math challenge card that protects the Parent Area from 3-6 year olds,
 * backed by /api/parent/gate signed challenge tokens & HttpOnly session cookie,
 * without ever collecting child name, birth date, or photo.
 */
export default function ParentChallengeGateCard({
  onSuccess,
}: ParentChallengeGateCardProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [serverChallenge, setServerChallenge] = useState<{
    challengeToken: string;
    question: string;
  } | null>(null);
  const [answerInput, setAnswerInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [passedLocal, setPassedLocal] = useState(false);

  const fallbackQuestion =
    ADULT_GATE_QUESTIONS[questionIdx % ADULT_GATE_QUESTIONS.length];
  const displayPrompt = serverChallenge?.question ?? fallbackQuestion.prompt;

  async function fetchServerChallenge() {
    try {
      const res = await fetch("/api/parent/gate", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        unlocked?: boolean;
        challengeToken?: string;
        question?: string;
      };
      if (data.challengeToken && data.question) {
        setServerChallenge({
          challengeToken: data.challengeToken,
          question: data.question,
        });
      }
    } catch {
      // Offline fallback uses local adult challenge array
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/parent/gate", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            challengeToken?: string;
            question?: string;
          } | null
        ) => {
          if (active && data?.challengeToken && data?.question) {
            setServerChallenge({
              challengeToken: data.challengeToken,
              question: data.question,
            });
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function handleSwapQuestion() {
    setQuestionIdx((prev) => (prev + 1) % ADULT_GATE_QUESTIONS.length);
    setAnswerInput("");
    setErrorMessage(null);
    void fetchServerChallenge();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isChecking) return;

    const trimmed = answerInput.trim();
    const numeric = Number(trimmed);
    if (!trimmed || Number.isNaN(numeric)) {
      setErrorMessage("Silakan ketik angka jawaban terlebih dahulu ya, Ayah/Bunda.");
      return;
    }

    if (serverChallenge) {
      setIsChecking(true);
      try {
        const res = await fetch("/api/parent/gate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            challengeToken: serverChallenge.challengeToken,
            answer: trimmed,
          }),
        });
        const data = (await res.json()) as {
          unlocked?: boolean;
          error?: string;
          challengeToken?: string;
          question?: string;
        };

        if (res.ok && data.unlocked) {
          setErrorMessage(null);
          setPassedLocal(true);
          onSuccess?.(displayPrompt);
          return;
        }

        setErrorMessage(
          data.error ??
            "Jawaban belum tepat. Silakan coba soal baru yang sudah disiapkan di bawah."
        );
        if (data.challengeToken && data.question) {
          setServerChallenge({
            challengeToken: data.challengeToken,
            question: data.question,
          });
        }
        setAnswerInput("");
        return;
      } catch {
        // Fall back to local verification if network call fails
      } finally {
        setIsChecking(false);
      }
    }

    if (numeric === fallbackQuestion.answer) {
      setErrorMessage(null);
      setPassedLocal(true);
      onSuccess?.(fallbackQuestion.prompt);
      return;
    }

    setErrorMessage(
      "Jawaban belum tepat. Silakan coba soal baru yang sudah disiapkan di bawah."
    );
    setQuestionIdx((prev) => (prev + 1) % ADULT_GATE_QUESTIONS.length);
    setAnswerInput("");
  }

  return (
    <section
      aria-labelledby="parent-gate-heading"
      className="mx-auto max-w-[680px] rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.28)] sm:p-8"
    >
      <div className="flex flex-col items-center gap-4 border-b-2 border-[#E4F1F8] pb-6 text-center sm:flex-row sm:text-left">
        <div className="shrink-0">
          <DumaMascot size={112} />
        </div>
        <div>
          <span className="inline-flex rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[13px] font-extrabold uppercase tracking-wider text-[#3A2000]">
            Gerbang Orang Tua · Tanpa Data Anak
          </span>
          <h1
            id="parent-gate-heading"
            className="sr-display mt-2 text-[28px] font-extrabold leading-tight text-[#0E2F44] sm:text-[34px]"
          >
            Verifikasi Khusus Ayah &amp; Bunda
          </h1>
          <p className="mt-1.5 text-[16px] font-semibold text-[#4A6B80]">
            Jawab satu soal hitungan singkat agar area pembelian, kode akses, dan lembar cetak tidak terbuka sembarangan oleh anak.
          </p>
        </div>
      </div>

      {passedLocal && !onSuccess ? (
        <div
          role="status"
          className="mt-6 rounded-[20px] border-2 border-[#2BA699] bg-[#E8FBF4] p-5 text-center"
        >
          <strong className="sr-display block text-[22px] font-extrabold text-[#0E4A36]">
            Verifikasi Berhasil
          </strong>
          <p className="mt-1 text-[16px] font-bold text-[#1A6E65]">
            Tantangan orang tua terjawab benar. Area khusus Ayah &amp; Bunda siap dibuka.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6">
          <div className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#E4F1F8] p-5 text-center">
            <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
              Tantangan Orang Tua
            </span>
            <p className="sr-display mt-2 text-[30px] font-extrabold text-[#0E2F44] sm:text-[34px]">
              {displayPrompt}
            </p>
            <p className="mt-1.5 text-[14px] font-bold text-[#4A6B80]">
              {fallbackQuestion.helperLabel}
            </p>
          </div>

          <div className="mt-5">
            <label htmlFor="parent-gate-answer" className="block">
              <span className="text-[16px] font-extrabold text-[#0E2F44]">
                Jawaban Orang Tua (Angka)
              </span>
              <input
                id="parent-gate-answer"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Ketik angka jawaban…"
                className="mt-2 min-h-[56px] w-full rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 text-[20px] font-extrabold text-[#0E2F44] outline-none transition focus:border-[#0E7C9B] focus:bg-white"
              />
            </label>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 rounded-[14px] border border-[#F2A03D] bg-[#FFF8EB] px-4 py-2.5 text-[15px] font-bold text-[#8A4E04]"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isChecking}
              className="sr-tap-btn min-h-[64px] flex-1 cursor-pointer rounded-full bg-[#0E7C9B] px-7 py-3.5 text-[18px] font-extrabold text-white shadow-[0_7px_0_-2px_#08556B] hover:bg-[#0B6782] disabled:opacity-65"
            >
              <span className="sr-display">
                {isChecking ? "Memeriksa…" : "Masuk Area Orang Tua"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSwapQuestion}
              className="sr-tap-btn min-h-[64px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8]"
            >
              Ganti Soal
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-[18px] bg-[#F2F8FB] p-4 sm:flex-row sm:items-center">
        <span className="text-[14px] font-bold text-[#4A6B80]">
          Janji privasi SelamRia: kami tidak pernah meminta nama anak, tanggal lahir anak, ataupun foto anak di halaman mana pun.
        </span>
        <Link
          href="/menyelam"
          className="sr-tap-btn inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8]"
        >
          Kembali ke Tampilan Anak
        </Link>
      </div>
    </section>
  );
}
