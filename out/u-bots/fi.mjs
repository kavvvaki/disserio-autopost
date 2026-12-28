// Finnish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Botit",
  "nav_build": "Rakentaja",
  "nav_help": "Valmis botti",
  "t_home": "No-code-Telegram-botin rakentaja: kaavio, chattitesti, valmis koodi | DISSERIO",
  "d_home": "Rakenna Telegram-botin kulku vaiheista ja painikkeista, testaa se chatissa suoraan sivulla ja lataa valmis koodi Pythonilla (aiogram 3) tai Cloudflare Workersille. Ei rekisteröintiä, ei vaadi tokenia.",
  "h1": "Botin kulku — kaaviosta toimivaksi koodiksi",
  "lead": "Vaiheet, painikkeet ja kysymykset muodostavat kaavion, ja oikealla oleva botti vastaa heti aivan kuten Telegramissa. Kun se on tarkistettu, lataa koodi ja aja se omalla tokenillasi.",
  "tpl": "Malli",
  "tpl_book": "Ajanvaraus",
  "tpl_faq": "Kaupan usein kysytyt",
  "tpl_lead": "Liidien keräys",
  "tpl_empty": "Tyhjä",
  "scheme": "Kaavio",
  "step": "Vaihe",
  "add": "Lisää vaihe",
  "del_": "Poista vaihe",
  "title_": "Vaiheen nimi",
  "text": "Botin viesti",
  "text_h": "Lisää vastaukset: {name}",
  "btns": "Painikkeet",
  "add_btn": "Painike",
  "to": "vie kohteeseen",
  "none": "— ei minnekään —",
  "kind": "Viestin jälkeen",
  "k_btn": "Painikkeet",
  "k_in": "Odota tekstivastausta",
  "var": "Tallenna vastaus nimellä",
  "next": "Siirry sitten kohteeseen",
  "notify": "Lähetä liidi ylläpitäjälle (kaikki tallennetut vastaukset)",
  "chat": "Chattitesti",
  "restart": "Alusta",
  "say": "Kirjoita viesti…",
  "send": "Lähetä",
  "admin": "Ylläpitäjä saa liidin",
  "issues": "Kaavion tarkistus",
  "ok_all": "Ei virheitä — kulku on valmis suoritettavaksi",
  "i_start": "ei aloitusvaihetta",
  "i_empty": "tyhjä viesti",
  "i_label": "painike ilman tekstiä",
  "i_link": "linkki puuttuvaan vaiheeseen",
  "i_long": "painikkeen teksti yli 64 merkkiä",
  "i_var": "muuttujan nimi: latinalaiset kirjaimet, numerot ja _",
  "i_both": "sekä painikkeet että tekstinsyöttö — valitse vain toinen",
  "i_orphan": "vaiheeseen ei pääse",
  "exp": "Lataa",
  "exp_json": "Kulku (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Avaa kulku",
  "run_h": "Miten se ajetaan",
  "run1": "Luo botti osoitteessa @BotFather ja kopioi token. Älä lähetä sitä kenellekään – äläkä tänne.",
  "run2": "Python: pip install aiogram, sitten BOT_TOKEN=… python bot.py. Aseta liidejä varten ADMIN_CHAT_ID chat-tunnukseksesi.",
  "run3": "Cloudflare Workers: KV-nimiavaruus sidottuna STATE-nimellä, BOT_TOKEN-salaisuus, wrangler deploy ja sitten setWebhook secret_tokenin kanssa.",
  "local": "Kulku on tallennettu tähän selaimeen. Botin tokenia ei tarvita eikä syötetä tänne: koodi pyörii omalla puolellasi.",
  "help_h": "Tarvitsetko botin maksuilla, CRM:llä tai katalogilla?",
  "help_p": "Teemme botteja ja minisovelluksia tarpeen mukaan: ajanvaraus, katalogi, maksut, taulukko- tai CRM-linkki. Kuvaile tehtävä arviota varten.",
  "help_ph": "Mitä botin pitää tehdä ja missä",
  "related": "Muuta DISSERIOlta",
  "rel_auto": "Prosessiautomaatio",
  "rel_soft": "Ohjelmistokehitys",
  "rel_post": "Julkaisusuunnittelija"
 },
 "TEMPLATES": {
  "book": {
   "name": "Ajanvaraus",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Tervetuloa",
     "text": "Hei! Tämä on Mint-studiotilan botti. Miten voimme auttaa?",
     "buttons": [
      {
       "label": "Varaa aika",
       "to": "name"
      },
      {
       "label": "Hinnat",
       "to": "price"
      },
      {
       "label": "Osoite ja aukioloajat",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Hinnat",
     "text": "Hiustenleikkaus – kysy tyylitaitajalta. Värjäys – riippuu hiusten pituudesta. Kirjoita meille, niin ylläpitäjä antaa tarkan hinnan.",
     "buttons": [
      {
       "label": "Varaa aika",
       "to": "name"
      },
      {
       "label": "Takaisin",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Osoite",
     "text": "Esimerkkiosoite: Abay-katu 10. Avoinna joka päivä 10:00–20:00.",
     "buttons": [
      {
       "label": "Takaisin",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nimi",
     "text": "Mikä on nimesi?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Puhelin",
     "text": "{name}, jätä puhelinnumero ajan vahvistamista varten.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Aika",
     "text": "Milloin sopisi? Esimerkiksi: huomenna klo 18 jälkeen.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Valmis",
     "text": "Kiitos, {name}! Ylläpitäjä soittaa numeroon {phone} ja vahvistaa ajan: {time}.",
     "buttons": [
      {
       "label": "Alusta",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Kaupan usein kysytyt",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Kaupan usein kysytyt",
     "text": "Hei! Valitse kysymys:\n\nEsimerkkiehdot – korvaa omillasi.",
     "buttons": [
      {
       "label": "Toimitus",
       "to": "q0"
      },
      {
       "label": "Maksu",
       "to": "q1"
      },
      {
       "label": "Palautukset",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Toimitus",
     "text": "Kaupunkitoimitus kestää 1–2 päivää, valtakunnallisesti – kuriirilla. Hinta näkyy kassalla.",
     "buttons": [
      {
       "label": "Takaisin",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Maksu",
     "text": "Hyväksymme kortit ja tilisiirrot. Kuitti saapuu sähköpostitse tai viestisovellukseen.",
     "buttons": [
      {
       "label": "Takaisin",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Palautukset",
     "text": "Tuotteet alkuperäiskunnossa ja -pakkauksessa voi palauttaa 14 päivän kuluessa.",
     "buttons": [
      {
       "label": "Takaisin",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Liidien keräys",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Liidien keräys",
     "text": "Hei! Kerro lyhyesti tehtävästäsi – välitämme sen asiantuntijalle.",
     "buttons": [
      {
       "label": "Jätä pyyntö",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Jätä pyyntö",
     "text": "Kuvaile tehtävä yhdessä viestissä.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Kiitos! Miten voimme tavoittaa sinut – puhelimitse vai Telegramissa?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Pyyntö vastaanotettu. Vastaamme osoitteeseen {contact} työaikana.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
