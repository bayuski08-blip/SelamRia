import crypto from "node:crypto";
import {
  ORDER_STATUS_PRESENTATIONS,
  type OrderStatusKey,
  type OrderStatusPresentation,
} from "@/data/parent-area";

export interface MidtransCreateInput {
  orderId: string;
  grossAmountIdr: number;
  planId: string;
  planName: string;
  parentEmail: string;
}

export interface MidtransCreateResult {
  mode: "midtrans_live" | "midtrans_sandbox" | "simulation";
  snapToken: string;
  redirectUrl: string;
}

function getMidtransBaseUrl(): string {
  return process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

/**
 * Creates a Midtrans Snap transaction for a parent order (zero child PII sent —
 * only order_id, rupiah amount, plan name, and parent email).
 * Uses simulation mode cleanly when MIDTRANS_SERVER_KEY is not configured locally.
 */
export async function createMidtransSnapTransaction(
  input: MidtransCreateInput
): Promise<MidtransCreateResult> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    const simToken = `sim-${crypto.randomBytes(8).toString("hex")}`;
    return {
      mode: "simulation",
      snapToken: simToken,
      redirectUrl: `/orang-tua/bayar?orderId=${encodeURIComponent(input.orderId)}`,
    };
  }

  const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
  const response = await fetch(getMidtransBaseUrl(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.grossAmountIdr,
      },
      item_details: [
        {
          id: input.planId,
          price: input.grossAmountIdr,
          quantity: 1,
          name: `SelamRia Paket ${input.planName}`,
        },
      ],
      customer_details: {
        email: input.parentEmail,
      },
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Midtrans Snap API error (${response.status}): ${detail || "unknown error"}`
    );
  }

  const data = (await response.json()) as {
    token?: string;
    redirect_url?: string;
  };
  if (!data.token || !data.redirect_url) {
    throw new Error("Respons Midtrans Snap tidak menyertakan token atau redirect_url.");
  }

  return {
    mode:
      process.env.MIDTRANS_IS_PRODUCTION === "true"
        ? "midtrans_live"
        : "midtrans_sandbox",
    snapToken: data.token,
    redirectUrl: data.redirect_url,
  };
}

/**
 * Verifies Midtrans webhook SHA-512 signature:
 * SHA512(order_id + status_code + gross_amount + serverKey).
 */
export function verifyMidtransWebhookSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!serverKey) {
    // Allow local simulation webhook when MIDTRANS_SERVER_KEY is unset and signature starts with sim-
    return (
      params.signatureKey.startsWith("sim-") ||
      params.signatureKey === "simulation"
    );
  }

  const expected = crypto
    .createHash("sha512")
    .update(
      `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`
    )
    .digest("hex");

  const bufA = Buffer.from(expected, "utf8");
  const bufB = Buffer.from(params.signatureKey, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Maps Midtrans transaction_status + fraud_status into SelamRia's six fixed
 * plain-Indonesian parent-facing terms:
 * Menunggu | Lunas | Gagal | Kedaluwarsa | Dibatalkan | Dikembalikan.
 */
export function mapMidtransStatusToSelamRia(
  transactionStatus: string,
  fraudStatus?: string | null
): OrderStatusKey {
  const tx = transactionStatus.trim().toLowerCase();
  const fraud = fraudStatus?.trim().toLowerCase();

  if (tx === "settlement") return "lunas";
  if (tx === "capture") {
    if (fraud === "deny" || fraud === "challenge") return "gagal";
    return "lunas";
  }
  if (tx === "pending" || tx === "authorize") return "menunggu";
  if (tx === "expire") return "kedaluwarsa";
  if (tx === "cancel") return "dibatalkan";
  if (tx === "refund" || tx === "partial_refund" || tx === "chargeback") {
    return "dikembalikan";
  }
  if (tx === "deny" || tx === "failure") return "gagal";
  return "menunggu";
}

export function getOrderStatusDetails(
  status: string
): OrderStatusPresentation {
  const normalized = status.trim().toLowerCase() as OrderStatusKey;
  return (
    ORDER_STATUS_PRESENTATIONS[normalized] ?? ORDER_STATUS_PRESENTATIONS.menunggu
  );
}
