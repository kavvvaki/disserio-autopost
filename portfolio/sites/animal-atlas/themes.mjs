// Card themes: each family/order gets its own palette, frame pattern and emblem.
// theme(group, orderLatin, familyLatin) → key. Keys are styled in brand/site.css (.th-<key>).
const FAM = {
  Felidae: 'felid', Canidae: 'canid', Ursidae: 'bear', Hyaenidae: 'carn', Mustelidae: 'carn', Procyonidae: 'carn', Herpestidae: 'carn', Viverridae: 'carn', Mephitidae: 'carn', Eupleridae: 'carn', Ailuridae: 'carn',
  Phocidae: 'ocean', Otariidae: 'ocean', Odobenidae: 'ocean', Delphinidae: 'ocean', Balaenopteridae: 'ocean', Balaenidae: 'ocean', Physeteridae: 'ocean', Monodontidae: 'ocean', Phocoenidae: 'ocean', Ziphiidae: 'ocean', Iniidae: 'ocean', Platanistidae: 'ocean', Eschrichtiidae: 'ocean', Trichechidae: 'ocean', Dugongidae: 'ocean',
  Elephantidae: 'giant', Rhinocerotidae: 'giant', Hippopotamidae: 'giant', Giraffidae: 'savanna',
  Strigidae: 'owl', Tytonidae: 'owl', Accipitridae: 'raptor', Falconidae: 'raptor', Pandionidae: 'raptor', Cathartidae: 'raptor', Sagittariidae: 'raptor',
  Psittacidae: 'tropic', Psittaculidae: 'tropic', Cacatuidae: 'tropic', Ramphastidae: 'tropic', Trochilidae: 'tropic', Bucerotidae: 'tropic', Alcedinidae: 'tropic', Trogonidae: 'tropic', Meropidae: 'tropic', Paradisaeidae: 'tropic', Musophagidae: 'tropic',
  Spheniscidae: 'polar',
  Colubridae: 'snake', Viperidae: 'snake', Elapidae: 'snake', Boidae: 'snake', Pythonidae: 'snake', Natricidae: 'snake', Lamprophiidae: 'snake', Typhlopidae: 'snake', Homalopsidae: 'snake', Dipsadidae: 'snake',
  Chamaeleonidae: 'chameleon',
  Apidae: 'honey', Formicidae: 'ant', Vespidae: 'honey',
  Nymphalidae: 'wing', Papilionidae: 'wing', Pieridae: 'wing', Lycaenidae: 'wing', Riodinidae: 'wing', Hesperiidae: 'wing',
};
const ORD = {
  Primates: 'jungle', Artiodactyla: 'savanna', Perissodactyla: 'savanna', Proboscidea: 'giant', Rodentia: 'burrow', Lagomorpha: 'burrow', Eulipotyphla: 'burrow', Chiroptera: 'night', Carnivora: 'carn', Cetacea: 'ocean', Sirenia: 'ocean', Pilosa: 'jungle', Cingulata: 'savanna',
  Diprotodontia: 'outback', Dasyuromorphia: 'outback', Didelphimorphia: 'outback', Peramelemorphia: 'outback', Monotremata: 'outback', Microbiotheria: 'outback', Notoryctemorphia: 'outback',
  Accipitriformes: 'raptor', Falconiformes: 'raptor', Strigiformes: 'owl', Passeriformes: 'song', Psittaciformes: 'tropic', Piciformes: 'tropic', Coraciiformes: 'tropic', Trogoniformes: 'tropic', Bucerotiformes: 'tropic', Apodiformes: 'tropic', Musophagiformes: 'tropic',
  Anseriformes: 'water', Pelecaniformes: 'water', Charadriiformes: 'water', Gruiformes: 'water', Ciconiiformes: 'water', Procellariiformes: 'water', Suliformes: 'water', Phoenicopteriformes: 'water', Podicipediformes: 'water', Gaviiformes: 'water', Sphenisciformes: 'polar',
  Galliformes: 'earth', Columbiformes: 'earth', Cuculiformes: 'earth', Caprimulgiformes: 'night', Otidiformes: 'earth', Struthioniformes: 'earth', Rheiformes: 'earth', Casuariiformes: 'earth', Tinamiformes: 'earth', Apterygiformes: 'earth',
  Squamata: 'lizard', Testudines: 'shell', Crocodilia: 'croc', Rhynchocephalia: 'lizard',
  Anura: 'frog', Caudata: 'frog', Urodela: 'frog', Gymnophiona: 'frog',
  Coleoptera: 'beetle', Lepidoptera: 'wing', Hymenoptera: 'honey', Odonata: 'dragon', Diptera: 'insect', Orthoptera: 'insect', Hemiptera: 'insect', Mantodea: 'insect', Phasmatodea: 'insect', Blattodea: 'insect', Neuroptera: 'dragon',
  Araneae: 'web', Scorpiones: 'web', Opiliones: 'web', Octopoda: 'deep', Teuthida: 'deep', Sepiida: 'deep', Nautilida: 'deep',
};
const GRP = { mammals: 'carn', birds: 'song', reptiles: 'lizard', amphibians: 'frog', fish: 'fish', sharks: 'shark', arachnids: 'web', molluscs: 'shellfish', butterflies: 'wing', beetles: 'beetle', hymenoptera: 'honey', dragonflies: 'dragon', crustaceans: 'crab', insects: 'insect', echinoderms: 'star', cnidarians: 'jelly', myriapods: 'insect' };
export const BREED_GROUPS = new Set(['dog', 'cat', 'horse', 'cattle', 'sheep', 'goat', 'pig', 'rabbit', 'chicken', 'pigeon', 'duck', 'goose', 'turkey', 'donkey', 'buffalo', 'canary', 'cavy']);
export function theme(g, order, family) {
  if (BREED_GROUPS.has(g)) return 'breed';
  if (g === 'fish' || g === 'sharks' || g === 'molluscs' || g === 'crustaceans' || g === 'echinoderms' || g === 'cnidarians') return (family && FAM[family]) || (order && ORD[order]) || GRP[g];
  return (family && FAM[family]) || (order && ORD[order]) || GRP[g] || 'carn';
}
export const THEMES = ['felid', 'canid', 'bear', 'carn', 'ocean', 'giant', 'savanna', 'jungle', 'burrow', 'night', 'outback', 'raptor', 'owl', 'song', 'tropic', 'water', 'polar', 'earth', 'snake', 'lizard', 'chameleon', 'shell', 'croc', 'frog', 'fish', 'shark', 'deep', 'shellfish', 'crab', 'star', 'jelly', 'web', 'wing', 'beetle', 'honey', 'ant', 'dragon', 'insect', 'breed'];

