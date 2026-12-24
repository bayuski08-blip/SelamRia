"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PARENT_PLANS, type ParentPlanPackage } from "@/data/parent-area";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import RefundPolicyNotice from "@/components/orang-tua/RefundPolicyNotice";
import {
  createMockParentOrder,
  createMockParentOrderFromPlan,
  setParentEmailDraft,
  setParentSelectedPackage,
  unlockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";

interface CheckoutEmailClientProps {
  initialPlanId?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function CheckoutEmailClient({
  initialPlanId,
}: CheckoutEmailClientProps) {
  const router = useRouter();
  const { gateUnlocked, selectedPackageId, parentEmail, activeOrder } =
    useParentLocalState();

  const paidPlans = PARENT_PLANS.filter((p) => !p.isFreeTrial);
  const resolvedId = initialPlanId ?? selectedPackageId ?? "bulanan";
  const selectedPlan: ParentPlanPackage =
    paidPlans.find((p) => p.id === resolvedId) ?? paidPlans[0];

  const [emailInput, setEmailInput] = useState(parentEmail);
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);

  async function handleContinueToPayment(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmedEmail = emailInput.trim();

    if (!isValidEmail(trimmedEmail)) {
      setFormError(
        "Masukkan alamat email orang tua yang valid agar konfirmasi dan kode akses bisa dikirim."
      );
      return;
    }

    if (!policyAccepted) {
      setFormError(
        "Mohon centang persetujuan aturan tanpa pengembalian dana sebelum melanjutkan pembayaran."
      );
      return;
    }

    setFormError(null);
    setParentEmailDraft(trimmedEmail);
    setIsSubmitting(true);

    try {
      const apiRes = await fetch("/api/parent/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          email: trimmedEmail,
          policyAccepted: true,
        }),
      });

      if (apiRes.ok) {
        const data = (await apiRes.json()) as {
          order: {
            orderId: string;
            planId: "bulanan" | "semester" | "tahunan";
            planName: string;
            priceLabel: string;
            durationDays: number;
            email: string;
            createdAtIso: string;
            paymentDeadlineIso: string;
          };
          midtrans?: { mode?: string; redirectUrl?: string };
        };

        const saved = createMockParentOrder({
          ...data.order,
          status: "menunggu",
        });
        setCreatedNotice(
          `Pesanan ${saved.orderId} untuk Paket ${saved.planName} (${saved.priceLabel}) telah disiapkan untuk ${saved.email}.`
        );

        if (
          data.midtrans?.mode &&
          data.midtrans.mode !== "simulation" &&
          data.midtrans.redirectUrl?.startsWith("http")
        ) {
          window.location.assign(data.midtrans.redirectUrl);
          return;
        }
        router.push("/orang-tua/bayar");
        return;
      }
    } catch {
      // Fall back to local simulation order if backend unreachable
    } finally {
      setIsSubmitting(false);
    }

    const created = createMockParentOrderFromPlan({
      planId: selectedPlan.id as "bulanan" | "semester" | "tahunan",
      planName: selectedPlan.name,
      priceLabel: selectedPlan.priceLabel,
      durationDays: selectedPlan.durationDays,
      email: trimmedEmail,
    });

    setCreatedNotice(
      `Pesanan ${created.orderId} untuk Paket ${created.planName} (${created.priceLabel}) telah disiapkan untuk ${created.email}.`
    );
    router.push("/orang-tua/bayar");
  }

  return (
    <ParentAreaShell subtitle="Pengisian Email Orang Tua & Persiapan Pembayaran">
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : (
        <div className="mx-auto max-w-[820px] space-y-6">
          <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.22)] sm:p-8">
            <Link
              href="/orang-tua/paket"
              className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0E7C9B] hover:underline"
            >
              ← Ganti Pilihan Paket
            </Link>

            <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
              Langkah Email Orang Tua
            </h1>
            <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
              Email ini hanya digunakan untuk mengirim bukti transaksi dan kode akses keluarga. Tidak ada data anak yang diminta.
            </p>

            {/* Quick Plan Switcher */}
            <div className="mt-5 rounded-[22px] border-2 border-[#C6DEEB] bg-[#E4F1F8] p-4 sm:p-5">
              <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                Paket Terpilih
              </span>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="sr-display text-[24px] font-extrabold text-[#0E2F44]">
                    Paket {selectedPlan.name}
                  </strong>
                  <p className="text-[14px] font-bold text-[#4A6B80]">
                    {selectedPlan.durationLabel} · {selectedPlan.coverageLabel}
                  </p>
                </div>
                <strong className="sr-display text-[28px] font-extrabold text-[#0E7C9B]">
                  {selectedPlan.priceLabel}
                </strong>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {paidPlans.map((plan) => (
                  <Link
                    key={plan.id}
                    href={`/orang-tua/checkout?paket=${plan.id}`}
                    onClick={() => setParentSelectedPackage(plan.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-[13px] font-extrabold transition ${
                      plan.id === selectedPlan.id
                        ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                        : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B]"
                    }`}
                  >
                    {plan.name} ({plan.priceLabel})
                  </Link>
                ))}
              </div>
            </div>

            <form onSubmit={handleContinueToPayment} className="mt-6 space-y-5">
              <div>
                <label htmlFor="parent-checkout-email" className="block">
                  <span className="text-[16px] font-extrabold text-[#0E2F44]">
                    Email Aktif Orang Tua / Wali
                  </span>
                  <span className="mt-0.5 block text-[13px] font-semibold text-[#4A6B80]">
                    Contoh: bunda.rina@email.com (kode akses &amp; konfirmasi dikirim ke sini)
                  </span>
                  <input
                    id="parent-checkout-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-2 min-h-[56px] w-full rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 text-[18px] font-bold text-[#0E2F44] outline-none transition focus:border-[#0E7C9B] focus:bg-white"
                  />
                </label>
              </div>

              <RefundPolicyNotice
                showCheckbox
                acknowledged={policyAccepted}
                onToggleAcknowledge={setPolicyAccepted}
              />

              {formError && (
                <p
                  role="alert"
                  className="rounded-[14px] border border-[#F2A03D] bg-[#FFF8EB] px-4 py-3 text-[15px] font-bold text-[#8A4E04]"
                >
                  {formError}
                </p>
              )}

              {createdNotice && activeOrder && (
                <div
                  role="status"
                  className="rounded-[20px] border-2 border-[#2BA699] bg-[#E8FBF4] p-5 text-[#0E4A36]"
                >
                  <strong className="sr-display block text-[20px] font-extrabold">
                    Pesanan Menunggu Pembayaran Siap
                  </strong>
                  <p className="mt-1 text-[15px] font-bold">{createdNotice}</p>
                  <p className="mt-1 text-[14px] font-semibold">
                    Nomor Pesanan: <span className="font-extrabold">{activeOrder.orderId}</span> · Status:{" "}
                    <span className="font-extrabold uppercase">{activeOrder.status}</span>
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="sr-tap-btn min-h-[64px] w-full cursor-pointer rounded-full bg-[#F2A03D] px-7 py-3.5 text-[19px] font-extrabold text-[#3A2000] shadow-[0_7px_0_-2px_#B96D12] hover:bg-[#E7942E] disabled:opacity-65"
              >
                <span className="sr-display">
                  {isSubmitting
                    ? "Menyiapkan Transaksi Midtrans…"
                    : `Lanjut ke Pembayaran (${selectedPlan.priceLabel})`}
                </span>
              </button>
            </form>
          </section>
        </div>
      )}
    </ParentAreaShell>
  );
}
