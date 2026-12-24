// French. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Différentiel",
  "lines": [
   "Roue gauche",
   "Roue droite"
  ],
  "turn": "Angle de l'arbre de transmission",
  "name": "Différentiel",
  "title": "Fonctionnement du différentiel : modèle 3D interactif",
  "description": "Conduisez l'essieu dans un virage, placez une roue sur la glace et bloquez le différentiel. Observez l'évolution de la vitesse, du couple et de la traction de chaque roue.",
  "lead": "Dans un virage, la roue extérieure parcourt une distance plus grande que la roue intérieure. Le différentiel leur permet de tourner à des vitesses différentes tout en entraînant les deux.",
  "strokes": [
   [
    "Libre",
    "Les roues peuvent tourner à des vitesses différentes, mais elles reçoivent toujours le même couple."
   ],
   [
    "Bloqué",
    "Les deux roues tournent ensemble. La roue avec de l'adhérence peut récupérer presque tout le couple."
   ]
  ],
  "groups": [
   [
    "Transmission finale",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Différentiel",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Essieu",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Dents",
  "spin": "Vitesse",
  "leftW": "Roue gauche",
  "rightW": "Roue droite",
  "final": "Rapport de transmission finale",
  "track": "Entraxe",
  "k": {
   "turn": "Rayon de braquage",
   "left": "Adhérence, roue gauche",
   "right": "Adhérence, roue droite",
   "torque": "Couple sur l'arbre",
   "speed": "Vitesse du véhicule",
   "lock": "Différentiel"
  },
  "r": {
   "pull": "Traction de l'essieu, N",
   "tr": "Couple, roue droite, N·m",
   "tl": "Couple, roue gauche, N·m",
   "nl": "Roue gauche, tr/min",
   "nr": "Roue droite, tr/min",
   "cage": "Cage, tr/min",
   "spider": "Satellites sur leur axe, tr/min",
   "hill": "Pente maximale pour une voiture de 1 600 kg, %",
   "used": "Couple transmis au sol, %",
   "scrub": "Torsion entre les roues, N·m"
  },
  "shareH": "Répartition de la puissance",
  "energy": {
   "left": "Gauche",
   "right": "Droite"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "tr/min",
   "turns": "tours",
   "straight": "droit"
  },
  "warn": {
   "spin": "Une roue patine. L'autre ne reçoit pas plus de couple que la roue qui patine, donc la voiture n'avance presque pas.",
   "both": "Les deux roues patinent : le couple est supérieur à l'adhérence du sol.",
   "wind": "Bloqué en virage : les roues ne peuvent pas tourner à des vitesses différentes, les pneus glissent et l'essieu subit une torsion."
  },
  "strokesH": "Libre et bloqué",
  "parts": {
   "pinion": [
    "Pignon d'attaque",
    "Transmet la rotation de l'arbre de transmission à l'essieu avec un angle de 90°.",
    "En cas de défaillance : un pignon usé siffle sous la charge, puis perd ses dents."
   ],
   "crown": [
    "Couronne",
    "Possède presque quatre fois plus de dents que le pignon, elle tourne donc plus lentement mais avec plus de couple.",
    "En cas de défaillance : l'essieu claque à chaque tour et la traction est perdue."
   ],
   "cage": [
    "Cage",
    "Est boulonnée à la couronne et entraîne les petits engrenages.",
    "En cas de défaillance : les engrenages se désalignent et cassent."
   ],
   "spiders": [
    "Satellites",
    "Sur une ligne droite, ils ne tournent pas sur leur axe. Dans un virage, ils roulent : une roue ralentit et l'autre accélère.",
    "En cas de défaillance : après un patinage prolongé sans assez d'huile, ils grippent sur l'axe."
   ],
   "sides": [
    "Engrenages de différentiel",
    "Un pour chaque roue. Les deux touchent les mêmes petits satellites, donc le couple est identique pour les deux.",
    "Si l'un d'eux casse : aucune roue n'est entraînée."
   ],
   "shafts": [
    "Arbres de transmission",
    "Transmettent le couple des engrenages de différentiel aux roues.",
    "Si l'un casse : un différentiel ouvert cesse d'entraîner les deux roues."
   ],
   "wheels": [
    "Roues",
    "Les points blancs montrent la rotation de chaque roue.",
    "Si les pneus sont de tailles différentes : les satellites tournent en permanence et s'usent."
   ],
   "housing": [
    "Carter de pont",
    "Maintient les engrenages en place, retient l'huile et supporte le poids de la voiture.",
    "En cas de défaillance : l'huile fuit par les joints et les engrenages tournent à sec."
   ]
  },
  "tries": [
   [
    "Prendre un virage serré",
    "Réglez le rayon à 5 m. La roue extérieure tourne 35 % plus vite que l'intérieure, et le couple reste égal."
   ],
   [
    "Placer une roue sur la glace",
    "Réduisez l'adhérence de la roue gauche à 0,05. La roue droite est sur route sèche, mais la traction chute à 400 N."
   ],
   [
    "Verrouiller",
    "Même situation sur une ligne droite, mais avec verrouillage. La roue sèche prend le couple et la traction remonte à 1 804 N."
   ],
   [
    "Verrouiller dans un virage",
    "Ici, le verrouillage est nuisible : les pneus doivent glisser et les roues s'opposent."
   ]
  ],
  "modelText": [
   "Les vitesses sont exactes : elles dépendent du nombre de dents, du rayon de braquage et de l'écart de 1,5 m entre les roues. Les dents sont de vrais pignons coniques.",
   "Le couple est simplifié. Un différentiel ouvert le divise équitablement, et la roue ayant le moins d'adhérence fixe la limite. Chaque roue reçoit 4 000 N avec un rayon de 0,31 m.",
   "La vitesse de rotation de la roue qui patine est illustrative. Le frottement interne des engrenages, le glissement des pneus et le transfert de charge en virage ne sont pas pris en compte. En cas de verrouillage en virage, la contrainte est estimée selon l'adhérence du pneu le plus faible.",
   "Les différentiels à glissement limité réels fonctionnent entre ces deux états."
  ]
 },
 "brake": {
  "short": "Frein",
  "step": "Étape",
  "lines": [
   "Vitesse",
   "Température du disque"
  ],
  "turn": "Moment du freinage",
  "name": "Frein à disque",
  "title": "Fonctionnement d'un frein à disque : modèle 3D interactif",
  "description": "Arrêtez une voiture à n'importe quelle vitesse et observez la dissipation d'énergie. Modifiez la pression, la taille du disque et du piston, répétez l'arrêt et observez l'évanouissement des freins.",
  "lead": "Un frein transforme le mouvement en chaleur. Appuyez sur la pédale et, en quelques secondes, le disque absorbe toute l'énergie fournie par le moteur.",
  "strokes": [
   [
    "Premier tiers",
    "Plus de la moitié de l'énergie est dissipée ici, car l'énergie augmente avec le carré de la vitesse."
   ],
   [
    "Deuxième tiers",
    "La voiture est plus lente, donc le disque chauffe moins."
   ],
   [
    "Dernier tiers",
    "Il ne reste environ qu'un dixième de l'énergie."
   ]
  ],
  "groups": [
   [
    "Tourne avec la roue",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Comprime",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Maintient",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Température de surface",
  "thick": "Épaisseur",
  "muN": "Frottement minimal",
  "clampN": "Force de serrage",
  "press": "Pression",
  "mass": "Charge sur cette roue",
  "k": {
   "speed": "Vitesse",
   "bar": "Pression de freinage",
   "disc": "Diamètre du disque",
   "bore": "Diamètre du piston",
   "stops": "Freinages consécutifs"
  },
  "r": {
   "dist": "Distance d'arrêt, m",
   "peak": "Surface la plus chaude, °C",
   "time": "Temps, s",
   "decel": "Décélération moyenne, g",
   "clamp": "Force de serrage, kN",
   "torque": "Couple de freinage, N·m",
   "power": "Puissance au départ, kW",
   "heat": "Chaleur par freinage, kJ",
   "bulk": "Disque après l'arrêt, °C",
   "mu": "Frottement minimal des plaquettes"
  },
  "shareH": "Dissipation de l'énergie",
  "energy": {
   "first": "Premier tiers",
   "second": "Deuxième tiers",
   "third": "Dernier tiers"
  },
  "u": {
   "kmh": "km/h",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "La voiture ne s'arrête pas en 90 secondes.",
   "fade": "Fading : les plaquettes sont trop chaudes et adhèrent moins. La pédale est pressée de la même façon, mais la distance augmente.",
   "slip": "Le pneu est à sa limite. Augmenter la pression ne raccourcira pas l'arrêt ; ici l'ABS interviendrait."
  },
  "strokesH": "Un freinage en trois étapes",
  "parts": {
   "disc": [
    "Disque de frein",
    "Il tourne avec la roue et absorbe la chaleur. Les canaux entre ses deux parties pompent l'air.",
    "En cas de défaillance : un disque surchauffé se voile et la pédale vibre."
   ],
   "pads": [
    "Plaquettes de frein",
    "Deux blocs compriment le disque des deux côtés. Leur frottement génère le couple de freinage.",
    "En cas d'usure : le métal frotte contre le métal et entame le disque."
   ],
   "piston": [
    "Piston",
    "Le liquide le pousse et il presse la plaquette intérieure contre le disque.",
    "En cas de grippage : la plaquette frotte en permanence et le disque surchauffe."
   ],
   "caliper": [
    "Étrier flottant",
    "Quand le piston pousse d'un côté, l'étrier glisse de l'autre et ramène la plaquette externe.",
    "En cas de blocage : une seule plaquette travaille et s'use rapidement."
   ],
   "bracket": [
    "Support et colonnettes",
    "Fixe l'étrier à l'essieu et lui permet de glisser sur deux colonnettes.",
    "Si les colonnettes rouillent : l'étrier ne peut plus se centrer sur le disque."
   ],
   "line": [
    "Flexible de frein",
    "Transmet la pression de la pédale. Le liquide est presque incompressible, la force est donc transmise instantanément.",
    "Si de l'air ou de la vapeur pénètre : la pédale s'enfonce et le frein ne mord pas."
   ],
   "hub": [
    "Moyeu",
    "Relie le disque, la roue et le roulement.",
    "Si le roulement est usé : la roue bourdonne et le disque oscille."
   ]
  },
  "tries": [
   [
    "Doubler la vitesse",
    "Freinez à 200 km/h au lieu de 100. La distance est environ quatre fois plus longue : 268 m au lieu de 64 m."
   ],
   [
    "Surchauffer les freins",
    "Dix freinages consécutifs. Le disque dépasse 550 °C et le dernier freinage est presque 50 % plus long que le premier."
   ],
   [
    "Appuyer plus fort",
    "À 120 bar, le pneu atteint sa limite. La distance est de 41 m, et à 100 bar, elle est identique."
   ],
   [
    "Installer un disque plus grand",
    "Les mêmes dix freinages avec un disque de 360 mm. Il a plus de masse et un bras de levier plus long : 54 m au lieu de 95 m."
   ]
  ],
  "modelText": [
   "La force de serrage est exacte : pression multipliée par la surface du piston. La plaquette extérieure est pressée avec la même force.",
   "Le freinage est calculé par petits incréments : vitesse, distance et chaleur absorbée par le disque. Une roue supporte 400 kg, l'adhérence du pneu est de 0,95 et toute la chaleur va dans le disque.",
   "Le frottement des plaquettes est de 0,40 jusqu'à 350 °C, puis chute de moitié à 650 °C. C'est une courbe typique, pas un produit spécifique. Les plaquettes réelles varient énormément.",
   "Le disque est en fonte grise. La température de surface utilise la formule du flux thermique sur un corps épais, c'est donc une estimation. Les points chauds, la vitesse de l'air et le transfert de charge vers l'avant ne sont pas pris en compte."
  ]
 },
 "pump": {
  "short": "Pompe",
  "lines": [
   "Débit",
   "Moyenne"
  ],
  "turn": "Angle du pignon menant",
  "name": "Pompe à engrenages",
  "title": "Fonctionnement d'une pompe à engrenages : modèle 3D interactif",
  "description": "Suivez l'huile autour des engrenages pour comprendre pourquoi elle ne reflue pas. Modifiez la pression, la vitesse, le jeu et la viscosité pour observer le débit et le rendement.",
  "lead": "Deux engrenages transportent l'huile sur la face externe et bloquent le retour au point de contact. Ces pompes alimentent les moteurs, les excavatrices et les presses.",
  "strokes": [
   [
    "Refoulement",
    "Une dent entre dans l'espace et pousse l'huile vers la sortie."
   ],
   [
    "Aspiration",
    "Les dents s'écartent, l'espace augmente et l'huile entre par l'admission."
   ],
   [
    "Transport",
    "La paroi ferme l'espace. L'huile se déplace avec l'engrenage."
   ],
   [
    "Arrivée à la sortie",
    "L'espace atteint la sortie et rencontre une pression élevée."
   ]
  ],
  "groups": [
   [
    "Engrenages",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Carter",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "supports",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "dents",
  "dia": "diamètre extérieur",
  "load": "charge sur un engrenage",
  "module": "module de l'engrenage",
  "k": {
   "bar": "pression",
   "rpm": "vitesse de rotation",
   "gap": "jeu en tête de dent",
   "oil": "viscosité de l'huile",
   "z": "dents",
   "width": "largeur de l'engrenage"
  },
  "r": {
   "real": "débit, l/min",
   "eff": "rendement, %",
   "V": "cylindrée, cm³ par tour",
   "leak": "fuite interne, l/min",
   "ev": "rendement volumétrique, %",
   "torque": "Couple sur l'arbre, N·m",
   "pin": "Puissance d'entrée, kW",
   "out": "Puissance hydraulique, kW",
   "ripple": "Pulsation du débit, %",
   "speed": "Vitesse en tête de dent, m/s",
   "force": "Charge radiale sur un engrenage, kN"
  },
  "shareH": "Où va la puissance",
  "energy": {
   "oil": "Dans l'huile",
   "leak": "Fuites",
   "drag": "Frottement"
  },
  "u": {
   "bar": "bar",
   "rpm": "tr/min",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "Rien ne sort : toute l'huile fuit par les jeux de retour.",
   "fill": "Trop rapide : les interstices ne se remplissent pas à temps et la pompe cavite.",
   "worn": "Un tiers de l'huile ou plus fuit en retour. C'est le comportement d'une pompe usée."
  },
  "strokesH": "Trajectoire d'un interstice",
  "parts": {
   "drive": [
    "Pignon menant",
    "Le moteur le fait tourner, et il entraîne le second pignon.",
    "En cas de défaillance : des dents rayées par la saleté laissent fuir l'huile."
   ],
   "driven": [
    "Pignon mené",
    "Tourne en sens inverse et transporte sa moitié d'huile.",
    "En cas de grippage : l'arbre casse ou l'entraînement cale."
   ],
   "body": [
    "Corps",
    "La paroi frôle presque les dents et enferme l'huile dans les interstices.",
    "En cas d'usure : la pression pousse les engrenages vers l'admission et ils frottent la paroi."
   ],
   "cover": [
    "Couvercle",
    "Ferme les extrémités des engrenages. Le jeu ici est aussi important qu'aux extrémités des dents.",
    "En cas de déformation : l'huile fuit par les faces des engrenages."
   ],
   "bushes": [
    "Roulements",
    "Supportent la charge radiale, car la pression pousse les deux engrenages vers l'admission.",
    "En cas d'usure : les engrenages se décentrent et endommagent le corps."
   ],
   "seal": [
    "Joint d'arbre",
    "Retient l'huile là où l'arbre sort du couvercle.",
    "En cas de défaillance : la pompe fuit ou aspire de l'air."
   ],
   "ports": [
    "Admission et refoulement",
    "Le bleu est l'huile du réservoir, l'orange est l'huile sous pression.",
    "Si l'admission est trop étroite : la pompe hurle et le métal se pite."
   ]
  },
  "tries": [
   [
    "Usez la pompe",
    "Augmentez le jeu en tête de dent de 25 à 80 µm. La fuite croît avec le cube du jeu : par 33."
   ],
   [
    "Chauffez l'huile",
    "L'huile chaude est fluide. À 10 mPa·s et 50 µm, la pompe perd presque un tiers de son débit."
   ],
   [
    "Réduisez le nombre de dents",
    "Neuf dents au lieu de douze : le débit pulse davantage, 23 % au lieu de 18 %."
   ],
   [
    "Tournez lentement",
    "À 200 tr/min avec un jeu de 60 µm, tout fuit en retour et rien ne sort."
   ]
  ],
  "modelText": [
   "La géométrie et la cylindrée sont exactes pour des dents évolventes : module 3 mm, angle de pression 20°. La pulsation provient du déplacement du point de contact des dents.",
   "La fuite est un écoulement laminaire à travers une fente étroite aux têtes de dents et aux faces des engrenages. Elle croît avec le cube du jeu et diminue avec la viscosité.",
   "Le frottement compte le cisaillement de l'huile dans les jeux plus 3,5 % du couple de pression. Les pompes réelles perdent davantage dans les roulements et les joints.",
   "L'espace jaune est marqué uniquement pour faciliter le suivi. La limite de vitesse de 9 m/s est une règle empirique."
  ]
 },
 "motor": {
  "short": "Moteur électrique",
  "best": "Pic de {v} à {n} tr/min",
  "lines": [
   "Phase A",
   "Phase B",
   "Phase C"
  ],
  "turn": "Angle du rotor",
  "name": "Moteur électrique",
  "title": "Fonctionnement d'un moteur électrique sans balais : modèle 3D interactif",
  "description": "Observez le courant circuler dans les bobines et entraîner les aimants. Modifiez la tension, le courant, le nombre de spires et de pôles pour voir l'effet sur le couple, la vitesse et la chaleur.",
  "lead": "Trois groupes de bobines alternent, et les aimants suivent. Ce type de moteur équipe les voitures électriques, les trottinettes, les drones et l'outillage.",
  "strokes": [
   [
    "La phase A est en tête",
    "Les bobines A transportent le courant le plus fort et tirent le plus puissamment."
   ],
   [
    "La phase B est en tête",
    "Le courant est passé aux bobines B, et le champ a tourné avec lui."
   ],
   [
    "La phase C est en tête",
    "Les bobines C prennent le relais. Ensuite, c'est à nouveau le tour de A."
   ]
  ],
  "groups": [
   [
    "À l'arrêt",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Rotation",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Entre eux",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Aimants",
  "field": "Champ dans le jeu",
  "heat": "Chaleur",
  "temp": "Température",
  "slots": "Dents du stator",
  "kt": "Couple par ampère",
  "length": "Longueur du noyau",
  "k": {
   "rpm": "Vitesse",
   "amp": "Courant",
   "volt": "Tension d'alimentation",
   "turns": "Nombre de spires par bobine",
   "poles": "Aimants"
  },
  "r": {
   "torque": "Couple, N·m",
   "out": "Puissance, kW",
   "eff": "Rendement, %",
   "i": "Courant réel, A",
   "emf": "Force contre-électromotrice, V",
   "room": "Tension disponible, V",
   "free": "Vitesse max, tr/min",
   "copper": "Chaleur dans le cuivre, W",
   "iron": "Chaleur dans le fer, W",
   "temp": "Température de l'enroulement, °C",
   "freq": "Fréquence du courant, Hz"
  },
  "shareH": "Répartition de la puissance",
  "energy": {
   "work": "Vers l'arbre",
   "copper": "Cuivre",
   "iron": "Fer et roulements"
  },
  "u": {
   "rpm": "tr/min",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Surchauffe : l'enroulement dépasserait 155 °C en cas de fonctionnement prolongé. L'isolant brûle.",
   "fast": "Aucun couple : à cette vitesse, les aimants génèrent autant de tension que l'alimentation, donc aucun courant ne circule.",
   "weak": "La tension est insuffisante pour maintenir le courant maximal à cette vitesse."
  },
  "strokesH": "Le courant circule",
  "parts": {
   "stator": [
    "Noyau du stator",
    "Feuilles d'acier fines avec douze dents. Elles guident le champ magnétique vers le rotor.",
    "Si les feuilles se touchent : les courants de Foucault chauffent l'acier."
   ],
   "coils": [
    "Bobines",
    "Le courant transforme chaque dent en aimant. L'orange et le bleu indiquent les deux directions.",
    "Si l'isolation brûle : les spires entrent en court-circuit et le moteur s'arrête."
   ],
   "magnets": [
    "Aimants",
    "Les pôles nord et sud alternent. Les bobines attirent les uns et repoussent les autres.",
    "S'ils surchauffent : ils perdent leur force définitivement."
   ],
   "rotor": [
    "Noyau du rotor",
    "Maintient les aimants et ferme le circuit du champ. Les trous l'allègent.",
    "Si un aimant se détache : il frotte contre le stator."
   ],
   "shaft": [
    "Arbre",
    "Transmet le couple. La clavette empêche la poulie de glisser.",
    "S'il se tord : le jeu étroit se ferme d'un côté."
   ],
   "bearings": [
    "Roulements",
    "Maintiennent le rotor au centre, à un millimètre des dents.",
    "S'ils s'usent : le moteur vrombit puis le rotor touche le stator."
   ],
   "housing": [
    "Carter",
    "Ses ailettes évacuent la chaleur dans l'air.",
    "S'il est couvert de saleté : le moteur surchauffe à charge normale."
   ],
   "cover": [
    "Couvercle avant",
    "Supporte le roulement avant et ferme les bobines.",
    "S'il est desserré : le rotor n'est plus centré."
   ]
  },
  "tries": [
   [
    "Trouver la vitesse maximale",
    "Réglez sur 3 500 tr/min. Les aimants tournants génèrent une tension supérieure à l'alimentation, et le couple disparaît."
   ],
   [
    "Réduire le nombre de spires",
    "Six spires au lieu de douze : le moteur dépasse 5 000 tr/min, mais le couple par ampère est divisé par deux."
   ],
   [
    "Surcharger",
    "Un courant trois fois plus élevé donne un couple trois fois plus grand et presque neuf fois plus de chaleur dans le cuivre."
   ],
   [
    "Diviser la tension par deux",
    "À 24 V, le moteur a la même force, mais sa vitesse maximale est divisée par deux."
   ]
  ],
  "modelText": [
   "Le courant, la fréquence et l'ordre des bobines sont précis pour un entraînement idéal qui synchronise le courant avec le rotor.",
   "Le couple provient du champ dans le jeu (0,85 T), de la longueur du fil et du facteur d'enroulement : 0,866 avec 8 aimants, 0,933 avec 10 et 14.",
   "La perte par effet Joule dépend de la résistance du fil chaud. Les pertes fer et la température sont des estimations : 0,9 °C par watt après un fonctionnement prolongé.",
   "Les ondulations de couple, l'affaiblissement des aimants par la chaleur et le fonctionnement au-delà de la vitesse maximale par affaiblissement du champ ne sont pas pris en compte."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mécanismes",
  "practice": "Pratique",
  "workshop": "Atelier d'engrenages",
  "sheets": "Fiches de travail",
  "experiments": "Expériences",
  "saved": "Mes expériences",
  "glossary": "Glossaire",
  "method": "Méthode de calcul",
  "pricing": "Tarifs"
 },
 "cat": {
  "title": "Mécanismes en 3D : moteur, engrenages, frein, pompe, moteur électrique",
  "description": "Modèles 3D fonctionnels de six mécanismes et liste de toutes leurs pièces. Ouvrez-en un dans le laboratoire, démontez-le et modifiez ses dimensions.",
  "lead": "Chaque modèle fonctionne, se démonte et peut être modifié.",
  "find": "Trouver un mécanisme ou une pièce",
  "parts": "Toutes les pièces",
  "none": "Aucun résultat. Essayez un autre mot.",
  "more": "Description"
 },
 "exp": {
  "title": "Expériences avec les mécanismes",
  "description": "Expériences prêtes à l'emploi : placez une roue sur la glace, surchauffez un frein, usez une pompe, cassez un moteur. Chaque expérience s'ouvre dans le laboratoire avec tout déjà configuré.",
  "lead": "Un clic suffit pour tout configurer. Modifiez ensuite ce que vous voulez."
 },
 "prac": {
  "title": "Pratique : connaissez-vous les pièces ?",
  "description": "Dix questions rapides sur les pièces d'un moteur, d'une boîte de vitesses, d'un différentiel, d'un frein, d'une pompe et d'un moteur électrique. Les réponses sont corrigées immédiatement.",
  "lead": "Dix questions. Identifiez une pièce à partir de son image ou de sa fonction.",
  "start": "Commencer",
  "which": "Quelle est cette pièce ?",
  "does": "Quelle pièce fait cela ?",
  "right": "Correct",
  "wrong": "Non, c'est : {x}",
  "next": "Suivant",
  "of": "Question {a} sur {b}",
  "score": "{a} sur {b}",
  "again": "Réessayez",
  "best": "Meilleur résultat : {a} sur {b}",
  "review": "À revoir",
  "all": "Tous les mécanismes"
 },
 "saved": {
  "title": "Mes expériences",
  "description": "Expériences enregistrées dans le laboratoire.",
  "lead": "Elles sont conservées uniquement dans ce navigateur. Pour les ouvrir ailleurs, copiez le lien.",
  "empty": "Rien ici pour l'instant. Modifiez un paramètre dans le laboratoire et appuyez sur Enregistrer.",
  "open": "Ouvrir",
  "copy": "Copier le lien"
 },
 "gl": {
  "title": "Glossaire des mécanismes",
  "description": "Explications courtes des termes utilisés dans les modèles : couple, rapport de transmission, module, taux de compression, échauffement des freins, cylindrée et autres.",
  "lead": "Chaque mot est défini en une ou deux phrases.",
  "terms": [
   [
    "Jeu entre dents",
    "Le petit jeu entre les dents en prise. Sans lui, les engrenages se bloquent lors de la chauffe."
   ],
   [
    "Évanouissement des freins",
    "Perte de force de freinage lorsque les plaquettes deviennent trop chaudes."
   ],
   [
    "Cavitation",
    "Bulles qui se forment quand la pression du liquide chute trop bas. En implosant, elles créent de la piqûre sur le métal."
   ],
   [
    "Taux de compression",
    "Facteur de compression du volume au-dessus du piston entre le point mort bas et le point mort haut."
   ],
   [
    "Rapport de recouvrement",
    "Nombre moyen de paires de dents en contact simultané. Il doit être supérieur à un pour éviter les saccades."
   ],
   [
    "Cylindrée",
    "Volume déplacé par une pompe ou un moteur lors d'un cycle complet."
   ],
   [
    "Rendement",
    "La part de l'énergie investie qui est convertie en travail utile."
   ],
   [
    "Coefficient de frottement",
    "L'importance du frottement par rapport à la force pressant deux surfaces l'une contre l'autre."
   ],
   [
    "Rapport de transmission",
    "Le nombre de tours d'entrée pour un tour de sortie."
   ],
   [
    "Éprouvette",
    "La courbe d'une dent d'engrenage. Les engrenages à profil en développante tournent de manière régulière, même si l'entraxe est légèrement trop grand."
   ],
   [
    "Module",
    "La taille d'une dent d'engrenage : diamètre primitif divisé par le nombre de dents. Les engrenages ne s'engrènent que si leurs modules sont identiques."
   ],
   [
    "Cercle primitif",
    "Le cercle imaginaire sur lequel deux engrenages roulent sans glisser."
   ],
   [
    "Puissance",
    "Travail effectué par seconde. En rotation, c'est le couple multiplié par la vitesse."
   ],
   [
    "Angle de pression",
    "L'angle sous lequel une dent pousse une autre. Généralement 20 degrés."
   ],
   [
    "Course",
    "Le trajet du piston d'une extrémité à l'autre."
   ],
   [
    "Couple",
    "Force de rotation : la force multipliée par la longueur du bras de levier."
   ],
   [
    "Sous-taillage",
    "Un amincissement de la racine des dents sur les engrenages à peu de dents. L'outil de coupe l'enlève."
   ],
   [
    "Viscosité",
    "L'épaisseur d'un liquide. L'huile chaude est plus fluide que l'huile froide."
   ]
  ]
 },
 "meth": {
  "title": "Calculs Mechanica",
  "description": "Ce qui est exact dans nos modèles, ce qui est simplifié et ce qui est omis, pour chaque mécanisme.",
  "lead": "Chaque nombre porte l'une des trois étiquettes. Voici leur signification ci-dessous."
 },
 "ws": {
  "title": "Générateur d'engrenages : fichiers STL, DXF et SVG",
  "description": "Concevez une paire d'engrenages, une couronne ou un train épicycloïdal, observez l'engrènement et téléchargez les fichiers pour l'impression 3D, la découpe laser ou la CAO.",
  "h1": "Atelier d'engrenages",
  "lead": "Définissez les dimensions, observez l'engrènement et récupérez les fichiers pour l'impression 3D, le laser ou la CAO.",
  "kinds": [
   "Deux engrenages",
   "Engrenage dans une couronne",
   "Train épicycloïdal"
  ],
  "k": {
   "m": "Module, mm",
   "z1": "Dents, premier engrenage",
   "z2": "Dents, second engrenage",
   "zs": "Dents, planétaire",
   "zp": "Dents, satellite",
   "zr": "Dents, couronne",
   "n": "Nombre de satellites",
   "angle": "Angle de pression",
   "width": "Épaisseur, mm",
   "shape": "Alésage d'arbre",
   "hole": "Diamètre de l'alésage, mm",
   "play": "Jeu pour impression, mm"
  },
  "shapes": [
   "Rond",
   "En forme de D",
   "Hexagone"
  ],
  "r": {
   "ratio": "Rapport de transmission",
   "a": "Entraxe, mm",
   "d1": "Diamètre extérieur, premier, mm",
   "d2": "Diamètre extérieur, second, mm",
   "rim": "Diamètre extérieur de la couronne, mm",
   "contact": "Dents en contact",
   "zr": "Dents sur la couronne"
  },
  "bad": {
   "hole": "L'alésage est trop grand : il atteint les dents.",
   "clash": "La couronne doit avoir au moins dix dents de plus que l'engrenage à l'intérieur.",
   "fit": "Ce montage est impossible : la somme des dents du planétaire et de la couronne doit être divisible par le nombre de satellites.",
   "touch": "Les satellites se touchent. Réduisez leur nombre ou augmentez la taille du planétaire.",
   "thin": "Peu de dents : le pied de la dent est aminci, comme par une vraie fraise. L’engrenage fonctionne, mais il est moins résistant.",
   "point": "Les dents seraient trop pointues, elles sont donc légèrement raccourcies."
  },
  "files": "Fichiers",
  "svgT": "contour pour dessin et laser",
  "dxfT": "contour pour CAO et laser",
  "stlT": "volume pour impression 3D",
  "run": "Tourner",
  "stop": "Arrêter",
  "link": "Copier le lien",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Impression",
    "Laissez un jeu de 0,1–0,2 mm entre les dents. Si les engrenages coincent, augmentez légèrement ce jeu."
   ],
   [
    "Forme exacte",
    "Les dents sont de véritables développantes avec une racine laissée par une fraise droite. Les unités sont en millimètres."
   ],
   [
    "Résistance",
    "Cet outil ne vérifie pas si un engrenage peut supporter votre charge."
   ]
  ]
 },
 "sh": {
  "title": "Fiches de physique sur les machines, avec corrigés",
  "description": "Créez des fiches d'exercices imprimables sur les moteurs, engrenages, freins, pompes et moteurs électriques. Chaque élève reçoit des nombres différents et les réponses sont prêtes.",
  "h1": "Fiches d'exercices",
  "lead": "Mêmes problèmes, nombres différents pour chaque élève. Les réponses figurent sur une page séparée.",
  "topics": "Sujets",
  "count": "Problèmes",
  "variants": "Variantes",
  "make": "Nouveaux nombres",
  "print": "Imprimer ou enregistrer en PDF",
  "answers": "Réponses",
  "variant": "Variante {n}",
  "name": "Nom",
  "cls": "Classe",
  "key": "Avec réponses",
  "link": "Copier le lien",
  "pick": "Choisissez au moins un sujet.",
  "q": {
   "swept": [
    "Un cylindre a un alésage de {b} mm et une course de {s} mm. Quel est le volume balayé par le piston ?",
    "cm³"
   ],
   "ratio": [
    "Le piston balaye {v} cm³ et il reste {c} cm³ au-dessus de lui au point mort haut. Calculez le taux de compression.",
    ""
   ],
   "piston": [
    "La course est de {s} mm et l'arbre tourne à {n} tr/min. Calculez la vitesse moyenne du piston.",
    "m/s"
   ],
   "sun": [
    "Un train épicycloïdal possède {s} dents sur le planétaire et {r} sur la couronne. La couronne est fixe et le planétaire est entraîné. Par quel rapport la vitesse du porte-satellites est-elle réduite ?",
    ""
   ],
   "planet": [
    "Le planétaire a {s} dents et la couronne {r}. Combien de dents possède chaque satellite ?",
    ""
   ],
   "outer": [
    "Une voiture tourne avec un rayon de {r} m. L'écartement entre les roues est de 1,5 m et elles tournent en moyenne à {n} tr/min. À quelle vitesse tourne la roue extérieure ?",
    "tr/min"
   ],
   "clamp": [
    "La pression de freinage est de {p} bar et le piston a un diamètre de {d} mm. Avec quelle force presse-t-il la plaquette ?",
    "kN"
   ],
   "heat": [
    "Une voiture de {m} kg s'arrête à {v} km/h. Quelle quantité de chaleur les freins absorbent-ils ?",
    "kJ"
   ],
   "stop": [
    "Une voiture roule à {v} km/h et décélère de {a} m/s². Calculez la distance d'arrêt.",
    "m"
   ],
   "flow": [
    "Une pompe déplace {v} cm³ par tour à {n} tr/min. Son rendement volumétrique est de {e} %. Calculez le débit.",
    "l/min"
   ],
   "hydro": [
    "Une pompe délivre {q} l/min à {p} bar. Calculez la puissance du flux.",
    "kW"
   ],
   "hertz": [
    "Un moteur possède {m} aimants et tourne à {n} tr/min. Calculez la fréquence du courant.",
    "Hz"
   ],
   "shaft": [
    "Un moteur fournit {t} N·m à {n} tr/min. Calculez sa puissance.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Achats et remboursements",
  "seller": "Vendeur",
  "title": "Tarifs",
  "description": "Le laboratoire est gratuit. Un forfait payant ajoute des fichiers d'engrenages pour l'impression 3D et la CAO, des fiches d'exercices pour toute une classe, ainsi que des images et vidéos haute résolution des modèles.",
  "lead": "Le laboratoire, les exercices et le glossaire sont gratuits pour tous et le resteront.",
  "free": "Gratuit",
  "pro": "Atelier",
  "now": "Les paiements ne sont pas encore ouverts. En attendant, tous les outils ci-dessous sont gratuits.",
  "rows": [
   [
    "Tous les mécanismes et expériences",
    1,
    1
   ],
   [
    "Conception d'engrenages et contour SVG",
    1,
    1
   ],
   [
    "Fichiers STL et DXF",
    0,
    1
   ],
   [
    "Fiches d'exercices, une variante",
    1,
    1
   ],
   [
    "Fiches d'exercices, jusqu'à 30 variantes avec réponses",
    0,
    1
   ],
   [
    "Images jusqu'à 1600 px",
    1,
    1
   ],
   [
    "Images 4K sans fond et vidéo",
    0,
    1
   ],
   [
    "Utilisation des images et fichiers dans un cadre professionnel payant",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Un mois",
   "year": "Un an",
   "school": "École, un an"
  },
  "planT": {
   "month": "une personne",
   "year": "une personne",
   "school": "tous les enseignants d'une école"
  },
  "ways": {
   "card": "Carte, PayPal, Apple Pay",
   "kz": "Carte émise au Kazakhstan",
   "crypto": "Cryptomonnaie"
  },
  "pay": "Comment payer",
  "have": "J'ai une clé",
  "keyL": "Clé d'accès",
  "use": "Appliquer",
  "bad": "Cette clé ne fonctionne pas. Vérifiez que vous l'avez copiée entièrement.",
  "ok": "L'Atelier est ouvert jusqu'au {d}.",
  "wait": "En attente de la confirmation du paiement. Cette page se mettra à jour automatiquement.",
  "save": "Enregistrez cette clé. Elle permet d'ouvrir les outils sur vos autres appareils.",
  "once": "Paiement unique, sans renouvellement automatique.",
  "back": "Si un outil ne vous convient pas, écrivez-nous sous 14 jours et nous vous rembourserons.",
  "need": "Ceci nécessite l'abonnement Atelier.",
  "yes": "oui",
  "no": "non"
 },
 "media": {
  "pic": "Image",
  "pic4": "Image 4K",
  "vid": "Vidéo",
  "rec": "Enregistrement…",
  "no3d": "Lancez la 3D d'abord",
  "noVid": "Ce navigateur ne peut pas enregistrer de vidéo"
 },
 "site": {
  "tagline": "Voir à travers la machine",
  "skip": "Aller au contenu",
  "home": "Laboratoire",
  "lang": "Langue",
  "foot": "Modèles fonctionnels de mécanismes réels. Modifiez une dimension et observez l'effet sur la machine.",
  "pages": {
   "about": "À propos",
   "privacy": "Confidentialité",
   "terms": "Conditions",
   "contact": "Contact"
  }
 },
 "home": {
  "title": "Mechanica : un moteur en marche, transparent et modifiable",
  "description": "Observez l'intérieur d'un moteur en marche en 3D. Masquez ou isolez des pièces, modifiez la compression, la course ou la distribution, et observez la réaction de la pression, de la puissance et des jeux.",
  "open": "Tout sur ce moteur",
  "next": "Autre mécanisme"
 },
 "ui": {
  "play": "Démarrer",
  "pause": "Pause",
  "step": "Étape 1°",
  "speedL": "Vitesse",
  "casing": "Carter",
  "solid": "Entier",
  "glass": "Transparent",
  "cutaway": "Écorché",
  "open": "Démonter",
  "spread": "Distance entre les pièces",
  "reset": "Réinitialiser",
  "zin": "Zoom avant",
  "zout": "Zoom arrière",
  "full": "Plein écran",
  "names": "Légendes",
  "close": "Fermer",
  "find": "Trouver une pièce",
  "none": "Aucune pièce trouvée",
  "only": "Uniquement celle-ci",
  "all": "Toutes les pièces",
  "hide": "Masquer",
  "show": "Afficher",
  "part": "Pièce",
  "list": "Pièces",
  "exp": "Et si…",
  "pick": "Choisissez une pièce dans la liste ou cliquez dessus sur le modèle.",
  "save": "Enregistrer",
  "share": "Copier le lien",
  "csv": "Télécharger le CSV",
  "saved": "Enregistré dans ce navigateur",
  "noStore": "Le navigateur n'autorise pas l'enregistrement",
  "copied": "Lien copié",
  "copy": "Copier le lien",
  "del": "Supprimer",
  "mine": "Expériences enregistrées",
  "base": "Version originale",
  "was": "était",
  "tick": "Les marques bleues indiquent la version originale.",
  "start3d": "Lancer la 3D",
  "load3d": "Chargement du modèle",
  "fail3d": "Le modèle n'a pas pu être chargé. Vérifiez la connexion et réessayez.",
  "retry": "Réessayer",
  "marks": [
   "exact",
   "simplifié",
   "pour l'affichage"
  ],
  "marksH": "Origine des données",
  "marksT": [
   "géométrie du mécanisme",
   "modèle pédagogique avec formules publiées",
   "couleur et éclat, non calculés"
  ],
  "res": "Résultat",
  "lab": "Ouvrir dans le laboratoire",
  "partsH": "Composition",
  "how": "À essayer",
  "model": "Précision du modèle",
  "noGl": "Votre navigateur ne peut pas afficher la 3D ici. Les calculs et la description de chaque pièce restent fonctionnels."
 },
 "eng": {
  "short": "Moteur",
  "lines": [
   "Pression",
   "Soupape d'admission",
   "Soupape d'échappement"
  ],
  "turn": "Angle vilebrequin",
  "name": "Moteur à essence à quatre temps",
  "title": "Fonctionnement d'un moteur à quatre temps : modèle 3D interactif",
  "description": "Lancez, coupez et démontez un moteur à essence à quatre temps en 3D. Modifiez la course, la compression, le papillon et l'avance à l'allumage pour observer la puissance, la pression et le jeu aux soupapes.",
  "lead": "Un cylindre, deux soupapes, 720 degrés de rotation du vilebrequin. Tous les éléments à l'écran bougent selon le même calcul.",
  "strokes": [
   [
    "Admission",
    "Le piston descend et la soupape d'admission ouverte laisse entrer le mélange air-carburant."
   ],
   [
    "Compression",
    "Les deux soupapes sont fermées. Le piston comprime le mélange, ce qui le fait chauffer."
   ],
   [
    "Combustion",
    "L'étincelle enflamme le mélange. La pression pousse le piston vers le bas : c'est le seul cycle qui produit du travail."
   ],
   [
    "Échappement",
    "La soupape d'échappement s'ouvre et le piston qui remonte expulse les gaz brûlés."
   ]
  ],
  "groups": [
   [
    "Groupe piston",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Distribution",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Carter et allumage",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diamètre",
  "strokeN": "Course",
  "pNow": "Pression",
  "mps": "Vitesse moyenne",
  "k": {
   "stroke": "Course du piston",
   "cr": "Taux de compression",
   "throttle": "Charge (papillon)",
   "rpm": "Régime moteur",
   "timing": "Erreur de calage"
  },
  "r": {
   "power": "Puissance, kW",
   "torque": "Couple, N·m",
   "eff": "Rendement, %",
   "ve": "Remplissage d'air, %",
   "peak": "Pression de pointe, bar",
   "piston": "Tête de piston, °C",
   "exhaust": "Échappement, °C",
   "retard": "Retard d'allumage, °",
   "clear": "Soupape au piston, mm",
   "cc": "Cylindrée, cm³"
  },
  "shareH": "Où va l'énergie du carburant",
  "energy": {
   "work": "Travail",
   "friction": "Frottement",
   "heat": "Refroidissement",
   "exhaust": "Échappement"
  },
  "best": "jusqu'à {v} à {n}",
  "tPis": "Température du fond de piston",
  "u": {
   "mm": "mm",
   "rpm": "tr/min",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "La soupape frappe le piston. Avec un calage pareil, un vrai moteur serait détruit.",
   "stall": "Le moteur cale : le travail des gaz est inférieur au frottement et aux pertes de pompage.",
   "knock": "Cliquetis : l'allumage est déjà au maximum du retard, mais l'essence à 95 explose quand même toute seule.",
   "speed": "La vitesse moyenne du piston dépasse 20 m/s, c'est le domaine des moteurs de course."
  },
  "strokesH": "Quatre temps",
  "parts": {
   "piston": [
    "Piston",
    "Reçoit la pression des gaz et la transmet à la bielle. Les segments assurent l'étanchéité contre la paroi du cylindre.",
    "En cas de défaillance : des segments usés laissent passer les gaz et l'huile, la puissance chute et l'échappement fume."
   ],
   "rod": [
    "Bielle",
    "Relie le piston au vilebrequin et transforme le mouvement rectiligne en rotation.",
    "En cas de défaillance : une bielle cassée perce généralement le carter."
   ],
   "crankshaft": [
    "Vilebrequin",
    "Transforme les poussées du piston en couple. Ses contrepoids équilibrent les masses en mouvement.",
    "En cas de défaillance : des coussinets usés claquent, puis le vilebrequin serre."
   ],
   "flywheel": [
    "Volant moteur",
    "Stocke l'énergie du temps moteur et entraîne le moteur durant les trois autres temps.",
    "Sans lui : un moteur monocylindre calerait à bas régime."
   ],
   "camshafts": [
    "Arbres à cames",
    "Les cames ouvrent les soupapes. Ils tournent à la moitié de la vitesse du vilebrequin, donc chaque soupape s'ouvre une fois tous les deux tours.",
    "En cas de défaillance : une came usée ouvre moins la soupape et le cylindre respire mal."
   ],
   "valves": [
    "Soupapes et ressorts",
    "Laissent entrer le mélange et sortir les gaz brûlés. Les ressorts les ferment et les maintiennent sur la came.",
    "En cas de défaillance : une soupape qui fuit perd la compression ; une soupape brûlée doit être remplacée."
   ],
   "timing": [
    "Courroie de distribution",
    "Synchronise les arbres à cames avec le vilebrequin selon un rapport de deux pour un.",
    "En cas de défaillance : les soupapes s'arrêtent alors que le piston continue de bouger, et sur beaucoup de moteurs, ils entrent en collision."
   ],
   "plug": [
    "Bougie",
    "Allume le mélange juste avant que le piston n'atteigne le point mort haut.",
    "En cas de défaillance : le cylindre a des ratés et le carburant imbrûlé part à l'échappement."
   ],
   "head": [
    "Culasse",
    "Ferme le cylindre par le haut et contient les conduits, les soupapes et la bougie.",
    "En cas de défaillance : une culasse voilée laisse fuir les gaz ou le liquide de refroidissement par le joint."
   ],
   "block": [
    "Bloc-cylindres",
    "Guide le piston. Le liquide de refroidissement circule dans la chemise bleue autour du cylindre.",
    "En cas de panne : sans liquide de refroidissement, le piston se dilate et raye la paroi."
   ],
   "crankcase": [
    "Carter",
    "Contient les paliers du vilebrequin et l'huile.",
    "En cas de panne : un manque d'huile détruit d'abord les paliers."
   ]
  },
  "tries": [
   [
    "Faites heurter la soupape contre le piston",
    "Augmentez la compression à 13 et déplacez l'erreur de calage de l'arbre à cames à −60°. Le jeu tombe à zéro, comme lors d'un saut de la courroie de distribution. Le moteur manque aussi de puissance."
   ],
   [
    "Échangez la course contre la vitesse",
    "Une course plus longue offre plus de couple à bas régime. À 7000 tr/min, le cylindre n'a pas le temps de se remplir, le frottement augmente et la puissance chute."
   ],
   [
    "Fermez le papillon des gaz",
    "Observez la chute du rendement. Le moteur dépense maintenant de l'énergie juste pour aspirer l'air à travers le papillon fermé, ce qui explique la consommation élevée des moteurs essence à faible charge."
   ],
   [
    "Provoquez le cliquetis",
    "Compression 13, plein gaz, bas régime. L'allumage est retardé de plus en plus pour protéger le moteur, mais avec de l'essence à 95 d'octane, cela ne suffit plus."
   ]
  ],
  "modelText": [
   "Le mouvement est exact : le piston, la bielle, les soupapes et les arbres à cames suivent la géométrie réelle d'un mécanisme bielle-manivelle et de poussoirs plats.",
   "La pression et la température sont calculées étape par étape selon l'angle de vilebrequin. L'air passe par le papillon et les soupapes ouvertes, la combustion du mélange prend du temps, une partie de la chaleur est transmise aux parois et le frottement consomme une partie du travail. Les formules sont connues : transfert thermique selon Woschni (1967), frottement selon Chen et Flynn (1965), cliquetis selon Douaud et Eyzat (1978) pour de l'essence à 95 d'octane.",
   "Nous avons vérifié par rapport à l'Opel C20NE : même alésage/course de 86 × 86 mm, compression de 9,2, puissance nominale de 170 N·m et 85 kW, soit 42,5 N·m et 21 kW par cylindre. Le modèle avec ces dimensions donne jusqu'à 39 N·m et 14 kW. Le couple est proche. À haute vitesse, le modèle est moins puissant car ses soupapes sont plus petites et il ne prend pas en compte les ondes d'air dans le conduit d'admission.",
   "L'enrichissement du mélange, les démarrages à froid et l'usure ne sont pas pris en compte. Les températures et la puissance sont approximatives. N'utilisez pas ces chiffres pour la conception ou la réparation d'un moteur."
  ]
 },
 "planetary": {
  "short": "Réducteur",
  "lines": [
   "Entrée",
   "Sortie"
  ],
  "turn": "Angle de l'arbre d'entrée",
  "name": "Train épicycloïdal",
  "title": "Fonctionnement d'un train épicycloïdal : modèle 3D interactif",
  "description": "Bloquez la couronne, le porte-satellites ou le planétaire pour voir un train d'engrenages ralentir ou tourner en sens inverse. Modifiez le nombre de dents et de satellites, puis lisez le couple et la charge dentaire.",
  "lead": "Les mêmes engrenages offrent trois rapports différents. Tout dépend de la pièce bloquée : les boîtes de vitesses automatiques, les perceuses sans fil et les éoliennes fonctionnent ainsi.",
  "strokes": [
   [
    "Couronne bloquée",
    "Entrée sur le planétaire, sortie sur le porte-satellites. Réduction maximale, rotation dans le même sens."
   ],
   [
    "Porte-satellites bloqué",
    "Entrée sur le planétaire, sortie sur la couronne. Les satellites tournent sur place et la couronne tourne en arrière : c'est la marche arrière."
   ],
   [
    "Planétaire bloqué",
    "Entrée sur la couronne, sortie sur le porte-satellites. Réduction légère, rotation dans le même sens."
   ]
  ],
  "groups": [
   [
    "Engrenages",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "porte-satellites",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "carter",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "dents",
  "dia": "diamètre primitif",
  "spin": "Rotation sur son axe",
  "force": "Force sur les dents",
  "k": {
   "zs": "Dents du planétaire",
   "n": "Satellites",
   "torque": "Couple d'entrée",
   "rpm": "Vitesse d'entrée"
  },
  "r": {
   "out": "Couple de sortie, N·m",
   "stress": "Pression sur la dent, MPa",
   "ratio": "Rapport de transmission",
   "rpmOut": "Vitesse de sortie, tr/min",
   "eff": "Rendement de l'engrènement, %",
   "loss": "Chaleur de frottement, W",
   "safety": "Coefficient de sécurité de la dent",
   "hold": "Résistance du taquet, N·m",
   "top": "Force sur le satellite le plus sollicité, N",
   "planet": "Vitesse du satellite, tr/min",
   "zp": "Dents du satellite",
   "gap": "Écart entre satellites, mm"
  },
  "shareH": "Flux de puissance",
  "energy": {
   "useful": "Vers la sortie",
   "sun": "Frottement au planétaire",
   "ring": "Frottement à la couronne"
  },
  "u": {
   "mm": "mm",
   "rpm": "tr/min",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "L'assemblage est impossible : la somme des dents du planétaire et de la couronne doit être divisible par le nombre de satellites. Les satellites rouges ne s'engrènent pas avec la couronne.",
   "touch": "L'assemblage est impossible : les satellites se touchent. Utilisez moins de satellites ou un planétaire plus grand.",
   "over": "Surcharge : la pression dépasse la limite pour l'acier trempé. Les dents vont subir un phénomène de piqûres.",
   "near": "Proche de la limite : réserve inférieure à 20 %."
  },
  "locked": "Les engrenages sont grippés et ne tournent pas.",
  "strokesH": "Trois engrenages en un",
  "ringT": "Dents de la couronne",
  "module": "Module de l'engrenage",
  "range": "Réduction",
  "parts": {
   "sun": [
    "Planétaire",
    "Situé au centre, il est en contact avec tous les satellites simultanément, la force est donc répartie entre eux.",
    "En cas de défaillance : ses dents sont plus sollicitées que les autres et subissent généralement les premières piqûres."
   ],
   "planets": [
    "Satellites",
    "Ils roulent entre le planétaire et la couronne. Chaque satellite tourne sur son axe et parcourt le planétaire avec le porte-satellites.",
    "En cas de défaillance : une dent cassée tombe dans l'engrènement suivant et bloque la boîte de vitesses."
   ],
   "ring": [
    "Couronne",
    "Ses dents sont à l'intérieur. Les satellites s'appuient dessus pour entraîner le porte-satellites.",
    "Si le bloqueur glisse : la couronne tourne librement et le couple de sortie est perdu."
   ],
   "carrier": [
    "Porte-satellites",
    "Maintient les axes des satellites à égale distance et transmet leur mouvement sur un seul arbre.",
    "En cas de défaillance : un axe tordu incline le satellite, et toute la charge repose sur le bord de la dent."
   ],
   "bearings": [
    "Roulements à aiguilles",
    "Chaque satellite tourne sur de fines aiguilles autour de son axe. Deux engrenages appuient simultanément sur le roulement.",
    "En cas de défaillance : sans huile, les rouleaux surchauffent, le satellite siffle et se grippe."
   ],
   "housing": [
    "Carter",
    "Maintient les arbres sur un même axe, contient l'huile et reçoit l'effort du dispositif de blocage.",
    "En cas de défaillance : si les boulons sont desserrés, tout le carter tourne sous l'effet du couple."
   ],
   "cover": [
    "Couvercle avant",
    "Ferme les engrenages et maintient le roulement de l'arbre d'entrée.",
    "En cas de défaillance : l'huile fuit par le joint usé."
   ],
   "lock": [
    "Dispositif de blocage",
    "Retient l'un des trois éléments. Dans une boîte automatique, ce sont les freins et les embrayages qui assurent cela.",
    "Sans lui : tout tourne dans le vide et la sortie ne transmet aucun effort."
   ]
  },
  "tries": [
   [
    "Réalisez l'impossible",
    "Prenez un planétaire de 26 dents et trois satellites. 26 + 84 = 110 n'est pas divisible par trois, les satellites ne rentrent pas dans la couronne."
   ],
   [
    "Engager la marche arrière",
    "Bloquez le porte-satellites. Les engrenages sont identiques, pourtant la sortie tourne en sens inverse, 3,5 fois plus lentement que l'entrée."
   ],
   [
    "Doublez les satellites",
    "Passer de trois à six satellites ne double pas la résistance : à cause des imprécisions, le satellite le plus chargé supporte 44 % de plus que la moyenne. Comparez avec trois satellites sur le même planétaire."
   ],
   [
    "Surchargez les dents",
    "Augmentez le couple d'entrée à 170 N·m. Le coefficient de sécurité descend en dessous de un. Un planétaire plus grand le rétablit, mais le rapport de réduction diminue."
   ]
  ],
  "modelText": [
   "Le mouvement et la géométrie sont exacts : les dents sont des développantes de cercle, module 1,5 mm, angle de pression 20°. Toutes les vitesses découlent du nombre de dents. Le contrôle de l'assemblage est également exact.",
   "Le frottement des dents utilise le facteur de perte d'Ohlendorf (1958) et la formule de frottement de Schlenk (1994). La pression sur la dent suit la loi de Hertz, et la limite de 1240 MPa est la valeur AGMA pour l'acier cémenté et trempé. La répartition inégale entre les satellites est de 1,10 pour trois, 1,25 pour quatre, 1,35 pour cinq et 1,44 pour six, selon l'IEC 61400-4.",
   "À titre de comparaison, Neugart indique un rendement de 97–98 % pour ses réducteurs planétaires à un étage. Ce modèle donne environ 99 % car il ne calcule que le frottement des dents. Les joints, les roulements et le brassage de l'huile absorbent le reste.",
   "La rupture de dent à la base, les chocs, l'usure et l'échauffement de l'huile ne sont pas pris en compte. N'utilisez pas ces chiffres pour concevoir un réducteur."
  ]
 },
 "pagesText": {
  "about": [
   "À propos de Mechanica",
   "Mechanica est une collection de mécanismes fonctionnant dans le navigateur. Chaque modèle est construit selon ses propres dimensions : si vous en modifiez une, la forme, le mouvement et les chiffres changent simultanément.",
   "Chaque modèle précise ce qu'il calcule avec exactitude et ce qu'il simplifie.",
   "Mechanica fait partie de Disserio."
  ],
  "privacy": [
   "Confidentialité",
   "Les modèles s'exécutent dans votre navigateur. Les réglages choisis et les expériences sauvegardées restent sur votre appareil et ne nous sont pas envoyés.",
   "Aucun compte n'est requis.",
   "Certaines pages de référence affichent des publicités de Google. Google peut utiliser des cookies pour les afficher, les mesurer et les adapter. Vous pouvez bloquer ou supprimer les cookies dans votre navigateur et désactiver la personnalisation sur adssettings.google.com."
  ],
  "terms": [
   "Conditions",
   "Les modèles sont destinés à l'apprentissage. Ne les utilisez pas pour concevoir, réparer ou certifier des machines.",
   "Vous pouvez créer des liens vers n'importe quelle page et présenter les modèles en classe."
  ],
  "contact": [
   "Contact",
   "Vous avez trouvé une erreur dans un mécanisme ou souhaitez suggérer le prochain ? Écrivez à info@soavtor.org."
  ]
 },
 "nf": [
  "Cette pièce est manquante",
  "Cette page n'existe pas à cette adresse. Il manque un piston dans ce moteur, il ne pourra donc pas démarrer non plus.",
  "Vers le laboratoire"
 ]
};
