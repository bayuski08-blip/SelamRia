"use client";

import type { RefObject } from "react";
import { ANIMAL_AVATARS } from "@/data/dive-map";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface AvatarPickerSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  selectedAvatarId: string;
  soundOn: boolean;
  onSelectAvatar: (id: string) => void;
}

export default function AvatarPickerSection({
  sectionRef,
  selectedAvatarId,
  soundOn,
  onSelectAvatar,
}: AvatarPickerSectionProps) {
  const activeAvatar =
    ANIMAL_AVATARS.find((a) => a.id === selectedAvatarId) ?? ANIMAL_AVATARS[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="avatar-picker-title"
      className="sr-clay-panel mt-7 scroll-mt-24 rounded-[28px] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#D7F5EA] px-3.5 py-1 text-[13px] font-extrabold text-[#165C45]">
            Tanpa Nama · Tanpa Foto · Privasi Terjaga
          </span>
          <h2
            id="avatar-picker-title"
            className="sr-display mt-1.5 text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[28px]"
          >
            Pilih Avatar Hewan Lautmu
          </h2>
          <p className="mt-0.5 text-[15px] font-bold text-[#4A6B80]">
            Ketuk salah satu hewan lucu untuk menemanimu menyelam — tidak perlu mengisi data diri.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playBubbleChime(soundOn, 1);
            speakGuidance(
              `Pilih teman selammu dengan mengetuk gambar hewan. Saat ini temanmu adalah ${activeAvatar.label}.`,
              soundOn
            );
          }}
          className="sr-tap-btn inline-flex min-h-[64px] shrink-0 cursor-pointer items-center gap-2.5 self-start rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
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
              d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C21 8.8 21 15.2 18.5 18"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>Dengar pilihan</span>
        </button>
      </div>

      {/* Large >=64px touch cards with zero text inputs */}
      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {ANIMAL_AVATARS.map((av) => {
          const selected = av.id === selectedAvatarId;
          return (
            <button
              key={av.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectAvatar(av.id)}
              className="sr-animal-node flex min-h-[124px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-3 p-3 text-center transition"
              style={{
                background: selected ? av.softBg : "#FFFFFF",
                borderColor: selected ? av.accentColor : "#C6DEEB",
                boxShadow: selected
                  ? `0 8px 0 -2px ${av.accentColor}`
                  : "0 4px 10px -6px rgba(14,47,68,0.2)",
              }}
            >
              <SeaAnimalIllustration kind={av.animal} size={64} />
              <span className="sr-display text-[17px] font-extrabold leading-tight text-[#0E2F44]">
                {av.label}
              </span>
              {selected && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[12px] font-extrabold text-white"
                  style={{ background: av.accentColor }}
                >
                  Temanmu
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
