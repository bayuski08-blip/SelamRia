import type { MockChapter, SeaAnimalKind } from "@/data/dive-map";

export interface IntipSlide {
  id: string;
  settingKey: string;
  title: string;
  shortLine: string;
  narration: string;
  badge: string;
  animalKind: SeaAnimalKind;
  accentColor: string;
  backdropGradient: string;
}

interface ChapterStoryBlueprint {
  settingKey: string;
  accentColor: string;
  backdropGradient: string;
  slides: [
    { title: string; shortLine: string; narration: string; animalKind?: SeaAnimalKind },
    { title: string; shortLine: string; narration: string; animalKind?: SeaAnimalKind },
    { title: string; shortLine: string; narration: string; animalKind?: SeaAnimalKind },
  ];
}

const CHAPTER_STORIES: Record<string, ChapterStoryBlueprint> = {
  // === PAUD (9 bab unik) ===
  "paud-penyu-warna": {
    settingKey: "laguna-lamun-pagi",
    accentColor: "#2C9B78",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #D9F7EA 68%, #A6E8CF 100%)",
    slides: [
      {
        title: "Penyu Nori di Laguna Pagi",
        shortLine: "Tempurung penyu hijau bulat dan hangat.",
        narration: "Ini Penyu Hijau Nori! Pagi ini cahaya matahari menyinari laguna lamun yang jernih.",
      },
      {
        title: "Tiga Warna Terumbu Dangkal",
        shortLine: "Kuning matahari, koral hangat, dan biru jernih.",
        narration: "Di dekat rumah Nori ada karang kuning cerah, koral merah muda, dan air biru lembut.",
        animalKind: "bintang-laut",
      },
      {
        title: "Makan Daun Lamun Segar",
        shortLine: "Daun lamun hijau bikin penyu bertenaga.",
        narration: "Nori makan daun lamun hijau supaya kuat berenang. Yuk coba pilih warna di Utak-atik!",
      },
    ],
  },
  "paud-ikan-hitung": {
    settingKey: "taman-anemon-oranye",
    accentColor: "#E66D4B",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF6 0%, #FFE4DA 70%, #FFC3AE 100%)",
    slides: [
      {
        title: "Ikan Badut Mimo di Anemon",
        shortLine: "Belang oranye dan putih seperti permen laut.",
        narration: "Halo, ini Ikan Badut Mimo! Ia bermain petak umpet di tentakel anemon yang lembut.",
      },
      {
        title: "Menghitung Teman yang Datang",
        shortLine: "Satu, dua, tiga ekor berbaris rapi.",
        narration: "Teman-teman Mimo berenang datang satu per satu: satu, dua, tiga! Pelan tapi pasti.",
      },
      {
        title: "Tidur Nyaman di Anemon",
        shortLine: "Anemon menjaga ikan badut tetap aman.",
        narration: "Semua ikan kecil pulang ke anemon hangat. Sebentar lagi kita hitung bersama di Utak-atik!",
        animalKind: "kuda-laut",
      },
    ],
  },
  "paud-bintang-bentuk": {
    settingKey: "hamparan-pasir-putih",
    accentColor: "#D88224",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FFF1CE 68%, #F9D98C 100%)",
    slides: [
      {
        title: "Binar di Atas Pasir Putih",
        shortLine: "Lima lengan bintang laut menempel pelan.",
        narration: "Lihat Bintang Laut Binar! Ia berjemur tenang di atas pasir putih pantai dangkal.",
      },
      {
        title: "Mengenal Bentuk di Sekitar Pasir",
        shortLine: "Ada bulat mutiara, bintang lima, dan lonjong kerang.",
        narration: "Di pasir ada mutiara bulat, batu lonjong, dan bentuk bintang bersudut lima seperti Binar.",
        animalKind: "kerang-mutiara",
      },
      {
        title: "Jejak Bintang Sebelum Pasang",
        shortLine: "Ombak kecil menyapu jejak dengan lembut.",
        narration: "Binar melangkah pelan meninggalkan jejak bintang lucu. Yuk mainkan bentuk di Utak-atik!",
      },
    ],
  },
  "paud-kuda-laut-suara": {
    settingKey: "rumpun-rumput-musik",
    accentColor: "#E58B35",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 70%, #FAD196 100%)",
    slides: [
      {
        title: "Kiki Berpegangan pada Rumput Laut",
        shortLine: "Ekor melingkar agar tidak hanyut arus.",
        narration: "Ini Kuda Laut Kiki! Ia melingkarkan ekor mungilnya pada batang rumput laut hijau.",
      },
      {
        title: "Dengar Suara Tik dan Blub",
        shortLine: "Ada bunyi lembut, ada bunyi gelembung.",
        narration: "Kiki berbisik 'tik-tik' pelan, sementara gelembung air berbunyi 'blub-blub' ceria.",
        animalKind: "ubur-ubur",
      },
      {
        title: "Paduan Suara Senja Laguna",
        shortLine: "Setiap hewan laut punya suara ramah.",
        narration: "Yuk tirukan dan dengarkan bunyi teman laut Kiki di Peti Mainan Utak-atik!",
      },
    ],
  },
  "paud-kepiting-kiri-kanan": {
    settingKey: "tebing-batu-pasang",
    accentColor: "#D65B46",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF8F5 0%, #FFE2DC 70%, #FBBFB3 100%)",
    slides: [
      {
        title: "Koko Berjalan ke Samping",
        shortLine: "Kaki kepiting melangkah kiri lalu kanan.",
        narration: "Lucunya Kepiting Kecil Koko! Ia berjalan miring ke kiri dan ke kanan di sela batu pantai.",
      },
      {
        title: "Batu Kiri atau Batu Kanan?",
        shortLine: "Melihat arah ke kiri dan ke kanan.",
        narration: "Di sebelah kiri ada kerang merah, di sebelah kanan ada kolam air hangat untuk bermain.",
        animalKind: "bintang-laut",
      },
      {
        title: "Pulang Sebelum Ombak Sore",
        shortLine: "Koko melambaikan capit mungilnya.",
        narration: "Pintar! Sekarang bantu Koko mencoba berpindah kiri-kanan di Utak-atik ya!",
      },
    ],
  },
  "paud-ubur-pelan": {
    settingKey: "arus-tenang-siang",
    accentColor: "#9D65C9",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #EFE0FB 70%, #D9B8F7 100%)",
    slides: [
      {
        title: "Lala Mengembang Pelan",
        shortLine: "Payung ubur-ubur mekar lalu menguncup.",
        narration: "Ini Ubur-Ubur Lala! Ia berenang naik turun dengan gerakan yang sangat pelan dan lembut.",
      },
      {
        title: "Irama Pelan dan Tenang",
        shortLine: "Naik satu ketukan, mengapung dua ketukan.",
        narration: "Tidak perlu terburu-buru. Lala menari mengikuti arus tenang sambil tersenyum ramah.",
      },
      {
        title: "Menari Bersama Teman Arus",
        shortLine: "Ayo atur tarian santai di Utak-atik.",
        narration: "Hebat! Yuk lihat tarian pelan Lala dan atur posisinya di Peti Mainan!",
        animalKind: "penyu",
      },
    ],
  },
  "paud-dugong-lamun": {
    settingKey: "padang-lamun-luas",
    accentColor: "#2C9B78",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F4FFF9 0%, #D2F5E4 70%, #99DFBF 100%)",
    slides: [
      {
        title: "Didi di Padang Lamun Hijau",
        shortLine: "Sepupu Duma yang gemar daun lamun segar.",
        narration: "Kenalkan, ini Dugong Didi! Di padang lamun yang luas, tumbuh ribuan daun hijau lembut.",
      },
      {
        title: "Memilih Bekal Siang",
        shortLine: "Hitung empat ikat lamun dengan teliti.",
        narration: "Didi mengumpulkan bekal daun lamun dan memisahkan ranting kayu yang terbawa ombak.",
        animalKind: "penyu",
      },
      {
        title: "Berbagi dengan Penyu Kecil",
        shortLine: "Makan bersama membuat hati gembira.",
        narration: "Didi membagi bekalnya dengan adil. Yuk rapikan keranjang lamun di Utak-atik!",
      },
    ],
  },
  "paud-belut-gua": {
    settingKey: "gua-dangkal-berkilau",
    accentColor: "#2B9FD9",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F4FBFF 0%, #D3EEFF 70%, #9BD6FA 100%)",
    slides: [
      {
        title: "Pita Mengintip dari Gua Kecil",
        shortLine: "Tubuh biru bergaris kuning cerah.",
        narration: "Coba lihat di mulut gua dangkal! Ada Belut Pita yang menyapa ramah seperti pita menari.",
      },
      {
        title: "Panjang dan Pendek di Gua",
        shortLine: "Membedakan pita panjang dan kerang pendek.",
        narration: "Belut Pita tubuhnya panjang lentur, sementara batu kristal gua bentuknya pendek mungil.",
        animalKind: "kerang-mutiara",
      },
      {
        title: "Menghias Pintu Gua Hangat",
        shortLine: "Susun cahaya kecil di pintu gua.",
        narration: "Di dalam gua tidak gelap karena pantulan matahari siang. Ayo main di Utak-atik!",
      },
    ],
  },
  "paud-kupukupu-kapal": {
    settingKey: "bangkai-perahu-kayu",
    accentColor: "#E0911F",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF5 0%, #FFF0C9 70%, #FAD67A 100%)",
    slides: [
      {
        title: "Perahu Kayu Jadi Rumah Ikan",
        shortLine: "Perahu tua penuh bunga karang ramah.",
        narration: "Di air dangkal ada perahu kayu tua yang sudah berubah menjadi taman bermain ikan kupu-kupu!",
      },
      {
        title: "Berpasangan Dua-Dua",
        shortLine: "Ikan kuning garis hitam selalu berdua.",
        narration: "Ikan Kupu-Kupu Kiki suka berenang berpasangan menyusuri jendela perahu kayu.",
        animalKind: "ikan-badut",
      },
      {
        title: "Menemukan Harta Mainan",
        shortLine: "Koin kerang dan bintang di dek kayu.",
        narration: "Bukan emas sungguhan, melainkan kerang cantik! Yuk mainkan dek perahu di Utak-atik!",
      },
    ],
  },

  // === TK A (9 bab unik) ===
  "tka-gurita-urut": {
    settingKey: "celah-karang-ungu",
    accentColor: "#9D65C9",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #EFE0FB 70%, #D9B8F7 100%)",
    slides: [
      {
        title: "Guri Merapikan Batu Taman",
        shortLine: "Delapan lengan lentur menyusun batu.",
        narration: "Ini Gurita Ramah Guri! Ia suka menyusun batu karang di depan celah rumahnya agar rapi.",
      },
      {
        title: "Urut dari Terkecil ke Terbesar",
        shortLine: "Batu kecil, sedang, lalu batu paling besar.",
        narration: "Kalau disusun dari paling kecil ke paling besar, tangga batu Guri mudah dilompati!",
        animalKind: "kerang-mutiara",
      },
      {
        title: "Mencoba Tangga Batu Sendiri",
        shortLine: "Susunan teratur membantu semua teman.",
        narration: "Yuk susun batu dan teman laut milik Guri sesuka hatimu di Utak-atik!",
      },
    ],
  },
  "tka-kerang-besar-kecil": {
    settingKey: "teras-mutiara-karang",
    accentColor: "#E56B8B",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF8 0%, #FFE0E7 70%, #F9BAC9 100%)",
    slides: [
      {
        title: "Koleksi Mutiara Muti",
        shortLine: "Mutiara mungil hingga mutiara jumbo.",
        narration: "Kerang Mutiara Muti menyimpan mutiara berbagai ukuran di teras karang merah muda.",
      },
      {
        title: "Membandingkan Besar dan Kecil",
        shortLine: "Lebih besar dari kelereng, lebih kecil dari bola.",
        narration: "Dengan membandingkan dua benda, Muti tahu mutiara mana yang cocok untuk bros atau kalung.",
        animalKind: "bintang-laut",
      },
      {
        title: "Kotak Mutiara Tersusun",
        shortLine: "Pisahkan ukuran besar dan kecil.",
        narration: "Ayo bantu Muti mengelompokkan ukuran benda di Peti Mainan Utak-atik!",
      },
    ],
  },
  "tka-buntal-pola": {
    settingKey: "taman-kipas-laut",
    accentColor: "#D69A22",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF5 0%, #FFF2C9 70%, #FAD97A 100%)",
    slides: [
      {
        title: "Boni Bermain Pola Warna",
        shortLine: "Kuning, ungu, kuning, lalu apa ya?",
        narration: "Ikan Buntal Boni menghias taman kipas laut dengan barisan kipas yang punya pola berulang!",
      },
      {
        title: "Membaca Pola AB-AB",
        shortLine: "Bergantian rapi seperti irama musik.",
        narration: "Lihat urutannya: besar-kecil-besar-kecil! Jika satu hilang, kita mudah menebak lanjutannya.",
        animalKind: "kuda-laut",
      },
      {
        title: "Buat Polamu di Taman Kipas",
        shortLine: "Semua pola indah boleh dicoba.",
        narration: "Sebentar lagi kamu bisa menyusun pola sendiri di Peti Mainan Utak-atik bersama Boni!",
      },
    ],
  },
  "tka-kuda-pasang": {
    settingKey: "terumbu-pelangi-pasang",
    accentColor: "#E58B35",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 70%, #FAD196 100%)",
    slides: [
      {
        title: "Pasangan Selalu Berdua",
        shortLine: "Satu pasang berarti dua teman yang cocok.",
        narration: "Kuda Laut Kana mengajak sepupunya menari berpasangan di antara terumbu pelangi.",
      },
      {
        title: "Mencocokkan Pasangan Warna",
        shortLine: "Setiap pasang punya tanda pita yang sama.",
        narration: "Agar tidak tertukar saat arus lewat, pasangan kuda laut mencocokkan warna siripnya.",
        animalKind: "ikan-badut",
      },
      {
        title: "Menghitung Berapa Pasang",
        shortLine: "Dua pasang sama dengan empat teman.",
        narration: "Yuk jodohkan pasangan laut yang lucu di Utak-atik sebelum masuk ke Bantu!",
      },
    ],
  },
  "tka-lobster-kelompok": {
    settingKey: "lengkung-batu-karang",
    accentColor: "#D9513E",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF8F6 0%, #FFE0DA 70%, #F9B8AC 100%)",
    slides: [
      {
        title: "Lobi Mengatur Kelompok Piknik",
        shortLine: "Bercapit di satu meja, bersirip di meja lain.",
        narration: "Lobster Karang Lobi menjadi ketua piknik di lengkung batu! Ia mengelompokkan tamu laut.",
      },
      {
        title: "Mengelompokkan Berdasarkan Ciri",
        shortLine: "Ada yang bertempung, ada yang bercapit.",
        narration: "Hewan bercangkang duduk di batu hangat, hewan berenang cepat bermain di dekat lengkungan.",
        animalKind: "kepiting",
      },
      {
        title: "Setiap Kelompok Nyaman Bermain",
        shortLine: "Kelompokkan sesuka imajinasimu.",
        narration: "Di Peti Mainan Utak-atik, kamu bebas menentukan aturan kelompokmu sendiri!",
      },
    ],
  },
  "tka-penyu-jejak": {
    settingKey: "gerbang-karang-arus",
    accentColor: "#2BA699",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F5FDFB 0%, #D4F5EA 70%, #9CE2CC 100%)",
    slides: [
      {
        title: "Riko Mengikuti Jejak Arus",
        shortLine: "Arus hangat bertanda daun dan kerikil.",
        narration: "Penyu Karang Riko adalah penunjuk jalan! Ia mengenali jalur gerbang karang dari jejak gelembung.",
      },
      {
        title: "Menghitung Langkah Jejak",
        shortLine: "Lima langkah maju melewati tiga batu.",
        narration: "Setiap gerbang punya angka penanda agar rombongan penyu muda tidak tersesat.",
        animalKind: "lumba-kecil",
      },
      {
        title: "Sampai di Gerbang Timur",
        shortLine: "Semua teman tiba dengan selamat.",
        narration: "Yuk susun jalur arus dan tanda arah bersama Riko di Utak-atik!",
      },
    ],
  },
  "tka-anjing-laut-rumput": {
    settingKey: "ladang-rumput-laut-tinggi",
    accentColor: "#5C7C99",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F4FAFF 0%, #DCEBF7 70%, #B2D3ED 100%)",
    slides: [
      {
        title: "Sisi Bermain di Hutan Rumput",
        shortLine: "Batang rumput laut menjulang tinggi.",
        narration: "Kenalkan Anjing Laut Sisi! Ia meluncur lincah di ladang rumput laut setinggi pohon kecil.",
      },
      {
        title: "Bandingkan Tinggi dan Pendek",
        shortLine: "Ada batang pendek, sedang, dan tinggi menjulang.",
        narration: "Sisi menyusun tongkat rumput laut dari yang paling pendek ke paling tinggi untuk jembatan main.",
        animalKind: "kuda-laut",
      },
      {
        title: "Lompatan Gembira Sisi",
        shortLine: "Ketelitian membuat permainan semakin seru.",
        narration: "Ayo susun batang rumput laut di Utak-atik dan uji ketelitianmu di Bantu!",
      },
    ],
  },
  "tka-nautilus-kolam": {
    settingKey: "kolam-hangat-vulkanik",
    accentColor: "#DF7A57",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF9F4 0%, #FCE3D2 70%, #F5BE9E 100%)",
    slides: [
      {
        title: "Noli di Kolam Gelembung Hangat",
        shortLine: "Cangkang spiral cantik berwarna persik.",
        narration: "Ini Nautilus Noli! Ia berendam santai di kolam air hangat alami yang gelembungnya menyala.",
      },
      {
        title: "Mengisi Kamar Spiral Cangkang",
        shortLine: "Setiap kamar spiral terisi jumlah gelembung pas.",
        narration: "Cangkang Noli punya bilik berurutan. Noli mengisi setiap bilik dengan hitungan gelembung yang rapi.",
        animalKind: "ubur-ubur",
      },
      {
        title: "Hangat dan Tenang di Kolam",
        shortLine: "Gelembung hangat menjaga tubuh tetap bugar.",
        narration: "Mari mainkan gelembung hangat di Peti Mainan Utak-atik bersama Noli!",
      },
    ],
  },
  "tka-kupukupu-terumbu": {
    settingKey: "jembatan-terumbu-warna",
    accentColor: "#D48B16",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FFF0C2 70%, #F8D46B 100%)",
    slides: [
      {
        title: "Tara Menjaga Jembatan Karang",
        shortLine: "Jembatan alami penghubung dua bukit karang.",
        narration: "Ikan Kupu-Kupu Tara tinggal di jembatan karang cerah tempat banyak sahabat laut berpapasan.",
      },
      {
        title: "Menghitung Rombongan Melintas",
        shortLine: "Tiga dari barat, dua dari timur — berapa semua?",
        narration: "Tara membantu menghitung teman yang lewat jembatan agar semuanya kebagian buah karang.",
        animalKind: "penyu",
      },
      {
        title: "Jembatan Bersinar Sore Hari",
        shortLine: "Semua teman lewat dengan tertib.",
        narration: "Yuk atur lalu lintas teman laut di Utak-atik bersama Tara!",
      },
    ],
  },

  // === TK B (9 bab unik) ===
  "tkb-pari-suku-kata": {
    settingKey: "gua-biru-cahaya",
    accentColor: "#2673A8",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #D5EEFC 70%, #9FD4F4 100%)",
    slides: [
      {
        title: "Maya Meluncur di Gua Biru",
        shortLine: "Sayap lebar bergerak seperti layangan tenang.",
        narration: "Lihat Pari Manta Maya meluncur di gua biru! Gerakannya lebar, tenang, dan berwibawa.",
      },
      {
        title: "Memecah Kata Jadi Suku Kata",
        shortLine: "PA-RI, BI-RU, LA-UT — ketuk untuk mendengar.",
        narration: "Setiap nama teman laut punya potongan bunyi yang jelas: PA-RI, BI-RU, GU-A.",
        animalKind: "ubur-ubur",
      },
      {
        title: "Menjelajah Gua Bunyi",
        shortLine: "Gabungkan dua bunyi menjadi satu kata.",
        narration: "Di Utak-atik nanti, sentuh kartu suku katanya dan rangkai dengan senang hati!",
      },
    ],
  },
  "tkb-gurita-ambil": {
    settingKey: "kapal-selam-kunyit",
    accentColor: "#8E55C4",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #ECE0FB 70%, #CEB3F5 100%)",
    slides: [
      {
        title: "Bima Menjaga Peti Mutiara",
        shortLine: "Tepat di samping Kapal Selam Kunyit.",
        narration: "Gurita Biru Bima membantu kapten kapal selam membagi persediaan mutiara cahaya.",
      },
      {
        title: "Mengambil Jumlah yang Diminta",
        shortLine: "Ambil tepat 3 atau 5 — tidak kurang, tidak lebih.",
        narration: "Bima menghitung perlahan sebelum menekan tombol selesai agar jumlahnya pas tepat.",
        animalKind: "kerang-mutiara",
      },
      {
        title: "Persiapan Misi Laut Dalam",
        shortLine: "Teliti dan tenang kunci keberhasilan.",
        narration: "Ayo latih mengambil jumlah benda sesukamu di Utak-atik sebelum misi Bantu!",
      },
    ],
  },
  "tkb-ubur-lampu": {
    settingKey: "taman-lentera-ubur",
    accentColor: "#6B5CE7",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F7F7FF 0%, #DFDFFF 70%, #B8B7FA 100%)",
    slides: [
      {
        title: "Caca Menyalakan Lentera Laut",
        shortLine: "Cahaya ungu-biru menerangi arus dalam.",
        narration: "Di laut lebih dalam, Ubur-Ubur Cahaya Caca menyalakan pendar lembut seperti lentera malam.",
      },
      {
        title: "Membagi Lampu untuk Pos Jaga",
        shortLine: "Pos utara butuh 4, pos selatan butuh 5 lentera.",
        narration: "Setiap pos jaga meminta jumlah lentera berbeda supaya jalur selam terang dan aman.",
        animalKind: "nautilus",
      },
      {
        title: "Bunyi Kata: LAM-PU dan CA-HA-YA",
        shortLine: "Suku kata membantu kita membaca papan pos.",
        narration: "Yuk susun lentera dan kata pos jaga di Peti Mainan Utak-atik bersama Caca!",
      },
    ],
  },
  "tkb-lobster-kata": {
    settingKey: "taman-batu-prasasti",
    accentColor: "#D64D3E",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF9F8 0%, #FFE2DD 70%, #F9B8AD 100%)",
    slides: [
      {
        title: "Leo Membaca Prasasti Batu Biru",
        shortLine: "Batu karang bertuliskan nama hewan laut.",
        narration: "Lobster Laut Leo menemukan prasasti batu tua di taman biru yang suku katanya terpisah.",
      },
      {
        title: "Merangkai Suku Kata Dua & Tiga Bagian",
        shortLine: "BA-TU, KA-RANG, MU-TI-A-RA.",
        narration: "Jika kita menyusun suku katanya berurutan dari kiri ke kanan, prasasti batu terbaca utuh!",
        animalKind: "pari-manta",
      },
      {
        title: "Menjaga Koleksi Batu Prasasti",
        shortLine: "Setiap kata baru menambah pengetahuan.",
        narration: "Ayo sentuh dan kelompokkan batu kata di Utak-atik bersama Leo!",
      },
    ],
  },
  "tkb-buntal-bekal": {
    settingKey: "dermaga-selam-bekal",
    accentColor: "#D9921E",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FFF0C4 70%, #F9D272 100%)",
    slides: [
      {
        title: "Bagas Menyiapkan Bekal Ekspedisi",
        shortLine: "Keranjang buah laut, botol air, dan kompas.",
        narration: "Di Dermaga Selam, Ikan Buntal Bagas mengepak ransel bekal untuk perjalanan jauh ke palung!",
      },
      {
        title: "Menghitung Sisa dan Tambahan",
        shortLine: "Punya 6 bekal, ambil 4 — tersisa atau bertambah?",
        narration: "Bagas mengecek daftar barang supaya tidak ada tim penyelam yang kekurangan bekal.",
        animalKind: "lobster",
      },
      {
        title: "Berangkat dari Dermaga Pagi",
        shortLine: "Semua ransel siap dibawa berpetualang.",
        narration: "Yuk bantu Bagas menata kotak bekal di Utak-atik sebelum misi menghitung!",
      },
    ],
  },
  "tkb-kerang-kisah": {
    settingKey: "gua-kristal-kisah",
    accentColor: "#C95A7A",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF9FB 0%, #FFE0EA 70%, #F7B7CB 100%)",
    slides: [
      {
        title: "Kerang Tua Tika Penjaga Cerita",
        shortLine: "Menyimpan gulungan kisah samudra.",
        narration: "Di Gua Berkilau tinggal Kerang Tua Tika yang bijak. Ia menyimpan kisah semua sahabat laut.",
      },
      {
        title: "Mengenal Awal, Tengah, dan Akhir Kata",
        shortLine: "KI-SAH, GU-A, SU-KU menjadi kalimat bermakna.",
        narration: "Tika mengajar cara menebak bagian kata yang hilang agar kisah samudra terbaca lancar.",
        animalKind: "gurita",
      },
      {
        title: "Gulungan Kisah Baru Dibuka",
        shortLine: "Giliranmu menulis kenangan di Jurnal.",
        narration: "Mainkan kartu kisah di Utak-atik sebelum membantu Tika menyusun kata!",
      },
    ],
  },
  "tkb-hiu-paus-palung": {
    settingKey: "palung-dalam-bercahaya",
    accentColor: "#246B96",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F2FAFF 0%, #CDE9FA 70%, #8FC7ED 100%)",
    slides: [
      {
        title: "Hipo sang Raksasa Lembut",
        shortLine: "Bintik putih seperti taburan bintang malam.",
        narration: "Temui Hiu Paus Hipo! Meski tubuhnya paling besar di Laut Biru, Hipo sangat ramah dan penyabar.",
      },
      {
        title: "Menghitung Plankton Bercahaya",
        shortLine: "Ambil tepat 5 atau 6 plankton untuk makan malam Hipo.",
        narration: "Hipo makan plankton kecil yang menyala biru. Kita bantu mengambil jumlahnya dengan tepat!",
        animalKind: "ubur-ubur",
      },
      {
        title: "Menjaga Keseimbangan Palung Dalam",
        shortLine: "Raksasa baik hati melindungi ikan kecil.",
        narration: "Ikan kecil suka berenang di dekat Hipo. Yuk mainkan kelompok plankton di Utak-atik!",
      },
    ],
  },
  "tkb-lumba-kapal": {
    settingKey: "bangkai-kapal-bersejarah",
    accentColor: "#2F7FA6",
    backdropGradient: "radial-gradient(circle at 50% 30%, #F2FBFF 0%, #CFEBF7 70%, #96D2EC 100%)",
    slides: [
      {
        title: "Lino Menemukan Peta Bangkai Kapal",
        shortLine: "Kapal tua yang ramah jadi museum laut.",
        narration: "Lumba Kecil Lino melompat riang di sekitar bangkai kapal tua yang penuh tulisan peta!",
      },
      {
        title: "Membaca Kode Suku Kata di Peta",
        shortLine: "KA-PAL, PE-TA, KOM-PAS memandu arah.",
        narration: "Setiap ruang kapal bersejarah punya label kata. Lino membaca suku katanya satu demi satu.",
        animalKind: "pari-manta",
      },
      {
        title: "Menjaga Peninggalan Laut",
        shortLine: "Bangkai kapal adalah rumah baru terumbu karang.",
        narration: "Yuk susun benda peta dan kartu kata di Utak-atik bersama Lino!",
      },
    ],
  },
  "tkb-nautilus-arus": {
    settingKey: "terowongan-arus-hangat",
    accentColor: "#C96A47",
    backdropGradient: "radial-gradient(circle at 50% 30%, #FFF9F5 0%, #FCE2D4 70%, #F5BC9E 100%)",
    slides: [
      {
        title: "Nori Membawa Pesan Arus Hangat",
        shortLine: "Melintasi terowongan air paling dalam.",
        narration: "Nautilus Cendekia Nori mengantar botol pesan ke ujung terowongan arus hangat Laut Biru!",
      },
      {
        title: "Gabungan Hitungan dan Suku Kata",
        shortLine: "Mengambil jumlah pas dan merangkai pesan.",
        narration: "Di bab penutup Laut Biru ini, kamu menggabungkan ketelitian hitung dan suku kata!",
        animalKind: "hiu-paus",
      },
      {
        title: "Siap Menjadi Penyelam Hebat",
        shortLine: "Semua 27 bab samudra sudah kamu jelajahi.",
        narration: "Luar biasa! Mari bermain bebas terakhir di Utak-atik sebelum menolong Nori!",
      },
    ],
  },
};

