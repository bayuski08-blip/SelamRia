import { Suspense } from "react";
import CheckoutEmailClient from "@/components/orang-tua/CheckoutEmailClient";

async function CheckoutLoader({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  const { paket } = await searchParams;
  return <CheckoutEmailClient initialPlanId={paket} />;
}

export default function OrangTuaCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F8FB] p-8 text-center font-bold text-[#0E2F44]">
          Memuat halaman pembayaran orang tua…
        </div>
      }
    >
      <CheckoutLoader searchParams={searchParams} />
    </Suspense>
  );
}
