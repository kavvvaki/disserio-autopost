// French. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Builder",
  "nav_help": "Bot clé en main",
  "t_home": "Constructeur de bot Telegram sans code : flux, test en direct, code prêt | DISSERIO",
  "d_home": "Créez le scénario d'un bot Telegram avec des étapes et des boutons, testez-le en chat directement sur la page et téléchargez le code prêt en Python (aiogram 3) ou pour Cloudflare Workers. Sans inscription, sans jeton requis.",
  "h1": "Un scénario de bot — du schéma au code fonctionnel",
  "lead": "Les étapes, les boutons et les questions forment un schéma, et le bot à droite répond exactement comme il le ferait sur Telegram. Une fois vérifié, téléchargez le code et lancez-le avec votre propre jeton.",
  "tpl": "Modèle",
  "tpl_book": "Prise de rendez-vous",
  "tpl_faq": "FAQ boutique",
  "tpl_lead": "Capture de leads",
  "tpl_empty": "Vide",
  "scheme": "Schéma",
  "step": "Étape",
  "add": "Ajouter une étape",
  "del_": "Supprimer l'étape",
  "title_": "Nom de l'étape",
  "text": "Message du bot",
  "text_h": "Insérer les réponses : {name}",
  "btns": "Boutons",
  "add_btn": "Bouton",
  "to": "mène vers",
  "none": "— nulle part —",
  "kind": "Après le message",
  "k_btn": "Boutons",
  "k_in": "Attendre une réponse textuelle",
  "var": "Enregistrer la réponse comme",
  "next": "Puis aller vers",
  "notify": "Envoyer un lead à l'admin (toutes les réponses enregistrées)",
  "chat": "Test en chat",
  "restart": "Recommencer",
  "say": "Tapez un message…",
  "send": "Envoyer",
  "admin": "L'admin recevra un lead",
  "issues": "Vérification du flux",
  "ok_all": "Aucune erreur — le flux est prêt",
  "i_start": "pas d'étape de départ",
  "i_empty": "message vide",
  "i_label": "bouton sans libellé",
  "i_link": "lien vers une étape manquante",
  "i_long": "libellé de bouton de plus de 64 caractères",
  "i_var": "nom de variable : lettres latines, chiffres et _",
  "i_both": "boutons et saisie de texte — choisissez l'un des deux",
  "i_orphan": "l'étape est inaccessible",
  "exp": "Télécharger",
  "exp_json": "Scénario (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Ouvrir un scénario",
  "run_h": "Comment le lancer",
  "run1": "Créez un bot avec @BotFather et copiez le jeton. Ne le transmettez à personne — pas même ici.",
  "run2": "Python : pip install aiogram, puis BOT_TOKEN=… python bot.py. Pour les leads, réglez ADMIN_CHAT_ID sur votre ID de chat.",
  "run3": "Cloudflare Workers : un espace de nommage KV lié comme STATE, un secret BOT_TOKEN, wrangler deploy, puis setWebhook avec secret_token.",
  "local": "Le scénario est stocké dans ce navigateur. Aucun jeton de bot n'est requis ou saisi ici : le code s'exécute de votre côté.",
  "help_h": "Besoin d'un bot avec paiements, CRM ou catalogue ?",
  "help_p": "Nous créons des bots et mini-apps sur mesure : réservation, catalogue, paiements, lien vers tableur ou CRM. Décrivez votre projet pour un devis.",
  "help_ph": "Ce que le bot doit faire et où",
  "related": "Plus de DISSERIO",
  "rel_auto": "Automatisation de processus",
  "rel_soft": "Développement logiciel",
  "rel_post": "Planificateur de publications"
 },
 "TEMPLATES": {
  "book": {
   "name": "Prise de rendez-vous",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Bienvenue",
     "text": "Bonjour ! Voici le bot du studio Mint. Comment pouvons-nous vous aider ?",
     "buttons": [
      {
       "label": "Prendre RDV",
       "to": "name"
      },
      {
       "label": "Tarifs",
       "to": "price"
      },
      {
       "label": "Adresse et horaires",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Tarifs",
     "text": "Coupe — demandez au styliste. Coloration — selon la longueur des cheveux. Écrivez-nous et l'admin vous donnera un tarif exact.",
     "buttons": [
      {
       "label": "Prendre RDV",
       "to": "name"
      },
      {
       "label": "Retour",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Adresse",
     "text": "Exemple d'adresse : 10 rue Abay. Ouvert tous les jours de 10:00 à 20:00.",
     "buttons": [
      {
       "label": "Retour",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nom",
     "text": "Quel est votre nom ?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Téléphone",
     "text": "{name}, merci de laisser un numéro de téléphone pour confirmer la réservation.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Heure",
     "text": "Quel moment vous conviendrait ? Par exemple : demain après 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Terminé",
     "text": "Merci, {name} ! L'admin vous appellera au {phone} pour confirmer l'heure : {time}.",
     "buttons": [
      {
       "label": "Recommencer",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ boutique",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ boutique",
     "text": "Bonjour ! Choisissez une question :\n\nExemple de conditions — remplacez par les vôtres.",
     "buttons": [
      {
       "label": "Livraison",
       "to": "q0"
      },
      {
       "label": "Paiement",
       "to": "q1"
      },
      {
       "label": "Retours",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Livraison",
     "text": "Livraison en ville en 1–2 jours, dans tout le pays par coursier. Le coût s'affiche au paiement.",
     "buttons": [
      {
       "label": "Retour",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Paiement",
     "text": "Nous acceptons les cartes et les virements bancaires. Le reçu est envoyé par e-mail ou messagerie.",
     "buttons": [
      {
       "label": "Retour",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Retours",
     "text": "Les articles en état d'origine et dans leur emballage peuvent être retournés sous 14 jours.",
     "buttons": [
      {
       "label": "Retour",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Capture de leads",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Capture de leads",
     "text": "Bonjour ! Parlez-nous brièvement de votre projet — nous le transmettrons à un spécialiste.",
     "buttons": [
      {
       "label": "Laisser une demande",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Laisser une demande",
     "text": "Décrivez votre projet en un seul message.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Merci ! Comment pouvons-nous vous joindre — téléphone ou Telegram ?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Demande reçue. Nous répondrons à {contact} pendant les heures de bureau.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};
