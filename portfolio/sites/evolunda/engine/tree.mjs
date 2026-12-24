// The tree of life of the site. Ages are ranges in millions of years, [least, most]; null = the source gives no lower limit.
// Sources: B Benton et al. 2015, R dos Reis et al. 2015, E Betts et al. 2018, M Morris et al. 2018, A Barba-Montoya et al. 2018,
// I Misof et al. 2014, C Alvarez-Carretero et al. 2022, N no own estimate: the range is limited by the neighbouring branches.
export const NODES = {
  luca: [null, 3900, 4519, 'E'], euk: ['luca', 1210, 1842, 'E'],
  plants: ['euk', 473.5, 515.2, 'M'], vasc: ['plants', 402.2, 437.6, 'M'], seed: ['vasc', 329.8, 365, 'M'], flower: ['seed', 139.2, 180.4, 'M'], mono: ['flower', null, 180.4, 'N'], dicot: ['flower', 117, 180.4, 'N'], rosid: ['dicot', null, 160, 'A'], aster: ['dicot', null, 146, 'A'],
  opis: ['euk', 1125, 1707, 'E'], animals: ['opis', 650, 833, 'R'], nerves: ['animals', 626, 746, 'R'], cnid: ['nerves', 529, 636.1, 'B'], bilat: ['nerves', 596, 688, 'R'],
  proto: ['bilat', 578, 653, 'R'], spir: ['proto', 550.3, 636.1, 'B'], moll: ['spir', null, 549, 'B'], ecdy: ['proto', 528.8, 636.1, 'B'], arth: ['ecdy', 514, 636.1, 'B'], pancr: ['arth', 479, 636.1, 'N'], wing: ['pancr', 406, 406, 'I'], holo: ['wing', 345, 345, 'I'], mecop: ['holo', null, 345, 'N'],
  deut: ['bilat', 587, 662, 'R'], vert: ['deut', 457.5, 636.1, 'B'], jaw: ['vert', 420.7, 468.4, 'B'], bony: ['jaw', 420.7, 444.9, 'B'], tele: ['bony', 150.9, 235, 'B'], spiny: ['tele', null, 158.3, 'B'], lobe: ['bony', 408, 427.9, 'B'], tetra: ['lobe', 337, 351, 'B'], amphib: ['tetra', 250, 272.8, 'B'], amnio: ['tetra', 318, 332.9, 'B'],
  rept: ['amnio', 255.9, 295.9, 'B'], squam: ['rept', 168.9, 209.5, 'B'], archt: ['rept', 247.1, 295.9, 'N'], archo: ['archt', 247.1, 260.2, 'B'], dino: ['archo', 165, 260.2, 'N'], birds: ['dino', 66, 86.8, 'B'], neog: ['birds', 66, 86.8, 'B'], neoav: ['neog', 60.2, 86.8, 'B'],
  mamm: ['amnio', 164.9, 201.5, 'B'], theria: ['mamm', 156.3, 169.6, 'B'], plac: ['theria', 66, 100.5, 'C'], atl: ['plac', 56, 100.5, 'N'], teth: ['atl', 47.6, 100.5, 'N'], eleph: ['teth', 5.33, 23, 'B'],
  boreo: ['plac', 61.6, 100.5, 'N'], laur: ['boreo', 61.6, 100.5, 'N'], carn: ['laur', 37.3, 66, 'B'], canif: ['carn', null, 66, 'N'], artio: ['laur', 52.4, 66, 'B'], rumin: ['artio', 52.4, 66, 'B'], whip: ['rumin', 33.9, 66, 'N'], cet: ['whip', 33.9, 56, 'B'],
  euarch: ['boreo', 61.6, 100.5, 'N'], glires: ['euarch', 56, 100.5, 'N'], rod: ['glires', 56, 66, 'B'], prim: ['euarch', 56, 66, 'B'], catar: ['prim', 24.4, 34, 'B'], apes: ['catar', 11.6, 33.9, 'B'], hum: ['apes', 6.5, 10, 'B'], homo: ['hum', 0.2, 1, 'B'],
};
/** Living things: [branch, scientific name], in the order of the fan. */
export const LIFE = {
  bacterium: ['luca', 'Escherichia coli'],
  moss: ['plants', 'Bryophyta'], fern: ['vasc', 'Polypodiopsida'], pine: ['seed', 'Pinus'], wheat: ['mono', 'Triticum'], banana: ['mono', 'Musa'], sunflower: ['aster', 'Helianthus annuus'], tomato: ['aster', 'Solanum lycopersicum'], oak: ['rosid', 'Quercus'], apple: ['rosid', 'Malus domestica'],
  mushroom: ['opis', 'Amanita muscaria'], sponge: ['animals', 'Demospongiae'], jellyfish: ['cnid', 'Medusozoa'], coral: ['cnid', 'Scleractinia'],
  earthworm: ['spir', 'Lumbricus terrestris'], octopus: ['moll', 'Octopus vulgaris'], snail: ['moll', 'Helix pomatia'], tardigrade: ['ecdy', 'Tardigrada'], spider: ['arth', 'Araneae'], crab: ['pancr', 'Brachyura'], dragonfly: ['wing', 'Odonata'], bee: ['holo', 'Apis mellifera'], butterfly: ['mecop', 'Papilionidae'], fly: ['mecop', 'Drosophila melanogaster'],
  starfish: ['deut', 'Asteroidea'], lamprey: ['vert', 'Petromyzon marinus'], shark: ['jaw', 'Carcharodon carcharias'], goldfish: ['tele', 'Carassius auratus'], tuna: ['spiny', 'Thunnus'], seahorse: ['spiny', 'Hippocampus'], coelacanth: ['lobe', 'Latimeria chalumnae'], frog: ['amphib', 'Anura'], salamander: ['amphib', 'Salamandra'],
  lizard: ['squam', 'Lacertidae'], snake: ['squam', 'Serpentes'], turtle: ['archt', 'Chelonioidea'], crocodile: ['archo', 'Crocodylus'], trex: ['dino', 'Tyrannosaurus rex'], ostrich: ['birds', 'Struthio camelus'], chicken: ['neog', 'Gallus gallus'], penguin: ['neoav', 'Aptenodytes'], sparrow: ['neoav', 'Passer domesticus'],
  platypus: ['mamm', 'Ornithorhynchus anatinus'], kangaroo: ['theria', 'Macropus'], sloth: ['atl', 'Bradypus'], manatee: ['teth', 'Trichechus'], elephant: ['eleph', 'Loxodonta africana'], mammoth: ['eleph', 'Mammuthus'],
  hedgehog: ['laur', 'Erinaceus'], bat: ['laur', 'Pteropus'], horse: ['laur', 'Equus caballus'], cat: ['carn', 'Felis catus'], dog: ['canif', 'Canis lupus familiaris'], bear: ['canif', 'Ursus arctos'], pig: ['artio', 'Sus scrofa'], cow: ['rumin', 'Bos taurus'], hippo: ['whip', 'Hippopotamus amphibius'], whale: ['cet', 'Balaenoptera'], dolphin: ['cet', 'Tursiops truncatus'],
  rabbit: ['glires', 'Oryctolagus cuniculus'], squirrel: ['rod', 'Sciurus'], mouse: ['rod', 'Mus musculus'], lemur: ['prim', 'Lemur catta'], macaque: ['catar', 'Macaca'], orangutan: ['apes', 'Pongo'], chimp: ['hum', 'Pan troglodytes'], neanderthal: ['homo', 'Homo neanderthalensis'], human: ['homo', 'Homo sapiens'],
};
export const GROUPS = { mammals: ['human', 'neanderthal', 'chimp', 'orangutan', 'macaque', 'lemur', 'mouse', 'squirrel', 'rabbit', 'dog', 'cat', 'bear', 'horse', 'pig', 'cow', 'hippo', 'whale', 'dolphin', 'bat', 'hedgehog', 'elephant', 'mammoth', 'manatee', 'sloth', 'kangaroo', 'platypus'], birds: ['chicken', 'sparrow', 'penguin', 'ostrich', 'trex', 'crocodile', 'turtle', 'lizard', 'snake'], fish: ['frog', 'salamander', 'coelacanth', 'goldfish', 'tuna', 'seahorse', 'shark', 'lamprey'], small: ['bee', 'butterfly', 'fly', 'dragonfly', 'crab', 'spider', 'tardigrade', 'octopus', 'snail', 'earthworm', 'starfish', 'jellyfish', 'coral', 'sponge'], plants: ['banana', 'apple', 'tomato', 'sunflower', 'wheat', 'oak', 'pine', 'fern', 'moss', 'mushroom', 'bacterium'] };
export const PAIRS = ['human-banana', 'human-mushroom', 'human-bacterium', 'human-chimp', 'human-neanderthal', 'human-orangutan', 'human-mouse', 'human-cat', 'human-dog', 'human-pig', 'human-elephant', 'human-dolphin', 'human-kangaroo', 'human-platypus', 'human-chicken', 'human-trex', 'human-frog', 'human-coelacanth', 'human-shark', 'human-starfish', 'human-octopus', 'human-bee', 'human-jellyfish', 'human-sponge', 'human-oak', 'cat-dog', 'whale-hippo', 'chicken-trex', 'chicken-crocodile', 'elephant-manatee', 'elephant-mammoth', 'elephant-mouse', 'bat-sparrow', 'dolphin-shark', 'bee-spider', 'crab-butterfly', 'octopus-snail', 'coral-jellyfish', 'mushroom-oak', 'banana-wheat', 'apple-oak', 'tuna-seahorse', 'turtle-lizard', 'horse-cow', 'tardigrade-spider', 'frog-lizard'];
export const SLUGS = Object.keys(LIFE), YOU = 'human';
const parent = (x) => (LIFE[x] ? LIFE[x][0] : NODES[x][0]);
/** All branching points from a creature (or a branch) back to the first cells. */
export function line(x) { const o = []; for (let n = parent(x); n; n = parent(n)) o.push(n); return o; }
/** The nearest shared branching point of two living things. */
export function meet(a, b) { if (a === b) return null; const s = new Set(line(b)); return line(a).find((n) => s.has(n)); }
export const age = (n) => ({ lo: NODES[n][1], hi: NODES[n][2], src: NODES[n][3] });
/** Middle of the range, only to place the point on the picture. */
export const mid = (n) => { const [p, lo, hi] = NODES[n]; const m = lo == null ? hi * 0.8 : (lo + hi) / 2; return p ? Math.min(m, mid(p) * 0.96) : m; };
export const under = (n) => SLUGS.filter((s) => line(s).includes(n));
/** Who leaves the line of x at the branching point n: everybody under n except those on x's own side. */
export function joins(x, n) { const l = [x, ...line(x)], own = l[l.indexOf(n) - 1]; const mine = LIFE[own] ? [own] : under(own); return under(n).filter((s) => !mine.includes(s)); }
/** Which of a and b is the closer relative of x; 0 when both split off at the same point. */
export function closer(x, a, b) { const l = line(x), i = l.indexOf(meet(x, a)), j = l.indexOf(meet(x, b)); return i === j ? 0 : i < j ? a : b; }
/** Living things sorted from the nearest relatives to the farthest. */
export const kin = (x) => { const l = line(x); return SLUGS.filter((s) => s !== x).map((s) => [s, l.indexOf(meet(x, s))]).sort((p, q) => p[1] - q[1]); };
const T0 = 4300; /** 1 = today (the rim), 0 = the first cells. */
export const depth = (t) => 1 - Math.log(1 + t / 14) / Math.log(1 + T0 / 14);
/** Fan: an angle from 0 to 1 and a depth for every point. */
export function fan() { const o = {}; SLUGS.forEach((s, i) => { o[s] = { a: i / (SLUGS.length - 1), r: 1 }; }); const go = (n) => { if (o[n]) return o[n].a; const k = Object.keys({ ...NODES, ...LIFE }).filter((x) => parent(x) === n), v = k.map(go); o[n] = { a: (Math.min(...v) + Math.max(...v)) / 2, r: n === 'luca' ? 0 : depth(mid(n)) }; return o[n].a; }; go('luca'); for (const s of ['trex', 'mammoth', 'neanderthal']) o[s].gone = true; return o; }
export const up = parent;
