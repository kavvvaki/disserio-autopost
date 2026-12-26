// Turkish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Botlar",
  "nav_build": "Builder",
  "nav_help": "Anahtar teslim bot",
  "t_home": "Kodsuz Telegram bot yapıcı: akış, canlı sohbet testi, hazır kod | DISSERIO",
  "d_home": "Adımlardan ve butonlardan bir Telegram bot akışı oluşturun, doğrudan sayfadaki sohbette test edin ve Python (aiogram 3) veya Cloudflare Workers için hazır kodu indirin. Kayıt gerekmez, token gerekmez.",
  "h1": "Bot akışı — şemadan çalışan koda",
  "lead": "Adımlar, butonlar ve sorular bir şema oluşturur; sağdaki bot ise Telegram'da nasıl cevap verecekse tam olarak öyle yanıtlar. Kontrol ettikten sonra kodu indirin ve kendi token'ınızla çalıştırın.",
  "tpl": "Şablon",
  "tpl_book": "Randevu alma",
  "tpl_faq": "Mağaza SSS",
  "tpl_lead": "Talep toplama",
  "tpl_empty": "Boş",
  "scheme": "Şema",
  "step": "Adım",
  "add": "Adım ekle",
  "del_": "Adımı sil",
  "title_": "Adım adı",
  "text": "Bot mesajı",
  "text_h": "Yanıtları ekleyin: {name}",
  "btns": "Butonlar",
  "add_btn": "Buton",
  "to": "şuna gider",
  "none": "— hiçbir yere —",
  "kind": "Mesajdan sonra",
  "k_btn": "Butonlar",
  "k_in": "Metin yanıtı bekle",
  "var": "Yanıtı şuraya kaydet",
  "next": "Sonra şuna git",
  "notify": "Yöneticiye talep gönder (tüm kaydedilen yanıtlar)",
  "chat": "Sohbet testi",
  "restart": "Baştan başlat",
  "say": "Bir mesaj yazın…",
  "send": "Gönder",
  "admin": "Yöneticiye talep gelecek",
  "issues": "Akış kontrolü",
  "ok_all": "Hata yok — akış çalışmaya hazır",
  "i_start": "başlangıç adımı yok",
  "i_empty": "boş mesaj",
  "i_label": "etiketi olmayan buton",
  "i_link": "mevcut olmayan bir adıma bağlantı",
  "i_long": "64 karakterden uzun buton etiketi",
  "i_var": "değişken adı: latin harfleri, rakamlar ve _",
  "i_both": "hem butonlar hem metin girişi — sadece birini seçin",
  "i_orphan": "adıma ulaşılamıyor",
  "exp": "İndir",
  "exp_json": "Akış (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Akış aç",
  "run_h": "Nasıl çalıştırılır",
  "run1": "@BotFather ile bir bot oluşturun ve token'ı kopyalayın. Burası dahil kimseye göndermeyin.",
  "run2": "Python: pip install aiogram, ardından BOT_TOKEN=… python bot.py. Talepler için ADMIN_CHAT_ID kısmına kendi chat id'nizi yazın.",
  "run3": "Cloudflare Workers: STATE olarak bağlanmış bir KV namespace, bir BOT_TOKEN secret, wrangler deploy ve ardından secret_token ile setWebhook.",
  "local": "Akış bu tarayıcıda saklanır. Burada bot token'ına gerek yoktur veya girilmez: kod sizin tarafınızda çalışır.",
  "help_h": "Ödemeli, CRM'li veya kataloglu bir bot mu lazım?",
  "help_p": "İhtiyaca göre bot veya mini uygulama yapıyoruz: randevu, katalog, ödeme, tablo veya CRM bağlantısı. Tahmin için görevi açıklayın.",
  "help_ph": "Bot ne yapmalı ve nerede çalışmalı",
  "related": "DISSERIO'dan daha fazlası",
  "rel_auto": "Süreç otomasyonu",
  "rel_soft": "Yazılım geliştirme",
  "rel_post": "Gönderi planlayıcı"
 },
 "TEMPLATES": {
  "book": {
   "name": "Randevu alma",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Karşılama",
     "text": "Merhaba! Bu Mint stüdyo botudur. Size nasıl yardımcı olabiliriz?",
     "buttons": [
      {
       "label": "Randevu al",
       "to": "name"
      },
      {
       "label": "Fiyatlar",
       "to": "price"
      },
      {
       "label": "Adres ve çalışma saatleri",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Fiyatlar",
     "text": "Saç kesimi için — stiliste danışın. Boyama — saç uzunluğuna bağlıdır. Bize yazın, yönetici kesin fiyatı verecektir.",
     "buttons": [
      {
       "label": "Randevu al",
       "to": "name"
      },
      {
       "label": "Geri",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adres",
     "text": "Örnek adres: Abay Cad. No: 10. Her gün 10:00–20:00 arası açık.",
     "buttons": [
      {
       "label": "Geri",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "İsim",
     "text": "Adınız nedir?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, randevuyu onaylamak için lütfen bir telefon numarası bırakın.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Zaman",
     "text": "Ne zaman uygun olursunuz? Örneğin: yarın saat 18:00'den sonra.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Tamamlandı",
     "text": "Teşekkürler, {name}! Yönetici, saati onaylamak için {phone} numarasını arayacaktır: {time}.",
     "buttons": [
      {
       "label": "Baştan başla",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Mağaza SSS",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Mağaza SSS",
     "text": "Merhaba! Bir soru seçin:\n\nÖrnek koşullar — bunları kendinizinkilerle değiştirin.",
     "buttons": [
      {
       "label": "Teslimat",
       "to": "q0"
      },
      {
       "label": "Ödeme",
       "to": "q1"
      },
      {
       "label": "İade",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Teslimat",
     "text": "Şehir içi teslimat 1–2 gün, ülke geneli ise kurye ile yapılır. Ücret ödeme sırasında gösterilir.",
     "buttons": [
      {
       "label": "Geri",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Ödeme",
     "text": "Kart ve banka havalesi kabul ediyoruz. Fiş e-posta veya mesajlaşma uygulaması üzerinden gönderilir.",
     "buttons": [
      {
       "label": "Geri",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "İade",
     "text": "Ürünler, orijinal hali ve ambalajıyla 14 gün içinde iade edilebilir.",
     "buttons": [
      {
       "label": "Geri",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Talep toplama",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Talep toplama",
     "text": "Merhaba! Göreviniz hakkında kısaca bilgi verin — uzmanımıza ileteceğiz.",
     "buttons": [
      {
       "label": "Talep bırak",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Talep bırak",
     "text": "Görevi tek bir mesajla açıklayın.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Teşekkürler! Size nasıl ulaşabiliriz — telefon veya Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Talep alındı. Mesai saatleri içinde {contact} üzerinden yanıt vereceğiz.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
