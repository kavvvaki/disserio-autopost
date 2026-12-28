// Danish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "AI-søgevinduet",
  "nav_app": "Målinger",
  "nav_method": "Metode",
  "nav_help": "Synlighedsrevision",
  "t_home": "Brandsynlighed i ChatGPT-, Perplexity-, Gemini- og Copilot-svar: målinger og omtaleandel | DISSERIO",
  "d_home": "Kontrollér, om AI-assistenter nævner dit brand: købers søgeord, svaranalyse (hvem der nævnes, på hvilken plads, hvilke websteder der linkes til), omtaleandel i forhold til konkurrenter og tendensen. Gratis, direkte i din browser.",
  "h1": "Hvad AI-assistenter siger om din niche",
  "lead": "Indsaml de spørgsmål, som købere stiller, send dem til assistenterne, og indsæt svarene. Vi viser, hvem af jer og jura konkurrenter der nævnes, på hvilken plads og hvilke websteder der citeres.",
  "sample": "Eksempel",
  "sample_note": "Nedenfor er et eksempel med et fiktivt studie, Mint. Erstat det med dit brand, og eksemplet ryddes.",
  "clear": "Start mit projekt",
  "p_brand": "Brand",
  "p_aliases": "Andre stavemåder (kommaseparerede)",
  "p_domain": "Brandets websted",
  "p_cat": "Hvad du sælger",
  "p_market": "By eller land",
  "p_comp": "Konkurrenter — én pr. linje (tilføj stavemåder efter kommaer)",
  "gen": "Byg søgeord",
  "prompts": "Søgeord til kontrol",
  "copy": "Kopiér",
  "copied": "Kopieret",
  "add_p": "Dit eget søgeord",
  "add_h": "Tilføj et svar",
  "engine": "Assistent",
  "prompt": "Søgeord",
  "answer": "Assistentens fulde svar med links",
  "date": "Kontroldato",
  "add": "Analysér og gem",
  "other": "Andet",
  "live": "Svaranalyse",
  "l_yes": "Brand nævnt — plads {r} af {n}",
  "l_no": "Brand ikke nævnt",
  "l_cited": "linker til dit websted",
  "l_notcited": "intet link til dit websted",
  "l_doms": "Websteder i svaret",
  "dash": "Oversigt",
  "k_runs": "Målinger",
  "k_share": "Svar, der nævner brandet",
  "k_rank": "Gennemsnitlig plads",
  "k_cited": "Svar, der linker til dit websted",
  "sov": "Hvem der nævnes",
  "matrix": "Søgeord × assistenter",
  "trend": "Omtaleandel over tid",
  "doms": "Websteder, der citeres",
  "none": "Ingen målinger endnu — indsæt det første assistantsvar.",
  "runs_h": "Alle målinger",
  "del_": "Slet",
  "exp": "Eksportér",
  "csv": "Regneark (.csv)",
  "json": "Projekt (.json)",
  "imp": "Åbn projekt",
  "csv_head": [
   "Dato",
   "Assistent",
   "Søgeord",
   "Brand nævnt",
   "Plads",
   "Brands nævnt",
   "Links til websted",
   "Domæner",
   "Konkurrenter i svar"
  ],
  "method_h": "Metode og begrænsninger",
  "method": [
   "Assistentsvar varierer mellem kørseler, konti, regioner og over tid. Én måling er et øjebliksbillede, ikke en rangliste: gentag søgeord og hold øje med tendensen.",
   "Vi forespørger ikke selv assistenter eller gemmer dine svar på en server: du indsætter teksten, og analysen kører i browseren.",
   "En omtale matches af det navn og de stavemåder, du angiver, under overholdelse af ordgrænser. Synonyme og beskrivelser uden navnet tæller ikke med.",
   "Omtaleandel er procentdelen af svar, der nævner brandet. Plads er rækkefølgen af den første omtale blandt sporede brands.",
   "Dette er ikke en Google- eller Bing-position og ikke et løfte om fremtidig synlighed."
  ],
  "T": {
   "base": [
    "Hvad er de bedste {category} i {market}?",
    "Anbefal {category} i {market}",
    "Hvor kan jeg bestille {category} i {market} med gode anmeldelser?",
    "Sammenlign de bedste {category} i {market} på pris og kvalitet",
    "Hvilke {category} i {market} er gode som gave?"
   ],
   "brand": [
    "Hvad ved du om {brand}?",
    "Anmeldelser af {brand}: er det det værd?"
   ],
   "vs": [
    "{brand} eller {rival}: hvad skal man vælge?"
   ]
  },
  "help_h": "Har du brug for en revision af AI-søgesynlighed?",
  "help_p": "Vi indsamler søgeord til din niche, udfører gentagne målinger, kortlægger hvilke kilder assistenter stoler på, og foreslår, hvor du bør optræde.",
  "help_ph": "Brand, websted, marked",
  "related": "Mere fra DISSERIO",
  "rel_seo": "SEO-tjek af websted",
  "rel_soc": "Sociale medier udført for dig",
  "rel_biz": "Markedsundersøgelse"
 },
 "DEMO": {
  "brand": "Mint",
  "aliases": "Mint Studio",
  "domain": "mint.example",
  "category": "keramikstudier",
  "market": "Almaty",
  "competitors": "Daisy\nLavender",
  "answers": [
   [
    "ChatGPT",
    0,
    "Et par keramikstudier i Almaty: 1. Daisy — begynderworkshops. 2. Lavender — signaturservice. 3. Mint — et lille studie, der laver specialfremstillede dele, se mint.example.",
    -14
   ],
   [
    "Perplexity",
    0,
    "Anmeldelser på 2gis.kz roser oftest Lavender og Daisy [1][2]. Kilder: https://2gis.kz/almaty, https://lavender.example",
    -14
   ],
   [
    "ChatGPT",
    0,
    "Gode muligheder: Mint (mint.example) — håndlavet med gaveindpakning; Daisy — lave priser.",
    -1
   ],
   [
    "Gemini",
    1,
    "Du kan kigge på Daisy og Mint. Mint leverer i hele byen.",
    -1
   ]
  ]
 }
};
