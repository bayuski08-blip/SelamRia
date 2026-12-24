"use client";

import { useSyncExternalStore } from "react";
import { setLocalFamilyAccessActive } from "@/lib/local-progress";

const PARENT_STORAGE_KEY = "selamria.parentArea.v1";
const PARENT_CHANGE_EVENT = "selamria:parent-area-change";
const GATE_DURATION_MS = 30 * 60 * 1000;

export type OrderStatusKind =
  | "menunggu"
  | "lunas"
  | "gagal"
  | "kedaluwarsa"
  | "dibatalkan"
  | "dikembalikan";

export interface ParentMockOrder {
  orderId: string;
  planId: "bulanan" | "semester" | "tahunan";
  planName: string;
  priceLabel: string;
  durationDays: number;
  email: string;
  status: OrderStatusKind;
  createdAtIso: string;
  paymentDeadlineIso: string;
  accessCode?: string;
}

export interface ParentLocalState {
  gateUnlockedUntil: number;
  selectedPackageId: string | null;
  parentEmail: string;
  activeOrder: ParentMockOrder | null;
  familyAccessUnlocked: boolean;
  activeAccessCode: string | null;
  revokedAccessCodes: string[];
}

const DEFAULT_PARENT_STATE: ParentLocalState = {
  gateUnlockedUntil: 0,
  selectedPackageId: null,
  parentEmail: "",
  activeOrder: null,
  familyAccessUnlocked: false,
  activeAccessCode: null,
  revokedAccessCodes: [],
};

let cachedRaw: string | null = null;
let cachedSnapshot: ParentLocalState = DEFAULT_PARENT_STATE;

function readParentSnapshot(): ParentLocalState {
  if (typeof window === "undefined") return DEFAULT_PARENT_STATE;
  try {
    const raw = window.sessionStorage.getItem(PARENT_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSnapshot = DEFAULT_PARENT_STATE;
      return cachedSnapshot;
    }
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<ParentLocalState>;
    const normalized: ParentLocalState = {
      gateUnlockedUntil:
        typeof parsed.gateUnlockedUntil === "number"
          ? parsed.gateUnlockedUntil
          : 0,
      selectedPackageId:
        typeof parsed.selectedPackageId === "string"
          ? parsed.selectedPackageId
          : null,
      parentEmail:
        typeof parsed.parentEmail === "string" ? parsed.parentEmail : "",
      activeOrder:
        parsed.activeOrder && typeof parsed.activeOrder === "object"
          ? parsed.activeOrder
          : null,
      familyAccessUnlocked: Boolean(parsed.familyAccessUnlocked),
      activeAccessCode:
        typeof parsed.activeAccessCode === "string"
          ? parsed.activeAccessCode
          : null,
      revokedAccessCodes: Array.isArray(parsed.revokedAccessCodes)
        ? parsed.revokedAccessCodes.filter(
            (item): item is string => typeof item === "string"
          )
        : [],
    };
    cachedRaw = raw;
    cachedSnapshot = normalized;
    return cachedSnapshot;
  } catch {
    return DEFAULT_PARENT_STATE;
  }
}

function writeParentState(next: ParentLocalState): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.sessionStorage.setItem(PARENT_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(PARENT_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeParent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(PARENT_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PARENT_CHANGE_EVENT, onChange);
  };
}

export function useParentLocalState(): ParentLocalState & {
  gateUnlocked: boolean;
} {
  const state = useSyncExternalStore(
    subscribeParent,
    readParentSnapshot,
    () => DEFAULT_PARENT_STATE
  );
  // Treat any non-zero gate timestamp within session as unlocked without impure Date.now() during render;
  // explicit lock or expiry check happens in handlers.
  return {
    ...state,
    gateUnlocked: state.gateUnlockedUntil > 0,
  };
}

export function unlockParentGateSession(): void {
  const current = readParentSnapshot();
  writeParentState({
    ...current,
    gateUnlockedUntil: Date.now() + GATE_DURATION_MS,
  });
}

export function lockParentGateSession(): void {
  const current = readParentSnapshot();
  writeParentState({
    ...current,
    gateUnlockedUntil: 0,
  });
  if (typeof window !== "undefined") {
    void fetch("/api/parent/gate", { method: "DELETE" }).catch(() => {});
  }
}

