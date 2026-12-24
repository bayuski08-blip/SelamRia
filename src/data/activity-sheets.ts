import type { DiveClassId, SeaAnimalKind } from "@/data/dive-map";

export interface ActivitySheetItem {
  id: string;
  title: string;
  category: "Mewarnai" | "Berhitung" | "Menggaris" | "Suku Kata";
  levelId: DiveClassId;
  levelLabel: string;
  animalKind: SeaAnimalKind;
  summary: string;
  parentTip: string;
  promptItems: string[];
}

export const ACTIVITY_SHEETS: ActivitySheetItem[] = [
  {
    id: "lembar-duma-sambutan",
    title: "Mewarnai Duma si Dugong Bersyal",
    category: "Mewarnai",
    levelId: "paud",
    levelLabel: "PAUD · Pantai Dangkal (3–4 tahun)",
    animalKind: "penyu",
    summary:
      "Garis tepi besar dan tebal untuk melatih motorik halus anak mewarnai Duma dan gelembung laut.",
    parentTip:
      "Ajak anak menyebut warna pilihannya sendiri dengan santai tanpa harus rapi.",
    promptItems: [
      "Warnai tubuh Duma dengan pensil warna atau krayon kesukaanmu.",
      "Warnai syal Duma dengan warna hangat seperti jingga atau merah muda.",
      "Tebalkan lingkaran tiga gelembung di atas kepala Duma.",
    ],
  },
  {
    id: "lembar-penyu-lamun",
    title: "Mewarnai Penyu Hijau & Daun Lamun",
    category: "Mewarnai",
    levelId: "paud",
    levelLabel: "PAUD · Pantai Dangkal (3–4 tahun)",
    animalKind: "penyu",
    summary:
      "Lembar mewarnai tempurung penyu dengan pola besar serta 3 helai daun lamun di laguna.",
    parentTip:
      "Tanyakan mana daun yang kecil dan besar sambil menemani anak mewarnai.",
    promptItems: [
      "Warnai tempurung Penyu Hijau dengan pola warna-warni.",
      "Warnai tiga helai daun lamun dengan hijau muda atau tua.",
    ],
  },
  {
    id: "lembar-ikan-hitung",
    title: "Hitung & Lingkari Ikan Badut di Anemon",
    category: "Berhitung",
    levelId: "paud",
    levelLabel: "PAUD · Pantai Dangkal (3–4 tahun)",
    animalKind: "ikan-badut",
    summary:
      "Latihan membilang pelan 1 sampai 3 dengan menghitung ikan badut dan mutiara kerang.",
    parentTip:
      "Tunjuk tiap gambar bersama jari anak saat menghitung satu, dua, tiga.",
    promptItems: [
      "Hitung jumlah ikan badut di sisi kiri dan warnai semuanya.",
      "Lingkari kelompok yang berisi 2 ekor bintang laut.",
    ],
  },
  {
    id: "lembar-gurita-pola",
    title: "Menarik Garis Ombak & Lengan Gurita",
    category: "Menggaris",
    levelId: "tka",
    levelLabel: "TK A · Taman Karang (4–5 tahun)",
    animalKind: "gurita",
    summary:
      "Aktivitas menebalkan garis lengkung pelan dari gurita ramah menuju batu karang warna-warni.",
    parentTip:
      "Biarkan anak menggunakan spidol tebal atau krayon agar genggaman lebih nyaman.",
    promptItems: [
      "Tebalkan garis titik-titik dari Gurita Ramah menuju karang.",
      "Warnai karang besar dan karang kecil dengan warna berbeda.",
    ],
  },
  {
    id: "lembar-kuda-laut",
    title: "Mewarnai Kuda Laut & Pasangan Bentuk",
    category: "Menggaris",
    levelId: "tka",
    levelLabel: "TK A · Taman Karang (4–5 tahun)",
    animalKind: "kuda-laut",
    summary:
      "Menghubungkan bentuk kerang, bintang laut, dan kuda laut yang serupa di Taman Karang.",
    parentTip:
      "Beri pujian atas usaha anak memperhatikan bentuk yang mirip.",
    promptItems: [
      "Hubungkan gambar bintang laut di kiri dengan pasangannya di kanan.",
      "Warnai Kuda Laut Taman Karang sesuai imajinasimu.",
    ],
  },
  {
    id: "lembar-pari-suku-kata",
    title: "Tebalkan Suku Kata PA-RI & LA-UT",
    category: "Suku Kata",
    levelId: "tkb",
    levelLabel: "TK B · Laut Biru (5–6 tahun)",
    animalKind: "pari-manta",
    summary:
      "Latihan awal mengenal bunyi suku kata PA–RI dan LA–UT bersama ilustrasi Pari Manta.",
    parentTip:
      "Bacakan bunyi suku katanya perlahan sebelum anak menebalkan huruf besar.",
    promptItems: [
      "Ucapkan bersama: PA lalu RI, kemudian tebalkan tulisannya.",
      "Ucapkan bersama: LA lalu UT, lalu warnai Pari Manta di bawah.",
    ],
  },
];

