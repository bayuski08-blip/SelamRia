"use client";

import { useEffect, useState } from "react";
import { PARENT_PLANS, type ParentPlanPackage } from "@/data/parent-area";
import AdminShell from "@/components/admin/AdminShell";
import AdminUsersManagerSection from "@/components/admin/AdminUsersManagerSection";

export default function AdminPaketOwnerClient() {
  const [plans, setPlans] = useState<ParentPlanPackage[]>(PARENT_PLANS);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingPrices, setSavingPrices] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/packages", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { packages?: ParentPlanPackage[] } | null) => {
        if (active && data?.packages && data.packages.length > 0) {
          setPlans(
            data.packages.map((p) => ({
              ...p,
              highlights: p.highlights ?? [],
            }))
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  function handleUpdatePrice(planId: ParentPlanPackage["id"], rawPrice: string) {
    const numeric = Number(rawPrice.replace(/[^0-9]/g, ""));
    if (Number.isNaN(numeric)) return;
    setPlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              priceIdr: numeric,
              priceLabel: `Rp${numeric.toLocaleString("id-ID")}`,
            }
          : p
      )
    );
  }

  async function handleSavePricing() {
    if (savingPrices) return;
    setSavingPrices(true);
    setSavedNotice(null);

    try {
      const paid = plans.filter((p) => !p.isFreeTrial);
      for (const plan of paid) {
        const res = await fetch("/api/admin/packages", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: plan.id,
            priceIdr: plan.priceIdr,
            badgeText: plan.badgeText ?? "",
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          setSavedNotice(err.error ?? "Gagal memperbarui harga paket.");
          return;
        }
      }
      setSavedNotice(
        "Harga paket keluarga tersimpan ke basis data & tercatat pada audit Pemilik."
      );
    } catch {
      setSavedNotice("Gagal menghubungi server untuk menyimpan harga paket.");
    } finally {
      setSavingPrices(false);
    }
  }

  return (
    <AdminShell activeSection="paket">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#3A2000]">
            Khusus Peran Pemilik
          </span>
          <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44]">
            Pengelolaan Harga Paket Keluarga (Final &amp; Konsisten)
          </h1>
          <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
            Editor materi dan Dukungan diblokir dari halaman ini agar harga paket tidak berubah sembarangan.
          </p>

          {savedNotice && (
            <p
              role="status"
              className="mt-4 rounded-[16px] border border-[#2BA699] bg-[#ECFCF6] px-4 py-3 text-[14px] font-bold text-[#0E4A36]"
            >
              {savedNotice}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                    Paket {plan.name}
                  </strong>
                  <span className="rounded-full bg-white px-3 py-0.5 text-[12px] font-extrabold text-[#0E7C9B]">
                    {plan.durationLabel}
                  </span>
                </div>

                <label className="mt-4 block">
                  <span className="text-[13px] font-extrabold text-[#4A6B80]">
                    Harga Rupiah ({plan.priceLabel})
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={plan.isFreeTrial}
                    value={plan.priceIdr}
                    onChange={(e) => handleUpdatePrice(plan.id, e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[16px] font-extrabold text-[#0E2F44] disabled:opacity-60"
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={savingPrices}
            onClick={handleSavePricing}
            className="sr-tap-btn mt-6 min-h-[52px] cursor-pointer rounded-full bg-[#0E7C9B] px-7 py-2.5 text-[16px] font-extrabold text-white hover:bg-[#0B6782] disabled:opacity-60"
          >
            {savingPrices ? "Menyimpan ke Server…" : "Simpan Harga Paket"}
          </button>
        </section>

        {/* Owner-Only Admin Account Management (shared component) */}
        <AdminUsersManagerSection />
      </div>
    </AdminShell>
  );
}