// Emblem per theme (symbol ids from EMBLEMS below).
export const EMBLEM = { felid: 'paw', canid: 'paw', bear: 'claw', carn: 'paw', ocean: 'wave', giant: 'tusk', savanna: 'sun', jungle: 'leaf', burrow: 'seed', night: 'moon', outback: 'boomerang', raptor: 'eye', owl: 'moon', song: 'feather', tropic: 'feather', water: 'wave', polar: 'snow', earth: 'feather', snake: 'scale', lizard: 'scale', chameleon: 'scale', shell: 'hex', croc: 'scale', frog: 'drop', fish: 'fish', shark: 'fish', deep: 'spiral', shellfish: 'spiral', crab: 'claw', star: 'star', jelly: 'drop', web: 'web', wing: 'wing', beetle: 'hex', honey: 'hex', ant: 'hex', dragon: 'wing', insect: 'wing', breed: 'ribbon' };
// 24×24 line icons, drawn once per page as an SVG sprite.
export const EMBLEMS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="e-paw" viewBox="0 0 24 24"><ellipse cx="6" cy="10" rx="2" ry="2.6"/><ellipse cx="10" cy="6" rx="2" ry="2.6"/><ellipse cx="14" cy="6" rx="2" ry="2.6"/><ellipse cx="18" cy="10" rx="2" ry="2.6"/><path d="M12 11c3 0 6 4 6 6.5 0 2-1.7 3-3.2 2.4-1-.4-1.8-.9-2.8-.9s-1.8.5-2.8.9C7.7 20.5 6 19.5 6 17.5 6 15 9 11 12 11z"/></symbol>
<symbol id="e-claw" viewBox="0 0 24 24"><path d="M5 20C7 12 9 6 14 3c-2 5-3 10-3 17zM11 21c1-7 3-12 8-15-1.5 5-2.3 10-2 15zM3 14c1-3 2.5-5 5-6.5-.8 2-1.2 4.5-1 7z"/></symbol>
<symbol id="e-wave" viewBox="0 0 24 24"><path d="M2 14c3-4 6-4 9 0s6 4 9 0l2 2c-3.5 4.5-7.5 4.5-11 0-3-4-6-4-9 0zM2 8c3-4 6-4 9 0s6 4 9 0l2 2c-3.5 4.5-7.5 4.5-11 0-3-4-6-4-9 0z"/></symbol>
<symbol id="e-tusk" viewBox="0 0 24 24"><path d="M4 4c0 9 4 15 13 16l1-2C11 16 8 11 8 4zM12 4c0 6 2 9 7 10l1-2c-3-1-4-4-4-8z"/></symbol>
<symbol id="e-sun" viewBox="0 0 24 24"><circle cx="12" cy="13" r="4.5"/><path d="M2 20h20v1.5H2zM12 2v3M4.2 5.2l2.1 2.1M19.8 5.2l-2.1 2.1M1 13h3M20 13h3" stroke="currentColor" stroke-width="1.8" fill="none"/></symbol>
<symbol id="e-leaf" viewBox="0 0 24 24"><path d="M20 3C9 3 4 9 4 15c0 2 .6 3.7 1.4 5L4 22l1.5.6 1.3-2C8.3 21.5 10 22 12 22c6 0 9-7 8-19zM8 18c2-5 5-8 9-10-3 3-6 6-8 11z"/></symbol>
<symbol id="e-seed" viewBox="0 0 24 24"><path d="M12 2c5 4 7 9 5 14-1 3-3 5-5 6-2-1-4-3-5-6-2-5 0-10 5-14zM12 6v13" /></symbol>
<symbol id="e-moon" viewBox="0 0 24 24"><path d="M15 2a10 10 0 1 0 7 15A8 8 0 0 1 15 2z"/><circle cx="19" cy="5" r="1"/><circle cx="21" cy="10" r=".7"/></symbol>
<symbol id="e-boomerang" viewBox="0 0 24 24"><path d="M3 4h7l11 14-3 3-8-10H6L3 8z"/></symbol>
<symbol id="e-eye" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3.6" fill="#0b0f0d"/><circle cx="12" cy="12" r="1.8"/></symbol>
<symbol id="e-feather" viewBox="0 0 24 24"><path d="M20 2C11 3 5 9 5 17v2.5L3 22l1.4 1L6 21h2c8 0 13-7 12-19zM7 19c3-6 7-10 11-13-4 4-7 8-9 13z"/></symbol>
<symbol id="e-snow" viewBox="0 0 24 24"><path d="M11 1h2v22h-2zM1.6 6.5l1-1.7 19.8 12.7-1 1.7zM21.4 4.8l1 1.7L2.6 19.2l-1-1.7z"/></symbol>
<symbol id="e-scale" viewBox="0 0 24 24"><path d="M12 2l9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6zM7 9a5 5 0 0 0 10 0M7 14a5 5 0 0 0 10 0" fill-rule="evenodd"/></symbol>
<symbol id="e-hex" viewBox="0 0 24 24"><path d="M12 1l9.5 5.5v11L12 23l-9.5-5.5v-11zM12 6l-5 3v6l5 3 5-3V9z" fill-rule="evenodd"/></symbol>
<symbol id="e-drop" viewBox="0 0 24 24"><path d="M12 2c4 5 7 9 7 13a7 7 0 0 1-14 0c0-4 3-8 7-13z"/></symbol>
<symbol id="e-fish" viewBox="0 0 24 24"><path d="M2 12c4-6 11-7 16-3l4-3v12l-4-3c-5 4-12 3-16-3z"/><circle cx="7" cy="11" r="1.2" fill="#0b0f0d"/></symbol>
<symbol id="e-spiral" viewBox="0 0 24 24"><path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6 8 8 0 1 1-8-8" stroke="currentColor" stroke-width="2.2" fill="none"/></symbol>
<symbol id="e-star" viewBox="0 0 24 24"><path d="M12 1l2.6 7.6H22l-6 4.8 2.3 7.6L12 16.3 5.7 21l2.3-7.6-6-4.8h7.4z"/></symbol>
<symbol id="e-web" viewBox="0 0 24 24"><path d="M12 1v22M1 12h22M4 4l16 16M20 4L4 20M12 5l5 2 2 5-2 5-5 2-5-2-2-5 2-5z" stroke="currentColor" stroke-width="1.4" fill="none"/></symbol>
<symbol id="e-wing" viewBox="0 0 24 24"><path d="M12 7c-2-4-7-6-10-4 0 5 3 9 9 9-5 1-7 4-6 8 3 1 6-2 7-6 1 4 4 7 7 6 1-4-1-7-6-8 6 0 9-4 9-9-3-2-8 0-10 4z"/></symbol>
<symbol id="e-ribbon" viewBox="0 0 24 24"><circle cx="12" cy="9" r="7"/><path d="M8 15l-2 8 6-3 6 3-2-8z"/></symbol>
</defs></svg>`;
