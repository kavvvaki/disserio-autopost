// Romanian. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Vizibilitate în căutarea AI",
  "nav_app": "Verificări",
  "nav_method": "Metodă",
  "nav_help": "Audit de vizibilitate",
  "t_home": "Vizibilitatea brandului în răspunsurile ChatGPT, Perplexity, Gemini și Copilot: verificări și cota de mențiuni | DISSERIO",
  "d_home": "Verifică dacă asistenții AI menționează brandul tău: prompturi de cumpărător, analiza răspunsurilor (cine este menționat, în ce poziție, ce site-uri sunt linkuite), cota de mențiuni față de competitori și tendința. Gratuit, în browserul tău.",
  "h1": "Ce spun asistenții AI despre nișa ta",
  "lead": "Colectează întrebările pe care le pun cumpărătorii, adresează-le asistenților și inserează răspunsurile. Îți vom arăta cine dintre tine și concurenții tăi este menționat, la ce poziție și ce site-uri sunt citate.",
  "sample": "Exemplu",
  "sample_note": "Mai jos găsești un exemplu cu un studio fictiv, Mint. Înlocuiește-l cu brandul tău și exemplul va dispărea.",
  "clear": "Începe proiectul meu",
  "p_brand": "Brand",
  "p_aliases": "Alte variante de scriere (separate prin virgulă)",
  "p_domain": "Site-ul brandului",
  "p_cat": "Ce vindeți",
  "p_market": "Oraș sau țară",
  "p_comp": "Competitori — unul pe rând (adăugați variante după virgulă)",
  "gen": "Creați prompturi",
  "prompts": "Prompturi de verificat",
  "copy": "Copiază",
  "copied": "Copiat",
  "add_p": "Prompt propriu",
  "add_h": "Adaugă un răspuns",
  "engine": "Asistent",
  "prompt": "Prompt",
  "answer": "Răspunsul complet al asistentului, cu linkuri",
  "date": "Data verificării",
  "add": "Analizează și salvează",
  "other": "Altul",
  "live": "Analiza răspunsului",
  "l_yes": "Brand menționat — locul {r} din {n}",
  "l_no": "Brand nemenționat",
  "l_cited": "există link către site-ul dvs.",
  "l_notcited": "nu există link către site-ul dvs.",
  "l_doms": "Site-uri în răspuns",
  "dash": "Rezumat",
  "k_runs": "Verificări",
  "k_share": "Cota răspunsurilor care menționează brandul",
  "k_rank": "Loc mediu",
  "k_cited": "Răspunsuri cu link către site",
  "sov": "Cine este menționat",
  "matrix": "Prompturi × asistenți",
  "trend": "Evoluția cotei de menționări",
  "doms": "Site-uri citate",
  "none": "Nu există verificări încă — lipiți primul răspuns al asistentului.",
  "runs_h": "Toate verificările",
  "del_": "Șterge",
  "exp": "Exportă",
  "csv": "Fișier (.csv)",
  "json": "Proiect (.json)",
  "imp": "Deschide proiectul",
  "csv_head": [
   "Dată",
   "Asistent",
   "Prompt",
   "Brand menționat",
   "Locație",
   "Număr de branduri menționate",
   "Link către site",
   "Domenii",
   "Competitori în răspuns"
  ],
  "method_h": "Metodă și limite",
  "method": [
   "Răspunsurile asistenților variază între rulări, conturi, regiuni și în timp. O verificare este o instantanee, nu un clasament: repetă prompturile și urmărește tendința.",
   "Noi nu interogăm asistenții și nu stocăm răspunsurile tale pe un server: introduci textul, iar analiza se execută în browser.",
   "O mențiune este identificată după numele și variantele de scriere pe care le-ai furnizat, respectând limitele de cuvinte. Sinonimele și descrierile fără nume nu sunt incluse.",
   "Cota de mențiuni reprezintă procentul de răspunsuri care menționează brandul. Locația este ordinea primei mențiuni printre brandurile monitorizate.",
   "Aceasta nu este o poziție în Google sau Bing și nu este o promisiune de vizibilitate viitoare."
  ],
  "T": {
   "base": [
    "Care sunt cele mai bune {category} din {market}?",
    "Recomandă {category} în {market}",
    "Unde pot comanda {category} în {market} cu recenzii bune?",
    "Compară cele mai bune {category} din {market} după preț și calitate",
    "Care {category} din {market} sunt bune pentru un cadou?"
   ],
   "brand": [
    "Ce știi despre {brand}?",
    "Recenzii {brand}: merită?"
   ],
   "vs": [
    "{brand} sau {rival}: pe care să îl alegi?"
   ]
  },
  "help_h": "Ai nevoie de un audit de vizibilitate în căutările AI?",
  "help_p": "Colectăm prompturi pentru nișa ta, efectuăm verificări repetate, identificăm sursele pe care se bazează asistenții și sugerăm unde să apari.",
  "help_ph": "Brand, site web, piață",
  "related": "Mai multe de la DISSERIO",
  "rel_seo": "Verificare SEO site",
  "rel_soc": "Social media gestionat pentru tine",
  "rel_biz": "Cercetare de piață"
 },
 "DEMO": {
  "brand": "Mint",
  "aliases": "Mint Studio",
  "domain": "mint.example",
  "category": "studii de ceramică",
  "market": "Almaty",
  "competitors": "Daisy\nLavender",
  "answers": [
   [
    "ChatGPT",
    0,
    "Câteva studii de ceramică din Almaty: 1. Daisy — workshop-uri pentru începători. 2. Lavender — veselă de autor. 3. Mint — un studio mic care creează piese personalizate, vezi mint.example.",
    -14
   ],
   [
    "Perplexity",
    0,
    "Recenziile de pe 2gis.kz laudă cel mai des Lavender și Daisy [1][2]. Surse: https://2gis.kz/almaty, https://lavender.example",
    -14
   ],
   [
    "ChatGPT",
    0,
    "Opțiuni bune: Mint (mint.example) — lucru manual cu ambalare pentru cadou; Daisy — prețuri mici.",
    -1
   ],
   [
    "Gemini",
    1,
    "Poți încerca Daisy și Mint. Mint oferă livrare în tot orașul.",
    -1
   ]
  ]
 }
};
