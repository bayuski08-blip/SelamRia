"use client";

import Link from "next/link";
import {
  CURRENT_LEGAL_EFFECTIVE_DATE,
  CURRENT_LEGAL_VERSION,
} from "@/data/legal-documents";
import { PURCHASE_POLICY_RULES } from "@/data/parent-area";

interface RefundPolicyNoticeProps {
  acknowledged?: boolean;
  onToggleAcknowledge?: (next: boolean) => void;
  showCheckbox?: boolean;
}

/**
 * High-contrast notice shown before payment explaining the "no refund on change of mind"
 * policy alongside 100% guaranteed full refunds for double charges or failed activation.
 */
export default function RefundPolicyNotice({
  acknowledged = false,
  onToggleAcknowledge,
  showCheckbox = false,
}: RefundPolicyNoticeProps) {
  return (
    <section
      aria-labelledby="refund-policy-title"
      className="rounded-[24px] border-2 border-[#F2A03D] bg-[#FFF8EB] p-5 text-[#3A2000] sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex rounded-full bg-[#3A2000] px-3 py-1 text-[12px] font-extrabold uppercase tracking-wider text-white">
          Aturan Pembelian · Transparan
        </span>
        <span className="text-[13px] font-bold text-[#6E4008]">
          Versi {CURRENT_LEGAL_VERSION} · Berlaku {CURRENT_LEGAL_EFFECTIVE_DATE}
        </span>
      </div>

      <h2
        id="refund-policy-title"
        className="sr-display mt-2.5 text-[22px] font-extrabold leading-tight text-[#3A2000] sm:text-[24px]"
      >
        {PURCHASE_POLICY_RULES.headline}
      </h2>

      <p className="mt-2 rounded-[16px] border border-[#F2A03D]/60 bg-white px-4 py-3 text-[15px] font-extrabold text-[#3A2000]">
        {PURCHASE_POLICY_RULES.summary}
      </p>

      <div className="mt-3 rounded-[16px] bg-[#FDE7C6]/75 p-4">
        <strong className="block text-[14px] font-extrabold text-[#3A2000]">
          Kapan dana dikembalikan penuh?
        </strong>
        <ul className="mt-2 space-y-1.5 text-[14px] font-bold text-[#5C3607]">
          {PURCHASE_POLICY_RULES.guaranteedFullRefundCases.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 text-[#0E7C9B]">
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {showCheckbox && onToggleAcknowledge && (
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-[16px] border-2 border-[#C6DEEB] bg-white p-3.5 text-[#0E2F44] transition hover:border-[#0E7C9B]">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => onToggleAcknowledge(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[#0E7C9B]"
          />
          <span className="text-[14px] font-extrabold leading-snug">
            Saya sudah membaca dan menyetujui{" "}
            <Link href="/legal/privasi" className="text-[#0E7C9B] underline">
              Kebijakan Privasi ({CURRENT_LEGAL_VERSION})
            </Link>
            ,{" "}
            <Link href="/legal/syarat" className="text-[#0E7C9B] underline">
              Syarat &amp; Ketentuan ({CURRENT_LEGAL_VERSION})
            </Link>
            , serta aturan bahwa tidak ada pengembalian dana bila berubah pikiran, sedangkan pembayaran ganda dan akses gagal aktif dikembalikan penuh.
          </span>
        </label>
      )}
    </section>
  );
}
