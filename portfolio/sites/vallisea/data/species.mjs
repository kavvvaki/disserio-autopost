// Freshwater species for the tank builder. Every number comes from the linked encyclopedia pages (see `src`); null means the page gives no value.
// id | English page | Latin | adult cm | °C from | °C to | pH from | pH to | smallest group | tank litres | zone | traits | shape | body, belly, mark, fins | pattern | src
// traits: n nips fins, l long fins, h eats small fish, a aggressive, o one per tank, t territorial, g grazes algae
const T = `
neon-tetra|Neon tetra|Paracheirodon innesi|3.8|20|26|6|7|6|38|m||tetra|#8d7f55,#e9edf0,#19c3ff,#e8e8f0|neon|en
cardinal-tetra|Cardinal tetra|Paracheirodon axelrodi|5|25|30|4|7.5|10|38|m||tetra|#6d5f45,#f0e8e4,#18b7ff,#f3d9d4|cardinal|en,de
ember-tetra|Ember tetra|Hyphessobrycon amandae|2|23|29|5|7|6|38|m||tetra|#ff7a2a,#ff9d52,#ff5a1a,#ff8b3d|plain|en,list
glowlight-tetra|Hemigrammus erythrozonus|Hemigrammus erythrozonus|3.8|22|28|6|7.5|8||m||tetra|#b9b49a,#dcd9c8,#ff5a26,#f3ece2|line|en
rummy-nose-tetra|Rummy-nose tetra|Hemigrammus rhodostomus|5|24|31|5.6|7.4|6|80|m||tetra|#b8c2b4,#e6ebe2,#e3221d,#f4f4f4|rummy|en
lemon-tetra|Lemon tetra|Hyphessobrycon pulchripinnis|5|21|28|||6||m||tetra|#dcd272,#efe9b0,#f3e021,#f6e12c|plain|en
serpae-tetra|Serpae tetra|Hyphessobrycon eques|4|24|30|5.5|7.6|6||m|n|tetra|#c8321f,#e06a45,#1d1412,#c22a1b|spot|en,de
congo-tetra|Congo tetra|Phenacogrammus interruptus|7.5|23|28|6|7.5|6|108|m|l|barb|#6fa6c6,#c9d9de,#f0a63c,#d6dbe8|line|en,list
zebra-danio|Zebrafish|Danio rerio|5|18|31|||8||t||danio|#e8e2c0,#f4f1e2,#24346f,#e5dfbf|stripes|en,de
celestial-pearl-danio|Danio margaritatus|Danio margaritatus|2.1|20|24|||6||m||danio|#25395a,#d98b5c,#f6ecd0,#e2401f|dots|en,de
harlequin-rasbora|Harlequin rasbora|Trigonostigma heteromorpha|5|22|27|6|7.8|6||m||barb|#d98a5a,#f0cdb4,#171520,#e57a45|wedge|en
chili-rasbora|Boraras brigittae|Boraras brigittae|2|20|28|5|6||19|m||danio|#d92a1f,#f0604a,#1b1413,#d92a1f|line|en,list
white-cloud-minnow|White Cloud Mountain minnow|Tanichthys albonubes|3.8|18|22|6|8|5||t||danio|#8a7a55,#e9e2cf,#f0d47a,#e2372a|line|en
cherry-barb|Cherry barb|Puntius titteya|4.8|23|27|6|8|5||m||barb|#c42a22,#e2614c,#4a1413,#cf3a2c|line|en
tiger-barb|Tiger barb|Puntigrus tetrazona|7.5|25|28|6|7.5|6||m|n|barb|#e3b05a,#f4ddb0,#15161a,#e0531f|bars|en
rosy-barb|Rosy barb|Pethia conchonius|13|18|22|6|8|5||m|n|barb|#cf5a45,#f0a78c,#1c1a1a,#d9694f|spot|en
tinfoil-barb|Tinfoil barb|Barbonymus schwanenfeldii|36|22|25|6.5|7|5||m|h|barb|#c9d0d2,#eef1f0,#e0482a,#e8542f|plain|en
guppy|Guppy|Poecilia reticulata|5|19|29|7|8|||t|l|guppy|#b8b48f,#e6e3cf,#2a5fe0,#ff7a1f|fancy|en,list
endlers-livebearer|Poecilia wingei|Poecilia wingei|2.9|22|26||||50|t||guppy|#4aa35a,#f0a030,#151515,#ff8a2a|fancy|de
platy|Southern platyfish|Xiphophorus maculatus|6|18|25|7|8|||m||livebearer|#ff6a1f,#ff9c4a,#1a1a1a,#ff5a14|plain|en
black-molly|Poecilia sphenops|Poecilia sphenops|10|25|28|7.5|8.2|5|100|m||livebearer|#191a1f,#26282e,#000000,#17181c|plain|en,de
siamese-fighting-fish|Siamese fighting fish|Betta splendens|7.5|22|28|6.5|7.5||19|t|l,o,t|betta|#1f3fc4,#3a62e6,#c41f3a,#2b4fe0|plain|en,list
dwarf-gourami|Dwarf gourami|Trichogaster lalius|5|22|28|6|7.5|||t|t|gourami|#3aa7c9,#8fd0dc,#d8371f,#e2563a|bars2|en,list
honey-gourami|Honey gourami|Trichogaster chuna|5.5|22|28|||||t||gourami|#e8a22a,#f3c66a,#5a3a1a,#efb43a|plain|en
paradise-fish|Paradise fish|Macropodus opercularis|8|10|26|||||t|a,o,l|gourami|#3f8fb0,#a8c8c4,#d3341f,#d8452c|bars2|en,de
angelfish|Pterophyllum scalare|Pterophyllum scalare|15|25|28|6|7|||m|l,h,t|angel|#a9ada2,#c9ccc2,#17191c,#b4b8ae|abars|en,list
discus|Discus (fish)|Symphysodon|16|29|34|6|7.5|||m|t|discus|#d5713a,#e8a25a,#2f8fc0,#c9552a|wave|en,de
ram-cichlid|Ram cichlid|Mikrogeophagus ramirezi|3.5|25.5|29.5|5.2|6.7||38|b|t|cichlid|#e0b84a,#f0d890,#17181c,#4aa8e0|spot|en,list
bolivian-ram|Mikrogeophagus altispinosus|Mikrogeophagus altispinosus|5.5|22|26|6.3|7.6||80|b|t|cichlid|#c8b27a,#e8d8b0,#2a2420,#e2603a|spot|en
cockatoo-cichlid|Apistogramma cacatuoides|Apistogramma cacatuoides|5|24|28|6.5|8||120|b|t|cichlid|#b8ae78,#e6dfb8,#1f1c18,#f07a24|line|en
kribensis|Pelvicachromis pulcher|Pelvicachromis pulcher|11|24|26|5.6|6.2|||b|t|cichlid|#a89a78,#d8486a,#2c2620,#e0b84a|line|en
convict-cichlid|Convict cichlid|Amatitlania nigrofasciata|10|26|29|6.6|7.8|||b|a,t,h|cichlid|#9aa6b0,#c8d0d4,#16181c,#8fa8b4|bars|en
firemouth-cichlid|Firemouth cichlid|Thorichthys meeki|17|23|30|6.5|8|||b|a,t,h|cichlid|#8f9a9c,#e23a1f,#1c1d20,#8aa4b0|spot|en
electric-yellow-cichlid|Labidochromis caeruleus|Labidochromis caeruleus|15|23|26|7.8|8.9|||m|t|cichlid|#ffd21f,#ffe05a,#15151a,#ffd21f|topline|en
red-zebra-cichlid|Maylandia estherae|Maylandia estherae|8|22|28|7.5|8.5|||m|a,t|cichlid|#f07a2a,#f79a4f,#c4541a,#f28a3c|plain|en,list
oscar|Oscar (fish)|Astronotus ocellatus|45|22|27|6|7.5|||m|a,h,t|cichlid|#3a3230,#a8462a,#e0561f,#2e2927|wave|en,list
bronze-corydoras|Bronze corydoras|Corydoras aeneus|6.4|20|28|6|8|5||b||cory|#8f8a5a,#e2cdb4,#3f6a55,#dcc9a8|topline|en
panda-corydoras|Panda corydoras|Corydoras panda|5|20|25|6|8|||b||cory|#e6d2bc,#f2e6d8,#15161a,#ead9c4|panda|en,list
pygmy-corydoras|Pygmy corydoras|Corydoras pygmaeus|3.3|22|26|6|8|4|42|b||cory|#c2bfae,#e6e4da,#22242a,#dcdacd|line|en,list
bristlenose-catfish|Ancistrus|Ancistrus|15|23|27||||95|b|g,t|pleco|#4a4234,#7a6f58,#d8c89a,#3f382c|dots|en
common-pleco|Hypostomus plecostomus|Hypostomus plecostomus|50|22|30|6.5|7.5|||b|g|pleco|#6a5a42,#a89878,#2c241a,#5a4c38|spots|en
upside-down-catfish|Synodontis nigriventris|Synodontis nigriventris|9.6|22|28|6|7.5|||m||cory|#8a7a62,#5a4c3c,#2f261e,#94846c|spots|list
kuhli-loach|Kuhli loach|Pangio kuhlii|10|24|30|5.5|7|5|76|b||loach|#e8a05a,#f2c08c,#2a1a14,#e0a468|lbars|en,list
clown-loach|Clown loach|Chromobotia macracanthus|30.5|25|30|5|8|||b||loachb|#f08a2a,#f6b46a,#15151a,#e2401f|bars3|en,list
zebra-loach|Zebra loach|Botia striata|9|23|26|6|8|5|75|b||loachb|#d8c08a,#ecdcb4,#4a3420,#d8c494|bars|en,list
siamese-algae-eater|Siamese algae-eater|Crossocheilus oblongus|16|24|26|6.5|8|||b|g|danio|#a89a78,#e8e2d0,#17181a,#c8bfa4|line|en,list
rainbow-shark|Rainbow shark|Epalzeorhynchos frenatum|15|24|27|6|8||208|b|o,t,a|danio|#3a3d42,#5a5e62,#1c1d20,#e2401f|plain|en,list
goldfish|Goldfish|Carassius auratus|22|20|22|||||m|h|goldfish|#ff8a1f,#ffc06a,#ff6a0a,#ff9a3c|plain|en
boesemans-rainbowfish|Boeseman's rainbowfish|Melanotaenia boesemani|12|24|26|6.5|8.1|||m||barb|#4a6fa8,#f0932a,#f0932a,#f2a23a|half|de
dwarf-rainbowfish|Dwarf rainbowfish|Melanotaenia praecox|7.5|23|27|||6|57|t||barb|#58a8d8,#a8d4ea,#4a90c8,#e2321f|plain|en,list
threadfin-rainbowfish|Threadfin rainbowfish|Iriatherina werneri|4|23|29|6|7|6|76|t|l|danio|#c8bc98,#e6dfc6,#1c1c20,#d8432a|plain|en
forktail-blue-eye|Forktail blue-eye|Pseudomugil furcatus|5|24|26|6.5|8|||t||danio|#d8d49a,#eeeccc,#2a6fd8,#f0d22a|plain|list
golden-pencilfish|Nannostomus beckfordi|Nannostomus beckfordi|6.5|24|26|6|7.5|8||t||danio|#c8a868,#f0e6cc,#2a1c14,#d8482a|line|de
marbled-hatchetfish|Marbled hatchetfish|Carnegiella strigata|4|24|27|4.9|6.7|||t||hatchet|#c8c2a4,#e2dec8,#3a2c20,#e6e2d4|wave|de
cherry-shrimp|Neocaridina davidi|Neocaridina davidi|4|||||||b|g|shrimp|#e0261c,#f0503f,#b0140e,#e8463a|plain|en
amano-shrimp|Caridina multidentata|Caridina multidentata|3.5|18|28|6.5|7.5|||b|g|shrimp|#b8b49c,#d6d3c2,#5a4030,#c4c0ac|dots|en
nerite-snail|Vittina natalensis|Vittina natalensis|2.5|22|26|||||b|g|snail|#d8a83a,#b08020,#1a1410,#5a4c34|plain|en`.trim();
const num = (x) => (x === '' ? null : +x);
export const SPECIES = T.split('\n').map((l) => { const [id, page, la, cm, t0, t1, p0, p1, gr, li, zone, tr, shape, col, pat, src] = l.split('|'); return { id, page, la, cm: +cm, t: t0 ? [+t0, +t1] : null, ph: p0 ? [+p0, +p1] : null, group: num(gr), litres: num(li), zone, tr: tr ? tr.split(',') : [], shape, col: col.split(','), pat, src: src.split(',') }; });
export const BY = new Map(SPECIES.map((s) => [s.id, s]));