export function getIntipSlidesForChapter(chapter: MockChapter): IntipSlide[] {
  const blueprint = CHAPTER_STORIES[chapter.id];
  if (blueprint) {
    return blueprint.slides.map((s, idx) => ({
      id: `${chapter.id}-slide-${idx + 1}`,
      settingKey: blueprint.settingKey,
      title: s.title,
      shortLine: s.shortLine,
      narration: s.narration,
      badge: `Kenalan ${idx + 1} dari 3`,
      animalKind: s.animalKind ?? chapter.animalKind,
      accentColor: blueprint.accentColor,
      backdropGradient: blueprint.backdropGradient,
    }));
  }

  return [
    {
      id: `${chapter.id}-1`,
      settingKey: chapter.themeKey ?? chapter.id,
      title: `Kenalan dengan ${chapter.characterName ?? chapter.animalName}`,
      shortLine: `Tinggal di ${chapter.habitatNote}.`,
      narration: `Hai! Ini ${chapter.characterName ?? chapter.animalName} yang tinggal di ${chapter.habitatNote}. Mari kita lihat lebih dekat di bab ${chapter.title}.`,
      badge: "Kenalan 1 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#0E7C9B",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CBEBF6 70%, #98D7ED 100%)",
    },
    {
      id: `${chapter.id}-2`,
      settingKey: chapter.themeKey ?? chapter.id,
      title: `Kebiasaan ${chapter.animalName}`,
      shortLine: "Bergerak pelan dan tenang di arus laut.",
      narration: `${chapter.animalName} suka bergerak pelan di ${chapter.habitatNote}. Amati bentuk dan warnanya ya.`,
      badge: "Kenalan 2 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#F2A03D",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #FDE7C6 70%, #FAD196 100%)",
    },
    {
      id: `${chapter.id}-3`,
      settingKey: chapter.themeKey ?? chapter.id,
      title: "Siap ke Utak-atik",
      shortLine: "Sekarang waktunya mencoba bebas!",
      narration: `Hebat! Kamu sudah mengenal ${chapter.animalName}. Sekarang yuk lanjut ke bagian Utak-atik bersama Duma.`,
      badge: "Kenalan 3 dari 3",
      animalKind: chapter.animalKind,
      accentColor: "#2C9B78",
      backdropGradient:
        "radial-gradient(circle at 50% 30%, #FFFDF4 0%, #D9F7EA 70%, #A6E8CF 100%)",
    },
  ];
}
