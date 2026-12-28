// Estonian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Botid",
  "nav_build": "Konstruktor",
  "nav_help": "Valmis bot",
  "t_home": "No-code Telegrami botide ehitus: skeem, live-vestluse test, valmis kood | DISSERIO",
  "d_home": "Koosta Telegrami boti skenaarium sammudest ja nuppudest, testa seda otse lehel vestluses ja laadi alla valmis kood Pythonis (aiogram 3) või Cloudflare Workersile. Registreerimist ega tokenit pole vaja.",
  "h1": "Boti skenaarium — diagrammist töötavaks koodiks",
  "lead": "Sammud, nupud ja küsimused moodustavad diagrammi ning paremal pool asuv bot vastab täpselt nii, nagu Telegramis. Kui kõik on kontrollitud, laadi kood alla ja käivita see oma tokeniga.",
  "tpl": "Mall",
  "tpl_book": "Aja broneerimine",
  "tpl_faq": "Poe FAQ",
  "tpl_lead": "Andmete kogumine",
  "tpl_empty": "Tühi",
  "scheme": "Diagramm",
  "step": "Samm",
  "add": "Lisa samm",
  "del_": "Kustuta samm",
  "title_": "Sammu nimi",
  "text": "Boti sõnum",
  "text_h": "Sisesta vastused: {name}",
  "btns": "Nupud",
  "add_btn": "Nupp",
  "to": "suunab",
  "none": "— mitte kuhugi —",
  "kind": "Pärast sõnumit",
  "k_btn": "Nupud",
  "k_in": "Oota tekstivastust",
  "var": "Salvesta vastus kui",
  "next": "Seejärel mine",
  "notify": "Saada päring administraatorile (kõik salvestatud vastused)",
  "chat": "Testi vestlust",
  "restart": "Alusta uuesti",
  "say": "Kirjuta sõnum…",
  "send": "Saada",
  "admin": "Administraator saab päringu",
  "issues": "Skenaariumi kontroll",
  "ok_all": "Vigu ei ole — skenaarium on käivitamiseks valmis",
  "i_start": "puudub algussamm",
  "i_empty": "tühi sõnum",
  "i_label": "nupul puudub tekst",
  "i_link": "viide puuduva sammuni",
  "i_long": "nupu tekst on pikem kui 64 märki",
  "i_var": "muutuja nimi: ladina tähed, numbrid ja _",
  "i_both": "nupud ja tekstisisend koos — vali üks",
  "i_orphan": "sammuni ei saa jõuda",
  "exp": "Laadi alla",
  "exp_json": "Skenaarium (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Ava skenaarium",
  "run_h": "Kuidas käivitada",
  "run1": "Loo bot @BotFatheri abil ja kopeeri token. Ära saada seda kellelegi — ka mitte siia.",
  "run2": "Python: pip install aiogram, seejärel BOT_TOKEN=… python bot.py. Päringute saamiseks määra ADMIN_CHAT_ID oma vestluse ID-ga.",
  "run3": "Cloudflare Workers: STATE'ina seotud KV nimiväli, BOT_TOKEN salastus, wrangler deploy ja seejärel setWebhook koos secret_tokeniga.",
  "local": "Skenaari on salvestatud selles brauseris. Botitõendit siin pole vaja ega sisesta: kood käivitub teie poolel.",
  "help_h": "Vajate maksete, CRM-i või kataloogi funktsiooniga botit?",
  "help_p": "Me ehitame botid ja miniäpid vajadust mööda: broneeringud, kataloogid, maksete haldamine, link tabelile või CRM-ile. Kirjeldage ülesannet hinnapakkumise saamiseks.",
  "help_ph": "Mida bot peaks tegema ja kus?",
  "related": "Veel DISSERIOst",
  "rel_auto": "Prosesside automatiseerimine",
  "rel_soft": "Tarkvara arendus",
  "rel_post": "Postituste planeerija"
 },
 "TEMPLATES": {
  "book": {
   "name": "Aja broneerimine",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Tervitus",
     "text": "Tere! See on Mint stuudio bot. Kuidas saame teid aidata?",
     "buttons": [
      {
       "label": "Broneeri aeg",
       "to": "name"
      },
      {
       "label": "Hinnad",
       "to": "price"
      },
      {
       "label": "Aadress ja lahtolekuajad",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Hinnad",
     "text": "Juuksuritöö — küsi juuksurilt. Värvimine — sõltub juuste pikkusest. Kirjutage meile ja administraator annab täpse hinnapakkumise.",
     "buttons": [
      {
       "label": "Broneeri külastus",
       "to": "name"
      },
      {
       "label": "Tagasi",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Aadress",
     "text": "Näidis aadress: Abay St 10. Avatud igapäevaselt 10:00–20:00.",
     "buttons": [
      {
       "label": "Tagasi",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nimi",
     "text": "Mis on teie nimi?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, palun jäta telefoninumber broneeringu kinnitamiseks.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Aeg",
     "text": "Millal teile sobiks? Näiteks: homme pärast kella 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Valmis",
     "text": "Aitäh, {name}! Admin helistab numbrile {phone}, et kinnitada aeg: {time}.",
     "buttons": [
      {
       "label": "Alusta uuesti",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Poe KKK",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Poe KKK",
     "text": "Tere! Vali küsimus:\n\nNäidistingimused — asenda oma omadega.",
     "buttons": [
      {
       "label": "Tarne",
       "to": "q0"
      },
      {
       "label": "Makse",
       "to": "q1"
      },
      {
       "label": "Tagastamine",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Tarne",
     "text": "Linnaseline tarne võtab 1–2 päeva, üle riigi — kulleriga. Kulud näidatakse tellimuse vormistamisel.",
     "buttons": [
      {
       "label": "Tagasi",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Makse",
     "text": "Aktsepteerime kaardimakseid ja pangaülekandeid. Tsaek tuleb e-posti või meessengeriga.",
     "buttons": [
      {
       "label": "Tagasi",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Tagastamine",
     "text": "Tooteid originaalses seisundis ja pakendis saab tagastada 14 päeva jooksul.",
     "buttons": [
      {
       "label": "Tagasi",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Päringute kogumine",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Päringute kogumine",
     "text": "Tere! Kirjelda lühidalt oma ülesannet ja me edastame selle spetsialistile.",
     "buttons": [
      {
       "label": "Saada päring",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Saada päring",
     "text": "Kirjelda ülesannet ühe sõnumiga.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Täname! Kuidas teiega võtta ühendust — telefoni või Telegrami kaudu?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Päring on saadud. Vastame {contact} kanalil töötunsqueeze.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