function buildCategoryArtworkSvg(sheet: ActivitySheetItem): string {
  if (sheet.category === "Berhitung") {
    return `
  <g transform="translate(80, 250)">
    <g transform="translate(95, 130)" fill="none" stroke="#0E2F44" stroke-width="4"><ellipse cx="0" cy="0" rx="48" ry="30" /><path d="M-48 0 L-78 -22 L-78 22 Z" /><circle cx="24" cy="-8" r="4" fill="#0E2F44" /><text x="-6" y="64" font-family="Nunito, Arial, sans-serif" font-size="22" font-weight="800" fill="#0E2F44" stroke="none">1</text></g>
    <g transform="translate(275, 130)" fill="none" stroke="#0E2F44" stroke-width="4"><ellipse cx="0" cy="0" rx="48" ry="30" /><path d="M-48 0 L-78 -22 L-78 22 Z" /><circle cx="24" cy="-8" r="4" fill="#0E2F44" /><text x="-6" y="64" font-family="Nunito, Arial, sans-serif" font-size="22" font-weight="800" fill="#0E2F44" stroke="none">2</text></g>
    <g transform="translate(455, 130)" fill="none" stroke="#0E2F44" stroke-width="4"><ellipse cx="0" cy="0" rx="48" ry="30" /><path d="M-48 0 L-78 -22 L-78 22 Z" /><circle cx="24" cy="-8" r="4" fill="#0E2F44" /><text x="-6" y="64" font-family="Nunito, Arial, sans-serif" font-size="22" font-weight="800" fill="#0E2F44" stroke="none">3</text></g>
  </g>`;
  }
  if (sheet.category === "Menggaris") {
    return `
  <g transform="translate(88, 250)" fill="none" stroke="#0E2F44" stroke-width="4" stroke-linecap="round">
    <circle cx="70" cy="110" r="34" />
    <circle cx="59" cy="104" r="4" fill="#0E2F44" /><circle cx="81" cy="104" r="4" fill="#0E2F44" />
    <path d="M140 85 Q240 35 340 85 T520 85" stroke-dasharray="10 10" />
    <path d="M140 175 Q240 125 340 175 T520 175" stroke-dasharray="10 10" />
    <circle cx="555" cy="85" r="22" /><circle cx="555" cy="175" r="22" />
  </g>`;
  }
  if (sheet.category === "Suku Kata") {
    return `
  <g transform="translate(104, 260)" fill="none" stroke="#0E2F44" stroke-width="3">
    <rect x="0" y="0" width="110" height="86" rx="16" /><text x="55" y="58" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="38" font-weight="800" stroke-dasharray="4 3">PA</text>
    <rect x="145" y="0" width="110" height="86" rx="16" /><text x="200" y="58" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="38" font-weight="800" stroke-dasharray="4 3">RI</text>
    <rect x="320" y="0" width="110" height="86" rx="16" /><text x="375" y="58" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="38" font-weight="800" stroke-dasharray="4 3">LA</text>
    <rect x="465" y="0" width="110" height="86" rx="16" /><text x="520" y="58" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-size="38" font-weight="800" stroke-dasharray="4 3">UT</text>
    <path d="M170 185 C220 135 360 135 410 185 C360 212 320 218 290 222 C260 218 220 212 170 185 Z" stroke-width="4" />
  </g>`;
  }
  return `
  <!-- Cute Dugong / Sea Creature Outline for Coloring -->
  <g transform="translate(215, 250)" fill="none" stroke="#0E2F44" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M40 130 C48 65 115 35 185 45 C242 52 280 90 280 132 C280 176 238 206 175 208 C110 210 34 176 40 130 Z" />
    <path d="M42 132 C16 118 0 92 -8 106 C-14 120 6 138 20 146 C4 158 -10 174 2 184 C16 192 36 166 50 152 Z" />
    <ellipse cx="255" cy="138" rx="30" ry="22" fill="#FFFFFF" />
    <circle cx="222" cy="100" r="8" fill="#0E2F44" />
    <path d="M240 148 C248 156 264 156 272 148" />
    <path d="M174 52 C192 92 204 142 188 186" stroke-dasharray="8 6" />
    <ellipse cx="212" cy="176" rx="28" ry="15" transform="rotate(24 212 176)" fill="#FFFFFF" />
    <circle cx="320" cy="70" r="24" />
    <circle cx="358" cy="36" r="16" />
    <circle cx="300" cy="24" r="12" />
  </g>`;
}

