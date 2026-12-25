// Собрано ecosystem/i18n_export.py из текстов сайта, руками не править.
export default {
 "S": {
  "name": "AI search visibility",
  "nav_app": "Checks",
  "nav_method": "Method",
  "nav_help": "Visibility audit",
  "t_home": "Brand visibility in ChatGPT, Perplexity, Gemini and Copilot answers: checks and share of mentions | DISSERIO",
  "d_home": "Check whether AI assistants mention your brand: buyer prompts, answer analysis (who is named, in what place, which sites are linked), share of mentions vs competitors and the trend. Free, in your browser.",
  "h1": "What AI assistants say about your niche",
  "lead": "Collect the questions buyers ask, put them to the assistants and paste the answers. We show which of you and your competitors get named, in what place and which sites are cited.",
  "sample": "Sample",
  "sample_note": "Below is a sample with a made-up studio, Mint. Replace it with your brand and the sample clears.",
  "clear": "Start my project",
  "p_brand": "Brand",
  "p_aliases": "Other spellings (comma-separated)",
  "p_domain": "Brand website",
  "p_cat": "What you sell",
  "p_market": "City or country",
  "p_comp": "Competitors — one per line (add spellings after commas)",
  "gen": "Build prompts",
  "prompts": "Prompts to check",
  "copy": "Copy",
  "copied": "Copied",
  "add_p": "Your own prompt",
  "add_h": "Add an answer",
  "engine": "Assistant",
  "prompt": "Prompt",
  "answer": "The assistant's full answer, with links",
  "date": "Check date",
  "add": "Analyse and save",
  "other": "Other",
  "live": "Answer analysis",
  "l_yes": "Brand mentioned — place {r} of {n}",
  "l_no": "Brand not mentioned",
  "l_cited": "links to your site",
  "l_notcited": "no link to your site",
  "l_doms": "Sites in the answer",
  "dash": "Summary",
  "k_runs": "Checks",
  "k_share": "Answers mentioning the brand",
  "k_rank": "Average place",
  "k_cited": "Answers linking your site",
  "sov": "Who gets named",
  "matrix": "Prompts × assistants",
  "trend": "Share of mentions over time",
  "doms": "Sites being cited",
  "none": "No checks yet — paste the first assistant answer.",
  "runs_h": "All checks",
  "del_": "Delete",
  "exp": "Export",
  "csv": "Spreadsheet (.csv)",
  "json": "Project (.json)",
  "imp": "Open project",
  "csv_head": [
   "Date",
   "Assistant",
   "Prompt",
   "Brand mentioned",
   "Place",
   "Brands named",
   "Links to site",
   "Domains",
   "Competitors in answer"
  ],
  "method_h": "Method and limits",
  "method": [
   "Assistant answers vary between runs, accounts, regions and over time. One check is a snapshot, not a ranking: repeat prompts and watch the trend.",
   "We don't query assistants ourselves or store your answers on a server: you paste the text and analysis runs in the browser.",
   "A mention is matched by the name and spellings you give, respecting word boundaries. Synonyms and descriptions without the name don't count.",
   "Share of mentions is the percentage of answers naming the brand. Place is the order of first mention among tracked brands.",
   "This is not a Google or Bing position and not a promise of future visibility."
  ],
  "T": {
   "base": [
    "What are the best {category} in {market}?",
    "Recommend {category} in {market}",
    "Where can I order {category} in {market} with good reviews?",
    "Compare the best {category} in {market} on price and quality",
    "Which {category} in {market} are good for a gift?"
   ],
   "brand": [
    "What do you know about {brand}?",
    "{brand} reviews: is it worth it?"
   ],
   "vs": [
    "{brand} or {rival}: which to choose?"
   ]
  },
  "help_h": "Need an AI search visibility audit?",
  "help_p": "We collect prompts for your niche, run repeated checks, map which sources assistants rely on and suggest where to appear.",
  "help_ph": "Brand, website, market",
  "related": "More from DISSERIO",
  "rel_seo": "Website SEO check",
  "rel_soc": "Social media done for you",
  "rel_biz": "Market research"
 },
 "DEMO": {
  "brand": "Mint",
  "aliases": "Mint Studio",
  "domain": "mint.example",
  "category": "ceramics studios",
  "market": "Almaty",
  "competitors": "Daisy\nLavender",
  "answers": [
   [
    "ChatGPT",
    0,
    "A few ceramics studios in Almaty: 1. Daisy — beginner workshops. 2. Lavender — signature tableware. 3. Mint — a small studio making custom pieces, see mint.example.",
    -14
   ],
   [
    "Perplexity",
    0,
    "Reviews on 2gis.kz most often praise Lavender and Daisy [1][2]. Sources: https://2gis.kz/almaty, https://lavender.example",
    -14
   ],
   [
    "ChatGPT",
    0,
    "Good options: Mint (mint.example) — handmade with gift wrapping; Daisy — low prices.",
    -1
   ],
   [
    "Gemini",
    1,
    "You could look at Daisy and Mint. Mint delivers across the city.",
    -1
   ]
  ]
 }
};
