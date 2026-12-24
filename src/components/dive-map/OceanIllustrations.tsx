import type { ChapterPartKind, DiveClassPlace, SeaAnimalKind } from "@/data/dive-map";

export type DumaPose = "sapa" | "tunjuk" | "semangat" | "puji";

/**
 * Duma the Dugong: bluish-gray hand-drawn clay-toy dugong with wide snout,
 * organic curves, expressive poses (sapa, tunjuk, semangat, puji),
 * rounded flippers, forked tail, and a warm coral scarf.
 */
export function DumaMascot({
  size = 210,
  reducedMotion = false,
  pose = "sapa",
}: {
  size?: number;
  reducedMotion?: boolean;
  pose?: DumaPose;
}) {
  const mouthPath =
    pose === "puji"
      ? "M168 131 C176 144 190 144 198 131"
      : pose === "semangat"
        ? "M171 134 C178 140 187 140 193 134"
        : pose === "tunjuk"
          ? "M170 133 C178 139 189 138 195 132"
          : "M169 133 C176 141 189 141 196 133";

  const flipperRotate =
    pose === "tunjuk"
      ? "rotate(-10 150 148)"
      : pose === "puji"
        ? "rotate(-34 150 148)"
        : pose === "semangat"
          ? "rotate(-18 150 148)"
          : "rotate(22 150 148)";

  return (
    <div
      className="relative flex-none select-none"
      style={{
        width: size,
        maxWidth: "100%",
        aspectRatio: "224 / 204",
      }}
    >
      {/* Gentle rising bubbles (hidden when reducedMotion is active) */}
      {!reducedMotion && (
        <>
          <span
            aria-hidden="true"
            className="sr-bubble absolute left-2 top-5 h-7 w-7 rounded-full border-2 border-white/80 bg-white/25"
          />
          <span
            aria-hidden="true"
            className="sr-bubble absolute left-11 top-1 h-4 w-4 rounded-full border-2 border-white/75 bg-white/20"
            style={{ animationDelay: "1.1s" }}
          />
          <span
            aria-hidden="true"
            className="sr-bubble absolute right-5 top-7 h-5 w-5 rounded-full border-2 border-white/75 bg-white/25"
            style={{ animationDelay: "0.6s" }}
          />
        </>
      )}

      <svg
        className={`${
          reducedMotion ? "" : "sr-bob "
        }h-full w-full drop-shadow-[0_14px_18px_rgba(14,47,68,0.24)]`}
        viewBox="0 0 224 204"
        role="img"
        aria-label="Duma, dugong abu-abu kebiruan bersyal koral yang sedang melambai"
      >
        <defs>
          <radialGradient id="dumaBodyGrad" cx="42%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#AED1E4" />
            <stop offset="60%" stopColor="#7EA5BD" />
            <stop offset="100%" stopColor="#567C96" />
          </radialGradient>
          <radialGradient id="dumaBellyGrad" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#EFF9FF" />
            <stop offset="100%" stopColor="#C4DEEC" />
          </radialGradient>
          <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA284" />
            <stop offset="100%" stopColor="#E6694B" />
          </linearGradient>
        </defs>

        {/* Soft water shadow */}
        <ellipse cx="114" cy="188" rx="72" ry="10" fill="#0B476D" opacity="0.2" />

        {/* Organic forked dugong tail (hand-drawn sweep) */}
        <path
          d="M46 126 C26 113 13 94 7 106 C2 117 18 129 29 135 C17 144 6 157 15 164 C26 170 40 150 50 141 Z"
          fill="url(#dumaBodyGrad)"
          stroke="#486B84"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Back flipper */}
        <ellipse
          cx="108"
          cy="159"
          rx="19"
          ry="11"
          transform="rotate(-14 108 159)"
          fill="#6288A2"
          stroke="#486B84"
          strokeWidth="2"
        />

        {/* Plump organic dugong body */}
        <path
          d="M41 124 C46 78 92 52 138 58 C176 63 201 92 201 123 C201 154 174 176 130 178 C84 180 35 158 41 124 Z"
          fill="url(#dumaBodyGrad)"
          stroke="#486B84"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Warm soft belly highlight */}
        <path
          d="M68 133 C76 114 105 106 136 110 C164 114 180 131 176 151 C170 169 139 175 111 173 C82 171 62 151 68 133 Z"
          fill="url(#dumaBellyGrad)"
          opacity="0.94"
        />

        {/* Wide gentle dugong snout (non-symmetrical hand-drawn warmth) */}
        <path
          d="M161 124 C162 110 176 104 190 108 C202 111 208 122 206 133 C203 144 189 148 175 145 C164 142 160 134 161 124 Z"
          fill="#8FB4CA"
          stroke="#486B84"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse cx="185" cy="129" rx="17" ry="13" fill="#C4DFED" />
        {/* Nostrils */}
        <circle cx="180" cy="119" r="2.2" fill="#35556A" />
        <circle cx="190" cy="120" r="2.2" fill="#35556A" />
        {/* Expressive smile */}
        <path
          d={mouthPath}
          stroke="#254256"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Friendly dual-catchlight eyes + rosy cheek */}
        <circle cx="159" cy="99" r="7.2" fill="#0E2F44" />
        <circle cx="156.5" cy="96.5" r="2.5" fill="#FFFFFF" />
        <circle cx="161.5" cy="101.5" r="1.1" fill="#FFFFFF" />
        {pose === "semangat" && (
          <path
            d="M151 89 Q159 85 167 89"
            stroke="#35556A"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        )}
        <ellipse cx="150" cy="114" rx="9.5" ry="5.8" fill="#FF9A83" opacity="0.76" />

        {/* Coral scarf around neck */}
        <path
          d="M126 70 C138 96 146 132 136 160 C124 164 116 156 118 142 C122 118 118 92 110 74 Z"
          fill="url(#scarfGrad)"
          stroke="#C85237"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Scarf fluttering tail */}
        <path
          d="M122 136 C104 148 92 162 102 170 C112 176 128 162 134 146 Z"
          fill="#F57F61"
          stroke="#C85237"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="127" cy="138" r="7" fill="#FF9E82" stroke="#C85237" strokeWidth="1.8" />

        {/* Sparkle accent for praise pose */}
        {pose === "puji" && (
          <path
            d="M190 66 L193 74 L201 77 L193 80 L190 88 L187 80 L179 77 L187 74 Z"
            fill="#F2A03D"
          />
        )}

        {/* Waving round front flipper */}
        <g
          className={reducedMotion ? "" : "sr-wave"}
          style={{ transformOrigin: "148px 146px" }}
        >
          <ellipse
            cx="154"
            cy="154"
            rx="21"
            ry="12"
            transform={flipperRotate}
            fill="#8AB0C7"
            stroke="#486B84"
            strokeWidth="2.2"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Multi-depth ocean backdrop: sunrays, distant silhouettes, swaying seaweed,
 * drifting small fish, and warm foreground coral.
 */
