// Safety corrections to the edibility rating (audit of 25.12.2026). Wikidata (P789) marks some harmful species "edible" or gives none.
// Rules: a correction may only make the rating MORE cautious, and each one names the source it was checked against.
export const ORDER = ['deadly', 'poisonous', 'psychoactive', 'caution', 'inedible', 'cooked', 'edible', 'choice'];
export const SAFETY = {
  'scleroderma-areolatum': ['poisonous', 'https://mushrooms.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=100058', 'Naturalis Biodiversity Center'],
  'agaricus-moelleri': ['poisonous', 'https://www.first-nature.com/fungi/agaricus-moelleri.php', 'First Nature'],
  'hapalopilus-rutilans': ['poisonous', 'https://www.msdmanuals.com/en/professional/injuries-poisoning/poisoning/mushroom-poisoning', 'MSD Manual'],
  'lepiota-cristata': ['poisonous', 'https://en.wikipedia.org/wiki/List_of_poisonous_fungi', 'Wikipedia: List of poisonous fungi'],
  'lactarius-pubescens': ['caution', 'https://en.wikipedia.org/wiki/Lactarius_pubescens', 'Wikipedia: Lactarius pubescens'],
  'verpa-bohemica': ['caution', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7472412', 'PMC7472412'],
  'helvella-crispa': ['caution', 'https://www.fungimag.com/spring-2020-articles/Poisons.pdf', 'Fungi Magazine, 2020: gyromitrin poisoning'],
  'helvella-lacunosa': ['caution', 'https://www.fungimag.com/spring-2020-articles/Poisons.pdf', 'Fungi Magazine, 2020: gyromitrin poisoning'],
  'ampulloclitocybe-clavipes': ['caution', 'https://www.emedicine.com/emerg/topic455.htm', 'Medscape: disulfiram-like mushroom toxicity'],
};
// "It is also used in folk medicine" is shown only for species people do eat: on a deadly mushroom it reads as an invitation.
export const MED_OK = new Set(['cooked', 'edible', 'choice']);
