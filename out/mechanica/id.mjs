// Indonesian. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferensial",
  "lines": [
   "Roda kiri",
   "Roda kanan"
  ],
  "turn": "Sudut poros propeller",
  "name": "Diferensial",
  "title": "Cara kerja diferensial: model 3D interaktif",
  "description": "Bawa poros melalui tikungan, letakkan satu roda di atas es dan kunci diferensial. Lihat perubahan kecepatan, torsi, dan daya tarik setiap roda.",
  "lead": "Saat berbelok, roda luar menempuh jarak lebih jauh daripada roda dalam. Diferensial memungkinkan keduanya berputar dengan kecepatan berbeda namun tetap menggerakkan keduanya.",
  "strokes": [
   [
    "Terbuka",
    "Roda dapat berputar dengan kecepatan berbeda, tetapi keduanya selalu menerima torsi yang sama."
   ],
   [
    "Terkunci",
    "Kedua roda berputar bersamaan. Roda dengan traksi dapat mengambil hampir seluruh torsi."
   ]
  ],
  "groups": [
   [
    "Gigi akhir",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Diferensial",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Poros roda",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Gigi",
  "spin": "Kecepatan",
  "leftW": "Roda kiri",
  "rightW": "Roda kanan",
  "final": "Rasio gigi akhir",
  "track": "Jarak antar roda",
  "k": {
   "turn": "Radius putar",
   "left": "Traksi, roda kiri",
   "right": "Traksi, roda kanan",
   "torque": "Torsi pada poros",
   "speed": "Kecepatan mobil",
   "lock": "Diferensial"
  },
  "r": {
   "pull": "Daya tarik poros, N",
   "tr": "Torsi, roda kanan, N·m",
   "tl": "Torsi, roda kiri, N·m",
   "nl": "Roda kiri, rpm",
   "nr": "Roda kanan, rpm",
   "cage": "Cangkang, rpm",
   "spider": "Gigi satelit pada porosnya, rpm",
   "hill": "Kemiringan yang dapat didaki mobil 1.600 kg, %",
   "used": "Torsi yang sampai ke jalan, %",
   "scrub": "Torsi puntir antar roda, N·m"
  },
  "shareH": "Roda mana yang mendapat tenaga",
  "energy": {
   "left": "Kiri",
   "right": "Kanan"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/jam",
   "rpm": "rpm",
   "turns": "putaran",
   "straight": "lurus"
  },
  "warn": {
   "spin": "Satu roda berputar. Roda lainnya tidak mendapat torsi lebih dari roda yang berputar, sehingga mobil hampir tidak bergerak.",
   "both": "Kedua roda berputar: torsi lebih besar daripada yang dapat diterima jalan.",
   "wind": "Terkunci saat berbelok: roda tidak dapat berputar dengan kecepatan berbeda, sehingga ban selip dan poros mengalami puntiran."
  },
  "strokesH": "Terbuka dan terkunci",
  "parts": {
   "pinion": [
    "Pinion penggerak",
    "Meneruskan rotasi poros propeller ke poros roda dan memutarnya sebesar 90°.",
    "Jika rusak: pinion yang aus akan berdengung saat beban dan kemudian kehilangan gigi."
   ],
   "crown": [
    "Roda gigi mahkota",
    "Memiliki jumlah gigi hampir empat kali lipat dari pinion, sehingga berputar lebih lambat dengan torsi lebih besar.",
    "Jika rusak: poros akan mengetuk sekali setiap putaran dan daya gerak hilang."
   ],
   "cage": [
    "Cangkang",
    "Dibaut ke roda gigi mahkota dan membawa gigi-gigi kecil bersamanya.",
    "Jika rusak: gigi-gigi kehilangan kelurusan dan patah."
   ],
   "spiders": [
    "Gigi satelit",
    "Pada jalan lurus mereka tidak berputar pada porosnya. Saat berbelok mereka menggelinding, memperlambat satu roda dan mempercepat roda lainnya.",
    "Jika rusak: setelah slip roda yang lama tanpa oli yang cukup, gigi akan macet pada porosnya."
   ],
   "sides": [
    "Roda gigi samping",
    "Satu untuk setiap roda. Keduanya bersentuhan dengan roda gigi satelit yang sama, sehingga keduanya menerima torsi yang sama.",
    "Jika salah satu rusak: tidak ada roda yang bergerak."
   ],
   "shafts": [
    "Poros roda",
    "Menyalurkan torsi dari roda gigi samping ke roda.",
    "Jika salah satu patah: diferensial terbuka berhenti menggerakkan kedua roda."
   ],
   "wheels": [
    "Roda",
    "Titik putih menunjukkan sejauh mana setiap roda berputar.",
    "Jika ukuran ban berbeda: roda gigi satelit akan berputar terus-menerus dan aus."
   ],
   "housing": [
    "Rumah poros",
    "Menahan roda gigi di tempatnya, menampung oli, dan menahan beban mobil.",
    "Jika rusak: oli bocor melalui seal dan roda gigi bekerja tanpa pelumasan."
   ]
  },
  "tries": [
   [
    "Ambil tikungan tajam",
    "Atur radius ke 5 m. Roda luar berputar 35% lebih cepat dari roda dalam, dan torsi tetap sama."
   ],
   [
    "Letakkan roda di atas es",
    "Turunkan cengkeraman roda kiri ke 0,05. Roda kanan berada di jalan kering, namun gaya tarik turun menjadi 400 N."
   ],
   [
    "Kunci",
    "Es yang sama di jalan lurus, tetapi dalam kondisi terkunci. Roda kering mengambil torsi dan gaya tarik kembali ke 1.804 N."
   ],
   [
    "Kunci saat berbelok",
    "Sekarang penguncian justru merugikan: ban harus slip, dan roda bekerja melawan satu sama lain."
   ]
  ],
  "modelText": [
   "Kecepatan rotasi tepat: sesuai dengan jumlah gigi, radius belok, dan jarak 1,5 m antar roda. Giginya adalah roda gigi payung murni.",
   "Torsi disederhanakan. Diferensial terbuka membaginya secara merata, dan roda dengan cengkeraman terendah menjadi pembatas. Setiap roda menahan 4.000 N dengan radius 0,31 m.",
   "Kecepatan putaran roda yang slip hanya untuk simulasi. Gesekan di dalam roda gigi, slip ban, dan perpindahan beban saat berbelok tidak diperhitungkan. Saat terkunci di tikungan, efek puntir diestimasi dari cengkeraman ban yang lebih lemah.",
   "Diferensial slip-terbatas (LSD) asli bekerja di antara dua kondisi ini."
  ]
 },
 "brake": {
  "short": "Rem",
  "step": "Langkah",
  "lines": [
   "Kecepatan",
   "Suhu cakram"
  ],
  "turn": "Momen pengereman",
  "name": "Rem cakram",
  "title": "Cara kerja rem cakram: model 3D interaktif",
  "description": "Hentikan mobil dari kecepatan berapa pun dan lihat ke mana energi mengalir. Ubah tekanan, ukuran cakram dan piston, ulangi pengereman, dan lihat penurunan performa rem akibat panas.",
  "lead": "Rem mengubah gerakan menjadi panas. Injak pedal, dan dalam beberapa detik cakram menyerap seluruh energi yang diberikan mesin ke mobil.",
  "strokes": [
   [
    "Sepertiga pertama",
    "Sekarang lebih dari setengah energi terbuang, karena energi meningkat seiring kuadrat kecepatan."
   ],
   [
    "Sepertiga kedua",
    "Mobil melambat, sehingga cakram kurang panas."
   ],
   [
    "Sepertiga terakhir",
    "Hanya tersisa sekitar sepersepuluh bagian energi."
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
    "Menahan",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Suhu permukaan",
  "thick": "Ketebalan",
  "muN": "Gesekan terendah",
  "clampN": "Gaya jepit",
  "press": "Tekanan",
  "mass": "Beban pada roda ini",
  "k": {
   "speed": "Kecepatan",
   "bar": "Tekanan rem",
   "disc": "Diameter cakram",
   "bore": "Diameter piston",
   "stops": "Pengereman berturut-turut"
  },
  "r": {
   "dist": "Jarak berhenti, m",
   "peak": "Titik terpanas, °C",
   "time": "Waktu, s",
   "decel": "Perlambatan rata-rata, g",
   "clamp": "Gaya jepit, kN",
   "torque": "Torsi rem, N·m",
   "power": "Daya awal, kW",
   "heat": "Panas per satu pengereman, kJ",
   "bulk": "Cakram setelah berhenti, °C",
   "mu": "Gesekan kampas terendah"
  },
  "shareH": "Saat energi dilepaskan",
  "energy": {
   "first": "Sepertiga pertama",
   "second": "Sepertiga kedua",
   "third": "Sepertiga terakhir"
  },
  "u": {
   "kmh": "km/jam",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Mobil tidak berhenti dalam 90 detik.",
   "fade": "Fade: kampas terlalu panas dan daya cengkeram berkurang. Pedal ditekan sama, tetapi jarak bertambah.",
   "slip": "Ban mencapai batasnya. Tekanan lebih tidak akan memperpendek jarak berhenti; di sini ABS akan bekerja."
  },
  "strokesH": "Satu pengereman dalam tiga bagian",
  "parts": {
   "disc": [
    "Cakram rem",
    "Berputar bersama roda dan menyerap panas. Saluran di antara dua bagiannya memompa udara melaluinya.",
    "Jika gagal: cakram yang terlalu panas akan melengkung dan pedal akan berdenyut."
   ],
   "pads": [
    "Kampas rem",
    "Dua blok menekan cakram dari kedua sisi. Gesekannya menghasilkan torsi rem.",
    "Jika aus: logam bergesekan dengan logam dan mengikis cakram."
   ],
   "piston": [
    "Piston",
    "Fluida mendorongnya keluar dan ia menekan kampas bagian dalam ke cakram.",
    "Jika macet: kampas terus bergesekan dan cakram menjadi terlalu panas."
   ],
   "caliper": [
    "Kaliper mengambang",
    "Saat piston mendorong ke satu arah, kaliper bergeser ke arah lain dan menarik kampas bagian luar.",
    "Jika macet: hanya satu kampas yang bekerja dan cepat aus."
   ],
   "bracket": [
    "Bracket dan pin",
    "Menahan kaliper ke poros dan membiarkannya bergeser pada dua pin.",
    "Jika pin berkarat: kaliper tidak dapat memposisikan diri secara senter pada cakram."
   ],
   "line": [
    "Selang rem",
    "Menyalurkan tekanan dari pedal. Fluida hampir tidak dapat dikompresi, sehingga gaya sampai seketika.",
    "Jika udara atau uap masuk: pedal amblas dan rem tidak menggigit."
   ],
   "hub": [
    "Hub roda",
    "Menghubungkan cakram, roda, dan bantalan.",
    "Jika bantalan aus: roda berdengung dan cakram goyang."
   ]
  },
  "tries": [
   [
    "Lipat gandakan kecepatan",
    "Rem dari 200 km/jam, bukan 100. Jaraknya sekitar empat kali lebih panjang: 268 m, bukan 64 m."
   ],
   [
    "Panaskan rem secara berlebih",
    "Sepuluh pengereman berturut-turut. Cakram mencapai 550 °C dan pengereman terakhir hampir 50 % lebih panjang dari yang pertama."
   ],
   [
    "Tekan lebih kuat",
    "Pada 120 bar ban mencapai batasnya. Jaraknya 41 m, dan pada 100 bar hasilnya sama."
   ],
   [
    "Pasang cakram lebih besar",
    "Sepuluh pengereman yang sama dengan cakram 360 mm. Massa lebih besar dan tuas lebih panjang: 54 m alih-alih 95 m."
   ]
  ],
  "modelText": [
   "Gaya jepitnya tepat: tekanan dikali luas piston. Kampas rem luar ditekan dengan gaya yang sama.",
   "Pengereman dihitung dalam langkah kecil: kecepatan, jarak, dan panas yang masuk ke cakram. Satu roda menahan 400 kg, cengkeraman ban 0,95, dan semua panas masuk ke cakram.",
   "Gesekan kampas rem adalah 0,40 hingga 350 °C dan kemudian turun setengahnya pada 650 °C. Ini adalah bentuk tipikal, bukan produk tertentu. Kampas rem asli sangat bervariasi.",
   "Cakram terbuat dari besi cor abu-abu. Suhu permukaan menggunakan rumus fluks panas pada benda tebal, jadi ini adalah estimasi. Hot spot, kecepatan udara, dan perpindahan beban ke depan tidak diperhitungkan."
  ]
 },
 "pump": {
  "short": "Pompa",
  "lines": [
   "Debit",
   "Rata-rata"
  ],
  "turn": "Sudut roda gigi penggerak",
  "name": "Pompa roda gigi",
  "title": "Cara kerja pompa roda gigi: model 3D interaktif",
  "description": "Ikuti aliran oli di sekitar roda gigi dan lihat mengapa oli tidak mengalir balik. Ubah tekanan, kecepatan, celah, dan viskositas oli, lalu lihat debit dan efisiensinya.",
  "lead": "Dua roda gigi membawa oli di bagian luar dan menutup jalan kembali saat keduanya bertemu. Pompa seperti ini menyuplai oli mesin, ekskavator, dan mesin pres.",
  "strokes": [
   [
    "Didorong keluar",
    "Gigi masuk ke celah dan mendorong oli ke saluran keluar."
   ],
   [
    "Terisi",
    "Gigi merenggang, ruang membesar, dan oli mengalir masuk dari saluran masuk."
   ],
   [
    "Dibawa ke atas",
    "Dinding menutup celah. Oli bergerak bersama roda gigi."
   ],
   [
    "Menuju saluran keluar",
    "Celah mencapai saluran keluar dan bertemu tekanan tinggi."
   ]
  ],
  "groups": [
   [
    "Roda gigi",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Casing",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Tumpuan",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Gigi",
  "dia": "Diameter luar",
  "load": "Beban pada roda gigi",
  "module": "Modul gigi",
  "k": {
   "bar": "Tekanan",
   "rpm": "Kecepatan",
   "gap": "Celah ujung gigi",
   "oil": "Viskositas oli",
   "z": "Gigi",
   "width": "Lebar roda gigi"
  },
  "r": {
   "real": "Debit, l/menit",
   "eff": "Efisiensi, %",
   "V": "Volume perpindahan, cm³ per putaran",
   "leak": "Kebocoran balik, l/menit",
   "ev": "Efisiensi volumetrik, %",
   "torque": "Torsi poros, N·m",
   "pin": "Daya masuk, kW",
   "out": "Daya hidrolik, kW",
   "ripple": "Pulsasi debit, %",
   "speed": "Kecepatan ujung gigi, m/s",
   "force": "Beban samping pada roda gigi, kN"
  },
  "shareH": "Ke mana daya mengalir",
  "energy": {
   "oil": "Ke dalam oli",
   "leak": "Kebocoran",
   "drag": "Gesekan"
  },
  "u": {
   "bar": "bar",
   "rpm": "rpm",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/menit"
  },
  "warn": {
   "dry": "Tidak ada yang keluar: semua oli bocor kembali melalui celah.",
   "fill": "Terlalu cepat: celah mungkin tidak sempat terisi, dan pompa mulai mengalami kavitasi.",
   "worn": "Sepertiga minyak atau lebih bocor kembali. Ini adalah perilaku pompa yang aus."
  },
  "strokesH": "Jalur satu celah",
  "parts": {
   "drive": [
    "Roda gigi penggerak",
    "Motor memutarnya, dan ia memutar roda gigi kedua.",
    "Jika rusak: gigi yang tergores kotoran membuat minyak slip kembali."
   ],
   "driven": [
    "Roda gigi yang digerakkan",
    "Berputar ke arah berlawanan dan membawa setengah bagian minyaknya.",
    "Jika macet: poros patah atau penggerak mati."
   ],
   "body": [
    "Badan",
    "Dinding hampir menyentuh gigi dan mengunci minyak di dalam celah.",
    "Jika aus: tekanan mendorong roda gigi ke arah saluran masuk dan menggores dinding."
   ],
   "cover": [
    "Penutup",
    "Menutup ujung roda gigi. Celah di sini sama pentingnya dengan di ujung gigi.",
    "Jika bengkok: minyak bocor melewati permukaan roda gigi."
   ],
   "bushes": [
    "Bantalan",
    "Menahan beban samping, karena tekanan mendorong kedua roda gigi ke arah saluran masuk.",
    "Jika aus: roda gigi bergeser dari pusat dan merusak badan."
   ],
   "seal": [
    "Seal poros",
    "Menjaga minyak tetap di dalam pada bagian poros yang keluar dari penutup.",
    "Jika rusak: pompa menetes, atau menghisap udara."
   ],
   "ports": [
    "Saluran masuk dan keluar",
    "Biru adalah minyak dari tangki, oranye adalah minyak di bawah tekanan.",
    "Jika saluran masuk terlalu sempit: pompa meraung dan logam mengalami pitting."
   ]
  },
  "tries": [
   [
    "Auskan pompa",
    "Tingkatkan celah ujung dari 25 ke 80 µm. Kebocoran meningkat seiring pangkat tiga celah: 33 kali lipat."
   ],
   [
    "Panaskan minyak",
    "Minyak panas bersifat encer. Dengan 10 mPa·s dan 50 µm, pompa kehilangan hampir sepertiga debitnya."
   ],
   [
    "Gunakan lebih sedikit gigi",
    "Sembilan gigi alih-alih dua belas: debit lebih berdenyut, 23 % alih-alih 18 %."
   ],
   [
    "Putar perlahan",
    "Pada 200 rpm dengan celah 60 µm, semuanya bocor kembali dan tidak ada yang keluar."
   ]
  ],
  "modelText": [
   "Geometri dan perpindahan volume tepat untuk gigi evolvent asli: modul 3 mm, sudut tekan 20°. Denyutan berasal dari titik kontak gigi yang bergerak.",
   "Kebocoran adalah aliran laminer melalui celah sempit di ujung gigi dan pada permukaan roda gigi. Ia meningkat seiring pangkat tiga celah dan menurun seiring viskositas.",
   "Gesekan mencakup minyak yang tergeser di celah ditambah 3,5 % dari torsi tekanan. Pompa asli kehilangan lebih banyak pada bantalan dan seal.",
   "Celah kuning ditandai hanya agar Anda dapat mengikutinya. Batas kecepatan 9 m/s adalah aturan praktis."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Puncak {v} pada {n} rpm",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Sudut rotor",
  "name": "Motor listrik",
  "title": "Cara kerja motor listrik tanpa sikat: model 3D interaktif",
  "description": "Perhatikan arus yang mengalir di sekitar kumparan dan menarik magnet. Ubah tegangan, arus, jumlah lilitan, dan kutub untuk melihat torsi, kecepatan, dan panas.",
  "lead": "Tiga kelompok kumparan berpindah secara bergantian, dan magnet mengikutinya. Motor seperti ini menggerakkan mobil listrik, skuter, drone, dan perkakas.",
  "strokes": [
   [
    "Fase A memimpin",
    "Kumparan A membawa arus terkuat dan menarik paling kuat."
   ],
   [
    "Fase B memimpin",
    "Arus telah berpindah ke kumparan B, dan medan magnet ikut berputar."
   ],
   [
    "Fase C memimpin",
    "Kumparan C mengambil alih. Kemudian giliran A lagi."
   ]
  ],
  "groups": [
   [
    "Diam",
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
    "Di antara keduanya",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Magnet",
  "field": "Medan di celah",
  "heat": "Panas",
  "temp": "Suhu",
  "slots": "Gigi stator",
  "kt": "Torsi per ampere",
  "length": "Panjang inti",
  "k": {
   "rpm": "Kecepatan",
   "amp": "Arus",
   "volt": "Tegangan suplai",
   "turns": "Lilitan per kumparan",
   "poles": "Magnet"
  },
  "r": {
   "torque": "Torsi, N·m",
   "out": "Daya, kW",
   "eff": "Efisiensi, %",
   "i": "Arus yang mengalir, A",
   "emf": "Tegangan balik, V",
   "room": "Tegangan tersedia, V",
   "free": "Kecepatan maksimum, rpm",
   "copper": "Panas pada tembaga, W",
   "iron": "Panas pada besi, W",
   "temp": "Suhu lilitan, °C",
   "freq": "Frekuensi arus, Hz"
  },
  "shareH": "Ke mana daya mengalir",
  "energy": {
   "work": "Ke poros",
   "copper": "Tembaga",
   "iron": "Besi dan bantalan"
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
   "hot": "Overheat: lilitan akan melebihi 155 °C jika dijalankan seperti ini dalam waktu lama. Isolasi akan terbakar.",
   "fast": "Tanpa torsi: pada kecepatan ini magnet menghasilkan tegangan yang sama dengan suplai, sehingga tidak ada arus yang mengalir.",
   "weak": "Tegangan tidak cukup untuk arus penuh pada kecepatan ini."
  },
  "strokesH": "Arus mengalir melingkar",
  "parts": {
   "stator": [
    "Inti stator",
    "Lembaran baja tipis dengan dua belas gigi. Mereka mengarahkan medan magnet ke rotor.",
    "Jika lembaran bersentuhan: arus liar akan memanaskan baja."
   ],
   "coils": [
    "Kumparan",
    "Arus mengubah setiap gigi menjadi magnet. Warna oranye dan biru menunjukkan dua arah arus.",
    "Jika isolasi terbakar: lilitan akan korsleting dan motor berhenti."
   ],
   "magnets": [
    "Magnet",
    "Kutub utara dan selatan bergantian. Beberapa kumparan menarik dan yang lainnya mendorong.",
    "Jika overheat: magnet akan kehilangan kekuatannya secara permanen."
   ],
   "rotor": [
    "Inti rotor",
    "Menahan magnet dan menutup jalur medan. Lubang-lubang membuatnya lebih ringan.",
    "Jika magnet terlepas: magnet akan bergesekan dengan stator."
   ],
   "shaft": [
    "Poros",
    "Menyalurkan torsi keluar. Pasak mencegah puli selip.",
    "Jika bengkok: celah sempit akan tertutup di satu sisi."
   ],
   "bearings": [
    "Bantalan",
    "Pegang rotor tepat di tengah, berjarak satu milimeter dari gigi.",
    "Jika aus: motor berdengung lalu rotor menyentuh stator."
   ],
   "housing": [
    "Rumah",
    "Siripnya melepaskan panas ke udara.",
    "Jika tertutup kotoran: motor akan panas berlebih pada beban normal."
   ],
   "cover": [
    "Penutup depan",
    "Menahan bantalan depan dan menutup lilitan.",
    "Jika longgar: rotor akan bergeser dari pusat."
   ]
  },
  "tries": [
   [
    "Cari kecepatan maksimum",
    "Atur ke 3.500 rpm. Magnet yang berputar menghasilkan tegangan lebih tinggi dari suplai, sehingga torsi hilang."
   ],
   [
    "Kurangi jumlah lilitan",
    "Enam lilitan alih-alih dua belas: motor mencapai 5.000 rpm, tetapi torsi per ampere berkurang setengahnya."
   ],
   [
    "Beri beban berlebih",
    "Arus tiga kali lipat menghasilkan torsi tiga kali lipat dan panas pada tembaga hampir sembilan kali lipat."
   ],
   [
    "Kurangi tegangan setengahnya",
    "Pada 24 V motor tetap kuat, tetapi kecepatan maksimumnya setengahnya."
   ]
  ],
  "modelText": [
   "Arus, frekuensi, dan urutan lilitan harus tepat untuk penggerak ideal agar arus tetap seirama dengan rotor.",
   "Torsi berasal dari medan di celah (0,85 T), panjang kawat, dan faktor lilitan: 0,866 dengan 8 magnet, 0,933 dengan 10 dan 14 magnet.",
   "Rugi tembaga berasal dari resistansi kawat saat panas. Rugi besi dan suhu adalah estimasi: 0,9 °C per watt setelah penggunaan lama.",
   "Fluktuasi torsi, pelemahan magnet karena panas, dan pengoperasian di atas kecepatan maksimum dengan pelemahan medan tidak diperhitungkan."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mekanisme",
  "practice": "Latihan",
  "workshop": "Bengkel roda gigi",
  "sheets": "Lembar kerja",
  "experiments": "Eksperimen",
  "saved": "Eksperimen saya",
  "glossary": "Glosarium",
  "method": "Cara kami menghitung",
  "pricing": "Rencana"
 },
 "cat": {
  "title": "Mekanisme 3D: mesin, roda gigi, rem, pompa, motor",
  "description": "Model 3D aktif dari enam mekanisme dan daftar semua komponennya. Buka salah satu di laboratorium, bongkar, dan ubah dimensinya.",
  "lead": "Setiap model dapat dijalankan, dibongkar, dan diubah.",
  "find": "Cari mekanisme atau komponen",
  "parts": "Semua komponen",
  "none": "Tidak ditemukan. Coba kata lain.",
  "more": "Deskripsi"
 },
 "exp": {
  "title": "Eksperimen dengan mekanisme",
  "description": "Eksperimen siap pakai: letakkan roda di atas es, panaskan rem, auskan pompa, rusak mesin. Setiap eksperimen terbuka di laboratorium dengan pengaturan siap pakai.",
  "lead": "Satu klik untuk mengatur semuanya. Lalu ubah sesuai keinginan Anda."
 },
 "prac": {
  "title": "Latihan: apakah Anda tahu komponennya?",
  "description": "Sepuluh pertanyaan cepat tentang komponen mesin, transmisi, diferensial, rem, pompa, dan motor. Jawaban diperiksa seketika.",
  "lead": "Sepuluh pertanyaan. Sebutkan komponen berdasarkan gambar atau fungsinya.",
  "start": "Mulai",
  "which": "Bagian apakah ini?",
  "does": "Apa fungsi bagian ini?",
  "right": "Benar",
  "wrong": "Bukan, ini adalah: {x}",
  "next": "Berikutnya",
  "of": "Pertanyaan {a} dari {b}",
  "score": "{a} dari {b}",
  "again": "Coba lagi",
  "best": "Hasil terbaik: {a} dari {b}",
  "review": "Perlu dilihat kembali",
  "all": "Semua mekanisme"
 },
 "saved": {
  "title": "Eksperimen saya",
  "description": "Eksperimen yang Anda simpan di laboratorium.",
  "lead": "Hanya disimpan di browser ini. Untuk membukanya di perangkat lain, salin tautannya.",
  "empty": "Belum ada apa pun di sini. Ubah sesuatu di laboratorium dan tekan Simpan.",
  "open": "Buka",
  "copy": "Salin tautan"
 },
 "gl": {
  "title": "Glosarium mekanisme",
  "description": "Penjelasan singkat istilah dalam model: torsi, rasio roda gigi, modul, rasio kompresi, brake fade, perpindahan dan lainnya.",
  "lead": "Setiap kata dalam satu atau dua kalimat.",
  "terms": [
   [
    "Celah gigi",
    "Celah kecil antara gigi yang bersinggungan. Tanpa celah ini, roda gigi akan macet saat memanas."
   ],
   [
    "Brake fade",
    "Penurunan gaya pengereman saat kampas rem terlalu panas."
   ],
   [
    "Kavitasi",
    "Gelembung yang terbentuk saat tekanan cairan turun terlalu rendah. Saat pecah, gelembung ini mengikis logam."
   ],
   [
    "Rasio kompresi",
    "Berapa kali volume di atas piston menyusut dari titik terendah ke titik tertingginya."
   ],
   [
    "Rasio kontak",
    "Berapa banyak pasangan gigi yang bekerja secara bersamaan rata-rata. Harus di atas satu, jika tidak transmisi akan tersendat."
   ],
   [
    "Perpindahan",
    "Volume yang dipindahkan pompa atau mesin dalam satu siklus penuh."
   ],
   [
    "Efisiensi",
    "Bagian dari energi masukan yang menjadi kerja berguna."
   ],
   [
    "Koefisien gesekan",
    "Seberapa besar gesekan dibandingkan dengan gaya yang menekan dua permukaan bersama."
   ],
   [
    "Rasio roda gigi",
    "Berapa kali input berputar untuk satu putaran output."
   ],
   [
    "Involute",
    "Kurva pada profil gigi. Roda gigi dengan profil ini berputar dengan mulus meskipun jarak antar poros sedikit tidak tepat."
   ],
   [
    "Modul",
    "Ukuran gigi roda gigi: diameter pitch dibagi jumlah gigi. Roda gigi hanya bisa bersinggungan jika modulnya sama."
   ],
   [
    "Lingkaran pitch",
    "Lingkaran imajiner di mana dua roda gigi bergulir tanpa slip."
   ],
   [
    "Daya",
    "Kerja yang dilakukan per detik. Dalam rotasi, ini adalah torsi dikali kecepatan."
   ],
   [
    "Sudut tekan",
    "Sudut saat satu gigi mendorong gigi lainnya. Biasanya 20 derajat."
   ],
   [
    "Langkah",
    "Lintasan piston dari satu ujung ke ujung lainnya."
   ],
   [
    "Torsi",
    "Gaya putar: gaya dikali dengan panjang lengan."
   ],
   [
    "Undercut",
    "Penipisan akar gigi pada roda gigi dengan sedikit jumlah gigi. Terjadi karena alat potong menyayatnya."
   ],
   [
    "Viskositas",
    "Seberapa kental suatu cairan. Oli panas lebih encer daripada oli dingin."
   ]
  ]
 },
 "meth": {
  "title": "Cara Mechanica menghitung",
  "description": "Apa yang akurat dalam model kami, apa yang disederhanakan, dan apa yang diabaikan untuk setiap mekanisme.",
  "lead": "Setiap angka memiliki salah satu dari tiga label. Berikut adalah penjelasan di baliknya."
 },
 "ws": {
  "title": "Generator roda gigi: file STL, DXF, dan SVG",
  "description": "Rancang sepasang roda gigi, roda gigi cincin, atau set planet, lihat pergerakannya, dan unduh file untuk cetak 3D, pemotongan laser, atau CAD.",
  "h1": "Bengkel roda gigi",
  "lead": "Atur ukuran, lihat pergerakan roda gigi, dan ambil file untuk printer 3D, laser, atau CAD.",
  "kinds": [
   "Dua roda gigi",
   "Roda gigi dalam cincin",
   "Set planet"
  ],
  "k": {
   "m": "Modul, mm",
   "z1": "Jumlah gigi, roda gigi pertama",
   "z2": "Jumlah gigi, roda gigi kedua",
   "zs": "Jumlah gigi, matahari",
   "zp": "Jumlah gigi, planet",
   "zr": "Jumlah gigi, cincin",
   "n": "Jumlah planet",
   "angle": "Sudut tekan",
   "width": "Ketebalan, mm",
   "shape": "Lubang poros",
   "hole": "Ukuran lubang, mm",
   "play": "Celah gigi untuk cetak, mm"
  },
  "shapes": [
   "Bulat",
   "Bentuk D",
   "Segi enam"
  ],
  "r": {
   "ratio": "Rasio roda gigi",
   "a": "Jarak antar poros, mm",
   "d1": "Diameter luar, pertama, mm",
   "d2": "Diameter luar, kedua, mm",
   "rim": "Diameter luar cincin, mm",
   "contact": "Gigi yang bersinggungan",
   "zr": "Gigi pada cincin"
  },
  "bad": {
   "hole": "Lubang terlalu besar: mengenai gigi.",
   "clash": "Cincin harus memiliki setidaknya sepuluh gigi lebih banyak daripada roda gigi di dalamnya.",
   "fit": "Set ini tidak dapat dirakit: jumlah gigi matahari dan cincin harus habis dibagi jumlah planet.",
   "touch": "Planet saling bersentuhan. Gunakan jumlah planet lebih sedikit atau roda gigi matahari yang lebih besar.",
   "thin": "Gigi sedikit: akar gigi menipis seperti hasil frais nyata. Roda gigi tetap bekerja, tetapi lebih lemah.",
   "point": "Gigi akan menjadi terlalu lancip, jadi dibuat sedikit lebih pendek."
  },
  "files": "File",
  "svgT": "garis tepi untuk gambar dan laser",
  "dxfT": "garis tepi untuk CAD dan laser",
  "stlT": "objek padat untuk cetak 3D",
  "run": "Putar",
  "stop": "Berhenti",
  "link": "Salin tautan",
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
    "Berikan celah gigi 0,1–0,2 mm. Jika roda gigi macet, tambahkan sedikit lagi."
   ],
   [
    "Bentuk presisi",
    "Gigi mengikuti profil evolven asli dengan akar gigi seperti hasil frais lurus. Satuan dalam milimeter."
   ],
   [
    "Kekuatan",
    "Alat ini tidak memeriksa apakah roda gigi mampu menahan beban Anda."
   ]
  ]
 },
 "sh": {
  "title": "Lembar kerja fisika mesin, lengkap dengan jawaban",
  "description": "Buat lembar kerja cetak tentang mesin, roda gigi, rem, pompa, dan motor. Setiap siswa mendapatkan angka yang berbeda, dan jawaban sudah siap.",
  "h1": "Lembar kerja",
  "lead": "Soal sama, angka berbeda untuk setiap siswa. Jawaban tersedia di halaman terpisah.",
  "topics": "Topik",
  "count": "Masalah",
  "variants": "Variasi",
  "make": "Angka lain",
  "print": "Cetak atau simpan sebagai PDF",
  "answers": "Jawaban",
  "variant": "Variasi {n}",
  "name": "Nama",
  "cls": "Kelas",
  "key": "Dengan jawaban",
  "link": "Salin tautan",
  "pick": "Pilih setidaknya satu topik.",
  "q": {
   "swept": [
    "Silinder memiliki diameter {b} mm dan langkah {s} mm. Berapa volume langkah piston?",
    "cm³"
   ],
   "ratio": [
    "Piston menyapu {v} cm³, dan {c} cm³ tersisa di atasnya pada posisi TMA. Hitung rasio kompresi.",
    ""
   ],
   "piston": [
    "Langkah adalah {s} mm dan poros berputar pada {n} rpm. Hitung kecepatan rata-rata piston.",
    "m/s"
   ],
   "sun": [
    "Roda gigi planet memiliki {s} gigi pada roda gigi matahari dan {r} pada roda gigi cincin. Roda gigi cincin ditahan dan roda gigi matahari digerakkan. Berapa kali lebih lambat pembawa planet berputar?",
    ""
   ],
   "planet": [
    "Roda gigi matahari memiliki {s} gigi dan roda gigi cincin {r}. Berapa jumlah gigi pada setiap roda gigi planet?",
    ""
   ],
   "outer": [
    "Mobil berbelok dengan radius {r} m. Jarak antar roda adalah 1,5 m dan berputar rata-rata pada {n} rpm. Berapa kecepatan roda bagian luar?",
    "rpm"
   ],
   "clamp": [
    "Tekanan rem adalah {p} bar dan diameter piston adalah {d} mm. Dengan gaya berapa piston menekan kampas rem?",
    "kN"
   ],
   "heat": [
    "Mobil bermassa {m} kg berhenti dari kecepatan {v} km/jam. Berapa panas yang diserap rem?",
    "kJ"
   ],
   "stop": [
    "Mobil melaju pada {v} km/jam dan melambat sebesar {a} m/s². Hitung jarak pengereman.",
    "m"
   ],
   "flow": [
    "Pompa mengalirkan {v} cm³ per putaran pada {n} rpm. Efisiensi volumetriknya adalah {e} %. Hitung debitnya.",
    "l/min"
   ],
   "hydro": [
    "Pompa mengalirkan {q} l/min pada {p} bar. Hitung daya aliran.",
    "kW"
   ],
   "hertz": [
    "Motor memiliki {m} magnet dan berputar pada {n} rpm. Hitung frekuensi arus.",
    "Hz"
   ],
   "shaft": [
    "Motor menghasilkan {t} N·m pada {n} rpm. Hitung dayanya.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Pembelian dan pengembalian dana",
  "seller": "Penjual",
  "title": "Paket",
  "description": "Laboratorium ini gratis. Paket berbayar menambahkan file roda gigi untuk cetak 3D dan CAD, lembar kerja untuk satu kelas, serta gambar dan video model beresolusi tinggi.",
  "lead": "Laboratorium, latihan, dan glosarium gratis untuk semua orang dan akan tetap gratis.",
  "free": "Gratis",
  "pro": "Bengkel",
  "now": "Pembayaran belum dibuka. Hingga saat itu, semua alat di bawah ini dapat digunakan secara gratis.",
  "rows": [
   [
    "Semua mekanisme dan eksperimen",
    1,
    1
   ],
   [
    "Desain roda gigi dan garis luar SVG",
    1,
    1
   ],
   [
    "File STL dan DXF",
    0,
    1
   ],
   [
    "Lembar kerja, satu variasi",
    1,
    1
   ],
   [
    "Lembar kerja, hingga 30 variasi dengan jawaban",
    0,
    1
   ],
   [
    "Gambar hingga 1600 px",
    1,
    1
   ],
   [
    "Gambar 4K tanpa latar belakang, dan video",
    0,
    1
   ],
   [
    "Penggunaan gambar dan file dalam pekerjaan berbayar",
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
   "month": "satu orang",
   "year": "satu orang",
   "school": "semua guru di satu sekolah"
  },
  "ways": {
   "card": "Kartu, PayPal, Apple Pay",
   "kz": "Kartu bank Kazakhstan",
   "crypto": "Mata uang kripto"
  },
  "pay": "Cara pembayaran",
  "have": "Saya punya kunci",
  "keyL": "Kunci akses",
  "use": "Terapkan",
  "bad": "Kunci tidak valid. Pastikan Anda menyalin semuanya secara lengkap.",
  "ok": "Workshop buka sampai {d}.",
  "wait": "Menunggu konfirmasi pembayaran. Halaman ini akan diperbarui secara otomatis.",
  "save": "Simpan kunci ini. Kunci ini akan membuka alat di perangkat Anda lainnya.",
  "once": "Satu kali pembayaran, tanpa perpanjangan otomatis.",
  "back": "Jika alat tidak sesuai, hubungi kami dalam 14 hari dan kami akan mengembalikan uang Anda.",
  "need": "Ini memerlukan paket Workshop.",
  "yes": "ya",
  "no": "tidak"
 },
 "media": {
  "pic": "Gambar",
  "pic4": "Gambar 4K",
  "vid": "Video",
  "rec": "Merekam…",
  "no3d": "Jalankan 3D terlebih dahulu",
  "noVid": "Browser ini tidak dapat merekam video"
 },
 "site": {
  "tagline": "Lihat tembus pandang mesin",
  "skip": "Lompat ke konten",
  "home": "Laboratorium",
  "lang": "Bahasa",
  "foot": "Model kerja mekanisme nyata. Ubah dimensi dan lihat bagaimana mesin meresponsnya.",
  "pages": {
   "about": "Tentang",
   "privacy": "Privasi",
   "terms": "Ketentuan",
   "contact": "Kontak"
  }
 },
 "home": {
  "title": "Mechanica: mesin yang bekerja dan dapat dilihat tembus pandang",
  "description": "Lihat bagian dalam mesin yang bekerja dalam 3D. Sembunyikan dan isolasi komponen, ubah kompresi, langkah piston, atau timing katup dan lihat bagaimana tekanan, tenaga, dan celah merespons.",
  "open": "Semua tentang mesin ini",
  "next": "Mekanisme lain"
 },
 "ui": {
  "play": "Mulai",
  "pause": "Jeda",
  "step": "Langkah 1°",
  "speedL": "Kecepatan",
  "casing": "Casing",
  "solid": "Utuh",
  "glass": "Transparan",
  "cutaway": "Potongan",
  "open": "Bongkar",
  "spread": "Jarak antar komponen",
  "reset": "Reset",
  "zin": "Perbesar",
  "zout": "Perkecil",
  "full": "Layar penuh",
  "names": "Label",
  "close": "Tutup",
  "find": "Cari komponen",
  "none": "Komponen tidak ditemukan",
  "only": "Hanya ini",
  "all": "Semua komponen",
  "hide": "Sembunyikan",
  "show": "Tampilkan",
  "part": "Komponen",
  "list": "Daftar",
  "exp": "Bagaimana jika…",
  "pick": "Pilih komponen dalam daftar atau klik pada model.",
  "save": "Simpan",
  "share": "Tautan",
  "csv": "Unduh CSV",
  "saved": "Tersimpan di browser ini",
  "noStore": "Browser tidak mengizinkan penyimpanan",
  "copied": "Tautan disalin",
  "copy": "Salin tautan",
  "del": "Hapus",
  "mine": "Eksperimen tersimpan",
  "base": "Versi asli",
  "was": "adalah",
  "tick": "Garis biru menandai versi asli.",
  "start3d": "Jalankan 3D",
  "load3d": "Memuat model",
  "fail3d": "Model gagal dimuat. Periksa koneksi dan coba lagi.",
  "retry": "Coba lagi",
  "marks": [
   "perhitungan",
   "sederhana",
   "skematis"
  ],
  "marksH": "Dari mana angka ini berasal",
  "marksT": [
   "geometri mekanisme",
   "model pembelajaran dengan rumus yang dipublikasikan",
   "warna dan cahaya, tidak dihitung"
  ],
  "res": "Hasil",
  "lab": "Buka di laboratorium",
  "partsH": "Komponen penyusun",
  "how": "Hal yang bisa dicoba",
  "model": "Tingkat akurasi model ini",
  "noGl": "Browser Anda tidak dapat menampilkan 3D di sini. Angka dan deskripsi setiap bagian tetap berfungsi."
 },
 "eng": {
  "short": "Mesin",
  "lines": [
   "Tekanan",
   "Katup masuk",
   "Katup buang"
  ],
  "turn": "Sudut poros engkol",
  "name": "Mesin bensin empat tak",
  "title": "Cara kerja mesin empat tak: model 3D interaktif",
  "description": "Jalankan, potong, dan bongkar mesin bensin empat tak dalam 3D. Ubah langkah, kompresi, throttle, dan timing cam untuk melihat tenaga, tekanan, dan celah katup.",
  "lead": "Satu silinder, dua katup, 720 derajat rotasi poros engkol. Semua yang ada di layar bergerak sesuai dengan perhitungan yang sama.",
  "strokes": [
   [
    "Intake",
    "Piston bergerak turun dan katup masuk yang terbuka membiarkan campuran bahan bakar dan udara masuk."
   ],
   [
    "Kompresi",
    "Kedua katup tertutup. Piston menekan campuran, dan suhunya meningkat."
   ],
   [
    "Langkah kerja",
    "Percikan api membakar campuran. Tekanan mendorong piston ke bawah: satu-satunya langkah yang menghasilkan kerja."
   ],
   [
    "Buang",
    "Katup buang terbuka dan piston yang naik mendorong gas sisa keluar."
   ]
  ],
  "groups": [
   [
    "Grup piston",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Mekanisme katup",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Casing dan pengapian",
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
  "mps": "Kecepatan rata-rata",
  "k": {
   "stroke": "Langkah piston",
   "cr": "Rasio kompresi",
   "throttle": "Beban (throttle)",
   "rpm": "Kecepatan mesin",
   "timing": "Kesalahan timing cam"
  },
  "r": {
   "power": "Tenaga, kW",
   "torque": "Torsi, N·m",
   "eff": "Efisiensi, %",
   "ve": "Pengisian udara, %",
   "peak": "Tekanan puncak, bar",
   "piston": "Dini piston, °C",
   "exhaust": "Gas buang, °C",
   "retard": "Keterlambatan pengapian, °",
   "clear": "Katup ke piston, mm",
   "cc": "Volume, cm³"
  },
  "shareH": "Ke mana energi bahan bakar pergi",
  "energy": {
   "work": "Kerja",
   "friction": "Gesekan",
   "heat": "Pendinginan",
   "exhaust": "Gas buang"
  },
  "best": "hingga {v} pada {n}",
  "tPis": "Suhu dini",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Katup menabrak piston. Dengan timing ini, mesin asli akan hancur.",
   "stall": "Mesin mati: kerja gas tidak cukup untuk mengatasi gesekan dan pemompaan.",
   "knock": "Detonasi: pengapian sudah terlambat hingga batasnya, namun bensin oktan 95 tetap meledak sendiri.",
   "speed": "Kecepatan rata-rata piston di atas 20 m/s, ini adalah ranah mesin balap."
  },
  "strokesH": "Empat tak",
  "parts": {
   "piston": [
    "Piston",
    "Menerima tekanan gas dan menyalurkannya ke batang piston. Ring piston menyekatnya terhadap dinding silinder.",
    "Jika rusak: ring yang aus membuat gas dan oli bocor, tenaga turun, dan knalpot berasap."
   ],
   "rod": [
    "Batang piston",
    "Menghubungkan piston ke poros engkol dan mengubah gerak lurus menjadi rotasi.",
    "Jika rusak: batang piston yang patah biasanya menembus bak engkol."
   ],
   "crankshaft": [
    "Poros engkol",
    "Mengumpulkan dorongan piston menjadi torsi. Penyeimbang (counterweights) menyeimbangkan massa yang bergerak.",
    "Jika rusak: bantalan yang aus akan berbunyi ketukan, lalu poros akan macet."
   ],
   "flywheel": [
    "Roda gila",
    "Menyimpan energi dari langkah usaha dan menjaga mesin tetap berputar selama tiga langkah lainnya.",
    "Tanpa ini: mesin satu silinder akan mati pada kecepatan rendah."
   ],
   "camshafts": [
    "Poros nok",
    "Nok membuka katup. Poros berputar setengah kecepatan poros engkol, sehingga setiap katup terbuka sekali dalam dua putaran.",
    "Jika rusak: nok yang aus membuka katup lebih sedikit dan pengisian silinder menjadi buruk."
   ],
   "valves": [
    "Katup dan pegas",
    "Memasukkan campuran bahan bakar dan mengeluarkan gas buang. Pegas menutup katup dan menjaganya tetap pada nok.",
    "Jika rusak: katup yang bocor menyebabkan kehilangan kompresi; katup yang terbakar harus diganti."
   ],
   "timing": [
    "Sabuk timing",
    "Menjaga poros nok tetap sinkron dengan poros engkol dengan rasio dua banding satu.",
    "Jika rusak: katup berhenti sementara piston terus bergerak, dan pada banyak mesin, keduanya akan bertabrakan."
   ],
   "plug": [
    "Busi",
    "Memercikkan api pada campuran sesaat sebelum piston mencapai titik atas.",
    "Jika rusak: silinder mengalami misfire dan bahan bakar yang tidak terbakar masuk ke knalpot."
   ],
   "head": [
    "Kepala silinder",
    "Menutup silinder dari atas dan menahan saluran, katup, serta busi.",
    "Jika rusak: kepala silinder yang melengkung menyebabkan kebocoran gas atau cairan pendingin melalui gasket."
   ],
   "block": [
    "Blok silinder",
    "Mengarahkan piston. Cairan pendingin mengalir melalui jaket biru di sekitar silinder.",
    "Jika rusak: tanpa pendingin, piston akan memuai dan menggores dinding silinder."
   ],
   "crankcase": [
    "Bak engkol",
    "Menampung bantalan poros engkol dan oli.",
    "Jika rusak: kekurangan oli akan merusak bantalan terlebih dahulu."
   ]
  },
  "tries": [
   [
    "Buat katup menabrak piston",
    "Naikkan kompresi ke 13 dan geser kesalahan timing nok ke −60°. Celah akan turun menjadi nol, seperti yang terjadi saat sabuk timing melompat. Mesin juga akan sulit bertenaga."
   ],
   [
    "Tukar langkah dengan kecepatan",
    "Langkah yang lebih panjang memberikan torsi lebih besar pada kecepatan rendah. Pada 7000 rpm, silinder tidak sempat terisi, gesekan meningkat, dan tenaga turun."
   ],
   [
    "Tutup throttle",
    "Perhatikan efisiensi yang turun. Mesin kini menghabiskan kerja hanya untuk menarik udara melewati throttle yang tertutup, itulah sebabnya mesin bensin boros pada beban ringan."
   ],
   [
    "Buat terjadi detonasi",
    "Kompresi 13, bukaan penuh, kecepatan rendah. Pengapian dimundurkan semakin jauh untuk menyelamatkan mesin, tetapi pada bensin oktan 95 hal ini sudah tidak cukup lagi."
   ]
  ],
  "modelText": [
   "Gerakannya presisi: piston, batang piston, katup, dan poros nok mengikuti geometri nyata dari mekanisme slider-crank dan penekan nok datar.",
   "Tekanan dan suhu dihitung langkah demi langkah berdasarkan sudut engkol. Udara melewati throttle dan katup yang terbuka, campuran butuh waktu untuk terbakar, sebagian panas masuk ke dinding dan gesekan mengambil sebagian kerja. Rumusnya sudah dikenal: perpindahan panas menurut Woschni (1967), gesekan menurut Chen dan Flynn (1965), detonasi menurut Douaud dan Eyzat (1978) untuk bensin oktan 95.",
   "Kami mengeceknya terhadap Opel C20NE: ukuran yang sama 86 × 86 mm, kompresi 9,2, spesifikasi 170 N·m dan 85 kW, atau 42,5 N·m dan 21 kW per silinder. Model dengan dimensi tersebut menghasilkan hingga 39 N·m dan 14 kW. Torsi mendekati. Pada kecepatan tinggi model ini lebih lemah, karena katupnya lebih kecil dan tidak memperhitungkan gelombang udara di pipa masuk.",
   "Pengayaan campuran, starter dingin, dan keausan tidak diperhitungkan. Suhu dan daya hanya perkiraan. Jangan gunakan angka ini untuk merancang atau memperbaiki mesin."
  ]
 },
 "planetary": {
  "short": "Reduksi",
  "lines": [
   "Input",
   "Output"
  ],
  "turn": "Sudut poros input",
  "name": "Set roda gigi planet",
  "title": "Cara kerja roda gigi planet: model 3D interaktif",
  "description": "Tahan roda gigi cincin, pembawa planet, atau roda gigi matahari dan lihat satu set roda gigi melambat atau berputar balik. Ubah jumlah gigi dan planet serta baca torsi dan beban gigi.",
  "lead": "Roda gigi yang sama memberikan tiga rasio berbeda. Yang menentukan adalah bagian mana yang Anda tahan: transmisi otomatis, bor nirkabel, dan turbin angin semuanya bekerja dengan cara ini.",
  "strokes": [
   [
    "Roda gigi cincin ditahan",
    "Input pada matahari, output pada pembawa planet. Reduksi terkuat, berputar ke arah yang sama."
   ],
   [
    "Pembawa planet ditahan",
    "Input pada matahari, output pada roda gigi cincin. Planet berputar di tempat dan roda gigi cincin berputar balik: ini adalah gigi mundur."
   ],
   [
    "Roda gigi matahari ditahan",
    "Input pada roda gigi cincin, output pada pembawa planet. Reduksi ringan, berputar ke arah yang sama."
   ]
  ],
  "groups": [
   [
    "Roda gigi",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Pembawa planet",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Casing",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Gigi",
  "dia": "Diameter pitch",
  "spin": "Berputar pada porosnya",
  "force": "Gaya pada gigi",
  "k": {
   "zs": "Gigi matahari",
   "n": "Planet",
   "torque": "Torsi input",
   "rpm": "Kecepatan input"
  },
  "r": {
   "out": "Torsi output, N·m",
   "stress": "Tekanan gigi, MPa",
   "ratio": "Rasio roda gigi",
   "rpmOut": "Kecepatan output, rpm",
   "eff": "Efisiensi gigi, %",
   "loss": "Panas gesekan, W",
   "safety": "Faktor keamanan gigi",
   "hold": "Penahan menahan, N·m",
   "top": "Gaya pada planet paling sibuk, N",
   "planet": "Kecepatan planet, rpm",
   "zp": "Jumlah gigi planet",
   "gap": "Celah antar planet, mm"
  },
  "shareH": "Aliran daya",
  "energy": {
   "useful": "Ke output",
   "sun": "Gesekan pada sun gear",
   "ring": "Gesekan pada ring gear"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Tidak dapat dirakit: jumlah gigi sun gear dan ring gear harus habis dibagi jumlah planet. Planet merah tidak pas dengan gigi ring gear.",
   "touch": "Tidak dapat dirakit: planet saling bersentuhan. Gunakan lebih sedikit planet atau sun gear yang lebih besar.",
   "over": "Beban berlebih: tekanan di atas batas untuk baja keras. Gigi akan mulai mengalami pitting.",
   "near": "Mendekati batas: cadangan kurang dari 20 %."
  },
  "locked": "Gigi macet dan tidak berputar",
  "strokesH": "Tiga roda gigi dalam satu",
  "ringT": "Gigi ring gear",
  "module": "Modul gigi",
  "range": "Reduksi",
  "parts": {
   "sun": [
    "Sun gear",
    "Terletak di tengah dan menyentuh semua planet sekaligus, sehingga gaya terbagi di antara mereka.",
    "Jika rusak: giginya bekerja lebih sering dari yang lain dan biasanya mengalami pitting lebih dulu."
   ],
   "planets": [
    "Planet gear",
    "Berputar di antara sun gear dan ring gear. Masing-masing berputar pada pinnya dan bergerak mengelilingi sun gear bersama pembawa planet.",
    "Jika rusak: patahan gigi akan masuk ke celah gigi berikutnya dan membuat transmisi macet."
   ],
   "ring": [
    "Ring gear",
    "Giginya berada di bagian dalam. Planet mendorong ring gear saat menggerakkan pembawa planet.",
    "Jika pengunci slip: ring gear berputar bebas dan torsi output hilang."
   ],
   "carrier": [
    "Pembawa planet",
    "Menjaga pin planet tetap berjarak sama dan menyatukan gerakannya ke satu poros.",
    "Jika rusak: pin yang bengkok membuat planet miring, sehingga seluruh beban jatuh pada ujung gigi."
   ],
   "bearings": [
    "Jarum bearing",
    "Setiap planet berputar pada roller tipis di sekitar pinnya. Dua celah gigi menekan bearing secara bersamaan.",
    "Jika rusak: tanpa oli roller akan overheat, planet akan berdengung dan macet."
   ],
   "housing": [
    "Rumah transmisi",
    "Menjaga poros tetap pada satu poros, menampung oli, dan menerima gaya dari pengunci.",
    "Jika rusak: dengan baut yang longgar, seluruh rumah transmisi akan ikut berputar mengikuti torsi."
   ],
   "cover": [
    "Penutup depan",
    "Menutup roda gigi dan menahan bearing poros input.",
    "Jika rusak: oli bocor melalui seal yang aus."
   ],
   "lock": [
    "Pengunci",
    "Menahan salah satu dari tiga komponen. Pada transmisi otomatis, rem dan kopling melakukan fungsi ini.",
    "Tanpa pengunci: semua berputar bebas dan output tidak memiliki tenaga."
   ]
  },
  "tries": [
   [
    "Rakit yang mustahil",
    "Gunakan sun gear dengan 26 gigi dan tiga planet. 26 + 84 = 110 tidak habis dibagi tiga, dan planet tidak pas dengan ring gear."
   ],
   [
    "Aktifkan mundur",
    "Tahan pembawa planet. Roda gigi tetap sama, namun output berputar ke arah berlawanan, 3,5 kali lebih lambat dari input."
   ],
   [
    "Gandakan jumlah roda gigi planet",
    "Enam roda gigi planet tidak menggandakan kekuatan dibandingkan tiga roda gigi: karena ketidaksempurnaan, roda gigi yang paling sibuk menanggung beban 44% lebih besar dari rata-rata. Bandingkan dengan tiga roda gigi pada roda gigi matahari yang sama."
   ],
   [
    "Beban berlebih pada gigi",
    "Naikkan torsi input hingga 170 N·m. Faktor keamanan turun di bawah satu. Roda gigi matahari yang lebih besar dapat mengembalikannya, tetapi rasio reduksi menjadi lebih kecil."
   ]
  ],
  "modelText": [
   "Gerakan dan geometri sangat presisi: profil gigi adalah involute murni, modul 1,5 mm, sudut tekan 20°. Semua kecepatan mengikuti jumlah gigi. Pemeriksaan perakitan juga sangat presisi.",
   "Gesekan gigi menggunakan faktor rugi Ohlendorf (1958) dan rumus gesekan Schlenk (1994). Tekanan gigi mengikuti Hertz, dan batas 1240 MPa adalah nilai AGMA untuk baja karburasi yang dikeraskan. Ketidakrataan beban antar roda gigi planet adalah 1,10 untuk tiga, 1,25 untuk empat, 1,35 untuk lima dan 1,44 untuk enam, sesuai IEC 61400-4.",
   "Sebagai perbandingan, Neugart mencantumkan efisiensi 97–98% untuk gearbox planetary satu tahap. Model ini menghasilkan sekitar 99% karena hanya menghitung gesekan gigi. Seal, bantalan, dan pengadukan oli menyerap sisanya.",
   "Patah gigi pada akar, guncangan, keausan, dan pemanasan oli tidak dihitung. Jangan gunakan angka ini untuk merancang gearbox."
  ]
 },
 "pagesText": {
  "about": [
   "Tentang Mechanica",
   "Mechanica adalah kumpulan mekanisme yang bekerja di browser. Setiap model dibuat dari dimensinya sendiri, sehingga saat Anda mengubah satu bagian, bentuk, gerakan, dan angka akan berubah bersamaan.",
   "Setiap model menjelaskan apa yang dihitung secara presisi dan apa yang disederhanakan.",
   "Mechanica adalah bagian dari Disserio."
  ],
  "privacy": [
   "Privasi",
   "Model berjalan di browser Anda. Pengaturan yang Anda pilih dan eksperimen yang Anda simpan tetap berada di perangkat Anda dan tidak dikirimkan kepada kami.",
   "Kami tidak meminta akun.",
   "Beberapa halaman referensi menampilkan iklan dari Google. Google dapat menggunakan cookie untuk menampilkan, mengukur, dan menyesuaikan iklan. Anda dapat memblokir atau menghapus cookie di browser Anda dan mematikan personalisasi iklan di adssettings.google.com."
  ],
  "terms": [
   "Ketentuan",
   "Model ini untuk pembelajaran. Jangan gunakan untuk merancang, memperbaiki, atau mensertifikasi mesin.",
   "Anda boleh menautkan ke halaman mana pun dan menampilkan model ini di kelas."
  ],
  "contact": [
   "Kontak",
   "Menemukan kesalahan pada mekanisme atau ingin menyarankan mekanisme berikutnya? Tulis ke info@soavtor.org."
  ]
 },
 "nf": [
  "Bagian ini hilang",
  "Tidak ada halaman di alamat ini. Mesin di sini tidak memiliki piston, jadi ia juga tidak akan berjalan.",
  "Ke laboratorium"
 ]
};
