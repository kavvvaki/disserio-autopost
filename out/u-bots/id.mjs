// Indonesian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bot",
  "nav_build": "Builder",
  "nav_help": "Bot jadi untuk Anda",
  "t_home": "Pembuat bot Telegram tanpa kode: alur, uji chat langsung, kode siap pakai | DISSERIO",
  "d_home": "Buat alur bot Telegram dari langkah dan tombol, uji langsung di chat pada halaman, dan unduh kode Python (aiogram 3) atau untuk Cloudflare Workers. Tanpa daftar, tanpa perlu token.",
  "h1": "Alur bot — dari diagram ke kode siap pakai",
  "lead": "Langkah, tombol, dan pertanyaan membentuk diagram, dan bot di sebelah kanan akan menjawab persis seperti di Telegram. Setelah diperiksa, unduh kodenya dan jalankan dengan token Anda sendiri.",
  "tpl": "Templat",
  "tpl_book": "Pemesanan janji temu",
  "tpl_faq": "FAQ Toko",
  "tpl_lead": "Pengumpulan prospek",
  "tpl_empty": "Kosong",
  "scheme": "Diagram",
  "step": "Langkah",
  "add": "Tambah langkah",
  "del_": "Hapus langkah",
  "title_": "Nama langkah",
  "text": "Pesan bot",
  "text_h": "Masukkan jawaban: {name}",
  "btns": "Tombol",
  "add_btn": "Tombol",
  "to": "menuju",
  "none": "— tidak ke mana-mana —",
  "kind": "Setelah pesan",
  "k_btn": "Tombol",
  "k_in": "Tunggu jawaban teks",
  "var": "Simpan jawaban sebagai",
  "next": "Lalu menuju",
  "notify": "Kirim prospek ke admin (semua jawaban tersimpan)",
  "chat": "Uji chat",
  "restart": "Mulai ulang",
  "say": "Ketik pesan…",
  "send": "Kirim",
  "admin": "Admin akan menerima prospek",
  "issues": "Pemeriksaan alur",
  "ok_all": "Tidak ada kesalahan — alur siap dijalankan",
  "i_start": "tidak ada langkah awal",
  "i_empty": "pesan kosong",
  "i_label": "tombol tanpa label",
  "i_link": "tautan ke langkah yang hilang",
  "i_long": "label tombol lebih dari 64 karakter",
  "i_var": "nama variabel: huruf latin, angka, dan _",
  "i_both": "tombol dan input teks — pilih salah satu",
  "i_orphan": "langkah tidak dapat dijangkau",
  "exp": "Unduh",
  "exp_json": "Alur (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Buka alur",
  "run_h": "Cara menjalankannya",
  "run1": "Buat bot dengan @BotFather dan salin tokennya. Jangan berikan kepada siapa pun — termasuk di sini.",
  "run2": "Python: pip install aiogram, lalu BOT_TOKEN=… python bot.py. Untuk prospek, atur ADMIN_CHAT_ID ke ID chat Anda.",
  "run3": "Cloudflare Workers: KV namespace yang terikat sebagai STATE, rahasia BOT_TOKEN, wrangler deploy, lalu setWebhook dengan secret_token.",
  "local": "Alur disimpan di browser ini. Token bot tidak diperlukan atau dimasukkan di sini: kode dijalankan di sisi Anda.",
  "help_h": "Butuh bot dengan pembayaran, CRM, atau katalog?",
  "help_p": "Kami membuat bot dan mini app sesuai kebutuhan: janji temu, katalog, pembayaran, atau tautan ke spreadsheet/CRM. Jelaskan tugas Anda untuk estimasi.",
  "help_ph": "Apa yang harus dilakukan bot dan di mana",
  "related": "Lainnya dari DISSERIO",
  "rel_auto": "Otomatisasi proses",
  "rel_soft": "Pengembangan perangkat lunak",
  "rel_post": "Perencana postingan"
 },
 "TEMPLATES": {
  "book": {
   "name": "Pemesanan janji temu",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Selamat datang",
     "text": "Halo! Ini adalah bot studio Mint. Ada yang bisa kami bantu?",
     "buttons": [
      {
       "label": "Pesan kunjungan",
       "to": "name"
      },
      {
       "label": "Harga",
       "to": "price"
      },
      {
       "label": "Alamat & jam buka",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Harga",
     "text": "Potong rambut — tanyakan pada penata rambut. Pewarnaan — tergantung panjang rambut. Hubungi kami dan admin akan memberikan harga pasti.",
     "buttons": [
      {
       "label": "Pesan kunjungan",
       "to": "name"
      },
      {
       "label": "Kembali",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Alamat",
     "text": "Contoh alamat: Jl. Abay No. 10. Buka setiap hari 10:00–20:00.",
     "buttons": [
      {
       "label": "Kembali",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nama",
     "text": "Siapa nama Anda?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telepon",
     "text": "{name}, silakan tinggalkan nomor telepon untuk konfirmasi pesanan.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Waktu",
     "text": "Kapan waktu yang cocok untuk Anda? Contoh: besok setelah jam 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Selesai",
     "text": "Terima kasih, {name}! Admin akan menghubungi ke {phone} untuk konfirmasi waktu: {time}.",
     "buttons": [
      {
       "label": "Mulai dari awal",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ Toko",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ Toko",
     "text": "Halo! Pilih pertanyaan:\n\nContoh ketentuan — ganti dengan milik Anda.",
     "buttons": [
      {
       "label": "Pengiriman",
       "to": "q0"
      },
      {
       "label": "Pembayaran",
       "to": "q1"
      },
      {
       "label": "Pengembalian",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Pengiriman",
     "text": "Pengiriman kota memakan waktu 1–2 hari, ke seluruh negeri — melalui kurir. Biaya akan muncul saat checkout.",
     "buttons": [
      {
       "label": "Kembali",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Pembayaran",
     "text": "Kami menerima kartu dan transfer bank. Resi akan dikirim melalui email atau messenger.",
     "buttons": [
      {
       "label": "Kembali",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Pengembalian",
     "text": "Barang dalam kondisi dan kemasan asli dapat dikembalikan dalam waktu 14 hari.",
     "buttons": [
      {
       "label": "Kembali",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Pengumpulan prospek",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Pengumpulan prospek",
     "text": "Halo! Ceritakan singkat tentang tugas Anda — kami akan menyampaikannya ke spesialis.",
     "buttons": [
      {
       "label": "Ajukan permintaan",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Ajukan permintaan",
     "text": "Jelaskan tugas dalam satu pesan.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Terima kasih! Bagaimana kami bisa menghubungi Anda — telepon atau Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Permintaan diterima. Kami akan membalas ke {contact} selama jam kerja.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
