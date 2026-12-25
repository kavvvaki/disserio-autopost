// Malay. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Kebebasan",
  "lines": [
   "Roda kiri",
   "Roda kanan"
  ],
  "turn": "Sudut aci penggerak",
  "name": "Kebebasan",
  "title": "Cara kerja kebebasan: model 3D interaktif",
  "description": "Bawa gandar melalui selekoh, letakkan satu roda di atas ais dan kunci kebebasan. Lihat perubahan kelajuan, tork dan tarikan setiap roda.",
  "lead": "Dalam selekoh, roda luar bergerak lebih jauh daripada roda dalam. Kebebasan membolehkan kedua-duanya berputar pada kelajuan berbeza tetapi tetap memacu kedua-dua roda.",
  "strokes": [
   [
    "Terbuka",
    "Roda boleh berputar pada kelajuan berbeza, tetapi kedua-duanya sentiasa menerima tork yang sama."
   ],
   [
    "Terkunci",
    "Kedua-dua roda berputar sebagai satu. Roda yang mempunyai cengkaman boleh mengambil hampir semua tork."
   ]
  ],
  "groups": [
   [
    "Gear akhir",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Kebebasan",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Gandar",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Gigi",
  "spin": "Kelajuan",
  "leftW": "Roda kiri",
  "rightW": "Roda kanan",
  "final": "Nisbah gear akhir",
  "track": "Jarak antara roda",
  "k": {
   "turn": "Jejari selekoh",
   "left": "Cengkaman, roda kiri",
   "right": "Cengkaman, roda kanan",
   "torque": "Tork pada aci",
   "speed": "Kelajuan kereta",
   "lock": "Kebebasan"
  },
  "r": {
   "pull": "Tarikan gandar, N",
   "tr": "Tork, roda kanan, N·m",
   "tl": "Tork, roda kiri, N·m",
   "nl": "Roda kiri, rpm",
   "nr": "Roda kanan, rpm",
   "cage": "Perumah, rpm",
   "spider": "Gear kecil pada pin, rpm",
   "hill": "Pendakian kereta 1,600 kg, %",
   "used": "Tork yang sampai ke jalan, %",
   "scrub": "Kelegaan antara roda, N·m"
  },
  "shareH": "Roda mana yang menerima kuasa",
  "energy": {
   "left": "Kiri",
   "right": "Kanan"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/j",
   "rpm": "rpm",
   "turns": "pusingan",
   "straight": "lurus"
  },
  "warn": {
   "spin": "Satu roda berpusing. Roda lain tidak menerima tork lebih daripada roda yang berpusing, jadi kereta hampir tidak bergerak.",
   "both": "Kedua-dua roda berpusing: tork lebih besar daripada yang boleh ditampung oleh jalan.",
   "wind": "Terkunci dalam selekoh: roda tidak boleh berputar pada kelajuan berbeza, jadi tayar tergelincir dan gandar mengalami kelegaan gigi."
  },
  "strokesH": "Terbuka dan terkunci",
  "parts": {
   "pinion": [
    "Pinion pemacu",
    "Membawa putaran aci penggerak ke dalam gandar dan memutarkannya sebanyak 90°.",
    "Jika rosak: pinion yang haus akan berbunyi berdengung di bawah beban, kemudian kehilangan gigi."
   ],
   "crown": [
    "Gear mahkota",
    "Mempunyai hampir empat kali ganda bilangan gigi berbanding pinion, jadi ia berputar lebih perlahan dengan tork yang lebih tinggi.",
    "Jika rosak: gandar akan mengetuk sekali setiap pusingan dan kuasa hilang."
   ],
   "cage": [
    "Perumah",
    "Dipasang dengan bolt pada gear mahkota dan membawa gear kecil bersamanya.",
    "Jika rosak: gear hilang penjajaran dan patah."
   ],
   "spiders": [
    "Gear satelit",
    "Di jalan lurus, ia tidak berputar pada pinnya. Dalam selekoh, ia bergolek, memperlahankan satu roda dan mempercepatkan roda yang lain.",
    "Jika rosak: selepas slip roda yang lama tanpa minyak yang cukup, ia akan jem pada pin."
   ],
   "sides": [
    "Gear sisi",
    "Satu untuk setiap roda. Kedua-duanya menyentuh gear kecil yang sama, jadi kedua-duanya menerima tork yang sama.",
    "Jika satu rosak: tiada roda yang bergerak."
   ],
   "shafts": [
    "Aci gandar",
    "Menyalurkan tork dari gear sisi ke roda.",
    "Jika satu patah: perbezaan terbuka berhenti memacu kedua-dua roda."
   ],
   "wheels": [
    "Roda",
    "Titik putih menunjukkan sejauh mana setiap roda telah berputar.",
    "Jika saiz tayar berbeza: gear kecil akan sentiasa berputar dan haus."
   ],
   "housing": [
    "Perumah gandar",
    "Memegang gear di tempatnya, menyimpan minyak dan menampung berat kereta.",
    "Jika rosak: minyak akan bocor melalui kedap dan gear akan kering."
   ]
  },
  "tries": [
   [
    "Ambil selekoh tajam",
    "Tetapkan jejari kepada 5 m. Roda luar berputar 35% lebih laju daripada roda dalam, dan tork kekal sama."
   ],
   [
    "Letakkan roda di atas ais",
    "Kurangkan cengkaman roda kiri kepada 0.05. Roda kanan berada di jalan kering, namun daya tarikan jatuh kepada 400 N."
   ],
   [
    "Kunci",
    "Keadaan ais yang sama di jalan lurus, tetapi dalam keadaan terkunci. Roda kering mengambil tork dan daya tarikan kembali kepada 1,804 N."
   ],
   [
    "Kunci dalam selekoh",
    "Sekarang kunci adalah merugikan: tayar terpaksa tergelincir, dan roda bekerja melawan satu sama lain."
   ]
  ],
  "modelText": [
   "Kelajuan adalah tepat: ia berdasarkan bilangan gigi, jejari pusingan dan jarak 1.5 m antara roda. Gigi tersebut adalah gear konik sebenar.",
   "Tork telah dipermudahkan. Perbezaan terbuka membahagikannya secara sama rata, dan roda dengan cengkaman paling rendah menetapkan had. Setiap roda menampung 4,000 N dan mempunyai jejari 0.31 m.",
   "Kelajuan roda yang berpusing adalah sekadar simulasi. Geseran dalam gear, gelinciran tayar dan pemindahan berat dalam selekoh tidak diambil kira. Apabila dikunci dalam selekoh, kesan kilasan dianggarkan daripada cengkaman tayar yang lebih lemah.",
   "Perbezaan had gelincir sebenar berfungsi di antara dua keadaan ini."
  ]
 },
 "brake": {
  "short": "Brek",
  "step": "Langkah",
  "lines": [
   "Kelajuan",
   "Suhu cakera"
  ],
  "turn": "Momen pemberhentian",
  "name": "Brek cakera",
  "title": "Cara brek cakera berfungsi: model 3D interaktif",
  "description": "Hentikan kereta dari sebarang kelajuan dan lihat ke mana tenaga pergi. Ubah tekanan, saiz cakera dan omboh, ulangi pemberhentian dan lihat kesan haba brek.",
  "lead": "Brek menukarkan gerakan kepada haba. Tekan pedal, dan dalam beberapa saat cakera menyerap semua tenaga yang diberikan oleh enjin kepada kereta.",
  "strokes": [
   [
    "Satu pertiga pertama",
    "Lebih daripada separuh tenaga keluar sekarang, kerana tenaga meningkat mengikut kuasa dua kelajuan."
   ],
   [
    "Satu pertiga kedua",
    "Kereta semakin perlahan, jadi cakera kurang panas."
   ],
   [
    "Satu pertiga terakhir",
    "Hanya kira-kira satu persepuluh tenaga yang berbaki."
   ]
  ],
  "groups": [
   [
    "Berputar bersama roda",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Menekan",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Memegang",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Suhu permukaan",
  "thick": "Ketebalan",
  "muN": "Geseran terendah",
  "clampN": "Daya kilas",
  "press": "Tekanan",
  "mass": "Beban pada roda ini",
  "k": {
   "speed": "Kelajuan",
   "bar": "Tekanan brek",
   "disc": "Diameter cakera",
   "bore": "Diameter omboh",
   "stops": "Brek berturut-turut"
  },
  "r": {
   "dist": "Jarak berhenti, m",
   "peak": "Permukaan paling panas, °C",
   "time": "Masa, s",
   "decel": "Nyahpecutan purata, g",
   "clamp": "Daya kilas, kN",
   "torque": "Tork brek, N·m",
   "power": "Kuasa pada permulaan, kW",
   "heat": "Haba bagi satu brek, kJ",
   "bulk": "Cakera selepas brek, °C",
   "mu": "Geseran pad terendah"
  },
  "shareH": "Apabila tenaga dilepaskan",
  "energy": {
   "first": "Satu pertiga pertama",
   "second": "Dua pertiga kedua",
   "third": "Satu pertiga terakhir"
  },
  "u": {
   "kmh": "km/j",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Kereta tidak berhenti dalam masa 90 saat.",
   "fade": "Fading: pad terlalu panas dan kurang mencengkam. Pedal ditekan seperti biasa, tetapi jarak berhenti bertambah.",
   "slip": "Tayar berada pada hadnya. Tekanan tambahan tidak akan memendekkan brek; di sini ABS akan berfungsi."
  },
  "strokesH": "Satu brek dalam tiga bahagian",
  "parts": {
   "disc": [
    "Cakera brek",
    "Berputar bersama roda dan menyerap haba. Saluran di antara dua bahagiannya mengepam udara melaluinya.",
    "Jika gagal: cakera yang terlalu panas akan bengkok dan pedal akan bergetar."
   ],
   "pads": [
    "Pad brek",
    "Dua blok menekan cakera dari kedua-dua belah. Geserannya menghasilkan tork brek.",
    "Jika haus: logam bergesel dengan logam dan menghakis cakera."
   ],
   "piston": [
    "Omboh",
    "Bendalir menolaknya keluar dan ia menekan pad dalam ke cakera.",
    "Jika tersekat: pad terus bergesel dan cakera menjadi terlalu panas."
   ],
   "caliper": [
    "Angkup apung",
    "Apabila omboh menolak ke satu arah, angkup akan menggelongsor ke arah lain dan menarik pad luar.",
    "Jika tersangkut: hanya satu pad berfungsi dan cepat haus."
   ],
   "bracket": [
    "Pendakap dan pin",
    "Memegang angkup pada gandar dan membolehkannya menggelongsor pada dua pin.",
    "Jika pin berkarat: angkup tidak dapat berada di tengah cakera."
   ],
   "line": [
    "Hos brek",
    "Menghantar tekanan dari pedal. Bendalir hampir tidak boleh dimampat, jadi daya sampai dengan serta-merta.",
    "Jika udara atau wap masuk: pedal akan tenggelam dan brek tidak mencengkam."
   ],
   "hub": [
    "Hab",
    "Menghubungkan cakera, roda dan galas.",
    "Jika galas haus: roda akan berbunyi berdengung dan cakera akan bergetar."
   ]
  },
  "tries": [
   [
    "Gandakan kelajuan",
    "Brek dari 200 km/j berbanding 100 km/j. Jaraknya kira-kira empat kali lebih panjang: 268 m berbanding 64 m."
   ],
   [
    "Panaskan brek berlebihan",
    "Sepuluh brek berturut-turut. Cakera melebihi 550 °C dan brek terakhir adalah hampir 50% lebih panjang daripada yang pertama."
   ],
   [
    "Tekan lebih kuat",
    "Pada 120 bar tayar mencapai hadnya. Jaraknya ialah 41 m, dan pada 100 bar adalah sama."
   ],
   [
    "Pasang cakera lebih besar",
    "Sepuluh hentian yang sama dengan cakera 360 mm. Ia mempunyai jisim lebih besar dan tuas lebih panjang: 54 m berbanding 95 m."
   ]
  ],
  "modelText": [
   "Daya kememban adalah tepat: tekanan darab luas omboh. Pad luar ditekan dengan daya yang sama.",
   "Hentian dikira dalam langkah kecil: kelajuan, jarak dan haba yang masuk ke dalam cakera. Satu roda menanggung 400 kg, cengkaman tayar adalah 0.95, dan semua haba masuk ke dalam cakera.",
   "Geseran pad adalah 0.40 sehingga 350 °C dan kemudian jatuh menjadi separuh pada 650 °C. Ini adalah bentuk tipikal, bukan produk khusus. Pad sebenar sangat berbeza.",
   "Cakera diperbuat daripada besi tuang kelabu. Suhu permukaan dikira menggunakan formula fluks haba pada badan tebal, jadi ia adalah anggaran. Titik panas, kelajuan udara dan pemindahan berat ke hadapan tidak diambil kira."
  ]
 },
 "pump": {
  "short": "Pam",
  "lines": [
   "Kadar alir",
   "Purata"
  ],
  "turn": "Sudut gear pemacu",
  "name": "Pam gear",
  "title": "Cara pam gear berfungsi: model 3D interaktif",
  "description": "Ikuti aliran minyak di sekeliling gear dan lihat mengapa ia tidak mengalir balik. Ubah tekanan, kelajuan, kelegaan dan kelikatan minyak serta baca kadar alir dan kecekapan.",
  "lead": "Dua gear membawa minyak di bahagian luar dan menutup laluan balik di tempat ia bertemu. Pam sebegini membekalkan minyak enjin, jengkaut dan mesin tekan.",
  "strokes": [
   [
    "Ditolak keluar",
    "Gigi masuk ke dalam ruang dan menolak minyak ke arah outlet."
   ],
   [
    "Diisi",
    "Gigi terpisah, ruang bertambah dan minyak mengalir masuk dari inlet."
   ],
   [
    "Dibawa naik",
    "Dinding menutup ruang. Minyak bergerak bersama gear."
   ],
   [
    "Menuju ke outlet",
    "Ruang mencapai outlet dan bertemu tekanan tinggi."
   ]
  ],
  "groups": [
   [
    "Gear",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Perumah",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Sokongan",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Gigi",
  "dia": "Diameter luar",
  "load": "Beban pada gear",
  "module": "Modul gigi",
  "k": {
   "bar": "Tekanan",
   "rpm": "Kelajuan",
   "gap": "Kelegaan hujung gigi",
   "oil": "Kelikatan minyak",
   "z": "Gigi",
   "width": "Lebar gear"
  },
  "r": {
   "real": "Kadar alir, l/min",
   "eff": "Kecekapan, %",
   "V": "Sesaran, cm³ setiap pusingan",
   "leak": "Kebocoran balik, l/min",
   "ev": "Kecekapan volumetrik, %",
   "torque": "Tork aci, N·m",
   "pin": "Kuasa masuk, kW",
   "out": "Kuasa hidraulik, kW",
   "ripple": "Pulsasi kadar alir, %",
   "speed": "Kelajuan hujung gigi, m/s",
   "force": "Beban sisi pada gear, kN"
  },
  "shareH": "Ke mana kuasa pergi",
  "energy": {
   "oil": "Ke dalam minyak",
   "leak": "Kebocoran",
   "drag": "Geseran"
  },
  "u": {
   "bar": "bar",
   "rpm": "rpm",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Tiada apa yang keluar: semua minyak bocor balik melalui kelegaan gigi.",
   "fill": "Terlalu laju: rongga mungkin tidak sempat terisi dan pam mula mengalami kavitasi.",
   "worn": "Sepertiga minyak atau lebih bocor balik. Ini adalah tanda pam yang telah haus."
  },
  "strokesH": "Laluan satu rongga",
  "parts": {
   "drive": [
    "Gear pemacu",
    "Motor memutarnya, dan ia memutar gear kedua.",
    "Jika rosak: gigi yang tercalar akibat kotoran menyebabkan minyak terlepas balik."
   ],
   "driven": [
    "Gear pacu",
    "Berputar ke arah bertentangan dan membawa separuh bahagian minyaknya.",
    "Jika tersekat: aci akan patah atau pemacu terhenti."
   ],
   "body": [
    "Badan",
    "Dinding hampir menyentuh gigi dan mengurung minyak di dalam rongga.",
    "Jika haus: tekanan menolak gear ke arah saluran masuk dan ia akan mengikis dinding."
   ],
   "cover": [
    "Penutup",
    "Menutup hujung gear. Kelegaan di sini sama pentingnya dengan di bahagian hujung gigi.",
    "Jika bengkok: minyak bocor melalui permukaan gear."
   ],
   "bushes": [
    "Galas",
    "Menahan beban sisi kerana tekanan menolak kedua-dua gear ke arah saluran masuk.",
    "Jika haus: gear akan lari dari pusat dan merosakkan badan."
   ],
   "seal": [
    "Kedap aci",
    "Menahan minyak di dalam pada bahagian aci keluar dari penutup.",
    "Jika rosak: pam akan menitis atau menyedut udara masuk."
   ],
   "ports": [
    "Saluran masuk dan keluar",
    "Biru adalah minyak dari tangki, jingga adalah minyak di bawah tekanan.",
    "Jika saluran masuk terlalu sempit: pam akan berbunyi nyaring dan logam akan terhakis."
   ]
  },
  "tries": [
   [
    "Hauskan pam",
    "Besarkan kelegaan hujung gigi dari 25 ke 80 µm. Kebocoran meningkat mengikut kuasa tiga kelegaan: 33 kali ganda."
   ],
   [
    "Panaskan minyak",
    "Minyak panas adalah cair. Dengan 10 mPa·s dan 50 µm, pam kehilangan hampir satu pertiga daripada kadar alirannya."
   ],
   [
    "Kurangkan bilangan gigi",
    "Sembilan gigi berbanding dua belas: denyutan aliran lebih kuat, 23 % berbanding 18 %."
   ],
   [
    "Putar dengan perlahan",
    "Pada 200 rpm dengan kelegaan 60 µm, semua minyak bocor balik dan tiada apa yang keluar."
   ]
  ],
  "modelText": [
   "Geometri dan sesaran adalah tepat untuk gigi evolvent sebenar: modul 3 mm, sudut tekanan 20°. Denyutan berlaku disebabkan pergerakan titik sentuhan gigi.",
   "Kebocoran adalah aliran laminar melalui celah sempit di hujung gigi dan pada permukaan gear. Ia meningkat mengikut kuasa tiga kelegaan dan berkurang mengikut kelikatan.",
   "Geseran merangkumi minyak yang terpotong di dalam kelegaan ditambah 3.5 % daripada tork tekanan. Pam sebenar kehilangan lebih banyak pada galas dan kedap.",
   "Rongga kuning ditandakan hanya untuk memudahkan pemantauan. Had kelajuan 9 m/s adalah peraturan am."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Puncak {v} pada {n} rpm",
  "lines": [
   "Fasa A",
   "Fasa B",
   "Fasa C"
  ],
  "turn": "Sudut rotor",
  "name": "Motor elektrik",
  "title": "Cara motor elektrik tanpa berus berfungsi: model 3D interaktif",
  "description": "Lihat bagaimana arus mengalir melalui gegelung dan menarik magnet. Ubah voltan, arus, bilangan lilitan dan kutub untuk melihat tork, kelajuan dan haba.",
  "lead": "Tiga kumpulan gegelung bertukar secara bergilir, dan magnet akan mengikutinya. Motor seperti ini menggerakkan kereta elektrik, skuter, dron dan peralatan.",
  "strokes": [
   [
    "Fasa A mendahului",
    "Gegelung A membawa arus paling kuat dan menarik paling kuat."
   ],
   [
    "Fasa B mendahului",
    "Arus telah berpindah ke gegelung B, dan medan magnet turut berpindah bersamanya."
   ],
   [
    "Fasa C mendahului",
    "Gegelung C mengambil alih. Kemudian giliran A semula."
   ]
  ],
  "groups": [
   [
    "Pegun",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Berputar",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Di antara mereka",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnet",
  "field": "Medan dalam sela",
  "heat": "Haba",
  "temp": "Suhu",
  "slots": "Gigi stator",
  "kt": "Tork per ampere",
  "length": "Panjang teras",
  "k": {
   "rpm": "Kelajuan",
   "amp": "Arus",
   "volt": "Voltan bekalan",
   "turns": "Lilitan per gegelung",
   "poles": "Magnet"
  },
  "r": {
   "torque": "Tork, N·m",
   "out": "Kuasa, kW",
   "eff": "Kecekapan, %",
   "i": "Arus mengalir, A",
   "emf": "Voltan lawan, V",
   "room": "Voltan tersedia, V",
   "free": "Kelajuan maksimum, rpm",
   "copper": "Haba pada tembaga, W",
   "iron": "Haba pada besi, W",
   "temp": "Suhu belitan, °C",
   "freq": "Frekuensi arus, Hz"
  },
  "shareH": "Ke mana kuasa pergi",
  "energy": {
   "work": "Ke aci",
   "copper": "Tembaga",
   "iron": "Besi dan galas"
  },
  "u": {
   "rpm": "rpm",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Terlampau panas: belitan akan melebihi 155 °C jika beroperasi begini terlalu lama. Penebat akan terbakar.",
   "fast": "Tiada tork: pada kelajuan ini magnet menghasilkan voltan yang sama dengan bekalan, jadi tiada arus mengalir.",
   "weak": "Voltan tidak mencukupi untuk arus penuh pada kelajuan ini."
  },
  "strokesH": "Arus mengalir dalam bulatan",
  "parts": {
   "stator": [
    "Teras stator",
    "Kepingan keluli nipis dengan dua belas gigi. Ia mengarahkan medan magnet ke rotor.",
    "Jika kepingan bersentuhan: arus pusar memanaskan keluli."
   ],
   "coils": [
    "Gegelung",
    "Arus menukarkan setiap gigi menjadi magnet. Warna jingga dan biru menunjukkan dua arah arus.",
    "Jika penebat terbakar: lilitan akan litar pintas dan motor terhenti."
   ],
   "magnets": [
    "Magnet",
    "Kutub utara dan selatan berselang-seli. Gegelung menarik sesetengah magnet dan menolak yang lain.",
    "Jika terlalu panas: ia akan hilang kekuatan secara kekal."
   ],
   "rotor": [
    "Teras rotor",
    "Memegang magnet dan melengkapkan laluan medan. Lubang menjadikannya lebih ringan.",
    "Jika magnet longgar: ia akan bergesel dengan stator."
   ],
   "shaft": [
    "Aci",
    "Menyalurkan tork keluar. Spigot menghalang tali sawat daripada tergelincir.",
    "Jika bengkok: sela sempit akan tertutup di satu sisi."
   ],
   "bearings": [
    "Galas",
    "Pegang rotor di tengah, satu milimeter dari gigi.",
    "Jika haus: motor berdengung dan kemudian rotor menyentuh stator."
   ],
   "housing": [
    "Perumah",
    "Siripnya membebaskan haba ke udara.",
    "Jika kotor: motor akan terlampau panas pada beban biasa."
   ],
   "cover": [
    "Penutup hadapan",
    "Memegang galas hadapan dan menutup belitan.",
    "Jika longgar: rotor akan lari dari pusat."
   ]
  },
  "tries": [
   [
    "Cari kelajuan maksimum",
    "Tetapkan 3,500 rpm. Magnet yang berputar menghasilkan voltan lebih tinggi daripada bekalan dan tork akan hilang."
   ],
   [
    "Kurangkan bilangan lilitan",
    "Enam lilitan berbanding dua belas: motor mencapai 5,000 rpm, tetapi memberikan separuh tork bagi setiap ampere."
   ],
   [
    "Beban berlebihan",
    "Arus tiga kali ganda memberikan tork tiga kali ganda dan hampir sembilan kali ganda haba pada tembaga."
   ],
   [
    "Kurangkan voltan separuh",
    "Pada 24 V motor tetap kuat, tetapi kelajuan maksimumnya adalah separuh."
   ]
  ],
  "modelText": [
   "Arus, frekuensi dan urutan belitan adalah tepat untuk pemacu ideal yang mengekalkan arus selari dengan rotor.",
   "Tork datang daripada medan dalam ruang udara (0.85 T), panjang wayar dan faktor belitan: 0.866 dengan 8 magnet, 0.933 dengan 10 dan 14.",
   "Kehilangan tembaga berpunca daripada rintangan wayar apabila panas. Kehilangan besi dan suhu adalah anggaran: 0.9 °C setiap watt, selepas operasi lama.",
   "Denyutan tork, pelemahan magnet akibat haba dan operasi melebihi kelajuan maksimum dengan pelemahan medan tidak diambil kira."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mekanisme",
  "practice": "Uji diri",
  "workshop": "Bengkel gear",
  "sheets": "Lembaran kerja",
  "experiments": "Eksperimen",
  "saved": "Eksperimen saya",
  "glossary": "Glosari",
  "method": "Cara pengiraan",
  "pricing": "Pelan"
 },
 "cat": {
  "title": "Mekanisme dalam 3D: enjin, gear, brek, pam, motor",
  "description": "Model 3D berfungsi bagi enam mekanisme dan senarai semua komponennya. Buka mana-mana model di makmal, leraikan dan ubah dimensinya.",
  "lead": "Setiap satu boleh beroperasi, dileraikan dan diubah.",
  "find": "Cari mekanisme atau komponen",
  "parts": "Semua komponen",
  "none": "Tiada hasil ditemui. Cuba perkataan lain.",
  "more": "Penerangan"
 },
 "exp": {
  "title": "Eksperimen dengan mekanisme",
  "description": "Eksperimen sedia ada: letakkan roda di atas ais, panaskan brek, hauskan pam, rosakkan enjin. Setiap satu dibuka di makmal dengan tetapan sedia ada.",
  "lead": "Satu klik untuk tetapkan segalanya. Kemudian ubah apa yang anda suka."
 },
 "prac": {
  "title": "Uji diri: adakah anda tahu komponennya?",
  "description": "Sepuluh soalan pantas mengenai komponen enjin, kotak gear, kebezaan, brek, pam dan motor. Jawapan disemak serta-merta.",
  "lead": "Sepuluh soalan. Kenali komponen melalui gambar atau fungsinya.",
  "start": "Mula",
  "which": "Apakah ini komponen tersebut?",
  "does": "Apakah fungsi komponen ini?",
  "right": "Betul",
  "wrong": "Bukan, ini ialah: {x}",
  "next": "Seterusnya",
  "of": "Soalan {a} daripada {b}",
  "score": "{a} daripada {b}",
  "again": "Cuba lagi",
  "best": "Keputusan terbaik: {a} daripada {b}",
  "review": "Perlu dilihat semula",
  "all": "Semua mekanisme"
 },
 "saved": {
  "title": "Eksperimen saya",
  "description": "Eksperimen yang anda simpan dalam makmal.",
  "lead": "Ia hanya disimpan dalam pelayar ini. Untuk membukanya di tempat lain, salin pautannya.",
  "empty": "Belum ada apa-apa di sini. Ubah sesuatu dalam makmal dan tekan Simpan.",
  "open": "Buka",
  "copy": "Salin pautan"
 },
 "gl": {
  "title": "Glosari mekanisme",
  "description": "Penjelasan ringkas bagi istilah yang digunakan dalam model: tork, nisbah gear, modul, nisbah mampatan, kegagalan brek, sesaran dan lain-lain.",
  "lead": "Setiap istilah dalam satu atau dua ayat.",
  "terms": [
   [
    "Kelegaan gigi",
    "Jarak kecil antara gigi yang berselubung. Tanpa kelegaan ini, gear akan tersangkut apabila ia panas."
   ],
   [
    "Kegagalan brek",
    "Kehilangan daya brek apabila pad brek menjadi terlalu panas."
   ],
   [
    "Kavitasi",
    "Buih yang terbentuk apabila tekanan cecair jatuh terlalu rendah. Apabila ia pecah, ia akan menghakis permukaan logam."
   ],
   [
    "Nisbah mampatan",
    "Berapa kali ganda isi padu di atas omboh mengecil dari titik terendah ke titik tertinggi."
   ],
   [
    "Nisbah sentuhan",
    "Purata bilangan pasangan gigi yang bekerja pada satu masa. Ia mesti melebihi satu, jika tidak, pemacu akan tersentak."
   ],
   [
    "Sesaran",
    "Isi padu yang digerakkan oleh pam atau enjin dalam satu kitaran lengkap."
   ],
   [
    "Kecekapan",
    "Bahagian tenaga input yang dihasilkan sebagai kerja berguna."
   ],
   [
    "Pekali geseran",
    "Seberapa besar geseran berbanding dengan daya yang menekan dua permukaan bersama."
   ],
   [
    "Nisbah gear",
    "Berapa kali input berputar untuk satu putaran output."
   ],
   [
    "Involut",
    "Kelengkungan gigi gear. Gear dengan gigi jenis ini berputar dengan lancar walaupun jarak antara aci sedikit jauh."
   ],
   [
    "Modul",
    "Saiz gigi gear: diameter pik dalam dibahagi dengan bilangan gigi. Gear hanya akan berselubung jika modulnya sama."
   ],
   [
    "Bulatan pik",
    "Bulatan imaginasi di mana dua gear bergolek tanpa gelinciran."
   ],
   [
    "Kuasa",
    "Kerja yang dilakukan sesaat. Dalam putaran, ia adalah tork didarab dengan kelajuan."
   ],
   [
    "Sudut tekanan",
    "Sudut di mana satu gigi menekan gigi yang lain. Biasanya 20 darjah."
   ],
   [
    "Larian omboh",
    "Laluan omboh dari satu hujung ke hujung yang lain."
   ],
   [
    "Tork",
    "Daya putaran: daya didarab dengan panjang tuas."
   ],
   [
    "Undercut",
    "Penipisan pada pangkal gigi bagi gear dengan bilangan gigi yang sedikit. Ia disebabkan oleh alat pemotong."
   ],
   [
    "Kelikatan",
    "Tahap kepekatan cecair. Minyak panas lebih cair daripada minyak sejuk."
   ]
  ]
 },
 "meth": {
  "title": "Cara Mechanica mengira",
  "description": "Apa yang tepat dalam model kami, apa yang dipermudahkan dan apa yang tidak diambil kira, bagi setiap mekanisme.",
  "lead": "Setiap nombor mempunyai salah satu daripada tiga label. Berikut adalah maksud di sebaliknya."
 },
 "ws": {
  "title": "Penjana gear: fail STL, DXF dan SVG",
  "description": "Reka sepasang gear, gear gelang atau set planet, lihat pergerakan gigi dan muat turun fail untuk pencetakan 3D, pemotongan laser atau CAD.",
  "h1": "Bengkel gear",
  "lead": "Tetapkan saiz, lihat pergerakan gigi gear dan ambil fail untuk pencetak 3D, laser atau CAD.",
  "kinds": [
   "Dua gear",
   "Gear dalam gelang",
   "Set planet"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Gigi, gear pertama",
   "z2": "Gigi, gear kedua",
   "zs": "Gigi, matahari",
   "zp": "Gigi, planet",
   "zr": "Gigi, gelang",
   "n": "Bilangan planet",
   "angle": "Sudut tekanan",
   "width": "Ketebalan, mm",
   "shape": "Lubang aci",
   "hole": "Saiz lubang, mm",
   "play": "Jarak gigi untuk pencetakan, mm"
  },
  "shapes": [
   "Bulat",
   "Bentuk-D",
   "Heksagon"
  ],
  "r": {
   "ratio": "Nisbah gear",
   "a": "Jarak antara aci, mm",
   "d1": "Diameter luar, pertama, mm",
   "d2": "Diameter luar, kedua, mm",
   "rim": "Diameter luar gelang, mm",
   "contact": "Gigi yang bersentuhan",
   "zr": "Gigi pada gelang"
  },
  "bad": {
   "hole": "Lubang terlalu besar: ia mencecah gigi.",
   "clash": "Gelang memerlukan sekurang-kurangnya sepuluh gigi lebih banyak daripada gear di dalamnya.",
   "fit": "Set ini tidak boleh dipasang: jumlah gigi matahari dan gelang mesti boleh dibahagi dengan bilangan planet.",
   "touch": "Planet bersentuhan antara satu sama lain. Kurangkan bilangan planet atau gunakan gear matahari yang lebih besar.",
   "thin": "Gigi sedikit: bahagian akar diringankan seperti hasil pemotongan sebenar. Gear berfungsi, tetapi ia lebih lemah.",
   "point": "Gigi akan menjadi tajam, jadi ia dibuat sedikit lebih pendek."
  },
  "files": "Fail",
  "svgT": "Garisan luar untuk lukisan dan laser",
  "dxfT": "Garisan luar untuk CAD dan laser",
  "stlT": "Model pepejal untuk pencetakan 3D",
  "run": "Pusing",
  "stop": "Berhenti",
  "link": "Salin pautan",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Mencetak",
    "Tinggalkan jarak gigi 0.1–0.2 mm. Jika gear tersangkut, tambahkan sedikit lagi."
   ],
   [
    "Bentuk tepat",
    "Gigi adalah profil evolven sebenar dengan bahagian akar seperti hasil pemotongan rata. Unit dalam milimeter."
   ],
   [
    "Kekuatan",
    "Alatan ini tidak memeriksa sama ada gear dapat menampung beban anda."
   ]
  ]
 },
 "sh": {
  "title": "Lembaran kerja fizik mesin, berserta jawapan",
  "description": "Buat lembaran kerja boleh cetak tentang enjin, gear, brek, pam dan motor. Setiap pelajar mendapat nombor berbeza, dan jawapan telah tersedia.",
  "h1": "Lembaran kerja",
  "lead": "Masalah yang sama, nombor berbeza untuk setiap pelajar. Jawapan disediakan pada halaman berasingan.",
  "topics": "Topik",
  "count": "Masalah",
  "variants": "Varian",
  "make": "Nombor lain",
  "print": "Cetak atau simpan sebagai PDF",
  "answers": "Jawapan",
  "variant": "Varian {n}",
  "name": "Nama",
  "cls": "Kelas",
  "key": "Dengan jawapan",
  "link": "Salin pautan",
  "pick": "Pilih sekurang-kurangnya satu topik.",
  "q": {
   "swept": [
    "Silinder mempunyai diameter {b} mm dan langkah {s} mm. Berapakah isi padu yang disapu oleh omboh?",
    "cm³"
   ],
   "ratio": [
    "Omboh menyapu {v} cm³, dan {c} cm³ baki di atasnya pada kedudukan atas. Cari nisbah mampatan.",
    ""
   ],
   "piston": [
    "Langkah ialah {s} mm dan aci berputar pada {n} rpm. Cari kelajuan purata omboh.",
    "m/s"
   ],
   "sun": [
    "Gear planet mempunyai {s} gigi pada gear matahari dan {r} pada gear gelang. Gear gelang dikekalkan dan gear matahari digerakkan. Berapa kalikah lebih perlahan pembawa planet berputar?",
    ""
   ],
   "planet": [
    "Gear matahari mempunyai {s} gigi dan gear gelang {r}. Berapakah bilangan gigi bagi setiap gear planet?",
    ""
   ],
   "outer": [
    "Kereta membelok dengan jejari {r} m. Jarak antara roda ialah 1.5 m dan berputar pada purata {n} rpm. Berapakah kelajuan roda luar?",
    "rpm"
   ],
   "clamp": [
    "Tekanan brek ialah {p} bar dan diameter omboh ialah {d} mm. Dengan daya berapakah ia menekan pad brek?",
    "kN"
   ],
   "heat": [
    "Kereta seberat {m} kg berhenti dari kelajuan {v} km/j. Berapakah haba yang diserap oleh brek?",
    "kJ"
   ],
   "stop": [
    "Kereta bergerak pada {v} km/j dan perlahan pada {a} m/s². Cari jarak membrek.",
    "m"
   ],
   "flow": [
    "Pam menggerakkan {v} cm³ setiap putaran pada {n} rpm. Kecekapan volumetriknya ialah {e} %. Cari kadar alir.",
    "l/min"
   ],
   "hydro": [
    "Pam membekalkan {q} l/min pada {p} bar. Cari kuasa aliran.",
    "kW"
   ],
   "hertz": [
    "Motor mempunyai {m} magnet dan berputar pada {n} rpm. Cari frekuensi arus.",
    "Hz"
   ],
   "shaft": [
    "Motor menghasilkan {t} N·m pada {n} rpm. Cari kuasanya.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Pembelian dan pemulangan wang",
  "seller": "Penjual",
  "title": "Pelan",
  "description": "Makmal adalah percuma. Pelan berbayar menambah fail gear untuk cetakan 3D dan CAD, lembaran kerja untuk satu kelas, serta gambar dan video model bersaiz besar.",
  "lead": "Makmal, latihan dan glosari adalah percuma untuk semua dan akan kekal begitu.",
  "free": "Percuma",
  "pro": "Bengkel",
  "now": "Pembayaran belum dibuka. Buat masa ini, semua alatan di bawah adalah percuma untuk digunakan.",
  "rows": [
   [
    "Semua mekanisme dan eksperimen",
    1,
    1
   ],
   [
    "Reka bentuk gear dan garis luar SVG",
    1,
    1
   ],
   [
    "Fail STL dan DXF",
    0,
    1
   ],
   [
    "Lembaran kerja, satu varian",
    1,
    1
   ],
   [
    "Lembaran kerja, sehingga 30 varian dengan jawapan",
    0,
    1
   ],
   [
    "Gambar sehingga 1600 px",
    1,
    1
   ],
   [
    "Gambar 4K tanpa latar belakang, dan video",
    0,
    1
   ],
   [
    "Penggunaan gambar dan fail dalam kerja berbayar",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Satu bulan",
   "year": "Satu tahun",
   "school": "Sekolah, satu tahun"
  },
  "planT": {
   "month": "seorang",
   "year": "seorang individu",
   "school": "semua guru di satu sekolah"
  },
  "ways": {
   "card": "Kad, PayPal, Apple Pay",
   "kz": "Kad dikeluarkan di Kazakhstan",
   "crypto": "Mata wang kripto"
  },
  "pay": "Cara pembayaran",
  "have": "Saya mempunyai kunci",
  "keyL": "Kunci akses",
  "use": "Gunakan kunci",
  "bad": "Kunci ini tidak sah. Pastikan anda menyalin semuanya.",
  "ok": "Bengkel dibuka sehingga {d}.",
  "wait": "Menunggu pengesahan pembayaran. Halaman ini akan dikemas kini secara automatik.",
  "save": "Simpan kunci ini. Ia akan membuka alatan pada peranti anda yang lain.",
  "once": "Satu pembayaran, tiada pembaharuan automatik.",
  "back": "Jika alatan tidak sesuai, hubungi kami dalam masa 14 hari dan kami akan memulangkan wang anda.",
  "need": "Ini memerlukan pelan Bengkel.",
  "yes": "ya",
  "no": "tidak"
 },
 "media": {
  "pic": "Gambar",
  "pic4": "Gambar 4K",
  "vid": "Video",
  "rec": "Merakam…",
  "no3d": "Mulakan 3D dahulu",
  "noVid": "Pelayar ini tidak boleh merakam video"
 },
 "site": {
  "tagline": "Lihat tembus mesin",
  "skip": "Langkau ke kandungan",
  "home": "Makmal",
  "lang": "Bahasa",
  "foot": "Model berfungsi mekanisme sebenar. Ubah dimensi dan lihat tindak balas mesin tersebut.",
  "pages": {
   "about": "Tentang",
   "privacy": "Privasi",
   "terms": "Terma",
   "contact": "Hubungi"
  }
 },
 "home": {
  "title": "Mechanica: enjin berfungsi yang boleh dilihat tembus dan diubah suai",
  "description": "Lihat bahagian dalam enjin yang sedang berfungsi dalam 3D. Sembunyikan dan asingkan komponen, ubah mampatan, strok atau pemasa injap dan lihat tindak balas tekanan, kuasa dan kelegaan.",
  "open": "Semua tentang enjin ini",
  "next": "Mekanisme lain"
 },
 "ui": {
  "play": "Jalankan",
  "pause": "Jeda",
  "step": "Langkah 1°",
  "speedL": "Kelajuan",
  "casing": "Perumah",
  "solid": "Utuh",
  "glass": "Tembus pandang",
  "cutaway": "Keratan rentas",
  "open": "Leraikan",
  "spread": "Jarak antara komponen",
  "reset": "Tetap semula",
  "zin": "Zum masuk",
  "zout": "Zum keluar",
  "full": "Skrin penuh",
  "names": "Label",
  "close": "Tutup",
  "find": "Cari komponen",
  "none": "Komponen tidak wujud",
  "only": "Hanya ini",
  "all": "Semua komponen",
  "hide": "Sembunyi",
  "show": "Tunjuk",
  "part": "Komponen",
  "list": "Senarai komponen",
  "exp": "Bagaimana jika…",
  "pick": "Pilih komponen dalam senarai atau klik pada model.",
  "save": "Simpan",
  "share": "Pautan",
  "csv": "Muat turun CSV",
  "saved": "Disimpan dalam pelayar ini",
  "noStore": "Pelayar tidak membenarkan penyimpanan",
  "copied": "Pautan disalin",
  "copy": "Salin pautan",
  "del": "Padam",
  "mine": "Eksperimen disimpan",
  "base": "Versi asal",
  "was": "adalah",
  "tick": "Penanda biru menunjukkan versi asal.",
  "start3d": "Jalankan 3D",
  "load3d": "Memuatkan model",
  "fail3d": "Model gagal dimuatkan. Periksa sambungan dan cuba lagi.",
  "retry": "Cuba lagi",
  "marks": [
   "tepat",
   "dipermudahkan",
   "secara konvensional"
  ],
  "marksH": "Dari mana angka ini diperoleh",
  "marksT": [
   "geometri mekanisme",
   "model pembelajaran dengan formula yang diterbitkan",
   "warna dan cahaya, tanpa pengiraan"
  ],
  "res": "Hasil",
  "lab": "Buka di makmal",
  "partsH": "Komponen",
  "how": "Apa yang boleh dicuba",
  "model": "Tahap ketepatan model ini",
  "noGl": "Pelayar anda tidak dapat memaparkan 3D di sini. Nombor dan penerangan setiap bahagian masih berfungsi."
 },
 "eng": {
  "short": "Enjin",
  "lines": [
   "Tekanan",
   "Injap masukan",
   "Injap ekzos"
  ],
  "turn": "Sudut aci engkol",
  "name": "Enjin petrol empat tak",
  "title": "Cara enjin empat tak berfungsi: model 3D interaktif",
  "description": "Jalankan, potong dan leraikan enjin petrol empat tak dalam 3D. Ubah langkah, mampatan, pendikit dan pemasaan cam serta lihat kuasa, tekanan dan kelegaan injap.",
  "lead": "Satu silinder, dua injap, 720 darjah putaran aci engkol. Semua pada skrin bergerak mengikut pengiraan yang sama.",
  "strokes": [
   [
    "Masukan",
    "Omboh bergerak turun dan injap masukan yang terbuka membenarkan campuran bahan api dan udara masuk."
   ],
   [
    "Mampatan",
    "Kedua-dua injap ditutup. Omboh memampatkan campuran, dan ia menjadi panas."
   ],
   [
    "Kuasa",
    "Percikan api menyalakan campuran. Tekanan menolak omboh ke bawah: satu-satunya langkah yang menghasilkan kerja."
   ],
   [
    "Ekzos",
    "Injap ekzos terbuka dan omboh yang naik menolak gas pembakaran keluar."
   ]
  ],
  "groups": [
   [
    "Kumpulan omboh",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Laluan injap",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Perumah dan pencucuhan",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diameter",
  "strokeN": "Langkah",
  "pNow": "Tekanan",
  "mps": "Kelajuan purata",
  "k": {
   "stroke": "Langkah omboh",
   "cr": "Nisbah mampatan",
   "throttle": "Beban (pendikit)",
   "rpm": "Kelajuan enjin",
   "timing": "Ralat pemasaan cam"
  },
  "r": {
   "power": "Kuasa, kW",
   "torque": "Tork, N·m",
   "eff": "Kecekapan, %",
   "ve": "Pengisian udara, %",
   "peak": "Tekanan puncak, bar",
   "piston": "Dinih omboh, °C",
   "exhaust": "Ekzos, °C",
   "retard": "Kelewatan pencucuhan, °",
   "clear": "Injap ke omboh, mm",
   "cc": "Sesaran, cm³"
  },
  "shareH": "Ke mana tenaga bahan api pergi",
  "energy": {
   "work": "Kerja",
   "friction": "Geseran",
   "heat": "Penyejukan",
   "exhaust": "Ekzos"
  },
  "best": "sehingga {v} pada {n}",
  "tPis": "Suhu dinih",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Injap melanggar omboh. Dengan pemasaan ini, enjin sebenar akan musnah.",
   "stall": "Enjin mati: kerja gas tidak cukup untuk mengatasi geseran dan pam udara.",
   "knock": "Detonasi: pencucuhan sudah lewat ke tahap maksimum, tetapi petrol oktana 95 masih meletup sendiri.",
   "speed": "Kelajuan purata omboh melebihi 20 m/s, tahap enjin lumba."
  },
  "strokesH": "Empat tak",
  "parts": {
   "piston": [
    "Omboh",
    "Menerima tekanan gas dan menyalurkannya ke rod penyambung. Gelang omboh mengedapnya terhadap dinding silinder.",
    "Jika rosak: ring yang haus membenarkan gas dan minyak terlepas, kuasa menurun dan ekzos mengeluarkan asap."
   ],
   "rod": [
    "Rod penyambung",
    "Menghubungkan omboh dengan aci engkol dan menukarkan gerakan lurus kepada putaran.",
    "Jika rosak: rod yang patah biasanya akan menembusi kotak engkol."
   ],
   "crankshaft": [
    "Aci engkol",
    "Mengumpul tolakan omboh sebagai tork. Roda tenaga mengimbangi jisim yang bergerak.",
    "Jika rosak: galas yang haus akan berbunyi ketuk, kemudian aci akan jem."
   ],
   "flywheel": [
    "Roda tenaga",
    "Menyimpan tenaga daripada kitaran pembakaran dan membawa enjin melalui tiga kitaran yang lain.",
    "Tanpa ia: enjin silinder tunggal akan mati pada kelajuan rendah."
   ],
   "camshafts": [
    "Aci sesondol",
    "Cam menggerakkan injap. Ia berputar pada separuh kelajuan aci engkol, jadi setiap injap terbuka sekali dalam dua putaran.",
    "Jika rosak: cam yang haus membuka injap dengan kurang, menyebabkan silinder tidak mendapat udara dengan baik."
   ],
   "valves": [
    "Injap dan spring",
    "Membenarkan campuran masuk dan gas pembakaran keluar. Spring menutup injap dan menekannya pada cam.",
    "Jika rosak: injap yang bocor menyebabkan kehilangan mampatan; injap yang terbakar perlu diganti."
   ],
   "timing": [
    "Tali sawat pemasa",
    "Menyelaraskan aci sesondol dengan aci engkol pada nisbah dua kepada satu.",
    "Jika rosak: injap berhenti manakala omboh terus bergerak, dan dalam banyak enjin mereka akan berlanggar."
   ],
   "plug": [
    "Palam pencucuh",
    "Mencetuskan pembakaran campuran sejurus sebelum omboh sampai ke kedudukan atas.",
    "Jika rosak: silinder mengalami kegagalan pembakaran dan bahan api yang tidak terbakar masuk ke ekzos."
   ],
   "head": [
    "Kepala silinder",
    "Menutup silinder dari atas dan memegang lubang, injap dan palam pencucuh.",
    "Jika rosak: kepala silinder yang bengkok menyebabkan gas atau bahan penyejuk bocor melalui gasket."
   ],
   "block": [
    "Blok silinder",
    "Memandu omboh. Bahan penyejuk mengalir melalui jaket biru di sekeliling silinder.",
    "Jika rosak: tanpa bahan penyejuk, omboh akan mengembang dan mencalarkan dinding silinder."
   ],
   "crankcase": [
    "Kotak engkol",
    "Memegang galas aci engkol dan minyak.",
    "Jika rosak: kekurangan minyak akan merosakkan galas terlebih dahulu."
   ]
  },
  "tries": [
   [
    "Gerakkan injap supaya melanggar omboh",
    "Naikkan mampatan ke 13 dan gerakkan ralat pemasa cam ke −60°. Kelegaan jatuh ke sifar, seperti kesan tali sawat pemasa yang melompat. Enjin juga sukar untuk memacu."
   ],
   [
    "Tukar strok kepada kelajuan",
    "Strok yang lebih panjang memberikan lebih tork pada kelajuan rendah. Pada 7000 rpm, silinder tidak sempat diisi, geseran meningkat dan kuasa menurun."
   ],
   [
    "Tutup pendikit",
    "Perhatikan kecekapan menurun. Enjin kini menggunakan tenaga hanya untuk menyedut udara melalui pendikit yang tertutup, sebab itulah enjin petrol sangat boros pada beban ringan."
   ],
   [
    "Cetuskan detunasi",
    "Mampatan 13, pendikit penuh, kelajuan rendah. Pemasaan pembakaran dialihkan semakin lewat untuk menyelamatkan enjin, tetapi pada petrol oktana 95, ia tidak lagi mencukupi."
   ]
  ],
  "modelText": [
   "Gerakan adalah tepat: omboh, rod penyambung, injap dan aci sesondol mengikut geometri sebenar mekanisme engkol-piston dan penolak cam rata.",
   "Tekanan dan suhu dikira langkah demi langkah mengikut sudut aci engkol. Udara melalui pendikit dan injap terbuka, campuran mengambil masa untuk terbakar, sebahagian haba diserap ke dinding dan geseran mengambil sebahagian kerja. Formula yang digunakan adalah: pemindahan haba mengikut Woschni (1967), geseran mengikut Chen dan Flynn (1965), dan detunasi mengikut Douaud dan Eyzat (1978) untuk petrol oktana 95.",
   "Kami telah menyemaknya dengan Opel C20NE: saiz yang sama 86 × 86 mm, mampatan 9.2, kadar 170 N·m dan 85 kW, atau 42.5 N·m dan 21 kW setiap silinder. Model dengan dimensi tersebut memberikan sehingga 39 N·m dan 14 kW. Tork adalah hampir sama. Pada kelajuan tinggi, model ini lebih lemah kerana injapnya lebih kecil dan ia tidak mengambil kira gelombang udara dalam paip pengambilan.",
   "Pengayaan campuran, permulaan sejuk dan kehausan tidak diambil kira. Suhu dan kuasa adalah anggaran. Jangan gunakan angka ini untuk mereka bentuk atau membaiki enjin."
  ]
 },
 "planetary": {
  "short": "Kotak gear",
  "lines": [
   "Input",
   "Output"
  ],
  "turn": "Sudut aci input",
  "name": "Set gear planet",
  "title": "Cara gear planet berfungsi: model 3D interaktif",
  "description": "Tahan gear gelang, pembawa atau gear matahari dan lihat satu set gear memperlahankan atau berpusing ke belakang. Tukar bilangan gigi dan gear planet serta baca tork dan beban gigi.",
  "lead": "Gear yang sama memberikan tiga nisbah berbeza. Yang penting ialah bahagian mana yang anda tahan: kotak gear automatik, gerudi tanpa kord dan turbin angin semuanya berfungsi dengan cara ini.",
  "strokes": [
   [
    "Gear gelang ditahan",
    "Input pada gear matahari, output pada pembawa. Pengurangan paling kuat, pusingan ke arah yang sama."
   ],
   [
    "Pembawa ditahan",
    "Input pada gear matahari, output pada gear gelang. Gear planet berputar di tempatnya dan gear gelang berpusing ke belakang: ini adalah gear undur."
   ],
   [
    "Gear matahari ditahan",
    "Input pada gear gelang, output pada pembawa. Pengurangan ringan, pusingan ke arah yang sama."
   ]
  ],
  "groups": [
   [
    "Gear",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Pembawa",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Perumah",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Gigi",
  "dia": "Diameter pikul",
  "spin": "Putaran pada paksi",
  "force": "Daya pada gigi",
  "k": {
   "zs": "Gigi gear matahari",
   "n": "Gear planet",
   "torque": "Tork input",
   "rpm": "Kelajuan input"
  },
  "r": {
   "out": "Tork output, N·m",
   "stress": "Tekanan gigi, MPa",
   "ratio": "Nisbah gear",
   "rpmOut": "Kelajuan output, rpm",
   "eff": "Kecekapan gigi, %",
   "loss": "Haba geseran, W",
   "safety": "Faktor keselamatan gigi",
   "hold": "Tahanan penahan, N·m",
   "top": "Daya pada gear planet paling beban, N",
   "planet": "Kelajuan planet, rpm",
   "zp": "Gigi planet",
   "gap": "Jarak antara planet, mm"
  },
  "shareH": "Ke mana kuasa dihantar",
  "energy": {
   "useful": "Ke output",
   "sun": "Geseran pada gear matahari",
   "ring": "Geseran pada gear gelang"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Tidak boleh dipasang: jumlah gigi gear matahari dan gear gelang mesti boleh dibahagi dengan bilangan planet. Planet merah tidak sepadan dengan gigi gear gelang.",
   "touch": "Tidak boleh dipasang: gear planet bersentuhan antara satu sama lain. Gunakan bilangan planet yang lebih sedikit atau gear matahari yang lebih besar.",
   "over": "Lebihan beban: tekanan melebihi had untuk keluli keras. Gigi akan mula mengalami pengelupasan.",
   "near": "Hampir had: baki kurang daripada 20%."
  },
  "locked": "Gear tersangkut dan tidak berputar",
  "strokesH": "Tiga gear dalam satu",
  "ringT": "Gigi gear gelang",
  "module": "Modul gigi",
  "range": "Pengurangan",
  "parts": {
   "sun": [
    "Gear matahari",
    "Terletak di tengah dan menyentuh semua gear planet serentak, jadi daya dibahagikan di antara mereka.",
    "Jika rosak: giginya bekerja lebih kerap daripada yang lain dan biasanya mengalami pengelupasan dahulu."
   ],
   "planets": [
    "Gear planet",
    "Bergerak di antara gear matahari dan gear gelang. Setiap satu berputar pada pinnya dan bergerak mengelilingi gear matahari bersama pembawa planet.",
    "Jika rosak: serpihan gigi yang patah akan masuk ke dalam celah gigi lain dan menyebabkan kotak gear tersangkut."
   ],
   "ring": [
    "Gear gelang",
    "Giginya berada di bahagian dalam. Gear planet menolak gear gelang apabila ia menggerakkan pembawa planet.",
    "Jika pengunci tergelincir: gear gelang berputar bebas dan tork output hilang."
   ],
   "carrier": [
    "Pembawa planet",
    "Memastikan pin gear planet berada pada jarak yang sama dan menyatukan pergerakannya ke satu aci.",
    "Jika rosak: pin yang bengkok akan memiringkan gear planet, dan seluruh beban akan jatuh pada hujung gigi."
   ],
   "bearings": [
    "Galas jarum",
    "Setiap gear planet berputar pada penggelek nipis di sekeliling pinnya. Dua celah gigi menekan galas pada masa yang sama.",
    "Jika rosak: tanpa minyak, penggelek akan menjadi terlalu panas, gear planet akan berbunyi bising dan tersangkut."
   ],
   "housing": [
    "Perumah",
    "Memastikan aci berada pada satu paksi, menampung minyak dan menahan daya daripada pengunci.",
    "Jika rosak: jika bolt longgar, seluruh perumah akan berpusing mengikut tork."
   ],
   "cover": [
    "Penutup depan",
    "Menutup gear dan memegang galas aci input.",
    "Jika rosak: minyak bocor keluar melalui kedap yang haus."
   ],
   "lock": [
    "Pengunci",
    "Memegang salah satu daripada tiga komponen. Dalam kotak gear automatik, brek dan klac melakukan tugas ini.",
    "Tanpa pengunci: semuanya berputar bebas dan output tidak mempunyai daya."
   ]
  },
  "tries": [
   [
    "Pasang yang mustahil",
    "Gunakan gear matahari dengan 26 gigi dan tiga gear planet. 26 + 84 = 110 tidak boleh dibahagi dengan tiga, dan gear planet tidak sepadan dengan gear gelang."
   ],
   [
    "Aktifkan gear undur",
    "Tahan pembawa planet. Gear adalah sama, namun output berputar ke arah bertentangan, 3.5 kali lebih perlahan daripada input."
   ],
   [
    "Gandakan gear planet",
    "Enam gear planet berbanding tiga tidak menggandakan kekuatan: disebabkan ketidaktepatan, gear yang paling terbeban menanggung 44% lebih banyak daripada purata. Bandingkan dengan tiga gear pada gear matahari yang sama."
   ],
   [
    "Beban berlebihan pada gigi",
    "Naikkan tork masukan kepada 170 N·m. Faktor keselamatan jatuh di bawah satu. Gear matahari yang lebih besar akan mengembalikannya, tetapi nisbah pengurangan menjadi lebih kecil."
   ]
  ],
  "modelText": [
   "Gerakan dan geometri adalah tepat: gigi adalah evolven sebenar, modul 1.5 mm, sudut tekanan 20°. Semua kelajuan adalah berdasarkan bilangan gigi. Semakan pemasangan juga adalah tepat.",
   "Geseran gigi menggunakan faktor kehilangan Ohlendorf (1958) dan formula geseran Schlenk (1994). Tekanan gigi mengikut Hertz, dan had 1240 MPa adalah nilai AGMA untuk keluli terkarbon dan dikeraskan. Ketidakseimbangan antara gear planet adalah 1.10 untuk tiga, 1.25 untuk empat, 1.35 untuk lima dan 1.44 untuk enam, seperti dalam IEC 61400-4.",
   "Sebagai perbandingan, Neugart menyenaraikan kecekapan 97–98% untuk kotak gear planet satu peringkat mereka. Model ini memberikan kira-kira 99% kerana ia hanya mengira geseran gigi. Kedap, galas dan pengadukan minyak mengambil baki selebihnya.",
   "Patah gigi pada akar, hentakan, kehausan dan pemanasan minyak tidak diambil kira. Jangan gunakan angka ini untuk mereka bentuk kotak gear."
  ]
 },
 "pagesText": {
  "about": [
   "Mengenai Mechanica",
   "Mechanica adalah koleksi mekanisme yang berfungsi dalam pelayar web. Setiap model dibina daripada dimensinya sendiri, jadi apabila anda mengubah satu bahagian, bentuk, gerakan dan angka akan berubah bersama.",
   "Setiap model menyatakan apa yang dikira secara tepat dan apa yang dipermudahkan.",
   "Mechanica adalah sebahagian daripada Disserio."
  ],
  "privacy": [
   "Privasi",
   "Model berjalan dalam pelayar anda. Tetapan yang anda pilih dan eksperimen yang anda simpan kekal pada peranti anda dan tidak dihantar kepada kami.",
   "Kami tidak memerlukan akaun.",
   "Beberapa halaman rujukan memaparkan iklan daripada Google. Google mungkin menggunakan kuki untuk memaparkan, mengukur dan menyesuaikan iklan tersebut. Anda boleh menyekat atau memadam kuki dalam pelayar anda dan menutup personalisasi iklan di adssettings.google.com."
  ],
  "terms": [
   "Terma",
   "Model ini adalah untuk pembelajaran. Jangan gunakannya untuk mereka bentuk, membaiki atau mensijilkan mesin.",
   "Anda boleh memaut ke mana-mana halaman dan menunjukkan model ini di dalam kelas."
  ],
  "contact": [
   "Hubungi",
   "Jumpa kesilapan dalam mekanisme atau ingin mencadangkan mekanisme seterusnya? Tulis kepada info@soavtor.org."
  ]
 },
 "nf": [
  "Bahagian ini hilang",
  "Tiada halaman di alamat ini. Enjin di sini tidak mempunyai omboh, jadi ia juga tidak akan bergerak ke mana-mana.",
  "Ke makmal"
 ]
};
