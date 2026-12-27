// More living things for the search and the comparison: [group, scientific name, English name]. Their place comes from the Open Tree of Life (data/open.json).
const L = `plants yeast Saccharomyces cerevisiae|baker's yeast
plants champignon Agaricus bisporus|button mushroom
plants truffle Tuber melanosporum|truffle
plants penicillium Penicillium chrysogenum|penicillium
plants potato Solanum tuberosum|potato
plants pepper Capsicum annuum|chili pepper
plants tobacco Nicotiana tabacum|tobacco
plants coffee Coffea arabica|coffee
plants olive Olea europaea|olive
plants mint Mentha spicata|mint
plants lavender Lavandula angustifolia|lavender
plants carrot Daucus carota|carrot
plants dandelion Taraxacum officinale|dandelion
plants tea Camellia sinensis|tea
plants cactus Opuntia ficus-indica|prickly pear cactus
plants buckwheat Fagopyrum esculentum|buckwheat
plants cabbage Brassica oleracea|cabbage
plants cocoa Theobroma cacao|cocoa
plants cotton Gossypium hirsutum|cotton
plants orange Citrus sinensis|orange
plants mango Mangifera indica|mango
plants rose Rosa canina|dog rose
plants strawberry Fragaria vesca|strawberry
plants cherry Prunus avium|cherry
plants cucumber Cucumis sativus|cucumber
plants watermelon Citrullus lanatus|watermelon
plants pea Pisum sativum|pea
plants peanut Arachis hypogaea|peanut
plants cannabis Cannabis sativa|hemp
plants birch Betula pendula|birch
plants walnut Juglans regia|walnut
plants willow Salix alba|willow
plants grape Vitis vinifera|grape
plants tulip Tulipa gesneriana|tulip
plants onion Allium cepa|onion
plants garlic Allium sativum|garlic
plants orchid Phalaenopsis equestris|orchid
plants rice Oryza sativa|rice
plants maize Zea mays|maize
plants bamboo Phyllostachys edulis|bamboo
plants pineapple Ananas comosus|pineapple
plants coconut Cocos nucifera|coconut
plants avocado Persea americana|avocado
plants waterlily Nymphaea alba|water lily
plants ginkgo Ginkgo biloba|ginkgo
plants sequoia Sequoia sempervirens|sequoia
plants spruce Picea abies|spruce
plants kelp Laminaria digitata|kelp
plants chlorella Chlorella vulgaris|chlorella
small amoeba Dictyostelium discoideum|slime mould amoeba
small paramecium Paramecium tetraurelia|paramecium
small malaria Plasmodium falciparum|malaria parasite
small cyano Synechocystis sp. PCC 6803|cyanobacterium
small archaeon Methanocaldococcus jannaschii|archaeon
small comb Mnemiopsis leidyi|comb jelly
small hydra Hydra vulgaris|hydra
small anemone Nematostella vectensis|sea anemone
small urchin Strongylocentrotus purpuratus|sea urchin
small cucumbersea Holothuria forskali|sea cucumber
small tapeworm Taenia solium|tapeworm
small leech Hirudo medicinalis|leech
small oyster Crassostrea gigas|oyster
small squid Loligo vulgaris|squid
small nautilus Nautilus pompilius|nautilus
small cuttlefish Sepia officinalis|cuttlefish
small roundworm Caenorhabditis elegans|roundworm
small scorpion Pandinus imperator|scorpion
small tick Ixodes ricinus|tick
small horseshoe Limulus polyphemus|horseshoe crab
small centipede Scolopendra subspinipes|centipede
small lobster Homarus americanus|lobster
small shrimp Penaeus monodon|shrimp
small woodlouse Porcellio scaber|woodlouse
small ant Lasius niger|ant
small mosquito Anopheles gambiae|mosquito
small ladybird Coccinella septempunctata|ladybird
small locust Locusta migratoria|locust
small cockroach Blattella germanica|cockroach
small mantis Mantis religiosa|praying mantis
small lancelet Branchiostoma floridae|lancelet
fish ray Mobula birostris|manta ray
fish salmon Salmo salar|salmon
fish eel Anguilla anguilla|eel
fish clownfish Amphiprion ocellaris|clownfish
fish puffer Takifugu rubripes|pufferfish
fish pike Esox lucius|pike
fish sturgeon Acipenser sturio|sturgeon
fish lungfish Neoceratodus forsteri|lungfish
fish axolotl Ambystoma mexicanum|axolotl
fish toad Bufo bufo|toad
birds tuatara Sphenodon punctatus|tuatara
birds chameleon Chamaeleo chamaeleon|chameleon
birds gecko Gekko gecko|gecko
birds komodo Varanus komodoensis|Komodo dragon
birds cobra Naja naja|cobra
birds tortoise Testudo hermanni|tortoise
birds alligator Alligator mississippiensis|alligator
birds duck Anas platyrhynchos|mallard duck
birds goose Anser anser|goose
birds pigeon Columba livia|pigeon
birds owl Bubo bubo|eagle owl
birds eagle Aquila chrysaetos|golden eagle
birds falcon Falco peregrinus|falcon
birds parrot Melopsittacus undulatus|budgerigar
birds crow Corvus corax|raven
birds hummingbird Calypte anna|hummingbird
birds flamingo Phoenicopterus roseus|flamingo
birds stork Ciconia ciconia|stork
birds kiwi Apteryx australis|kiwi
mammals echidna Tachyglossus aculeatus|echidna
mammals koala Phascolarctos cinereus|koala
mammals opossum Monodelphis domestica|opossum
mammals devil Sarcophilus harrisii|Tasmanian devil
mammals armadillo Dasypus novemcinctus|armadillo
mammals anteater Myrmecophaga tridactyla|giant anteater
mammals aardvark Orycteropus afer|aardvark
mammals hyrax Procavia capensis|hyrax
mammals mole Talpa europaea|mole
mammals pangolin Manis javanica|pangolin
mammals lion Panthera leo|lion
mammals tiger Panthera tigris|tiger
mammals hyena Crocuta crocuta|spotted hyena
mammals wolf Canis lupus|wolf
mammals fox Vulpes vulpes|fox
mammals panda Ailuropoda melanoleuca|giant panda
mammals raccoon Procyon lotor|raccoon
mammals otter Lutra lutra|otter
mammals seal Phoca vitulina|seal
mammals walrus Odobenus rosmarus|walrus
mammals rhino Diceros bicornis|rhinoceros
mammals zebra Equus quagga|zebra
mammals donkey Equus asinus|donkey
mammals camel Camelus dromedarius|camel
mammals llama Lama glama|llama
mammals giraffe Giraffa camelopardalis|giraffe
mammals deer Cervus elaphus|red deer
mammals moose Alces alces|moose
mammals sheep Ovis aries|sheep
mammals goat Capra hircus|goat
mammals orca Orcinus orca|orca
mammals sperm Physeter macrocephalus|sperm whale
mammals hare Lepus europaeus|hare
mammals rat Rattus norvegicus|rat
mammals hamster Mesocricetus auratus|hamster
mammals guineapig Cavia porcellus|guinea pig
mammals capybara Hydrochoerus hydrochaeris|capybara
mammals beaver Castor fiber|beaver
mammals porcupine Hystrix cristata|porcupine
mammals treeshrew Tupaia belangeri|treeshrew
mammals tarsier Carlito syrichta|tarsier
mammals capuchin Cebus capucinus|capuchin monkey
mammals baboon Papio anubis|baboon
mammals gibbon Hylobates lar|gibbon
mammals gorilla Gorilla gorilla|gorilla
mammals bonobo Pan paniscus|bonobo`;
export const MORE = Object.fromEntries(L.split('\n').map((x) => { const [a, en] = x.split('|'), [g, id, ...s] = a.split(' '); return [id, [g, s.join(' '), en]]; }));
