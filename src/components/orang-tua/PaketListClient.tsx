"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PARENT_PLANS, type ParentPlanPackage } from "@/data/parent-area";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import RefundPolicyNotice from "@/components/orang-tua/RefundPolicyNotice";
import {
  setParentSelectedPackage,
  unlockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";

export default function PaketListClient() {
  const router = useRouter();
  const { gateUnlocked, selectedPackageId } = useParentLocalState();
  const [plans, setPlans] = useState<ParentPlanPackage[]>(PARENT_PLANS);

  useEffect(() => {
    if (!gateUnlocked) return;
    let active = true;
    fetch("/api/parent/packages", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { plans?: ParentPlanPackage[] } | null) => {
        if (active && data?.plans && data.plans.length >= 4) {
          setPlans(data.plans);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [gateUnlocked]);

  function handleSelectPlan(plan: ParentPlanPackage) {
    setParentSelectedPackage(plan.id);
    if (!plan.isFreeTrial) {
      router.push(`/orang-tua/checkout?paket=${plan.id}`);
    }
  }

  return (
    <ParentAreaShell subtitle="Daftar Paket Akses Keluarga">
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
                  Pilih Paket Keluarga SelamRia
                </h1>
                <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
                  Satu akses keluarga membuka semua bab untuk belajar tenang di rumah, tanpa iklan dan tanpa data pribadi anak.
                </p>
              </div>
              <span className="rounded-full bg-[#E4F1F8] px-4 py-2 text-[14px] font-extrabold text-[#0E2F44]">
                4 Pilihan Jelas &amp; Transparan
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {plans.map((plan) => {
                const isSelected = selectedPackageId === plan.id;
                return (
                  <article
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-[24px] border-2 p-5 transition sm:p-6 ${
                      isSelected
                        ? "border-[#0E7C9B] bg-[#E4F1F8]/60 shadow-[0_14px_28px_-16px_rgba(14,124,155,0.45)]"
                        : "border-[#C6DEEB] bg-[#F2F8FB]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="sr-display text-[26px] font-extrabold text-[#0E2F44]">
                            Paket {plan.name}
                          </h2>
                          <p className="text-[14px] font-bold text-[#0E7C9B]">
                            {plan.durationLabel}
                          </p>
                        </div>
                        {plan.badgeText && (
                          <span
                            className={`rounded-full px-3 py-1 text-[12px] font-extrabold ${
                              plan.isFreeTrial
                                ? "bg-[#D7F5EA] text-[#0E4A36]"
                                : "bg-[#FDE7C6] text-[#3A2000]"
                            }`}
                          >
                            {plan.badgeText}
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-baseline gap-2">
                        <strong className="sr-display text-[34px] font-extrabold text-[#0E2F44]">
                          {plan.priceLabel}
                        </strong>
                        <span className="text-[14px] font-bold text-[#4A6B80]">
                          / {plan.durationDays > 0 ? `${plan.durationDays} hari` : "1 bab lengkap"}
                        </span>
                      </div>

                      <p className="mt-1 text-[14px] font-extrabold text-[#375A70]">
                        {plan.coverageLabel}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-[#C6DEEB] pt-4 text-[14px] font-semibold text-[#0E2F44]">
                        {plan.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-[#0E7C9B]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      {plan.isFreeTrial ? (
                        <Link
                          href="/menyelam"
                          onClick={() => handleSelectPlan(plan)}
                          className="sr-tap-btn inline-flex min-h-[56px] w-full items-center justify-center rounded-full border-2 border-[#0E7C9B] bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                        >
                          Mainkan Bab Coba Gratis
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectPlan(plan)}
                          aria-pressed={isSelected}
                          className={`sr-tap-btn min-h-[56px] w-full cursor-pointer rounded-full px-5 py-3 text-[17px] font-extrabold transition ${
                            isSelected
                              ? "bg-[#2BA699] text-white shadow-[0_6px_0_-2px_#1A6E65]"
                              : "bg-[#0E7C9B] text-white shadow-[0_6px_0_-2px_#08556B] hover:bg-[#0B6782]"
                          }`}
                        >
                          {isSelected
                            ? `Lanjut ke Email (${plan.name})`
                            : `Pilih Paket ${plan.name}`}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <RefundPolicyNotice />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-2 border-[#C6DEEB] bg-white px-5 py-4 text-[14px] font-extrabold text-[#0E7C9B]">
            <span className="text-[#0E2F44]">
              Dokumen Legal &amp; Privasi Resmi (v2.0):
            </span>
            <div className="flex flex-wrap gap-4">
              <Link href="/legal/privasi" className="hover:underline">
                Kebijakan Privasi (Privasi Anak)
              </Link>
              <Link href="/legal/syarat" className="hover:underline">
                Syarat &amp; Ketentuan
              </Link>
              <Link href="/legal/pembayaran" className="hover:underline">
                Aturan Pembayaran &amp; Pengembalian
              </Link>
              <Link href="/legal/kontak" className="hover:underline">
                Kontak &amp; Bantuan
              </Link>
            </div>
          </div>
        </div>
      )}
    </ParentAreaShell>
  );
}