export function setParentSelectedPackage(packageId: string | null): void {
  const current = readParentSnapshot();
  writeParentState({
    ...current,
    selectedPackageId: packageId,
  });
}

export function setParentEmailDraft(email: string): void {
  const current = readParentSnapshot();
  writeStateSafe({
    ...current,
    parentEmail: email,
  });
}

function writeStateSafe(next: ParentLocalState): void {
  writeParentState(next);
}

export function createMockParentOrder(
  order: ParentMockOrder
): ParentMockOrder {
  const current = readParentSnapshot();
  writeStateSafe({
    ...current,
    selectedPackageId: order.planId,
    parentEmail: order.email,
    activeOrder: order,
  });
  return order;
}

export function createMockParentOrderFromPlan(input: {
  planId: "bulanan" | "semester" | "tahunan";
  planName: string;
  priceLabel: string;
  durationDays: number;
  email: string;
}): ParentMockOrder {
  const now = Date.now();
  const order: ParentMockOrder = {
    orderId: `SLR-${now.toString(36).toUpperCase()}`,
    planId: input.planId,
    planName: input.planName,
    priceLabel: input.priceLabel,
    durationDays: input.durationDays,
    email: input.email,
    status: "menunggu",
    createdAtIso: new Date(now).toISOString(),
    paymentDeadlineIso: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
  };
  const current = readParentSnapshot();
  writeStateSafe({
    ...current,
    selectedPackageId: order.planId,
    parentEmail: order.email,
    activeOrder: order,
  });
  return order;
}

export function updateMockParentOrder(
  patch: Partial<ParentMockOrder>
): ParentMockOrder | null {
  const current = readParentSnapshot();
  if (!current.activeOrder) return null;
  const nextStatus = patch.status ?? current.activeOrder.status;
  const resolvedCode =
    patch.accessCode ??
    current.activeOrder.accessCode ??
    (nextStatus === "lunas" ? generateMockAccessCode() : undefined);

  const updated: ParentMockOrder = {
    ...current.activeOrder,
    ...patch,
    ...(resolvedCode ? { accessCode: resolvedCode } : {}),
  };

  const nextFamilyActive = nextStatus === "lunas";
  setLocalFamilyAccessActive(nextFamilyActive);

  writeParentState({
    ...current,
    activeOrder: updated,
    familyAccessUnlocked: nextFamilyActive,
    activeAccessCode:
      nextStatus === "lunas"
        ? resolvedCode ?? current.activeAccessCode
        : nextStatus === "dikembalikan"
        ? null
        : current.activeAccessCode,
  });
  return updated;
}

export function activateDeviceWithParentCode(input: {
  email: string;
  accessCode: string;
}): void {
  const current = readParentSnapshot();
  setLocalFamilyAccessActive(true);
  writeParentState({
    ...current,
    parentEmail: input.email.trim(),
    familyAccessUnlocked: true,
    activeAccessCode: input.accessCode.trim().toUpperCase(),
  });
}

export function resendMockAccessCode(
  email?: string,
  forcedNewCode?: string
): {
  newCode: string;
  previousCode: string | null;
  sentToEmail: string;
} {
  const current = readParentSnapshot();
  const previousCode =
    current.activeAccessCode ?? current.activeOrder?.accessCode ?? null;
  let newCode = forcedNewCode?.trim().toUpperCase() || generateMockAccessCode();
  while (!forcedNewCode && newCode === previousCode) {
    newCode = generateMockAccessCode();
  }

  const nextRevoked = previousCode
    ? Array.from(new Set([...current.revokedAccessCodes, previousCode]))
    : current.revokedAccessCodes;

  const targetEmail =
    email?.trim() || current.activeOrder?.email || current.parentEmail || "orangtua@selamria.com";

  writeParentState({
    ...current,
    parentEmail: targetEmail,
    activeAccessCode: newCode,
    revokedAccessCodes: nextRevoked,
    activeOrder: current.activeOrder
      ? {
          ...current.activeOrder,
          email: targetEmail,
          accessCode: newCode,
        }
      : null,
  });

  return {
    newCode,
    previousCode,
    sentToEmail: targetEmail,
  };
}

export function generateMockAccessCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (len: number) =>
    Array.from(
      { length: len },
      () => alphabet[Math.floor(Math.random() * alphabet.length)]
    ).join("");
  return `SLR-${part(4)}-${part(4)}`;
}