export function OceanBackdrop({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Sunbeams from water surface */}
      <div
        className="absolute -top-12 left-1/4 h-[520px] w-44 -rotate-12 opacity-25"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
        }}
      />
      <div
        className="absolute -top-8 left-1/2 h-[600px] w-60 rotate-6 opacity-20"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 100%)",
        }}
      />
      <div
        className="absolute -top-10 right-12 h-[480px] w-36 rotate-12 opacity-20"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 100%)",
        }}
      />

      {/* Ambient floating bubbles (hidden in calm/reduced-motion mode) */}
      {!reducedMotion &&
        [
          { left: "8%", top: "14%", size: 22, delay: "0s" },
          { left: "16%", top: "36%", size: 14, delay: "1.2s" },
          { left: "86%", top: "20%", size: 26, delay: "0.7s" },
          { left: "91%", top: "48%", size: 16, delay: "2.1s" },
          { left: "10%", top: "68%", size: 20, delay: "1.6s" },
          { left: "84%", top: "76%", size: 24, delay: "0.4s" },
        ].map((b, idx) => (
          <span
            key={idx}
            className="sr-bubble absolute rounded-full border-2 border-white/55 bg-white/15"
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
            }}
          />
        ))}

      {/* Small gentle background fish (still instead of drifting when reducedMotion is active) */}
      <svg
        className={`${
          reducedMotion ? "" : "sr-fish-drift "
        }absolute left-6 top-72 h-10 w-16 opacity-45`}
        viewBox="0 0 64 40"
      >
        <path
          d="M14 20 C22 8 38 8 48 20 C38 32 22 32 14 20 Z"
          fill="#FFF4D8"
        />
        <path d="M14 20 L4 12 L4 28 Z" fill="#FFE0A3" />
        <circle cx="40" cy="18" r="2.2" fill="#0E2F44" />
      </svg>

      <svg
        className={`${
          reducedMotion ? "" : "sr-fish-drift "
        }absolute right-8 top-[54%] h-12 w-20 opacity-35`}
        style={reducedMotion ? undefined : { animationDelay: "2s" }}
        viewBox="0 0 64 40"
      >
        <path
          d="M50 20 C42 8 26 8 16 20 C26 32 42 32 50 20 Z"
          fill="#B6F0F7"
        />
        <path d="M50 20 L60 12 L60 28 Z" fill="#89DCE9" />
        <circle cx="24" cy="18" r="2.2" fill="#0E2F44" />
      </svg>

      {/* Distant reef silhouette layer */}
      <svg
        className="absolute bottom-0 left-0 w-full opacity-25"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
      >
        <path
          d="M0 190 C140 120 260 210 420 150 C580 95 720 185 900 135 C1090 82 1260 175 1440 120 L1440 260 L0 260 Z"
          fill="#073A5C"
        />
      </svg>

      {/* Swaying seaweed ribbons (still when reducedMotion is active) */}
      <svg
        className={`${
          reducedMotion ? "" : "sr-sway "
        }absolute bottom-0 left-2 h-56 w-28 opacity-65`}
        viewBox="0 0 120 220"
      >
        <path
          d="M36 220 C24 172 52 136 36 86 C24 52 38 22 50 10 C60 28 48 56 58 88 C70 128 44 176 58 220 Z"
          fill="#26A68B"
        />
        <path
          d="M74 220 C84 180 62 146 76 106 C86 76 74 48 68 38 C58 56 64 84 56 108 C46 140 62 180 54 220 Z"
          fill="#1D8E78"
        />
      </svg>

      <svg
        className={`${
          reducedMotion ? "" : "sr-sway "
        }absolute bottom-0 right-3 h-60 w-32 opacity-65`}
        style={reducedMotion ? undefined : { animationDelay: "1.4s" }}
        viewBox="0 0 120 220"
      >
        <path
          d="M52 220 C68 170 40 132 56 84 C68 50 54 22 44 12 C34 32 44 60 34 92 C22 132 46 176 34 220 Z"
          fill="#2CB396"
        />
        <path
          d="M84 220 C96 184 74 152 88 112 C98 84 86 60 78 48 C68 64 76 92 68 114 C58 144 74 184 68 220 Z"
          fill="#1F947E"
        />
      </svg>
    </div>
  );
}

