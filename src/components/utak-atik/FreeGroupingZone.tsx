"use client";

import type { UtakAtikToyItem, UtakAtikZone } from "@/data/utak-atik-sandbox";
import DraggableSeaItem, {
  type DropZoneId,
} from "@/components/utak-atik/DraggableSeaItem";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface FreeGroupingZoneProps {
  zone: UtakAtikZone;
  items: UtakAtikToyItem[];
  selectedItemId: string | null;
  justPlacedItemId: string | null;
  isHovered: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  onPlaceSelected: (zoneId: DropZoneId) => void;
  onTapItem: (item: UtakAtikToyItem) => void;
  onHoverZoneChange: (zoneId: DropZoneId | null) => void;
  onDropToZone: (item: UtakAtikToyItem, zoneId: DropZoneId) => void;
}

export default function FreeGroupingZone({
  zone,
  items,
  selectedItemId,
  justPlacedItemId,
  isHovered,
  soundOn,
  reducedMotion,
  onPlaceSelected,
  onTapItem,
  onHoverZoneChange,
  onDropToZone,
}: FreeGroupingZoneProps) {
  const hasSelection = selectedItemId !== null;

  return (
    <div
      data-drop-zone={zone.id}
      onClick={() => {
        if (hasSelection) {
          onPlaceSelected(zone.id);
        }
      }}
      className={`flex min-h-[250px] flex-col justify-between rounded-[28px] border-3 p-4 transition-all sm:min-h-[280px] sm:p-5 ${
        hasSelection ? "cursor-pointer" : ""
      }`}
      style={{
        background: zone.bgGradient,
        borderColor: isHovered ? "#0E7C9B" : zone.borderColor,
        boxShadow: isHovered
          ? "0 0 0 7px rgba(14,124,155,0.3)"
          : hasSelection
          ? "0 0 0 4px rgba(242,160,61,0.22)"
          : "0 10px 22px -14px rgba(14,47,68,0.28)",
      }}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={`Dengar nama kelompok ${zone.title}`}
              onClick={(e) => {
                e.stopPropagation();
                playBubbleChime(soundOn, 1);
                speakGuidance(`${zone.title}. ${zone.hint}.`, soundOn);
              }}
              className="sr-icon-btn inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                <path
                  d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <div>
              <h2 className="sr-display text-[23px] font-extrabold leading-tight text-[#0E2F44]">
                {zone.title}
              </h2>
              <p className="text-[14px] font-bold text-[#4A6B80]">
                {zone.hint}
              </p>
            </div>
          </div>

          {hasSelection ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlaceSelected(zone.id);
              }}
              className="sr-tap-btn min-h-[64px] w-full cursor-pointer rounded-full bg-[#0E7C9B] px-6 py-3 text-[17px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B] sm:w-auto"
            >
              Taruh di sini
            </button>
          ) : (
            <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-[14px] font-extrabold text-[#0E2F44]">
              {items.length === 0
                ? "Ruang terbuka"
                : `${items.length} sahabat bermain`}
            </span>
          )}
        </div>

        {/* Drop items list */}
        <div
          className="mt-5 flex min-h-[120px] flex-wrap items-start gap-3 rounded-[22px] border-2 border-dashed p-3.5"
          style={{
            borderColor: isHovered
              ? "#0E7C9B"
              : "rgba(14, 47, 68, 0.14)",
            background: isHovered
              ? "rgba(255, 255, 255, 0.72)"
              : "rgba(255, 255, 255, 0.45)",
          }}
        >
          {items.length === 0 ? (
            <p className="m-auto py-4 text-center text-[15px] font-bold text-[#4A6B80]">
              {isHovered
                ? "Lepaskan di sini!"
                : hasSelection
                ? "Ketuk kotak ini untuk menaruh mainan!"
                : "Geser atau ketuk mainan lalu taruh di sini"}
            </p>
          ) : (
            items.map((it) => (
              <div
                key={it.id}
                onClick={(e) => e.stopPropagation()}
              >
                <DraggableSeaItem
                  item={it}
                  isSelected={selectedItemId === it.id}
                  justPlaced={justPlacedItemId === it.id}
                  reducedMotion={reducedMotion}
                  compact
                  onTapSelect={onTapItem}
                  onHoverZoneChange={onHoverZoneChange}
                  onDropToZone={onDropToZone}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
