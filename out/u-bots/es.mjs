// Spanish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Constructor",
  "nav_help": "Bot ready-to-use",
  "t_home": "Constructor de bots de Telegram sin código: flujo, prueba de chat en vivo, código listo | DISSERIO",
  "d_home": "Crea el flujo de un bot de Telegram con pasos y botones, pruébalo en un chat en la misma página y descarga el código listo en Python (aiogram 3) o para Cloudflare Workers. Sin registro y sin necesidad de token.",
  "h1": "Flujo de bot: del diagrama al código funcional",
  "lead": "Los pasos, botones y preguntas forman un diagrama, y el bot a la derecha responde exactamente como lo hará en Telegram. Una vez verificado, descarga el código y ejecútalo con tu propio token.",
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
  "notify": "Enviar un lead al administrador (todas las respuestas guardadas)",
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
  "i_long": "etiqueta de botón de más de 64 caracteres",
  "i_var": "nombre de la variable: letras latinas, dígitos y _",
  "i_both": "botones y entrada de texto: elige solo uno",
  "i_orphan": "the step can't be reached",
  "exp": "Download",
  "exp_json": "Flow (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Open a flow",
  "run_h": "How to run it",
  "run1": "Crea un bot con @BotFather y copia el token. No se lo envíes a nadie, ni siquiera aquí.",
  "run2": "Python: pip install aiogram, luego BOT_TOKEN=… python bot.py. Para leads, establece ADMIN_CHAT_ID con tu chat id.",
  "run3": "Cloudflare Workers: un espacio de nombres KV vinculado como STATE, un secreto BOT_TOKEN, wrangler deploy y luego setWebhook con secret_token.",
  "local": "El flujo se guarda en este navegador. No se necesita ni se introduce ningún token de bot aquí: el código se ejecuta en tu lado.",
  "help_h": "Need a bot with payments, a CRM or a catalogue?",
  "help_p": "Creamos bots y mini apps para tu negocio: reservas, catálogo, pagos o conexión con hojas de cálculo o CRM. Describe tu tarea para recibir un presupuesto.",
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
     "text": "Corte de pelo: consulta con el estilista. Tinte: depende del largo del cabello. Escríbenos y el administrador te dará un presupuesto exacto.",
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
     "text": "{name}, por favor deja un número de teléfono para confirmar la reserva.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Time",
     "text": "¿Cuándo te vendría bien? Por ejemplo: mañana después de las 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Done",
     "text": "¡Gracias, {name}! El administrador llamará a {phone} para confirmar la hora: {time}.",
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
     "text": "¡Hola! Elige una pregunta:\n\nEjemplo de términos — reemplázalos con los tuyos.",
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
     "text": "El envío en la ciudad tarda 1–2 días, a todo el país — por mensajería. El coste se muestra al finalizar la compra.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Payment",
     "text": "Aceptamos tarjetas y transferencias bancarias. El recibo se envía por email o mensajería.",
     "buttons": [
      {
       "label": "Back",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Returns",
     "text": "Los productos en su estado y embalaje originales pueden devolverse en un plazo de 14 días.",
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
     "text": "¡Hola! Cuéntanos brevemente tu tarea y se la pasaremos a un especialista.",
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
     "text": "¡Gracias! ¿Cómo podemos contactarte: teléfono o Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Solicitud recibida. Responderemos a {contact} en horario laboral.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