/**
 * Clay-toy SVG scene for each of the 3 dive class places.
 */
export function ClassSceneIllustration({
  theme,
}: {
  theme: DiveClassPlace["sceneTheme"];
}) {
  if (theme === "laguna-kerang") {
    return (
      <svg
        viewBox="0 0 260 170"
        className="h-40 w-full drop-shadow-[0_10px_14px_rgba(14,47,68,0.22)]"
        aria-hidden="true"
      >
        {/* Sandy shallow lagoon mound */}
        <ellipse cx="130" cy="146" rx="108" ry="20" fill="#F9DFA8" />
        <ellipse cx="130" cy="142" rx="92" ry="14" fill="#FFECC4" />
        {/* Open giant clam shell */}
        <path
          d="M58 122 C56 64 96 34 130 34 C164 34 204 64 202 122 Z"
          fill="#FFAC96"
        />
        <path
          d="M72 120 C72 74 102 48 130 48 C158 48 188 74 188 120 Z"
          fill="#FFD5C7"
        />
        {/* Shell ridges */}
        <path
          d="M130 36 L130 116 M96 44 L112 116 M164 44 L148 116"
          stroke="#F08A72"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Glowing pearl inside */}
        <circle cx="130" cy="112" r="22" fill="#FFFDF6" />
        <circle cx="123" cy="105" r="7" fill="#FFFFFF" />
        {/* Bottom shell lip */}
        <path
          d="M50 122 C76 144 184 144 210 122 C196 112 164 118 130 118 C96 118 64 112 50 122 Z"
          fill="#F48A72"
        />
        {/* Small sea star */}
        <circle cx="196" cy="136" r="10" fill="#F2A03D" />
      </svg>
    );
  }

  if (theme === "taman-karang") {
    return (
      <svg
        viewBox="0 0 260 170"
        className="h-40 w-full drop-shadow-[0_10px_14px_rgba(14,47,68,0.22)]"
        aria-hidden="true"
      >
        {/* Reef base */}
        <ellipse cx="130" cy="148" rx="106" ry="18" fill="#63B8C8" />
        {/* Coral arch gate */}
        <path
          d="M58 144 C56 64 90 30 130 30 C170 30 204 64 202 144"
          fill="none"
          stroke="#F27D65"
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          d="M64 142 C64 70 94 38 130 38 C166 38 196 70 196 142"
          fill="none"
          stroke="#FFA78F"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Colorful clay coral polyps */}
        <circle cx="62" cy="96" r="14" fill="#F6C14F" />
        <circle cx="198" cy="94" r="15" fill="#9E7CE3" />
        <circle cx="130" cy="30" r="14" fill="#5ED1B2" />
        {/* Glowing gate path */}
        <ellipse cx="130" cy="134" rx="44" ry="14" fill="#B6F0FA" opacity="0.85" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 170"
      className="h-40 w-full drop-shadow-[0_10px_14px_rgba(14,47,68,0.24)]"
      aria-hidden="true"
    >
      {/* Glowing cavern behind */}
      <path
        d="M150 148 C148 76 184 36 226 42 C248 45 252 96 248 148 Z"
        fill="#1E4B7A"
      />
      <ellipse cx="204" cy="112" rx="34" ry="38" fill="#5CD6FF" opacity="0.32" />
      <circle cx="204" cy="116" r="16" fill="#98F0FF" opacity="0.6" />

      {/* Turmeric yellow clay submarine */}
      <g>
        {/* Periscope */}
        <path
          d="M116 54 L116 32 L134 32"
          fill="none"
          stroke="#E59822"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Conning tower */}
        <rect x="86" y="48" width="54" height="28" rx="14" fill="#F2AA2E" />
        {/* Propeller */}
        <ellipse cx="32" cy="104" rx="10" ry="22" fill="#E67E53" />
        {/* Main submarine hull */}
        <rect x="42" y="68" width="142" height="72" rx="36" fill="#F7BC38" />
        <rect x="52" y="76" width="122" height="22" rx="11" fill="#FFD96B" opacity="0.7" />
        {/* Porthole windows */}
        <circle cx="88" cy="104" r="14" fill="#0E4A6D" stroke="#FFF2C2" strokeWidth="4" />
        <circle cx="134" cy="104" r="14" fill="#0E4A6D" stroke="#FFF2C2" strokeWidth="4" />
        <circle cx="84" cy="99" r="4" fill="#BCEEFF" />
        <circle cx="130" cy="99" r="4" fill="#BCEEFF" />
      </g>
    </svg>
  );
}

