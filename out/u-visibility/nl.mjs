// Dutch. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "AI-zoekzichtbaarheid",
  "nav_app": "Checks",
  "nav_method": "Methode",
  "nav_help": "Zichtbaarheidsaudit",
  "t_home": "Merkzichtbaarheid in de antwoorden van ChatGPT, Perplexity, Gemini en Copilot: checks en aandeel vermeldingen | DISSERIO",
  "d_home": "Controleer of AI-assistenten je merk noemen: koperprompts, analyse van antwoorden (wie wordt genoemd, op welke plek, welke sites worden gelinkt), aandeel vermeldingen t.o.v. concurrenten en de trend. Gratis, in je browser.",
  "h1": "Wat AI-assistenten zeggen over jouw niche",
  "lead": "Verzamel de vragen die kopers stellen, stel ze aan de assistenten en plak de antwoorden. Wij laten zien wie van jou en je concurrenten wordt genoemd, op welke plek en welke sites worden geciteerd.",
  "sample": "Voorbeeld",
  "sample_note": "Hieronder staat een voorbeeld met een fictieve studio, Mint. Vervang deze door jouw merk en het voorbeeld wordt gewist.",
  "clear": "Start mijn project",
  "p_brand": "Merk",
  "p_aliases": "Andere spellingen (gescheiden door komma's)",
  "p_domain": "Website van het merk",
  "p_cat": "Wat je verkoopt",
  "p_market": "Stad of land",
  "p_comp": "Concurrenten — één per regel (voeg spellingen toe na komma's)",
  "gen": "Prompts maken",
  "prompts": "Prompts om te controleren",
  "copy": "Kopiëren",
  "copied": "Gekopieerd",
  "add_p": "Je eigen prompt",
  "add_h": "Antwoord toevoegen",
  "engine": "Assistent",
  "prompt": "Prompt",
  "answer": "Het volledige antwoord van de assistent, inclusief links",
  "date": "Datum check",
  "add": "Analyseren en opslaan",
  "other": "Anders",
  "live": "Antwoordanalyse",
  "l_yes": "Merk vermeld — plek {r} van {n}",
  "l_no": "Merk niet vermeld",
  "l_cited": "links naar jouw site",
  "l_notcited": "geen link naar jouw site",
  "l_doms": "Sites in het antwoord",
  "dash": "Samenvatting",
  "k_runs": "Checks",
  "k_share": "Antwoorden met vermelding van het merk",
  "k_rank": "Gemiddelde plek",
  "k_cited": "Antwoorden met link naar site",
  "sov": "Wie wordt genoemd",
  "matrix": "Prompts × assistenten",
  "trend": "Aandeel vermeldingen in de loop van de tijd",
  "doms": "Sites die worden geciteerd",
  "none": "Nog geen checks — plak het eerste antwoord van een assistent.",
  "runs_h": "Alle checks",
  "del_": "Verwijderen",
  "exp": "Exporteren",
  "csv": "Spreadsheet (.csv)",
  "json": "Project (.json)",
  "imp": "Project openen",
  "csv_head": [
   "Datum",
   "Assistent",
   "Prompt",
   "Merk vermeld",
   "Plek",
   "Genomen merken",
   "Link naar site",
   "Domeinen",
   "Concurrenten in antwoord"
  ],
  "method_h": "Methode en limieten",
  "method": [
   "Antwoorden van assistenten variëren per run, account, regio en tijd. Eén check is een momentopname, geen ranglijst: herhaal prompts om de trend te zien.",
   "Wij stellen zelf geen vragen aan assistenten of slaan jouw antwoorden op een server op: jij plakt de tekst en de analyse vindt in de browser plaats.",
   "Een vermelding wordt gematcht op basis van de naam en spellingen die je opgeeft, rekening houdend met woordgrenzen. Synoniemen en beschrijvingen zonder de naam tellen niet mee.",
   "Het aandeel vermeldingen is het percentage antwoorden waarin het merk wordt genoemd. De plek is de volgorde van de eerste vermelding tussen de gevolgde merken.",
   "Dit is geen Google- of Bing-positie en geen belofte voor toekomstige zichtbaarheid."
  ],
  "T": {
   "base": [
    "Wat zijn de beste {category} in {market}?",
    "Beveel {category} aan in {market}",
    "Waar kan ik {category} in {market} bestellen met goede recensies?",
    "Vergelijk de beste {category} in {market} op prijs en kwaliteit",
    "Welke {category} in {market} zijn goed als cadeau?"
   ],
   "brand": [
    "Wat weet je over {brand}?",
    "{brand} recensies: is het de moeite waard?"
   ],
   "vs": [
    "{brand} of {rival}: welke moet ik kiezen?"
   ]
  },
  "help_h": "Een AI-zoekzichtbaarheidsaudit nodig?",
  "help_p": "Wij verzamelen prompts voor jouw niche, voeren herhaalde checks uit, brengen in kaart op welke bronnen assistenten vertrouwen en suggereren waar je zichtbaar kunt worden.",
  "help_ph": "Merk, website, markt",
  "related": "Meer van DISSERIO",
  "rel_seo": "Website SEO-check",
  "rel_soc": "Social media volledig verzorgd",
  "rel_biz": "Marktonderzoek"
 },
 "DEMO": {
  "brand": "Mint",
  "aliases": "Mint Studio",
  "domain": "mint.example",
  "category": "keramiekstudio's",
  "market": "Almaty",
  "competitors": "Daisy\nLavender",
  "answers": [
   [
    "ChatGPT",
    0,
    "Een paar keramiekstudio's in Almaty: 1. Daisy — workshops voor beginners. 2. Lavender — handgemaakt servies. 3. Mint — een kleine studio die op maat gemaakte stukken maakt, zie mint.example.",
    -14
   ],
   [
    "Perplexity",
    0,
    "Recensies op 2gis.kz prijzen vaak Lavender en Daisy [1][2]. Bronnen: https://2gis.kz/almaty, https://lavender.example",
    -14
   ],
   [
    "ChatGPT",
    0,
    "Goede opties: Mint (mint.example) — handgemaakt met cadeauverpakking; Daisy — lage prijzen.",
    -1
   ],
   [
    "Gemini",
    1,
    "Je zou naar Daisy en Mint kunnen kijken. Mint bezorgt door de hele stad.",
    -1
   ]
  ]
 }
};
