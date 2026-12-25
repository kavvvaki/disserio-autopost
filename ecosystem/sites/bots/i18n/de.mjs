// German. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Builder",
  "nav_help": "Bot nach Maß",
  "t_home": "No-Code Telegram-Bot-Builder: Flow, Live-Chat-Test, fertiger Code | DISSERIO",
  "d_home": "Erstellen Sie einen Telegram-Bot-Flow aus Schritten und Buttons, testen Sie ihn direkt im Chat auf der Seite und laden Sie den fertigen Code in Python (aiogram 3) oder für Cloudflare Workers herunter. Keine Registrierung, kein Token erforderlich.",
  "h1": "Ein Bot-Flow — vom Diagramm zum funktionierenden Code",
  "lead": "Schritte, Buttons und Fragen bilden ein Diagramm, und der Bot rechts antwortet genau so, wie er in Telegram antworten würde. Sobald alles geprüft ist, laden Sie den Code herunter und führen ihn mit Ihrem eigenen Token aus.",
  "tpl": "Vorlage",
  "tpl_book": "Terminbuchung",
  "tpl_faq": "Shop-FAQ",
  "tpl_lead": "Lead-Erfassung",
  "tpl_empty": "Leer",
  "scheme": "Diagramm",
  "step": "Schritt",
  "add": "Schritt hinzufügen",
  "del_": "Schritt löschen",
  "title_": "Schrittname",
  "text": "Bot-Nachricht",
  "text_h": "Antworten einfügen: {name}",
  "btns": "Buttons",
  "add_btn": "Button",
  "to": "führt zu",
  "none": "— nirgendwo —",
  "kind": "Nach der Nachricht",
  "k_btn": "Buttons",
  "k_in": "Auf Textantwort warten",
  "var": "Antwort speichern als",
  "next": "Dann gehen zu",
  "notify": "Lead an Admin senden (alle gespeicherten Antworten)",
  "chat": "Chat-Test",
  "restart": "Neustart",
  "say": "Nachricht tippen…",
  "send": "Senden",
  "admin": "Der Admin erhält einen Lead",
  "issues": "Flow-Check",
  "ok_all": "Keine Fehler — der Flow ist bereit",
  "i_start": "kein Startschritt",
  "i_empty": "leere Nachricht",
  "i_label": "Button ohne Beschriftung",
  "i_link": "Link zu einem fehlenden Schritt",
  "i_long": "Button-Beschriftung über 64 Zeichen",
  "i_var": "Variablenname: lateinische Buchstaben, Ziffern und _",
  "i_both": "sowohl Buttons als auch Texteingabe — bitte nur eines verwenden",
  "i_orphan": "der Schritt kann nicht erreicht werden",
  "exp": "Download",
  "exp_json": "Flow (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Flow öffnen",
  "run_h": "So führen Sie ihn aus",
  "run1": "Erstellen Sie einen Bot bei @BotFather und kopieren Sie das Token. Senden Sie es niemandem — auch nicht hierher.",
  "run2": "Python: pip install aiogram, dann BOT_TOKEN=… python bot.py. Für Leads setzen Sie ADMIN_CHAT_ID auf Ihre Chat-ID.",
  "run3": "Cloudflare Workers: ein als STATE gebundener KV-Namespace, ein BOT_TOKEN Secret, wrangler deploy, dann setWebhook mit secret_token.",
  "local": "Der Flow wird in diesem Browser gespeichert. Ein Bot-Token ist hier nicht erforderlich oder wird hier nicht eingegeben: Der Code läuft auf Ihrer Seite.",
  "help_h": "Benötigen Sie einen Bot mit Zahlungen, einem CRM oder einem Katalog?",
  "help_p": "Wir bauen Bots und Mini-Apps für Ihre Aufgaben: Buchung, Katalog, Zahlungen, Verknüpfung mit Tabellen oder CRM. Beschreiben Sie Ihre Aufgabe für ein Angebot.",
  "help_ph": "Was der Bot tun soll und wo er laufen wird",
  "related": "Mehr von DISSERIO",
  "rel_auto": "Prozessautomatisierung",
  "rel_soft": "Softwareentwicklung",
  "rel_post": "Post-Planer"
 },
 "TEMPLATES": {
  "book": {
   "name": "Terminbuchung",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Willkommen",
     "text": "Hallo! Dies ist der Mint-Studio-Bot. Wie können wir helfen?",
     "buttons": [
      {
       "label": "Termin buchen",
       "to": "name"
      },
      {
       "label": "Preise",
       "to": "price"
      },
      {
       "label": "Adresse & Zeiten",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Preise",
     "text": "Haarschnitt — fragen Sie den Stylisten. Färben — abhängig von der Haarlänge. Schreiben Sie uns, und der Admin gibt Ihnen einen genauen Preis an.",
     "buttons": [
      {
       "label": "Termin buchen",
       "to": "name"
      },
      {
       "label": "Zurück",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresse",
     "text": "Beispieladresse: Abay St. 10. Täglich geöffnet 10:00–20:00.",
     "buttons": [
      {
       "label": "Zurück",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Name",
     "text": "Wie ist Ihr Name?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, bitte hinterlassen Sie eine Telefonnummer, um die Buchung zu bestätigen.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Zeit",
     "text": "Wann würde es Ihnen passen? Zum Beispiel: morgen nach 18:00 Uhr.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Fertig",
     "text": "Danke, {name}! Der Admin wird Sie unter {phone} anrufen, um die Zeit zu bestätigen: {time}.",
     "buttons": [
      {
       "label": "Neustart",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Shop-FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Shop-FAQ",
     "text": "Hallo! Wählen Sie eine Frage:\n\nBeispielbedingungen — ersetzen Sie diese durch Ihre eigenen.",
     "buttons": [
      {
       "label": "Lieferung",
       "to": "q0"
      },
      {
       "label": "Zahlung",
       "to": "q1"
      },
      {
       "label": "Retouren",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Lieferung",
     "text": "Stadtlieferung dauert 1–2 Tage, landesweit per Kurier. Die Kosten werden beim Checkout angezeigt.",
     "buttons": [
      {
       "label": "Zurück",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Zahlung",
     "text": "Wir akzeptieren Karten und Banküberweisungen. Die Quittung erhalten Sie per E-Mail oder Messenger.",
     "buttons": [
      {
       "label": "Zurück",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retouren",
     "text": "Artikel im Originalzustand und in der Originalverpackung können innerhalb von 14 Tagen zurückgegeben werden.",
     "buttons": [
      {
       "label": "Zurück",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Lead-Erfassung",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Lead-Erfassung",
     "text": "Hallo! Erzählen Sie uns kurz von Ihrer Aufgabe — wir leiten sie an einen Spezialisten weiter.",
     "buttons": [
      {
       "label": "Anfrage senden",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Anfrage senden",
     "text": "Beschreiben Sie die Aufgabe in einer Nachricht.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Danke! Wie können wir Sie erreichen — Telefon oder Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Anfrage erhalten. Wir antworten unter {contact} während der Geschäftszeiten.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