/**
 * Hand-drawn clay-toy sea animal illustrations for chapters and child avatars.
 */
export function SeaAnimalIllustration({
  kind,
  size = 76,
}: {
  kind: SeaAnimalKind;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="drop-shadow-[0_6px_8px_rgba(14,47,68,0.18)]"
    >
      {kind === "penyu" && (
        <g stroke="#1E6B50" strokeWidth="2.2" strokeLinejoin="round">
          <ellipse cx="25" cy="41" rx="14" ry="8" transform="rotate(-24 25 41)" fill="#63C39E" />
          <ellipse cx="75" cy="41" rx="14" ry="8" transform="rotate(24 75 41)" fill="#63C39E" />
          <ellipse cx="32" cy="74" rx="11" ry="7" transform="rotate(18 32 74)" fill="#63C39E" />
          <ellipse cx="68" cy="74" rx="11" ry="7" transform="rotate(-18 68 74)" fill="#63C39E" />
          <circle cx="50" cy="24" r="14" fill="#77D9B4" />
          <circle cx="45" cy="21" r="2.6" fill="#0E2F44" stroke="none" />
          <circle cx="55" cy="21" r="2.6" fill="#0E2F44" stroke="none" />
          <circle cx="44.2" cy="20.2" r="0.9" fill="#FFFFFF" stroke="none" />
          <circle cx="54.2" cy="20.2" r="0.9" fill="#FFFFFF" stroke="none" />
          <ellipse cx="50" cy="56" rx="26" ry="28" fill="#2E9472" />
          <ellipse cx="50" cy="54" rx="18" ry="20" fill="#4DBB94" stroke="none" />
          <circle cx="50" cy="54" r="8" fill="#F2C864" opacity="0.9" stroke="none" />
        </g>
      )}

      {kind === "ikan-badut" && (
        <g stroke="#B84B24" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M22 50 C14 38 6 32 6 50 C6 68 14 62 22 50 Z" fill="#F4824E" />
          <path d="M20 50 C20 31 38 24 55 25 C74 26 88 37 88 50 C88 63 74 74 55 75 C38 76 20 69 20 50 Z" fill="#F87844" />
          <path d="M44 27 C48 40 48 60 44 73 L56 72 C60 58 60 42 56 28 Z" fill="#FFFFFF" stroke="none" />
          <path d="M68 32 C71 42 71 58 68 68 L76 64 C79 54 79 46 76 36 Z" fill="#FFFFFF" stroke="none" />
          <circle cx="72" cy="44" r="3.6" fill="#0E2F44" stroke="none" />
          <circle cx="71" cy="43" r="1.2" fill="#FFFFFF" stroke="none" />
          <path d="M72 55 Q77 58 81 54" stroke="#7A2A10" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "bintang-laut" && (
        <g>
          <path
            d="M50 13 C55 24 58 31 61 36 C71 37 80 38 87 41 C81 48 74 53 68 58 C70 68 72 77 73 84 C63 80 56 75 50 72 C44 75 37 80 27 84 C28 77 30 68 32 58 C26 53 19 48 13 41 C20 38 29 37 39 36 C42 31 45 24 50 13 Z"
            fill="#F49D46"
            stroke="#C96D1B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="48" r="3.2" fill="#0E2F44" />
          <circle cx="57" cy="48" r="3.2" fill="#0E2F44" />
          <circle cx="42" cy="47" r="1" fill="#FFFFFF" />
          <circle cx="56" cy="47" r="1" fill="#FFFFFF" />
          <ellipse cx="38" cy="54" rx="4" ry="2.4" fill="#FF8C73" opacity="0.65" />
          <ellipse cx="62" cy="54" rx="4" ry="2.4" fill="#FF8C73" opacity="0.65" />
          <path d="M44 57 Q50 63 56 57" stroke="#0E2F44" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "kuda-laut" && (
        <g>
          <path
            d="M52 20 C68 20 72 34 64 44 C56 54 66 64 56 76 C48 84 36 82 36 72 C36 65 44 66 46 72"
            fill="none"
            stroke="#F2A03D"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <ellipse cx="66" cy="28" rx="12" ry="6" fill="#F2A03D" stroke="#C47418" strokeWidth="2" />
          <ellipse cx="42" cy="48" rx="8" ry="12" fill="#FFD37B" />
          <circle cx="57" cy="25" r="3" fill="#0E2F44" />
          <circle cx="56" cy="24" r="1" fill="#FFFFFF" />
        </g>
      )}

      {kind === "kepiting" && (
        <g stroke="#B84330" strokeWidth="2.2" strokeLinejoin="round">
          <circle cx="24" cy="30" r="10" fill="#EA6B56" />
          <circle cx="76" cy="30" r="10" fill="#EA6B56" />
          <ellipse cx="50" cy="60" rx="28" ry="20" fill="#F07862" />
          <circle cx="41" cy="46" r="4.5" fill="#FFFFFF" stroke="none" />
          <circle cx="59" cy="46" r="4.5" fill="#FFFFFF" stroke="none" />
          <circle cx="41" cy="46" r="2.3" fill="#0E2F44" stroke="none" />
          <circle cx="59" cy="46" r="2.3" fill="#0E2F44" stroke="none" />
          <path d="M43 64 Q50 70 57 64" stroke="#0E2F44" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "ubur-ubur" && (
        <g>
          <path d="M32 54 C30 68 34 76 30 86" stroke="#C59AF5" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M50 56 C50 70 46 78 52 88" stroke="#D9B8FF" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M68 54 C70 68 64 76 70 86" stroke="#C59AF5" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M20 52 C20 26 80 26 80 52 Z" fill="#B783EE" stroke="#8552BC" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M28 48 C30 32 70 32 72 48 Z" fill="#D5B3FA" />
          <circle cx="42" cy="42" r="2.8" fill="#0E2F44" />
          <circle cx="58" cy="42" r="2.8" fill="#0E2F44" />
          <path d="M45 48 Q50 51 55 48" stroke="#0E2F44" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "gurita" && (
        <g stroke="#7A49AE" strokeWidth="2" strokeLinejoin="round">
          <circle cx="24" cy="72" r="8" fill="#A06CD5" />
          <circle cx="40" cy="78" r="8" fill="#A06CD5" />
          <circle cx="60" cy="78" r="8" fill="#A06CD5" />
          <circle cx="76" cy="72" r="8" fill="#A06CD5" />
          <circle cx="50" cy="44" r="26" fill="#B17FE3" />
          <circle cx="42" cy="44" r="3.4" fill="#0E2F44" stroke="none" />
          <circle cx="58" cy="44" r="3.4" fill="#0E2F44" stroke="none" />
          <circle cx="41" cy="43" r="1.1" fill="#FFFFFF" stroke="none" />
          <circle cx="57" cy="43" r="1.1" fill="#FFFFFF" stroke="none" />
          <path d="M44 54 Q50 59 56 54" stroke="#0E2F44" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "kerang-mutiara" && (
        <g stroke="#C65C73" strokeWidth="2" strokeLinejoin="round">
          <path d="M18 58 C18 26 82 26 82 58 Z" fill="#F9A8B8" />
          <circle cx="50" cy="56" r="14" fill="#FFFDF7" stroke="#E8D8BE" />
          <circle cx="46" cy="52" r="4" fill="#FFFFFF" stroke="none" />
          <path d="M14 58 C30 78 70 78 86 58 Z" fill="#F1879E" />
        </g>
      )}

      {kind === "ikan-buntal" && (
        <g stroke="#BA7D1A" strokeWidth="2.2" strokeLinejoin="round">
          <circle cx="50" cy="52" r="28" fill="#F6CA5E" />
          <ellipse cx="50" cy="60" rx="18" ry="14" fill="#FFF0C2" stroke="none" />
          <path d="M16 52 L24 44 L24 60 Z" fill="#E6A93B" />
          <path d="M84 52 L76 44 L76 60 Z" fill="#E6A93B" />
          <circle cx="41" cy="45" r="3.2" fill="#0E2F44" stroke="none" />
          <circle cx="59" cy="45" r="3.2" fill="#0E2F44" stroke="none" />
          <circle cx="50" cy="55" r="3.5" fill="#EA7B62" stroke="none" />
        </g>
      )}

      {kind === "pari-manta" && (
        <g stroke="#24618A" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M12 46 Q50 18 88 46 Q68 68 50 74 Q32 68 12 46 Z" fill="#3B87B8" />
          <path d="M50 70 L50 88" stroke="#3B87B8" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="50" cy="50" rx="18" ry="14" fill="#BFE7FA" stroke="none" />
          <circle cx="42" cy="42" r="2.8" fill="#0E2F44" stroke="none" />
          <circle cx="58" cy="42" r="2.8" fill="#0E2F44" stroke="none" />
          <path d="M44 50 Q50 54 56 50" stroke="#0E2F44" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "lobster" && (
        <g stroke="#AC3A2B" strokeWidth="2.2" strokeLinejoin="round">
          <circle cx="24" cy="26" r="10" fill="#E35D4B" />
          <circle cx="76" cy="26" r="10" fill="#E35D4B" />
          <rect x="34" y="34" width="32" height="44" rx="16" fill="#EC6E5B" />
          <path d="M36 74 L26 88 L50 82 L74 88 L64 74 Z" fill="#D44C3B" />
          <circle cx="43" cy="44" r="2.8" fill="#0E2F44" stroke="none" />
          <circle cx="57" cy="44" r="2.8" fill="#0E2F44" stroke="none" />
          <path d="M45 53 Q50 57 55 53" stroke="#0E2F44" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "lumba-kecil" && (
        <g stroke="#397EA1" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M16 58 C24 29 63 23 82 47 C69 66 39 71 16 58 Z" fill="#63B4D9" />
          <path d="M22 57 C14 52 9 48 8 56 C8 63 14 63 22 57 Z" fill="#63B4D9" />
          <circle cx="62" cy="45" r="3" fill="#0E2F44" stroke="none" />
          <circle cx="61.2" cy="44.2" r="1" fill="#FFFFFF" stroke="none" />
          <path d="M64 53 Q70 56 75 52" stroke="#0E2F44" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "dugong" && (
        <g stroke="#4E748D" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M22 56 C10 46 8 38 14 48 C10 58 10 66 22 58 Z" fill="#7EA5BD" />
          <ellipse cx="52" cy="54" rx="28" ry="20" fill="#8FB5CC" />
          <ellipse cx="75" cy="58" rx="12" ry="9" fill="#B5D3E3" />
          <circle cx="66" cy="47" r="2.8" fill="#0E2F44" stroke="none" />
          <circle cx="65.2" cy="46.2" r="1" fill="#FFFFFF" stroke="none" />
          <path d="M68 61 Q74 64 80 60" stroke="#0E2F44" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M40 60 C46 66 56 66 62 60" stroke="#E87A61" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "belut-pita" && (
        <g>
          <path
            d="M16 74 C24 38 42 74 52 44 C60 22 76 34 80 46"
            fill="none"
            stroke="#2B9FD9"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M18 70 C25 40 42 70 52 44 C59 25 74 34 78 44"
            fill="none"
            stroke="#F9C74F"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="76" cy="41" r="2.6" fill="#0E2F44" />
          <circle cx="75.3" cy="40.3" r="0.9" fill="#FFFFFF" />
        </g>
      )}

      {kind === "ikan-kupukupu" && (
        <g stroke="#B87A14" strokeWidth="2" strokeLinejoin="round">
          <path d="M22 50 L10 38 L10 62 Z" fill="#F29E38" />
          <ellipse cx="52" cy="50" rx="26" ry="22" fill="#FFE066" />
          <path d="M42 30 C44 43 44 57 42 70" stroke="#1E3A5F" strokeWidth="5" strokeLinecap="round" />
          <path d="M58 29 C60 43 60 57 58 71" stroke="#1E3A5F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="70" cy="45" r="3" fill="#0E2F44" stroke="none" />
          <circle cx="69.2" cy="44.2" r="1" fill="#FFFFFF" stroke="none" />
          <path d="M72 54 Q76 57 80 53" stroke="#7C4D06" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "anjing-laut" && (
        <g stroke="#5C6C7D" strokeWidth="2.2" strokeLinejoin="round">
          <ellipse cx="50" cy="60" rx="26" ry="20" fill="#8D9FB3" />
          <circle cx="52" cy="36" r="17" fill="#A5B7CA" />
          <ellipse cx="52" cy="42" rx="8" ry="5.5" fill="#DCE6F0" stroke="none" />
          <circle cx="45" cy="33" r="2.8" fill="#0E2F44" stroke="none" />
          <circle cx="59" cy="33" r="2.8" fill="#0E2F44" stroke="none" />
          <circle cx="52" cy="40" r="2.5" fill="#3B4754" stroke="none" />
          <path d="M47 45 Q52 49 57 45" stroke="#0E2F44" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {kind === "nautilus" && (
        <g stroke="#9D4E31" strokeWidth="2.2" strokeLinejoin="round">
          <circle cx="48" cy="50" r="28" fill="#FAD7B8" />
          <path
            d="M48 50 C48 44 54 44 54 50 C54 58 42 58 42 48 C42 36 58 34 62 48 C65 62 44 70 32 58"
            fill="none"
            stroke="#DF7A57"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="72" cy="52" r="9" fill="#F29B7B" />
          <circle cx="74" cy="50" r="2.5" fill="#0E2F44" stroke="none" />
        </g>
      )}

      {kind === "hiu-paus" && (
        <g stroke="#24577A" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M18 52 L8 34 L12 52 L8 70 Z" fill="#3D7EA6" />
          <ellipse cx="54" cy="52" rx="34" ry="18" fill="#468AB5" />
          <ellipse cx="56" cy="60" rx="26" ry="8" fill="#DDF2FC" stroke="none" />
          <circle cx="38" cy="46" r="2.4" fill="#FFFFFF" stroke="none" />
          <circle cx="48" cy="42" r="2.4" fill="#FFFFFF" stroke="none" />
          <circle cx="58" cy="46" r="2.4" fill="#FFFFFF" stroke="none" />
          <circle cx="46" cy="52" r="2" fill="#FFFFFF" stroke="none" />
          <circle cx="74" cy="47" r="3" fill="#0E2F44" stroke="none" />
          <path d="M72 56 Q79 59 84 55" stroke="#0E2F44" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * 4 Large clay-style chapter entry objects:
 * Intip (Teropong), Utak-atik (Peti Mainan), Bantu (Jaring Penolong), Jurnal (Buku Kerang).
 */
export function ChapterObjectIllustration({
  kind,
  lit,
}: {
  kind: ChapterPartKind;
  lit: boolean;
}) {
  const glowRing = lit ? "#FFE58F" : "#D4EDF7";

  if (kind === "intip") {
    return (
      <svg viewBox="0 0 96 96" className="h-16 w-16" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={glowRing} opacity={lit ? 0.55 : 0.35} />
        <rect x="18" y="36" width="26" height="32" rx="12" fill="#0E7C9B" />
        <rect x="52" y="36" width="26" height="32" rx="12" fill="#0E7C9B" />
        <rect x="38" y="42" width="20" height="12" rx="6" fill="#F2A03D" />
        <circle cx="31" cy="52" r="8" fill="#A9ECFF" />
        <circle cx="65" cy="52" r="8" fill="#A9ECFF" />
      </svg>
    );
  }

  if (kind === "utak-atik") {
    return (
      <svg viewBox="0 0 96 96" className="h-16 w-16" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={glowRing} opacity={lit ? 0.55 : 0.35} />
        <rect x="20" y="40" width="56" height="34" rx="10" fill="#D58E49" />
        <path d="M18 42 C18 24 78 24 78 42 Z" fill="#F2A03D" />
        <rect x="42" y="38" width="12" height="14" rx="4" fill="#FFF3C4" />
      </svg>
    );
  }

  if (kind === "bantu") {
    return (
      <svg viewBox="0 0 96 96" className="h-16 w-16" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={glowRing} opacity={lit ? 0.55 : 0.35} />
        <path d="M26 76 L44 54" stroke="#C8874B" strokeWidth="8" strokeLinecap="round" />
        <circle cx="56" cy="40" r="22" fill="#CBEBF6" stroke="#2BA699" strokeWidth="6" />
        <path
          d="M42 34 L70 46 M46 24 L66 56 M42 48 L68 30"
          stroke="#6CC6B9"
          strokeWidth="2.5"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 96" className="h-16 w-16" aria-hidden="true">
      <circle cx="48" cy="48" r="42" fill={glowRing} opacity={lit ? 0.55 : 0.35} />
      <rect x="22" y="24" width="52" height="48" rx="12" fill="#F07B5C" />
      <rect x="28" y="30" width="40" height="36" rx="8" fill="#FFF7EB" />
      <circle cx="48" cy="48" r="11" fill="#F7C252" />
    </svg>
  );
}