export function buildPrintableSheetSvg(sheet: ActivitySheetItem): string {
  const safeTitle = sheet.title.replace(/&/g, "&amp;");
  const safeLevel = sheet.levelLabel.replace(/&/g, "&amp;");
  const safeTip = sheet.parentTip.replace(/&/g, "&amp;");
  const prompts = sheet.promptItems
    .map(
      (line, idx) =>
        `<text x="72" y="${620 + idx * 34}" font-family="Nunito, Arial, sans-serif" font-size="18" font-weight="700" fill="#0E2F44">${idx + 1}. ${line.replace(/&/g, "&amp;")}</text>`
    )
    .join("\n  ");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123" viewBox="0 0 794 1123">
  <rect width="794" height="1123" fill="#FFFFFF" />
  <rect x="32" y="32" width="730" height="1059" rx="24" fill="none" stroke="#0E2F44" stroke-width="4" />
  <text x="64" y="88" font-family="Nunito, Arial, sans-serif" font-size="18" font-weight="800" fill="#0E7C9B">SELAMRIA · LEMBAR AKTIVITAS CETAK (${sheet.category.toUpperCase()})</text>
  <text x="64" y="132" font-family="Nunito, Arial, sans-serif" font-size="30" font-weight="800" fill="#0E2F44">${safeTitle}</text>
  <text x="64" y="166" font-family="Nunito, Arial, sans-serif" font-size="16" font-weight="700" fill="#4A6B80">${safeLevel} · Tanpa skor &amp; tanpa data pribadi anak</text>
  <line x1="64" y1="190" x2="730" y2="190" stroke="#C6DEEB" stroke-width="3" />

  <!-- Large Black-and-White Coloring Artwork (Original SelamRia Line Art) -->
  <rect x="64" y="216" width="666" height="330" rx="22" fill="#FFFFFF" stroke="#0E2F44" stroke-width="3" stroke-dasharray="10 8" />
  ${buildCategoryArtworkSvg(sheet)}

  <text x="72" y="582" font-family="Nunito, Arial, sans-serif" font-size="20" font-weight="800" fill="#0E7C9B">Ajak anak mencoba langkah santai ini:</text>
  ${prompts}

  <rect x="64" y="760" width="666" height="110" rx="18" fill="#F2F8FB" stroke="#C6DEEB" stroke-width="2" />
  <text x="88" y="800" font-family="Nunito, Arial, sans-serif" font-size="16" font-weight="800" fill="#0E2F44">Tips Hangat untuk Orang Tua:</text>
  <text x="88" y="832" font-family="Nunito, Arial, sans-serif" font-size="15" font-weight="700" fill="#4A6B80">${safeTip}</text>

  <text x="64" y="1055" font-family="Nunito, Arial, sans-serif" font-size="14" font-weight="700" fill="#4A6B80">SelamRia · Belajar Laut Bersama Duma (selamria.com) · Karya Orisinal Berbahasa Indonesia</text>
</svg>`;
}
