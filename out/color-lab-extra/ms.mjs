// Malay. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Cara penggunaan",
 "faq": "Soalan lazim",
 "tools": {
  "palette": {
   "p": [
    "Pilih warna asas dan skema, atau tekan butang untuk mendapatkan set rawak. Kunci rona yang anda suka dengan menyalinnya: alamat halaman menyimpan palet tersebut, jadi pautan boleh dihantar kepada rakan sekerja.",
    "Mulakan dengan satu warna utama, tambah warna neutral yang tenang dan simpan rona paling terang untuk butang dan aksen. Nisbah biasa ialah 60 peratus latar belakang, 30 peratus warna kedua, 10 peratus aksen."
   ],
   "q": [
    [
     "Berapakah banyak warna yang diperlukan oleh sesebuah laman web?",
     "Biasanya satu warna utama, satu aksen, dua atau tiga warna neutral dan warna berasingan untuk kejayaan dan ralat. Selebihnya adalah langkah warna yang sama tetapi lebih terang dan gelap."
    ],
    [
     "Apakah perbezaan antara skema?",
     "Warna pelengkap berada bertentangan antara satu sama lain dan kelihatan sangat kontra. Warna analogous adalah jiran dan kelihatan tenang. Triad adalah tiga warna pada jarak yang sama: hidup, tetapi memerlukan satu warna utama."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Tetapkan warna teks dan latar belakang: nisbah berubah serta-merta, daripada 1:1 (tidak kelihatan) kepada 21:1 (hitam pada putih). Pratonton menunjukkan teks besar dan biasa.",
    "WCAG memerlukan sekurang-kurangnya 4.5:1 untuk teks biasa dan 3:1 untuk teks besar serta ikon dan sempadan butang. Tahap AAA yang ketat memerlukan 7:1."
   ],
   "q": [
    [
     "Apakah yang dikira sebagai teks besar?",
     "Dari 24 piksel, atau sekitar 19 piksel jika ia tebal."
    ],
    [
     "Warna tersebut adalah sebahagian daripada jenama tetapi gagal dalam ujian. Apa yang boleh saya lakukan?",
     "Simpan ia untuk tajuk besar dan hiasan, dan gunakan langkah yang lebih gelap atau lebih terang daripada tona yang sama untuk teks. Selalunya mengubah kecerahan sebanyak 10 peratus sudah mencukupi."
    ]
   ]
  },
  "converter": {
   "p": [
    "Taip warna dalam sebarang bentuk: HEX, rgb(), hsl(), oklch() atau nama CSS. Semua notasi lain akan muncul di bawah, setiap satu dengan butang salin.",
    "HEX dan RGB menerangkan cahaya pada skrin. HSL berguna apabila anda mahukan \"warna yang sama tetapi lebih terang\". OKLCH melakukannya dengan lebih sekata: dua warna dengan kecerahan yang sama benar-benar kelihatan sama cerah."
   ],
   "q": [
    [
     "Mengapa warna cetakan berbeza?",
     "Skrin memancarkan cahaya, manakala cat hanya memantulkannya. Nilai CMYK di sini adalah pengiraan mudah tanpa profil pencetak; minta profil dan bukti cetakan daripada kedai percetakan."
    ],
    [
     "Bolehkah saya menggunakan OKLCH dalam CSS sekarang?",
     "Ya, semua pelayar moden memahaminya. Untuk pelayar yang sangat lama, letakkan baris HEX sebelum kod tersebut."
    ]
   ]
  },
  "picker": {
   "p": [
    "Seret masuk foto atau tangkapan skrin. Kami akan mencari warna utamanya, dan klik pada gambar akan mengambil warna tepat pada titik tersebut.",
    "Gambar kekal dalam pelayar anda: tiada apa yang dimuat naik, jadi fail kerja anda juga selamat di sini."
   ],
   "q": [
    [
     "Mengapa rona yang dipilih bukan yang saya lihat?",
     "Foto mempunyai hingar dan cahaya: piksel bersebelahan mungkin berbeza. Klik beberapa kali di kawasan berdekatan atau ambil warna daripada palet yang ditemui, yang telah diratakan."
    ],
    [
     "Format manakah yang sesuai?",
     "JPEG, PNG, WebP, GIF dan semua yang boleh dibuka oleh pelayar anda."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Pilih dua atau tiga warna dan sudut, kemudian salin CSS yang telah siap.",
    "Bandingkan dua mod tersebut. Dalam sRGB, biru dan kuning bertemu di tengah yang kelabu; dalam OKLCH, peralihan melalui warna yang hidup dan mengekalkan kecerahannya."
   ],
   "q": [
    [
     "Bagaimana cara mengelakkan jalur yang kelihatan?",
     "Gunakan warna yang tidak terlalu dekat antara satu sama lain, tambah warna ketiga di tengah atau sedikit hingar di atasnya."
    ],
    [
     "Adakah teks boleh dibaca pada gradien?",
     "Semak kontras dengan hujung yang paling terang dan paling gelap. Jika salah satu gagal, letakkan lapisan separa telus di bawah teks."
    ]
   ]
  }
 }
};
