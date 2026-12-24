import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export interface UtakAtikToyItem {
  id: string;
  label: string;
  kind: SeaAnimalKind;
  colorTag: string;
  sizeScale: number;
  pitchOffset: number;
  voiceReaction: string;
  initialZoneId: "tray" | "zone-a" | "zone-b";
}

export interface UtakAtikZone {
  id: "zone-a" | "zone-b";
  title: string;
  hint: string;
  bgGradient: string;
  borderColor: string;
}

export interface UtakAtikConfig {
  introNarration: string;
  shortPrompt: string;
  zones: [UtakAtikZone, UtakAtikZone];
  items: UtakAtikToyItem[];
}

interface SandboxSpec {
  introNarration: string;
  shortPrompt: string;
  zoneA: [string, string, string, string]; // [title, hint, bgGradient, borderColor]
  zoneB: [string, string, string, string];
  items: Array<{
    label: string;
    kind: SeaAnimalKind;
    tag: string;
    scale: number;
    voice: string;
  }>;
}

const G_WARM = "linear-gradient(180deg, #FFFDF4 0%, #FDE7C6 100%)";
const G_MINT = "linear-gradient(180deg, #F5FDFB 0%, #D4F5EA 100%)";
const G_BLUE = "linear-gradient(180deg, #F3FAFF 0%, #D5EEFC 100%)";
const G_LILAC = "linear-gradient(180deg, #FAF6FF 0%, #E7D5FA 100%)";
const G_CORAL = "linear-gradient(180deg, #FFF8F6 0%, #FFE0D8 100%)";
const G_GOLD = "linear-gradient(180deg, #FFFDF4 0%, #FFF0C4 100%)";

