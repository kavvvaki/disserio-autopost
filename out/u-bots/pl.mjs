// Polish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Boty",
  "nav_build": "Konstruktor",
  "nav_help": "Gotowy bot dla Ciebie",
  "t_home": "Konstruktor botów Telegram bez kodowania: schemat, test czatu, gotowy kod | DISSERIO",
  "d_home": "Zbuduj scenariusz bota Telegram ze kroków i przycisków, przetestuj go w czacie bezpośrednio na stronie i pobierz gotowy kod w Python (aiogram 3) lub dla Cloudflare Workers. Bez rejestracji, token nie jest wymagany.",
  "h1": "Scenariusz bota — od schematu do działającego kodu",
  "lead": "Kroki, przyciski i pytania tworzą schemat, a bot po prawej stronie odpowiada dokładnie tak, jak w Telegramie. Gdy wszystko zostanie sprawdzone, pobierz kod i uruchom go ze swoim tokenem.",
  "tpl": "Szablon",
  "tpl_book": "Rezerwacja wizyt",
  "tpl_faq": "FAQ sklepu",
  "tpl_lead": "Pozyskiwanie zgłoszeń",
  "tpl_empty": "Pusty",
  "scheme": "Schemat",
  "step": "Krok",
  "add": "Dodaj krok",
  "del_": "Usuń krok",
  "title_": "Nazwa kroku",
  "text": "Wiadomość bota",
  "text_h": "Wstaw odpowiedzi: {name}",
  "btns": "Przyciski",
  "add_btn": "Przycisk",
  "to": "prowadzi do",
  "none": "— nigdzie —",
  "kind": "Po wiadomości",
  "k_btn": "Przyciski",
  "k_in": "Czekaj na odpowiedź tekstową",
  "var": "Zapisz odpowiedź jako",
  "next": "Następnie przejdź do",
  "notify": "Wyślij zgłoszenie do administratora (wszystkie zapisane odpowiedzi)",
  "chat": "Test czatu",
  "restart": "Restart",
  "say": "Wpisz wiadomość…",
  "send": "Wyślij",
  "admin": "Administrator otrzyma zgłoszenie",
  "issues": "Sprawdzanie scenariusza",
  "ok_all": "Brak błędów — scenariusz jest gotowy do uruchomienia",
  "i_start": "brak kroku startowego",
  "i_empty": "pusta wiadomość",
  "i_label": "przycisk bez etykiety",
  "i_link": "link do nieistniejącego kroku",
  "i_long": "etykieta przycisku powyżej 64 znaków",
  "i_var": "nazwa zmiennej: litery łacińskie, cyfry i _",
  "i_both": "jednocześnie przyciski i wprowadzanie tekstu — zachowaj jedno z nich",
  "i_orphan": "do kroku nie można dotrzeć",
  "exp": "Pobierz",
  "exp_json": "Scenariusz (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Otwórz scenariusz",
  "run_h": "Jak to uruchomić",
  "run1": "Utwórz bota przez @BotFather i skopiuj token. Nie wysyłaj go nikomu — także tutaj.",
  "run2": "Python: pip install aiogram, a następnie BOT_TOKEN=… python bot.py. Dla zgłoszeń ustaw ADMIN_CHAT_ID na swój chat id.",
  "run3": "Cloudflare Workers: przestrzeń nazw KV przypisana jako STATE, sekret BOT_TOKEN, wrangler deploy, a następnie setWebhook z secret_token.",
  "local": "Scenariusz jest przechowywany w tej przeglądarce. Token bota nie jest tutaj wymagany ani wprowadzany: kod uruchamia się po Twojej stronie.",
  "help_h": "Potrzebujesz bota z płatnościami, CRM lub katalogiem?",
  "help_p": "Budujemy boty i mini aplikacje pod konkretne zadania: rezerwacje, katalogi, płatności, połączenie z arkuszem lub CRM. Opisz zadanie, aby otrzymać wycenę.",
  "help_ph": "Co bot ma robić i gdzie ma działać",
  "related": "Więcej od DISSERIO",
  "rel_auto": "Automatyzacja procesów",
  "rel_soft": "Tworzenie oprogramowania",
  "rel_post": "Planer publikacji"
 },
 "TEMPLATES": {
  "book": {
   "name": "Rezerwacja wizyt",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Powitanie",
     "text": "Witaj! To bot studia Mint. W czym możemy pomóc?",
     "buttons": [
      {
       "label": "Zarezerwuj wizytę",
       "to": "name"
      },
      {
       "label": "Ceny",
       "to": "price"
      },
      {
       "label": "Adres i godziny",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Ceny",
     "text": "Strzyżenie — zapytaj stylistę. Koloryzacja — zależy od długości włosów. Napisz do nas, a administrator poda dokładną cenę.",
     "buttons": [
      {
       "label": "Zarezerwuj wizytę",
       "to": "name"
      },
      {
       "label": "Wstecz",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adres",
     "text": "Przykładowy adres: ul. Abaya 10. Otwarte codziennie 10:00–20:00.",
     "buttons": [
      {
       "label": "Wstecz",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Imię",
     "text": "Jak masz na imię?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefon",
     "text": "{name}, zostaw proszę numer telefonu, aby potwierdzić rezerwację.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Czas",
     "text": "Kiedy by Ci pasowało? Na przykład: jutro po 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Gotowe",
     "text": "Dziękujemy, {name}! Administrator zadzwoni na numer {phone}, aby potwierdzić czas: {time}.",
     "buttons": [
      {
       "label": "Zacznij od nowa",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ sklepu",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ sklepu",
     "text": "Witaj! Wybierz pytanie:\n\nPrzykładowe warunki — zastąp je własnymi.",
     "buttons": [
      {
       "label": "Dostawa",
       "to": "q0"
      },
      {
       "label": "Płatność",
       "to": "q1"
      },
      {
       "label": "Zwroty",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Dostawa",
     "text": "Dostawa w mieście zajmuje 1–2 dni, w całym kraju — kurierem. Koszt jest widoczny przy kasie.",
     "buttons": [
      {
       "label": "Wstecz",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Płatność",
     "text": "Akceptujemy karty i przelewy bankowe. Paragon otrzymasz e-mailem lub przez komunikator.",
     "buttons": [
      {
       "label": "Wstecz",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Zwroty",
     "text": "Produkty w stanie oryginalnym i w opakowaniu można zwrócić w ciągu 14 dni.",
     "buttons": [
      {
       "label": "Wstecz",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Pozyskiwanie zgłoszeń",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Pozyskiwanie zgłoszeń",
     "text": "Witaj! Krótko opisz swoje zadanie — przekażemy je specjaliście.",
     "buttons": [
      {
       "label": "Zostaw zgłoszenie",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Zostaw zgłoszenie",
     "text": "Opisz zadanie w jednej wiadomości.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Dziękujemy! Jak możemy się z Tobą skontaktować — telefon czy Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Zgłoszenie przyjęte. Odpowiemy na {contact} w godzinach pracy.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
