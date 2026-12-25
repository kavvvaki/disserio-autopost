// Собрано ecosystem/i18n_export.py из текстов сайта, руками не править.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Builder",
  "nav_help": "Bot built for you",
  "t_home": "No-code Telegram bot builder: flow, live chat test, ready code | DISSERIO",
  "d_home": "Build a Telegram bot flow from steps and buttons, test it in a chat right on the page and download ready code in Python (aiogram 3) or for Cloudflare Workers. No sign-up, no token needed.",
  "h1": "A bot flow — from diagram to working code",
  "lead": "Steps, buttons and questions form a diagram, and the bot on the right answers exactly as it will in Telegram. Once it's checked, download the code and run it with your own token.",
  "tpl": "Template",
  "tpl_book": "Appointment booking",
  "tpl_faq": "Shop FAQ",
  "tpl_lead": "Lead capture",
  "tpl_empty": "Empty",
  "scheme": "Diagram",
  "step": "Step",
  "add": "Add step",
  "del_": "Delete step",
  "title_": "Step name",
  "text": "Bot message",
  "text_h": "Insert answers: {name}",
  "btns": "Buttons",
  "add_btn": "Button",
  "to": "goes to",
  "none": "— nowhere —",
  "kind": "After the message",
  "k_btn": "Buttons",
  "k_in": "Wait for a text reply",
  "var": "Save the reply as",
  "next": "Then go to",
  "notify": "Send a lead to the admin (all saved replies)",
  "chat": "Chat test",
  "restart": "Restart",
  "say": "Type a message…",
  "send": "Send",
  "admin": "The admin will get a lead",
  "issues": "Flow check",
  "ok_all": "No errors — the flow is ready to run",
  "i_start": "no start step",
  "i_empty": "empty message",
  "i_label": "button without a label",
  "i_link": "link to a missing step",
  "i_long": "button label over 64 characters",
  "i_var": "variable name: latin letters, digits and _",
  "i_both": "both buttons and text input — keep one",
  "i_orphan": "the step can't be reached",
  "exp": "Download",
  "exp_json": "Flow (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Open a flow",
  "run_h": "How to run it",
  "run1": "Create a bot with @BotFather and copy the token. Don't send it to anyone — including here.",
  "run2": "Python: pip install aiogram, then BOT_TOKEN=… python bot.py. For leads set ADMIN_CHAT_ID to your chat id.",
  "run3": "Cloudflare Workers: a KV namespace bound as STATE, a BOT_TOKEN secret, wrangler deploy, then setWebhook with secret_token.",
  "local": "The flow is stored in this browser. No bot token is needed or entered here: the code runs on your side.",
  "help_h": "Need a bot with payments, a CRM or a catalogue?",
  "help_p": "We build bots and mini apps for the job: booking, catalogue, payments, a sheet or CRM link. Describe the task for an estimate.",
  "help_ph": "What the bot should do and where",
  "related": "More from DISSERIO",
  "rel_auto": "Process automation",
  "rel_soft": "Software development",
  "rel_post": "Post planner"
 },
 "TEMPLATES": {
  "book": {
   "name": "Appointment booking",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Welcome",
     "text": "Hello! This is the Mint studio bot. How can we help?",
     "buttons": [
      {
       "label": "Book a visit",
       "to": "name"
      },
      {
       "label": "Prices",
       "to": "price"
      },
      {
       "label": "Address & hours",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Prices",
     "text": "Haircut — ask the stylist. Colouring — depends on hair length. Write to us and the admin will give an exact quote.",
     "buttons": [
      {
       "label": "Book a visit",
       "to": "name"
      },
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Address",
     "text": "Sample address: 10 Abay St. Open daily 10:00–20:00.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Name",
     "text": "What's your name?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Phone",
     "text": "{name}, please leave a phone number to confirm the booking.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Time",
     "text": "When would suit you? For example: tomorrow after 6 pm.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Done",
     "text": "Thank you, {name}! The admin will call {phone} to confirm the time: {time}.",
     "buttons": [
      {
       "label": "Start over",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "Shop FAQ",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Shop FAQ",
     "text": "Hello! Pick a question:\n\nSample terms — replace with your own.",
     "buttons": [
      {
       "label": "Delivery",
       "to": "q0"
      },
      {
       "label": "Payment",
       "to": "q1"
      },
      {
       "label": "Returns",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Delivery",
     "text": "City delivery takes 1–2 days, nationwide — by courier. The cost is shown at checkout.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Payment",
     "text": "We accept cards and bank transfers. The receipt comes by email or messenger.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Returns",
     "text": "Items in original condition and packaging can be returned within 14 days.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Lead capture",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Lead capture",
     "text": "Hello! Tell us briefly about your task — we'll pass it to a specialist.",
     "buttons": [
      {
       "label": "Leave a request",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Leave a request",
     "text": "Describe the task in one message.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Thank you! How can we reach you — phone or Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Request received. We'll reply to {contact} during business hours.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