const SANDBOX_SPECS: Record<string, SandboxSpec> = {
  // === PAUD (9 bab unik) ===
  "paud-penyu-warna": {
    introNarration: "Selamat datang di Peti Mainan Penyu Nori! Sentuh dan kelompokkan teman laut warna-warni ke taman karang atau laguna lamun sesukamu!",
    shortPrompt: "Pindahkan hewan laut warna cerah ke taman karang atau laguna lamun — semua boleh!",
    zoneA: ["Taman Karang Hangat", "Untuk warna kuning & koral cerah", G_WARM, "#F2A03D"],
    zoneB: ["Laguna Rumput Lamun", "Untuk warna hijau & biru tenang", G_MINT, "#2C9B78"],
    items: [
      { label: "Penyu Hijau Nori", kind: "penyu", tag: "Hijau Lamun", scale: 1, voice: "Halo! Aku Penyu Nori hijau." },
      { label: "Bintang Oranye", kind: "bintang-laut", tag: "Oranye Cerah", scale: 0.92, voice: "Kilau! Aku Bintang Laut oranye." },
      { label: "Ikan Badut Koral", kind: "ikan-badut", tag: "Koral Garis", scale: 0.95, voice: "Blub! Aku Ikan Badut koral." },
      { label: "Kuda Laut Kuning", kind: "kuda-laut", tag: "Kuning Emas", scale: 0.9, voice: "Aku Kuda Laut kuning cerah!" },
      { label: "Ubur-Ubur Ungu", kind: "ubur-ubur", tag: "Ungu Lembut", scale: 0.94, voice: "Wussh! Aku Ubur-Ubur ungu." },
    ],
  },
  "paud-ikan-hitung": {
    introNarration: "Peti mainan Ikan Badut Mimo terbuka! Coba hitung pelan sambil memindahkan teman ikan ke anemon kanan atau kiri.",
    shortPrompt: "Sentuh ikan untuk menghitung pelan, lalu pindahkan ke anemon pilihanmu!",
    zoneA: ["Anemon Koral Hangat", "Kumpulkan 1 sampai 3 ikan di sini", G_CORAL, "#E66D4B"],
    zoneB: ["Karang Pelindung", "Atau istirahatkan ikan lainnya di sini", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Ikan Badut Satu", kind: "ikan-badut", tag: "Nomor 1", scale: 1, voice: "Satu! Aku Ikan Mimo." },
      { label: "Ikan Badut Dua", kind: "ikan-badut", tag: "Nomor 2", scale: 0.96, voice: "Dua! Teman anemon hadir." },
      { label: "Ikan Badut Tiga", kind: "ikan-badut", tag: "Nomor 3", scale: 0.92, voice: "Tiga! Kami berenang pelan." },
      { label: "Lumba Kecil", kind: "lumba-kecil", tag: "Penjaga", scale: 1.05, voice: "Empat! Lumba ikut menemani!" },
    ],
  },
  "paud-bintang-bentuk": {
    introNarration: "Pasir putih Bintang Laut Binar penuh bentuk lucu! Ayo sentuh bentuk bulat, lonjong, dan sudut bintang di bawah ini.",
    shortPrompt: "Kelompokkan benda bersudut bintang dan bentuk bulat sesukamu!",
    zoneA: ["Pasir Bintang Bersudut", "Teman dengan sudut atau capit", G_GOLD, "#D88224"],
    zoneB: ["Kolam Bentuk Bulat", "Teman berbentuk bundar dan lengkung", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Bintang Sudut Lima", kind: "bintang-laut", tag: "Bintang", scale: 1.02, voice: "Aku punya lima sudut bintang!" },
      { label: "Mutiara Bundar", kind: "kerang-mutiara", tag: "Bulat", scale: 0.94, voice: "Aku menyimpan mutiara bulat!" },
      { label: "Ikan Buntal Bundar", kind: "ikan-buntal", tag: "Bundar", scale: 0.98, voice: "Puff! Tubuhku bulat sekali!" },
      { label: "Nautilus Spiral", kind: "nautilus", tag: "Lingkar", scale: 0.96, voice: "Cangkangku melingkar spiral!" },
    ],
  },
  "paud-kuda-laut-suara": {
    introNarration: "Rumpun rumput laut Kiki dipenuhi bunyi ramah! Ketuk setiap hewan untuk mendengar nada suara yang berbeda-beda.",
    shortPrompt: "Sentuh mainan untuk mendengar bunyi musik lembutnya, lalu atur panggungmu!",
    zoneA: ["Panggung Nada Pelan", "Bunyi rendah yang menenangkan", G_MINT, "#2C9B78"],
    zoneB: ["Panggung Nada Ceria", "Bunyi gelembung yang riang", G_WARM, "#E58B35"],
    items: [
      { label: "Kuda Laut Kiki", kind: "kuda-laut", tag: "Tik-Tik", scale: 0.95, voice: "Tik-tik! Suaraku lembut!" },
      { label: "Lumba Siul", kind: "lumba-kecil", tag: "Siiu-Siiu", scale: 1.06, voice: "Siiu! Suara lumba menyapa!" },
      { label: "Kerang Klik", kind: "kerang-mutiara", tag: "Klik-Klak", scale: 0.92, voice: "Klik! Kerang membuka cangkang!" },
      { label: "Ubur Gema", kind: "ubur-ubur", tag: "Wussh", scale: 0.96, voice: "Wussh! Gerak air beriak!" },
    ],
  },
  "paud-kepiting-kiri-kanan": {
    introNarration: "Koko suka melangkah ke kiri dan ke kanan di batu pantai! Pindahkan teman-teman pantai ke sisi kiri atau sisi kanan.",
    shortPrompt: "Arahkan teman laut ke Batu Kiri atau Kolam Kanan sesuka hatimu!",
    zoneA: ["Batu Pantai Sebelah Kiri", "Area bermain sisi kiri", G_CORAL, "#D65B46"],
    zoneB: ["Kolam Hangat Sebelah Kanan", "Area berendam sisi kanan", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Kepiting Koko", kind: "kepiting", tag: "Ke Kiri", scale: 0.98, voice: "Tap-tap! Aku jalan ke samping!" },
      { label: "Bintang Pantai", kind: "bintang-laut", tag: "Santai", scale: 0.92, voice: "Aku berjemur di kiri atau kanan!" },
      { label: "Lobster Mungil", kind: "lobster", tag: "Ke Kanan", scale: 1.02, voice: "Capitku siap menyapa kanan!" },
      { label: "Penyu Pantai", kind: "penyu", tag: "Menuju Air", scale: 1.04, voice: "Ayo berenang ke kolam kanan!" },
    ],
  },
  "paud-ubur-pelan": {
    introNarration: "Di arus tenang, Ubur-Ubur Lala menari pelan sekali. Pindahkan teman laut yang geraknya santai ke zona atas atau bawah!",
    shortPrompt: "Atur tarian arus pelan di permukaan terang atau arus dalam yang sejuk.",
    zoneA: ["Puncak Arus Terang", "Menari dekat sinar matahari", G_LILAC, "#9D65C9"],
    zoneB: ["Bantal Arus Tenang", "Beristirahat di arus lembut", G_BLUE, "#2673A8"],
    items: [
      { label: "Ubur-Ubur Lala", kind: "ubur-ubur", tag: "Pelan", scale: 1, voice: "Mekar dan menguncup pelan…" },
      { label: "Belut Pita", kind: "belut-pita", tag: "Mengalun", scale: 0.96, voice: "Tubuhku melambai seperti pita!" },
      { label: "Pari Melayang", kind: "pari-manta", tag: "Tenang", scale: 1.08, voice: "Sayapku meluncur tanpa tergesa." },
      { label: "Kuda Laut Santai", kind: "kuda-laut", tag: "Diam", scale: 0.9, voice: "Aku berayun tenang di rumput!" },
    ],
  },
  "paud-dugong-lamun": {
    introNarration: "Padang lamun hijau Dugong Didi segar sekali! Ayo kumpulkan pemakan lamun dan sahabat rumput laut di dua sisi padang.",
    shortPrompt: "Taruh sahabat padang lamun di sebelah timur atau barat sesuai keinginanmu!",
    zoneA: ["Padang Lamun Timur", "Rumput lamun muda yang lembut", G_MINT, "#2C9B78"],
    zoneB: ["Tepian Pasir Jernih", "Tempat istirahat setelah makan", G_WARM, "#F2A03D"],
    items: [
      { label: "Dugong Didi", kind: "dugong", tag: "Pemakan Lamun", scale: 1.08, voice: "Nyam! Daun lamun segar sekali!" },
      { label: "Penyu Muda", kind: "penyu", tag: "Suka Lamun", scale: 0.98, voice: "Aku juga suka makan lamun!" },
      { label: "Ikan Kupu-Kupu", kind: "ikan-kupukupu", tag: "Menemani", scale: 0.92, voice: "Aku menemani Didi berenang!" },
      { label: "Nautilus Mini", kind: "nautilus", tag: "Penjaga Pasir", scale: 0.9, voice: "Halo dari tepi pasir jernih!" },
    ],
  },
  "paud-belut-gua": {
    introNarration: "Selamat datang di Gua Cahaya Belut Pita! Sentuh benda gua panjang atau pendek untuk menghias pintu gua hangat.",
    shortPrompt: "Pisahkan penghuni gua yang panjang lentur dan teman gua yang mungil!",
    zoneA: ["Lorong Gua Berkilau", "Untuk yang panjang dan melingkar", G_BLUE, "#2B9FD9"],
    zoneB: ["Rak Kristal Hangat", "Untuk penghuni mungil bercangkang", G_GOLD, "#E59822"],
    items: [
      { label: "Belut Pita Pita", kind: "belut-pita", tag: "Panjang", scale: 1.02, voice: "Wussh! Tubuhku panjang seperti pita!" },
      { label: "Gurita Mungil", kind: "gurita", tag: "Lentur", scale: 0.95, voice: "Lenganku juga lentur sekali!" },
      { label: "Kerang Kristal", kind: "kerang-mutiara", tag: "Pendek", scale: 0.9, voice: "Aku duduk rapi di rak kristal!" },
      { label: "Kepiting Gua", kind: "kepiting", tag: "Mungil", scale: 0.88, voice: "Capit mungilku menyapa hangat!" },
    ],
  },
  "paud-kupukupu-kapal": {
    introNarration: "Perahu kayu tua penuh warna! Bantu Ikan Kupu-Kupu Kiki menempatkan teman-teman di geladak atau di jendela kapal.",
    shortPrompt: "Susun ikan berpasangan di geladak atas atau ruang perahu bawah.",
    zoneA: ["Geladak Perahu Cerah", "Tempat bermain di atas kayu", G_GOLD, "#E0911F"],
    zoneB: ["Jendela Perahu Bawah", "Tempat mengintip karang baru", G_MINT, "#2BA699"],
    items: [
      { label: "Ikan Kupu-Kupu", kind: "ikan-kupukupu", tag: "Kuning Garis", scale: 0.98, voice: "Kuning cerah seperti mentari!" },
      { label: "Ikan Kupu-Kupu 2", kind: "ikan-kupukupu", tag: "Pasangan", scale: 0.94, voice: "Kami berdua berenang kompak!" },
      { label: "Anjing Laut Muda", kind: "anjing-laut", tag: "Penjelajah", scale: 1.06, voice: "Arf! Perahu kayu ini ramah sekali!" },
      { label: "Bintang Geladak", kind: "bintang-laut", tag: "Hiasan", scale: 0.9, voice: "Aku menempel rapi di kayu kapal!" },
    ],
  },

  // === TK A (9 bab unik) ===
  "tka-gurita-urut": {
    introNarration: "Gurita Guri menyusun mainan berdasarkan ukuran besar dan kecil! Ayo bantu Guri menaruh benda kecil dan besar di dua teras karang.",
    shortPrompt: "Pindahkan yang kecil ke Batu Mungil atau yang besar ke Teras Karang Luas!",
    zoneA: ["Batu Karang Mungil", "Untuk teman laut berukuran kecil", G_LILAC, "#9D65C9"],
    zoneB: ["Teras Karang Luas", "Untuk teman laut berukuran besar", G_WARM, "#F2A03D"],
    items: [
      { label: "Gurita Besar", kind: "gurita", tag: "Besar", scale: 1.14, voice: "Aku Gurita besar dengan delapan lengan!" },
      { label: "Kerang Sedang", kind: "kerang-mutiara", tag: "Sedang", scale: 0.96, voice: "Ukuranku sedang dan berkilau!" },
      { label: "Kuda Laut Mungil", kind: "kuda-laut", tag: "Kecil", scale: 0.8, voice: "Aku Kuda Laut mungil!" },
      { label: "Lobster Karang", kind: "lobster", tag: "Besar", scale: 1.08, voice: "Halo! Capitku besar dan kuat!" },
    ],
  },
  "tka-kerang-besar-kecil": {
    introNarration: "Teras Mutiara Muti punya dua kotak ukuran! Kelompokkan teman berkulit cangkang dan teman perenang cepat di sini.",
    shortPrompt: "Bandingkan ukuran tiap mainan lalu susun di Kotak Kecil atau Kotak Jumbo.",
    zoneA: ["Kotak Ukuran Kecil", "Untuk benda dan teman mungil", G_CORAL, "#E56B8B"],
    zoneB: ["Kotak Ukuran Jumbo", "Untuk benda dan teman lebih besar", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Mutiara Mungil", kind: "kerang-mutiara", tag: "Kecil", scale: 0.82, voice: "Mutiara mungil berkilau!" },
      { label: "Kerang Raksasa", kind: "kerang-mutiara", tag: "Jumbo", scale: 1.16, voice: "Aku kerang tua ukuran jumbo!" },
      { label: "Ikan Kupu Mungil", kind: "ikan-kupukupu", tag: "Kecil", scale: 0.85, voice: "Tubuhku ramping dan kecil!" },
      { label: "Dugong Jumbo", kind: "dugong", tag: "Besar", scale: 1.14, voice: "Aku Dugong besar yang ramah!" },
    ],
  },
  "tka-buntal-pola": {
    introNarration: "Boni menyusun pola selang-seling di Taman Kipas Laut! Ayo atur dua barisan pola bebas sesuai ritmemu.",
    shortPrompt: "Taruh teman laut selang-seling di Baris Pola 1 dan Baris Pola 2.",
    zoneA: ["Baris Pola Kipas A", "Pola selang-seling pertama", G_GOLD, "#D69A22"],
    zoneB: ["Baris Pola Kipas B", "Pola selang-seling kedua", G_LILAC, "#9D65C9"],
    items: [
      { label: "Buntal Kuning", kind: "ikan-buntal", tag: "Pola A", scale: 1, voice: "Puff kuning! Bagian pola A!" },
      { label: "Ubur Ungu", kind: "ubur-ubur", tag: "Pola B", scale: 0.96, voice: "Bloop ungu! Bagian pola B!" },
      { label: "Bintang Emas", kind: "bintang-laut", tag: "Pola A", scale: 0.94, voice: "Kilau emas! Melanjutkan pola!" },
      { label: "Nautilus Oranye", kind: "nautilus", tag: "Pola B", scale: 0.94, voice: "Spiral rapi menutup pola!" },
    ],
  },
  "tka-kuda-pasang": {
    introNarration: "Kuda Laut Kana mengajak teman terumbu pelangi mencari pasangannya! Susun dua pasangan serasi di dua sisi terumbu.",
    shortPrompt: "Pasangkan teman laut yang serasi di Terumbu Pelangi Kiri dan Kanan.",
    zoneA: ["Terumbu Pelangi Utara", "Pasangan sahabat pertama", G_WARM, "#E58B35"],
    zoneB: ["Terumbu Pelangi Selatan", "Pasangan sahabat kedua", G_MINT, "#2BA699"],
    items: [
      { label: "Kuda Laut Emas", kind: "kuda-laut", tag: "Pasang Emas", scale: 0.95, voice: "Aku mencari pasangan pita emas!" },
      { label: "Ikan Badut Garis", kind: "ikan-badut", tag: "Pasang Garis", scale: 0.95, voice: "Belangku punya teman kembar!" },
      { label: "Ikan Kupu Pasang", kind: "ikan-kupukupu", tag: "Pasang Kuning", scale: 0.95, voice: "Kami berpasangan serasi!" },
      { label: "Belut Pita Pasang", kind: "belut-pita", tag: "Pasang Biru", scale: 0.98, voice: "Warna biru-kuningku serasi!" },
    ],
  },
  "tka-lobster-kelompok": {
    introNarration: "Lobster Lobi menyiapkan dua meja piknik! Kelompokkan yang bercapit atau bercangkang dengan yang bersirip halus.",
    shortPrompt: "Pisahkan kelompok bercapit-cangkang dan kelompok bersirip sesukamu!",
    zoneA: ["Meja Bercapit & Cangkang", "Lobster, kepiting, kerang, nautilus", G_CORAL, "#D9513E"],
    zoneB: ["Meja Bersirip & Sirip Halus", "Ikan dan perenang halus lainnya", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Lobster Lobi", kind: "lobster", tag: "Bercapit", scale: 1.05, voice: "Klik-klak! Aku bertubuh cangkang keras!" },
      { label: "Kepiting Merah", kind: "kepiting", tag: "Bercapit", scale: 0.94, voice: "Capitku juga dua!" },
      { label: "Pari Bersayap", kind: "pari-manta", tag: "Bersirip", scale: 1.08, voice: "Sayapku lebar seperti selimut halus!" },
      { label: "Lumba Lincah", kind: "lumba-kecil", tag: "Bersirip", scale: 1.02, voice: "Siripku kuat berenang!" },
    ],
  },
  "tka-penyu-jejak": {
    introNarration: "Penyu Riko memandu rombongan melewati gerbang karang! Susun pos jalur berangkat dan jalur pulang dengan rapi.",
    shortPrompt: "Kelompokkan teman laut di Jalur Berangkat atau Jalur Pulang!",
    zoneA: ["Gerbang Arus Berangkat", "Menuju terumbu taman timur", G_MINT, "#2BA699"],
    zoneB: ["Gerbang Arus Pulang", "Kembali ke laguna hangat", G_BLUE, "#2673A8"],
    items: [
      { label: "Penyu Riko", kind: "penyu", tag: "Pemandu", scale: 1.04, voice: "Ikuti jejak gelembungku ya!" },
      { label: "Hiu Paus Muda", kind: "hiu-paus", tag: "Pengawal", scale: 1.14, voice: "Aku mengawal dari belakang dengan tenang!" },
      { label: "Ikan Badut Kecil", kind: "ikan-badut", tag: "Anggota 1", scale: 0.88, voice: "Kami ikut barisan rapi!" },
      { label: "Kuda Laut Muda", kind: "kuda-laut", tag: "Anggota 2", scale: 0.88, voice: "Jalur arusnya jernih sekali!" },
    ],
  },
  "tka-anjing-laut-rumput": {
    introNarration: "Ladang rumput laut Anjing Laut Sisi tinggi menjulang! Coba kelompokkan perenang tinggi atas dan penjaga dasar ladang.",
    shortPrompt: "Pindahkan teman laut ke Puncak Rumput Tinggi atau Dasar Ladang!",
    zoneA: ["Puncak Rumput Tinggi", "Area cahaya di ujung batang", G_BLUE, "#5C7C99"],
    zoneB: ["Dasar Ladang Tenang", "Tempat berlindung dekat akar", G_MINT, "#2C9B78"],
    items: [
      { label: "Anjing Laut Sisi", kind: "anjing-laut", tag: "Atas", scale: 1.06, voice: "Arf! Aku melompat sampai puncak rumput!" },
      { label: "Belut Pita Hijau", kind: "belut-pita", tag: "Menjalar", scale: 0.96, voice: "Aku bersembunyi di celah akar!" },
      { label: "Kuda Laut Ladang", kind: "kuda-laut", tag: "Tengah", scale: 0.9, voice: "Batang rumput tempat peganganku!" },
      { label: "Bintang Dasar", kind: "bintang-laut", tag: "Dasar", scale: 0.94, voice: "Aku menjaga dasar ladang!" },
    ],
  },
  "tka-nautilus-kolam": {
    introNarration: "Kolam air hangat Nautilus Noli berbuih lembut! Kelompokkan penghuni kolam hangat dan tamu dari arus sejuk.",
    shortPrompt: "Atur teman yang menikmati kolam hangat dan yang beristirahat di tepi batu.",
    zoneA: ["Kolam Buih Hangat", "Air hangat menenangkan", G_CORAL, "#DF7A57"],
    zoneB: ["Tepian Arus Sejuk", "Batu karang berangin air", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Nautilus Noli", kind: "nautilus", tag: "Spiral Hangat", scale: 1, voice: "Hangatnya kolam gelembung ini!" },
      { label: "Ubur Bercahaya", kind: "ubur-ubur", tag: "Buih Hangat", scale: 0.96, voice: "Gelembung membuatku menari!" },
      { label: "Kerang Hangat", kind: "kerang-mutiara", tag: "Tepi Batu", scale: 0.94, voice: "Aku bersantai di tepi batu!" },
      { label: "Dugong Santai", kind: "dugong", tag: "Arus Sejuk", scale: 1.08, voice: "Segarnya arus di tepian!" },
    ],
  },
  "tka-kupukupu-terumbu": {
    introNarration: "Jembatan karang Tara ramai sekali! Bantu mengatur teman yang menyeberang ke sisi kiri dan ke sisi kanan jembatan.",
    shortPrompt: "Pindahkan rombongan penyeberang ke Karang Barat atau Karang Timur.",
    zoneA: ["Ujung Karang Barat", "Menuju taman bunga karang", G_GOLD, "#D48B16"],
    zoneB: ["Ujung Karang Timur", "Menuju teras mutiara", G_LILAC, "#9D65C9"],
    items: [
      { label: "Ikan Kupu Tara", kind: "ikan-kupukupu", tag: "Penjaga", scale: 0.98, voice: "Silakan lewat pelan-pelan!" },
      { label: "Penyu Seberang", kind: "penyu", tag: "Menuju Timur", scale: 1.04, voice: "Terima kasih sudah memberi jalan!" },
      { label: "Kepiting Penyeberang", kind: "kepiting", tag: "Menuju Barat", scale: 0.92, voice: "Tap-tap menyeberang jembatan!" },
      { label: "Ikan Badut Rombongan", kind: "ikan-badut", tag: "Kompak", scale: 0.94, voice: "Kami menyeberang bersama!" },
    ],
  },

  // === TK B (9 bab unik) ===
  "tkb-pari-suku-kata": {
    introNarration: "Yuk main suku kata bebas bersama Pari Manta Maya! Sentuh kartu lautnya untuk mendengar bunyi suku kata dan pindahkan sesukamu.",
    shortPrompt: "Sentuh teman laut untuk mendengar bunyinya, lalu pindahkan ke gua cahaya atau arus biru!",
    zoneA: ["Gua Cahaya Biru", "Bunyi suku kata awalan pa, la, bi", G_BLUE, "#2673A8"],
    zoneB: ["Arus Laut Dalam", "Bunyi suku kata teman laut lainnya", G_LILAC, "#8A56C2"],
    items: [
      { label: "Pa-ri Man-ta", kind: "pari-manta", tag: "Pa - ri", scale: 1.08, voice: "Pa-ri! Pari Manta meluncur tenang." },
      { label: "U-bur Ca-ha-ya", kind: "ubur-ubur", tag: "U - bur", scale: 0.96, voice: "U-bur! Ubur-ubur menyala lembut." },
      { label: "Ke-rang Mu-ti-a-ra", kind: "kerang-mutiara", tag: "Ke - rang", scale: 0.95, voice: "Ke-rang! Kerang menyimpan mutiara." },
      { label: "Lob-ster La-ut", kind: "lobster", tag: "Lob - ster", scale: 1, voice: "Lob-ster! Lobster menjaga taman batu." },
    ],
  },
  "tkb-gurita-ambil": {
    introNarration: "Gurita Biru Bima menyiapkan wadah mutiara di sebelah Kapal Selam Kunyit! Coba ambil dan pisahkan jumlah benda ke dua keranjang.",
    shortPrompt: "Kelompokkan mutiara dan penjaganya di Kapal Selam atau Teras Biru!",
    zoneA: ["Dek Kapal Selam", "Wadah mutiara jumlah ganjil", G_LILAC, "#8E55C4"],
    zoneB: ["Teras Batu Biru", "Wadah mutiara jumlah genap", G_BLUE, "#0E7C9B"],
    items: [
      { label: "Gurita Bima", kind: "gurita", tag: "Penghitung", scale: 1.08, voice: "Mari kita hitung tepat jumlahnya!" },
      { label: "Mutiara Satu", kind: "kerang-mutiara", tag: "1 Butir", scale: 0.92, voice: "Satu mutiara jernih!" },
      { label: "Mutiara Dua", kind: "kerang-mutiara", tag: "2 Butir", scale: 0.92, voice: "Dua mutiara berkilau!" },
      { label: "Mutiara Tiga", kind: "kerang-mutiara", tag: "3 Butir", scale: 0.92, voice: "Tiga mutiara siap dikirim!" },
    ],
  },
  "tkb-ubur-lampu": {
    introNarration: "Taman Lentera Ubur-Ubur Caca berpendar terang! Atur lentera hidup ke pos jaga utara dan selatan serta dengar suku katanya.",
    shortPrompt: "Bagikan lentera bercahaya dan kartu kata ke Pos Utara atau Pos Selatan.",
    zoneA: ["Pos Jaga Utara", "Lentera cahaya & kata LAM-PU", G_LILAC, "#6B5CE7"],
    zoneB: ["Pos Jaga Selatan", "Lentera cahaya & kata CA-HA-YA", G_BLUE, "#2673A8"],
    items: [
      { label: "Lentera Caca (LAM-PU)", kind: "ubur-ubur", tag: "Lam - pu", scale: 1, voice: "Lam-pu! Terang benderang!" },
      { label: "Nautilus Pendar (CA-HA-YA)", kind: "nautilus", tag: "Ca - ha", scale: 0.96, voice: "Ca-ha-ya! Memandu jalur biru!" },
      { label: "Belut Kilau (SI-NAR)", kind: "belut-pita", tag: "Si - nar", scale: 0.98, voice: "Si-nar! Menyala lembut!" },
      { label: "Bintang Malam (BIN-TANG)", kind: "bintang-laut", tag: "Bin - tang", scale: 0.94, voice: "Bin-tang! Berkelip ramah!" },
    ],
  },
  "tkb-lobster-kata": {
    introNarration: "Lobster Leo menemukan batu prasasti suku kata! Sentuh batu karang untuk mendengar suku katanya lalu kelompokkan di taman batu.",
    shortPrompt: "Kumpulkan kartu 2 suku kata dan 3 suku kata di dua meja prasasti!",
    zoneA: ["Meja 2 Suku Kata", "Contoh: BA-TU, LA-UT, GU-A", G_CORAL, "#D64D3E"],
    zoneB: ["Meja 3 Suku Kata", "Contoh: TE-RUM-BU, PE-LA-NGI", G_BLUE, "#0E7C9B"],
    items: [
      { label: "BA-TU Karang", kind: "lobster", tag: "2 Suku Kata", scale: 1.04, voice: "Ba-tu! Dua ketukan bunyi!" },
      { label: "KA-RANG Biru", kind: "kerang-mutiara", tag: "2 Suku Kata", scale: 0.94, voice: "Ka-rang! Dua suku kata!" },
      { label: "TE-RUM-BU Indah", kind: "ikan-kupukupu", tag: "3 Suku Kata", scale: 0.95, voice: "Te-rum-bu! Tiga ketukan bunyi!" },
      { label: "PE-LA-NGI Laut", kind: "pari-manta", tag: "3 Suku Kata", scale: 1.06, voice: "Pe-la-ngi! Tiga suku kata!" },
    ],
  },
  "tkb-buntal-bekal": {
    introNarration: "Ikan Buntal Bagas mengepak ransel ekspedisi di dermaga! Pindahkan bekal makanan dan perlengkapan selam ke dua kotak logistik.",
    shortPrompt: "Pisahkan kotak bekal makanan sehat dan kotak alat penunjuk arah!",
    zoneA: ["Kotak Bekal Ekspedisi", "Lamun, buah karang & air jernih", G_GOLD, "#D9921E"],
    zoneB: ["Kotak Peta & Alat Selam", "Kompas kerang, lentera & catatan", G_MINT, "#2C9B78"],
    items: [
      { label: "Bagas Pembawa Bekal", kind: "ikan-buntal", tag: "BE-KAL", scale: 1.02, voice: "Be-kal! Ranselku sudah rapi!" },
      { label: "Dugong Penjaga Lamun", kind: "dugong", tag: "LA-MUN", scale: 1.08, voice: "La-mun! Bekal sehat untuk tim!" },
      { label: "Anjing Laut Kompas", kind: "anjing-laut", tag: "KOM-PAS", scale: 1.02, voice: "Kom-pas! Arah ekspedisi jelas!" },
      { label: "Gurita Peta", kind: "gurita", tag: "PE-TA", scale: 1, voice: "Pe-ta! Semua jalur tercatat!" },
    ],
  },
  "tkb-kerang-kisah": {
    introNarration: "Gua Berkilau Kerang Tua Tika menyimpan banyak cerita! Kelompokkan tokoh pembuka kisah dan tokoh penutup kisah sesukamu.",
    shortPrompt: "Susun tokoh cerita di Panggung Pembuka Kisah atau Penutup Kisah!",
    zoneA: ["Panggung Pembuka Kisah", "Kenalan tokoh awal cerita", G_CORAL, "#C95A7A"],
    zoneB: ["Panggung Penutup Kisah", "Pujian hangat & pelajaran baik", G_LILAC, "#8E55C4"],
    items: [
      { label: "Kerang Tua Tika", kind: "kerang-mutiara", tag: "KI-SAH", scale: 1.04, voice: "Ki-sah! Dengarkan cerita samudra!" },
      { label: "Nautilus Penulis", kind: "nautilus", tag: "BU-KU", scale: 0.96, voice: "Bu-ku! Semua kenangan tertulis!" },
      { label: "Pari Pembawa Kabar", kind: "pari-manta", tag: "KA-BAR", scale: 1.06, voice: "Ka-bar! Kabar baik untuk semua!" },
      { label: "Penyu Bijak", kind: "penyu", tag: "BI-JAK", scale: 1, voice: "Bi-jak! Belajar pelan tapi tekun!" },
    ],
  },
  "tkb-hiu-paus-palung": {
    introNarration: "Di Palung Dalam Bercahaya, Hiu Paus Hipo menyapa dengan lembut! Bantu atur kawanan plankton dan sahabat ikan kecil di palung biru.",
    shortPrompt: "Kumpulkan sahabat kecil di Sirip Kiri atau Sirip Kanan Hipo!",
    zoneA: ["Dekat Sirip Kiri Hipo", "Kawanan plankton cahaya 1", G_BLUE, "#246B96"],
    zoneB: ["Dekat Sirip Kanan Hipo", "Sahabat ikan kecil pelindung", G_LILAC, "#6B5CE7"],
    items: [
      { label: "Hiu Paus Hipo", kind: "hiu-paus", tag: "PA-LUNG", scale: 1.18, voice: "Pa-lung! Aku penjaga palung yang ramah!" },
      { label: "Ubur Bintang Malam", kind: "ubur-ubur", tag: "PLANK-TON", scale: 0.92, voice: "Plank-ton bercahaya berkilau!" },
      { label: "Ikan Badut Penjelajah", kind: "ikan-badut", tag: "TE-MAN", scale: 0.9, voice: "Berada dekat Hipo terasa aman!" },
      { label: "Nautilus Dalam", kind: "nautilus", tag: "DA-LAM", scale: 0.94, voice: "Da-lam! Air biru terasa tenang!" },
    ],
  },
  "tkb-lumba-kapal": {
    introNarration: "Lumba Kecil Lino menemukan bangkai kapal bersejarah! Bantu menempatkan penanda ruang kapal dan kartu kata di dua dek.",
    shortPrompt: "Pindahkan penjelajah ke Dek Haluan atau Dek Kemudi bangkai kapal!",
    zoneA: ["Dek Haluan Bersejarah", "Tempat membaca label KA-PAL & PE-TA", G_BLUE, "#2F7FA6"],
    zoneB: ["Dek Kemudi Karang", "Taman karang baru di buritan", G_WARM, "#E58B35"],
    items: [
      { label: "Lumba Lino", kind: "lumba-kecil", tag: "LUM-BA", scale: 1.06, voice: "Lum-ba! Ayo baca peta kapal!" },
      { label: "Ikan Kupu Museum", kind: "ikan-kupukupu", tag: "KA-PAL", scale: 0.94, voice: "Ka-pal! Terumbu tumbuh di sini!" },
      { label: "Anjing Laut Pelaut", kind: "anjing-laut", tag: "PE-TA", scale: 1.02, voice: "Pe-ta! Arah harta ilmu jelas!" },
      { label: "Belut Penjaga Jendela", kind: "belut-pita", tag: "JE-LA-JAH", scale: 0.96, voice: "Je-la-jah! Banyak cerita seru!" },
    ],
  },
  "tkb-nautilus-arus": {
    introNarration: "Selamat datang di bab penutup Terowongan Arus Hangat bersama Nautilus Nori! Susun tim penutup samudra di pintu masuk dan pintu keluar arus.",
    shortPrompt: "Kelompokkan pembawa pesan laut di Pintu Masuk Arus atau Pintu Keluar Arus!",
    zoneA: ["Pintu Masuk Terowongan", "Awal perjalanan arus hangat", G_CORAL, "#C96A47"],
    zoneB: ["Pintu Keluar Samudra Luas", "Merayakan 27 bab penjelajahan!", G_MINT, "#2C9B78"],
    items: [
      { label: "Nautilus Nori", kind: "nautilus", tag: "PE-SAN", scale: 1.02, voice: "Pe-san! Botol pesan siap dikirim!" },
      { label: "Hiu Paus Pelindung", kind: "hiu-paus", tag: "SA-MU-DRA", scale: 1.15, voice: "Sa-mu-dra! Kamu penyelam hebat!" },
      { label: "Pari Penunjuk Arah", kind: "pari-manta", tag: "A-RUS", scale: 1.08, voice: "A-rus! Meluncur lancar ke depan!" },
      { label: "Dugong Sahabat", kind: "dugong", tag: "BA-IK", scale: 1.05, voice: "Ba-ik! Terima kasih sudah belajar tenang!" },
    ],
  },
};

