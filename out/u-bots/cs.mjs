// Czech. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Boty",
  "nav_build": "Konstruktor",
  "nav_help": "Bot pro vás",
  "t_home": "No-code builder Telegram botů: schéma, živý chat, hotový kód | DISSERIO",
  "d_home": "Vytvořte scénář Telegram bota pomocí kroků a tlačítek, otestujte ho v chatu přímo na stránce a stáhněte si hotový kód v Pythonu (aiogram 3) nebo pro Cloudflare Workers. Bez registrace, token není potřeba.",
  "h1": "Scénář bota — od diagramu k funkčnímu kódu",
  "lead": "Kroky, tlačítka a otázky tvoří schéma, a bot vpravo odpovídá přesně tak, jak by to dělal v Telegramu. Jakmile je vše zkontrolováno, stáhněte si kód a spusťte jej se svým vlastním tokenem.",
  "tpl": "Šablona",
  "tpl_book": "Rezervace schůzek",
  "tpl_faq": "FAQ obchodu",
  "tpl_lead": "Sběr poptávek",
  "tpl_empty": "Prázdné",
  "scheme": "Schéma",
  "step": "Krok",
  "add": "Přidat krok",
  "del_": "Smazat krok",
  "title_": "Název kroku",
  "text": "Zpráva bota",
  "text_h": "Vložte odpovědi: {name}",
  "btns": "Tlačítka",
  "add_btn": "Tlačítko",
  "to": "vede na",
  "none": "— nikam —",
  "kind": "Po zprávě",
  "k_btn": "Tlačítka",
  "k_in": "Čekat na textovou odpověď",
  "var": "Uložit odpověď jako",
  "next": "Poté přejít na",
  "notify": "Odeslat poptávku administrátorovi (všechny uložené odpovědi)",
  "chat": "Test v chatu",
  "restart": "Restartovat",
  "say": "Napište zprávu…",
  "send": "Odeslat",
  "admin": "Administrátor obdrží poptávku",
  "issues": "Kontrola scénáře",
  "ok_all": "Žádné chyby — scénář je připraven k běhu",
  "i_start": "chybí startovací krok",
  "i_empty": "prázdná zpráva",
  "i_label": "tlačítko bez popisku",
  "i_link": "odkaz na neexistující krok",
  "i_long": "popisek tlačítka má více než 64 znaků",
  "i_var": "název proměnné: latinka, číslice a _",
  "i_both": "tlačítka i textový vstup zároveň — ponechte pouze jedno",
  "i_orphan": "ke kroku není možný přístup",
  "exp": "Stáhnout",
  "exp_json": "Scénář (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Otevřít scénář",
  "run_h": "Jak jej spustit",
  "run1": "Vytvořte bota u @BotFather a zkopírujte token. Nikomu ho neposílejte — ani sem.",
  "run2": "Python: pip install aiogram, poté BOT_TOKEN=… python bot.py. Pro poptávky nastavte ADMIN_CHAT_ID na váš chat ID.",
  "run3": "Cloudflare Workers: KV namespace připojený jako STATE, BOT_TOKEN secret, wrangler deploy, poté setWebhook s secret_token.",
  "local": "Scénář je uložen v tomto prohlížeči. Token bota zde není potřeba ani se zde nezadává: kód běží na vaší straně.",
  "help_h": "Potřebujete bota s platbami, CRM nebo katalogem?",
  "help_p": "Vytváříme boty a mini aplikace na míru: rezervace, katalog, platby, propojení s tabulkou nebo CRM. Popište nám úkol a my vám dodáme odhad.",
  "help_ph": "Co by měl bot dělat a kde bude fungovat",
  "related": "Více od DISSERIO",
  "rel_auto": "Automatizace procesů",
  "rel_soft": "Vývoj softwaru",
  "rel_post": "Plánovač příspěvků"
 },
 "TEMPLATES": {
  "book": {
   "name": "Rezervace schůzek",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Vítejte",
     "text": "Dobrý den! Toto je bot studia Mint. Jak vám můžeme pomoci?",
     "buttons": [
      {
       "label": "Rezervovat návštěvu",
       "to": "name"
      },
      {
       "label": "Ceny",
       "to": "price"
      },
      {
       "label": "Adresa a otevírací doba",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Ceny",
     "text": "Střih — informujte se u střihače. Barvení — závisí na délce vlasů. Napište nám a administrátor vám podá přesnou cenu.",
     "buttons": [
      {
       "label": "Rezervovat návštěvu",
       "to": "name"
      },
      {
       "label": "Zpět",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresa",
     "text": "Ukázková adresa: Abayova 10. Otevřeno denně 10:00–20:00.",
     "buttons": [
      {
       "label": "Zpět",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Jméno",
     "text": "Jak se jmenujete?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, zanechte prosím telefonní číslo pro potvrzení rezervace.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Čas",
     "text": "Kdy by vám to vyhovovalo? Například: zítra po 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Hotovo",
     "text": "Děkujeme, {name}! Administrátor vám zavolá na {phone} pro potvrzení času: {time}.",
     "buttons": [
      {
       "label": "Znovu na začátek",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ obchodu",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ obchodu",
     "text": "Dobrý den! Vyberte si otázku:\n\nUkázka podmínek — nahraďte svými.",
     "buttons": [
      {
       "label": "Doprava",
       "to": "q0"
      },
      {
       "label": "Platba",
       "to": "q1"
      },
      {
       "label": "Vrácení zboží",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Doprava",
     "text": "Městská doprava trvá 1–2 dny, celostátní — kurýrem. Cena se vypočítá při objednávce.",
     "buttons": [
      {
       "label": "Zpět",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Platba",
     "text": "Přijímáme karty a bankovní převody. Stvrzenka vám přijde e-mailem nebo v messengeru.",
     "buttons": [
      {
       "label": "Zpět",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Vrácení zboží",
     "text": "Zboží v původním stavu a balení lze vrátit do 14 dnů.",
     "buttons": [
      {
       "label": "Zpět",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Sběr poptávek",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Sběr poptávek",
     "text": "Dobrý den! Stručně nám popište svůj úkol — předáme ho specialistovi.",
     "buttons": [
      {
       "label": "Odeslat poptávku",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Odeslat poptávku",
     "text": "Popište úkol v jedné zprávě.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Děkujeme! Jak vás můžeme kontaktovat — telefonem nebo přes Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Poptávka byla přijata. Odpovíme vám na {contact} během pracovní doby.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
