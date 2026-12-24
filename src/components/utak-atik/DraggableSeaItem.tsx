"use client";

import { useRef, useState } from "react";
import type { UtakAtikToyItem } from "@/data/utak-atik-sandbox";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";

export type DropZoneId = "tray" | "zone-a" | "zone-b";

interface DraggableSeaItemProps {
  item: UtakAtikToyItem;
  isSelected: boolean;
  justPlaced?: boolean;
  reducedMotion: boolean;
  compact?: boolean;
  onTapSelect: (item: UtakAtikToyItem) => void;
  onHoverZoneChange: (zoneId: DropZoneId | null) => void;
  onDropToZone: (item: UtakAtikToyItem, zoneId: DropZoneId) => void;
}

function findZoneUnderPointer(clientX: number, clientY: number): DropZoneId | null {
  if (typeof document === "undefined") return null;
  const elements = document.elementsFromPoint(clientX, clientY);
  for (const el of elements) {
    const zoneAttr = el.getAttribute("data-drop-zone");
    if (zoneAttr === "tray" || zoneAttr === "zone-a" || zoneAttr === "zone-b") {
      return zoneAttr;
    }
  }
  return null;
}

export default function DraggableSeaItem({
  item,
  isSelected,
  justPlaced = false,
  reducedMotion,
  compact = false,
  onTapSelect,
  onHoverZoneChange,
  onDropToZone,
}: DraggableSeaItemProps) {
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(
    null
  );
  const [tappedPulse, setTappedPulse] = useState(false);
  const startRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  function triggerTapVisual() {
    setTappedPulse(true);
    window.setTimeout(() => setTappedPulse(false), 450);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const st = startRef.current;
    if (!st || st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (!st.moved && Math.hypot(dx, dy) > 8) {
      st.moved = true;
    }
    if (st.moved) {
      setDragOffset({ x: dx, y: dy });
      onHoverZoneChange(findZoneUnderPointer(e.clientX, e.clientY));
    }
  }

  function finishPointer(
    e: React.PointerEvent<HTMLButtonElement>,
    cancelled: boolean
  ) {
    const st = startRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    startRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasMoved = st.moved;
    setDragOffset(null);
    onHoverZoneChange(null);

    if (cancelled) return;

    if (wasMoved) {
      const targetZone = findZoneUnderPointer(e.clientX, e.clientY);
      if (targetZone) {
        onDropToZone(item, targetZone);
      } else {
        triggerTapVisual();
        onTapSelect(item);
      }
    }
  }

  const isDragging = dragOffset !== null;
  const showBurst = (tappedPulse || justPlaced) && !isDragging;
  const iconSize = Math.round((compact ? 48 : 58) * item.sizeScale);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${item.label}, ${item.colorTag}. Sentuh atau geser ke kelompok mana saja`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onClick={() => {
        if (!isDragging) {
          triggerTapVisual();
          onTapSelect(item);
        }
      }}
      className={`sr-tap-btn relative inline-flex max-w-full cursor-grab touch-none select-none items-center gap-3 rounded-[22px] border-3 bg-white px-4 py-2.5 text-left active:cursor-grabbing ${
        isDragging ? "z-40 scale-105 shadow-2xl" : ""
      } ${showBurst && !reducedMotion ? "sr-bounce-pop" : ""}`}
      style={{
        minHeight: compact ? "80px" : "88px",
        borderColor: isDragging
          ? "#0E7C9B"
          : isSelected || showBurst
          ? "#F2A03D"
          : "#C6DEEB",
        boxShadow: isDragging
          ? "0 20px 36px -12px rgba(14,47,68,0.45)"
          : showBurst
          ? "0 0 0 6px rgba(242,160,61,0.4), 0 10px 20px -10px rgba(242,160,61,0.65)"
          : isSelected
          ? "0 0 0 5px rgba(242,160,61,0.34)"
          : "0 4px 10px -6px rgba(14,47,68,0.22)",
        transform: isDragging
          ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.04)`
          : undefined,
        transition: isDragging || reducedMotion ? "none" : undefined,
      }}
    >
      {/* Gentle bubble pop dots on touch/drop */}
      {showBurst && !reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1.5 -top-2 flex gap-1"
        >
          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#0E7C9B] bg-[#CBEBF6]" />
          <span className="h-2.5 w-2.5 rounded-full border-2 border-[#F2A03D] bg-[#FDE7C6]" />
        </span>
      )}

      <SeaAnimalIllustration kind={item.kind} size={iconSize} />
      <div>
        <strong className="sr-display block text-[18px] font-extrabold leading-tight text-[#0E2F44]">
          {item.label}
        </strong>
        <span className="text-[13px] font-bold text-[#4A6B80]">
          {isDragging
            ? "Lepas di kotak mana saja"
            : justPlaced
            ? "Hore! Terpasang"
            : item.colorTag}
        </span>
      </div>
    </button>
  );
}