export function getUtakAtikConfigForChapter(
  chapter: MockChapter
): UtakAtikConfig {
  const spec = SANDBOX_SPECS[chapter.id];
  if (spec) {
    return {
      introNarration: spec.introNarration,
      shortPrompt: spec.shortPrompt,
      zones: [
        {
          id: "zone-a",
          title: spec.zoneA[0],
          hint: spec.zoneA[1],
          bgGradient: spec.zoneA[2],
          borderColor: spec.zoneA[3],
        },
        {
          id: "zone-b",
          title: spec.zoneB[0],
          hint: spec.zoneB[1],
          bgGradient: spec.zoneB[2],
          borderColor: spec.zoneB[3],
        },
      ],
      items: spec.items.map((item, idx) => ({
        id: `${chapter.id}-toy-${idx + 1}`,
        label: item.label,
        kind: item.kind,
        colorTag: item.tag,
        sizeScale: item.scale,
        pitchOffset: idx + 1,
        voiceReaction: item.voice,
        initialZoneId: "tray",
      })),
    };
  }

  return {
    introNarration: `Ini Peti Mainan Utak-atik untuk bab ${chapter.title}. Sentuh, geser, dan kelompokkan ${chapter.animalName} serta sahabat lautnya sesuka hatimu!`,
    shortPrompt: `Sentuh dan pindahkan ${chapter.animalName} serta teman-temannya ke area mana pun sesukamu.`,
    zones: [
      {
        id: "zone-a",
        title: "Kerang Sisi Kiri",
        hint: "Kelompok bebas pertama",
        bgGradient: G_BLUE,
        borderColor: "#0E7C9B",
      },
      {
        id: "zone-b",
        title: "Taman Karang Kanan",
        hint: "Kelompok bebas kedua",
        bgGradient: G_WARM,
        borderColor: "#F2A03D",
      },
    ],
    items: [
      {
        id: `${chapter.id}-toy-1`,
        label: chapter.animalName,
        kind: chapter.animalKind,
        colorTag: "Sahabat Utama",
        sizeScale: 1.05,
        pitchOffset: 1,
        voiceReaction: `Halo! Aku ${chapter.animalName}!`,
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-2`,
        label: "Bintang Laut Kecil",
        kind: "bintang-laut",
        colorTag: "Kecil",
        sizeScale: 0.85,
        pitchOffset: 3,
        voiceReaction: "Aku Bintang Laut kecil!",
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-3`,
        label: "Kerang Mutiara",
        kind: "kerang-mutiara",
        colorTag: "Merah Muda",
        sizeScale: 0.95,
        pitchOffset: 4,
        voiceReaction: "Klik! Ini Kerang Mutiara.",
        initialZoneId: "tray",
      },
      {
        id: `${chapter.id}-toy-4`,
        label: "Ikan Buntal",
        kind: "ikan-buntal",
        colorTag: "Bulat",
        sizeScale: 1,
        pitchOffset: 2,
        voiceReaction: "Puff! Aku Ikan Buntal bulat.",
        initialZoneId: "tray",
      },
    ],
  };
}
