// Indonesian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Cara menggunakan",
 "faq": "Pertanyaan",
 "tools": {
  "palette": {
   "p": [
    "Pilih warna dasar dan skema, atau tekan tombol untuk mendapatkan set acak. Simpan warna yang Anda suka dengan menyalinnya: alamat halaman menyimpan palet, jadi tautannya bisa dikirim ke rekan kerja.",
    "Mulailah dengan satu warna utama, tambahkan warna netral yang tenang, dan gunakan warna tercerah untuk tombol dan aksen. Proporsi umum adalah 60 persen latar, 30 persen warna kedua, 10 persen aksen."
   ],
   "q": [
    [
     "Berapa banyak warna yang dibutuhkan sebuah situs web?",
     "Biasanya satu warna utama, satu aksen, dua atau tiga warna netral, serta warna terpisah untuk sukses dan eror. Sisanya adalah tingkatan warna yang lebih terang dan gelap dari warna yang sama."
    ],
    [
     "Apa perbedaan antar skema?",
     "Warna komplementer saling berhadapan dan terlihat kontras. Warna analog adalah warna bersebelahan dan terlihat tenang. Triad adalah tiga warna dengan jarak yang sama: hidup, tetapi butuh satu warna dominan."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Atur warna teks dan latar belakang: rasionya langsung berubah, dari 1:1 (tidak terlihat) hingga 21:1 (hitam di atas putih). Pratinjau menampilkan teks besar dan teks biasa.",
    "WCAG meminta setidaknya 4,5:1 untuk teks biasa dan 3:1 untuk teks besar, ikon, serta batas tombol. Level AAA yang ketat membutuhkan 7:1."
   ],
   "q": [
    [
     "Apa yang dianggap sebagai teks besar?",
     "Mulai dari 24 piksel, atau sekitar 19 piksel jika tebal."
    ],
    [
     "Warna adalah bagian dari brand dan tidak lolos uji. Apa yang bisa saya lakukan?",
     "Gunakan warna tersebut untuk judul besar dan dekorasi, lalu gunakan tingkatan warna yang lebih gelap atau terang dari rona yang sama untuk teks. Seringkali menggeser tingkat kecerahan sebesar 10 persen sudah cukup."
    ]
   ]
  },
  "converter": {
   "p": [
    "Ketik warna dalam bentuk apa pun: HEX, rgb(), hsl(), oklch(), atau nama CSS. Notasi lainnya akan muncul di bawah, masing-masing dengan tombol salin.",
    "HEX dan RGB mendeskripsikan cahaya pada layar. HSL berguna saat Anda menginginkan warna yang \"sama tetapi lebih terang\". OKLCH melakukannya lebih merata: dua warna dengan tingkat kecerahan yang sama benar-benar terlihat sama terangnya."
   ],
   "q": [
    [
     "Mengapa warna hasil cetak berbeda?",
     "Layar memancarkan cahaya, sedangkan tinta hanya memantulkannya. Nilai CMYK di sini adalah perhitungan sederhana tanpa profil printer; mintalah profil dan proof ke percetakan."
    ],
    [
     "Apakah saya sudah bisa menggunakan OKLCH di CSS?",
     "Ya, semua browser modern sudah mendukungnya. Untuk browser yang sangat lama, letakkan baris HEX sebelumnya."
    ]
   ]
  },
  "picker": {
   "p": [
    "Masukkan foto atau tangkapan layar. Kami akan menemukan warna utamanya, dan klik pada gambar akan mengambil warna dari titik tersebut.",
    "Gambar tetap berada di browser Anda: tidak ada yang diunggah, jadi file kerja juga aman di sini."
   ],
   "q": [
    [
     "Mengapa warna yang terpilih bukan warna yang saya lihat?",
     "Foto memiliki noise dan cahaya: piksel yang berdekatan bisa berbeda. Klik beberapa kali di sekitarnya atau ambil warna dari palet yang ditemukan, yang sudah dirata-ratakan."
    ],
    [
     "Format apa saja yang didukung?",
     "JPEG, PNG, WebP, GIF, dan semua format lain yang bisa dibuka oleh browser Anda."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Pilih dua atau tiga warna dan sudut, lalu salin CSS yang sudah jadi.",
    "Bandingkan kedua mode. Dalam sRGB, biru dan kuning bertemu di tengah yang abu-abu; dalam OKLCH, transisinya melewati warna-warna hidup dan menjaga kecerahannya."
   ],
   "q": [
    [
     "Bagaimana cara menghindari garis-garis yang terlihat?",
     "Pilih warna yang tidak terlalu berdekatan, tambahkan warna ketiga di tengah, atau tambahkan sedikit noise di atasnya."
    ],
    [
     "Apakah teks akan terbaca di atas gradien?",
     "Periksa kontras dengan bagian terterang dan tergelap. Jika salah satunya tidak lolos, letakkan lapisan semi-transparan di bawah teks."
    ]
   ]
  }
 }
};
