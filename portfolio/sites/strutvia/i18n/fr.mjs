// French. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "build": "Construire",
  "kinds": "Ponts",
  "why": "Pourquoi ça casse",
  "how": "Sources",
  "about": "À propos",
  "privacy": "Confidentialité",
  "terms": "Conditions",
  "contact": "Contact",
  "home": "Accueil"
 },
 "u": {
  "t": "{n} t",
  "kg": "{n} kg",
  "m": "{n} m"
 },
 "home": {
  "title": "Strutvia : construisez un pont et voyez ce qui casse en premier",
  "description": "Dessinez des ponts, des tours et des toits, faites passer un camion ou un train et observez la force dans chaque élément. Dix défis et un mode libre.",
  "h": [
   "APPUYEZ",
   "JUSQU'À LA RUPTURE"
  ],
  "idle": "Appuyez et maintenez",
  "broke": "A cédé sous {n}",
  "press": "Appuyez sur le pont. Maintenez Entrée pour appuyer plus fort.",
  "lead": "Ce pont plie selon un calcul honnête. Construisez le vôtre et faites passer un train.",
  "go": "Construire un pont",
  "colH": "Le rouge est en compression. Le bleu est en traction.",
  "colT": "Une charge agit sur une partie droite de deux façons : elle la comprime ou l'étire. La couleur indique l'action, la luminosité indique la proximité de la limite.",
  "taskH": "Dix charges à soutenir",
  "more": "Mode libre",
  "moreT": "Votre propre portée et votre propre charge.",
  "kindsH": "Cinq façons de traverser une rivière",
  "whyH": "Pourquoi une longue tige casse plus vite"
 },
 "build": {
  "title": "Construire un pont : dix défis de structure avec calcul réel",
  "description": "Dessinez les éléments sur une grille, choisissez le bois, l'acier ou le câble et testez le pont avec un camion ou un train. La partie la plus faible est calculée.",
  "h": "Construire",
  "yard": "Zone de dessin. Les touches fléchées déplacent le point, Entrée commence et termine un élément.",
  "tasksL": "Défis",
  "matsL": "Matériau",
  "mats": {
   "wood": "Bois",
   "steel": "Tube acier",
   "heavy": "Tube épais",
   "cable": "Câble"
  },
  "upto": "jusqu'à {n} m",
  "deck": "Tablier",
  "cut": "Gomme",
  "undo": "Annuler",
  "clear": "Tout effacer",
  "test": "Tester",
  "stop": "Stop",
  "show": "Montrer la solution",
  "share": "Copier le lien",
  "kg": "Vos éléments",
  "drop": "Supprimer",
  "again": "Améliorer",
  "next": "Suivant",
  "start": "Reliez les points.",
  "long": "{m} : pas plus de {n} m.",
  "ground": "Un élément ne peut pas être placé ici.",
  "full": "Maximum 150 éléments.",
  "at": "Point {x}, {y}",
  "copied": "Lien copié.",
  "inBar": "Le lien est dans la barre d'adresse.",
  "noGl": "Ce navigateur ne supporte pas la 3D, la zone de dessin ne s'ouvrira pas.",
  "part": "Résiste à {c} en compression, {t} en traction.",
  "partCable": "Résiste à {t} en traction. Ne peut pas être compressé.",
  "ok": "Il tient",
  "okT": "L'élément le plus chargé a utilisé {p} de sa résistance. Vos éléments pèsent {kg}.",
  "best": "Très léger.",
  "lighter": "Une étoile de plus si moins de {kg}.",
  "helped": "Ceci partait d'une solution prête, donc aucune étoile n'est attribuée.",
  "stars": "{n} sur 3 étoiles",
  "fail": "Il est tombé",
  "why": {
   "loose": "Les nœuds pivotent comme des charnières et un élément oscille librement. Ajoutez des triangles.",
   "hole": "Il y a un trou dans la route.",
   "bent": "{m}, {n} m : trop de compression et flexion latérale à {f}. Raccourcissez ou épaississez l'élément.",
   "crushed": "{m}, {n} m : écrasé à {f}. Répartissez la charge sur plus de pièces.",
   "torn": "{m}, {n} m : arraché à {f}. Utilisez quelque chose de plus résistant ou créez un second chemin pour la charge."
  },
  "span": "Portée",
  "ride": "Charge",
  "rides": {
   "car": "Voiture, 1,4 t",
   "truck": "Camion, 20 t",
   "long": "Semi-remorque, 40 t",
   "train": "Train, 120 t"
  },
  "tasks": {
   "plank": [
    "Ruisseau",
    "Huit mètres et une petite voiture. Une seule pièce suffit si elle est bien placée."
   ],
   "river": [
    "Rivière",
    "Seize mètres, un camion de 20 tonnes. Les berges soutiennent la route par le bas."
   ],
   "air": [
    "Aucun support en dessous",
    "Les berges ne soutiennent qu'au niveau de la route. Construisez vers le haut."
   ],
   "arch": [
    "Gorge",
    "32 mètres et un semi-remorque de 40 tonnes. Les parois de la gorge peuvent servir d'appui."
   ],
   "mast": [
    "Mât et câbles",
    "48 mètres, un pilier au milieu. Un câble est léger mais ne peut que tirer."
   ],
   "wood": [
    "Uniquement du bois",
    "Pas d'acier ici. Le bois résiste bien à la compression."
   ],
   "crate": [
    "Grue",
    "Maintenez une caisse de 8 tonnes en porte-à-faux contre le mur."
   ],
   "tower": [
    "Château d'eau",
    "40 tonnes d'eau à 20 mètres de hauteur, avec le vent soufflant de la gauche."
   ],
   "roof": [
    "Neige sur le toit",
    "30 tonnes de neige sur une salle de 24 mètres de large. Laissez la salle vide."
   ],
   "train": [
    "Train",
    "48 mètres, 120 tonnes. Tout ce que vous avez appris."
   ],
   "free": [
    "Construction libre",
    "N'importe quelle portée, n'importe quelle charge, tous les matériaux."
   ]
  },
  "howH": "Comment jouer",
  "how": [
   "Glissez d'un point à un autre pour placer une pièce. La route est déjà en place.",
   "Appuyez sur une pièce pour voir sa capacité de charge. Choisissez un autre matériau pour la remplacer.",
   "Appuyez sur Test. La flexion est affichée jusqu'à 20 fois sa taille réelle.",
   "Des étoiles sont attribuées pour un poids faible : les ponts lourds tiennent, les ponts légers sont ingénieux."
  ],
  "fineH": "Calculs effectués",
  "fine": "Les forces dans chaque pièce à chaque position des roues, selon le poids des pièces et la charge, pour les articulations. Une pièce cède si elle est arrachée, écrasée ou flambée. Le vent (sauf pour la tour), les vibrations, la fatigue et les articulations ne sont pas pris en compte, et il n'y a pas de marge de sécurité. Ne pas utiliser pour une construction réelle."
 },
 "kinds": {
  "title": "Types de ponts et comportement à la charge",
  "description": "Treillis, arche, porte-à-faux, haubané et suspendu sous un même camion : quelles pièces sont en compression, lesquelles en traction, et quand chaque modèle cède.",
  "h": "Cinq ponts, un camion",
  "lead": "Déplacez le camion. Puis augmentez sa charge.",
  "mass": "Poids du camion",
  "broke": "Cédé à {t}",
  "view": "Pont avec un camion",
  "rec": "Portée maximale",
  "fine": "Chaque modèle mesure 48 mètres et est composé de pièces similaires ; comparez leur fonctionnement plutôt que le poids de rupture.",
  "items": {
   "truss": [
    "Treillis",
    "Un réseau de triangles. Le cordage supérieur est en compression, le inférieur en traction, et les diagonales transmettent la charge aux berges.",
    "Ikitsuki, Japon : 400 m, la plus longue treillis continue"
   ],
   "arch": [
    "Arche",
    "Presque chaque partie est en compression. L'arche s'appuie sur les berges et tend à les écarter, elle nécessite donc un sol solide.",
    "Tian'e Longtan, Chine : 600 m"
   ],
   "cantilever": [
    "Cantilever",
    "Deux bras s'équilibrent sur des piles et soutiennent un pont court entre eux. Regardez la route au-dessus des piles : elle est en traction.",
    "Québec, Canada : 549 m"
   ],
   "stayed": [
    "Haubané",
    "Des câbles droits suspendent la route à un pylône. Les câbles tirent, le pylône est poussé.",
    "Changtai, Chine : 1 176 m"
   ],
   "suspension": [
    "Suspendu",
    "La charge remonte par les suspentes jusqu'au câble principal, et le câble tire sur les ancrages dans le sol. Un treillis sous la route l'empêche de balancer.",
    "1915 Çanakkale, Turquie : 2 023 m"
   ]
  }
 },
 "why": {
  "title": "Pourquoi une colonne longue flambe : calculateur de compression et de traction",
  "description": "Prenez un tube, une poutre ou un câble, changez sa longueur et poussez ou tirez. Voyez quand il rompt, s'écrase ou fléchit sur le côté, grâce à la formule d'Euler.",
  "h": "Pourquoi les choses cassent",
  "lead": "Prenez une pièce. Tirez, puis poussez. Puis allongez-la et poussez à nouveau.",
  "length": "Longueur",
  "force": "Force",
  "push": "pousser",
  "pull": "tirer",
  "ft": "Rompt à",
  "fc": "Cède sous une poussée de",
  "none": "aucune",
  "rest": "Au repos",
  "pulls": "Tiré avec {f}",
  "pushes": "Poussé avec {f}",
  "torn": "Rompu",
  "crushed": "Écrasé",
  "bent": "Fléchi sur le côté",
  "slack": "Le câble se détend simplement",
  "bendH": "Deux fois plus long, quatre fois plus faible",
  "bend": "La traction n'a qu'une façon de gagner : rompre le matériau. La longueur n'importe pas. La compression en a une seconde : une pièce longue fléchit sur le côté bien avant que le matériau ne cède. La limite chute avec le carré de la longueur. Leonhard Euler a dérivé cela au XVIIIe siècle.",
  "triH": "Poussez le carré",
  "tri": "Un carré de quatre bâtons sur charnières se replie, même si aucun bâton n'est cassé. Un triangle ne peut pas se replier tant qu'un de ses côtés ne change pas de longueur. C'est pourquoi les treillis sont faits de triangles.",
  "sq": "Carré",
  "tr": "Triangle",
  "shove": "Pousser",
  "draw": "Pièce entre deux mors"
 },
 "how": {
  "title": "Sources et méthode",
  "description": "Comment Strutvia calcule les ponts, quelles valeurs de matériaux il utilise et d'où proviennent les faits.",
  "h": "Sources et méthode",
  "secs": [
   [
    "Forces",
    [
     "Méthode des déplacements pour un portique plan à articulations. Un pont possède deux portiques égaux, chacun prenant la moitié de la charge.",
     "Les câbles qui subiraient une compression se détendent et le calcul est recommencé sans eux.",
     "La charge traverse le pont par pas de un demi-mètre."
    ]
   ],
   [
    "Résistance",
    [
     "Acier S235 : limite élastique à 235 MPa. Tubes 114 × 5 mm et 219 × 10 mm. Bois C24, 200 × 200 mm : 14 MPa en traction, 21 MPa en compression. Câble : 1 000 MPa.",
     "Flambage par la formule d'Euler pour appuis articulés. Sans coefficient de sécurité."
    ]
   ],
   [
    "Étoiles",
    [
     "Trois étoiles sont attribuées pour un poids allant jusqu'à 1,4 fois le poids d'une solution légère trouvée par recherche informatique. Il se peut qu'une solution plus légère existe."
    ]
   ],
   [
    "Images",
    [
     "La flexion est représentée en gros plan. La chute après la rupture est une animation simplifiée, pas un calcul."
    ]
   ]
  ],
  "src": "Faits sur les ponts"
 },
 "pages": {
  "about": [
   "À propos de Strutvia",
   [
    "Strutvia vous permet de construire des ponts et de voir quelle partie cède en premier.",
    "Un montant est une pièce soumise à la compression. Via signifie route en latin.",
    "Le site fait partie de Disserio."
   ]
  ],
  "privacy": [
   "Confidentialité",
   [
    "Il n'y a pas de compte. Vos dessins sont stockés uniquement dans votre navigateur.",
    "Un lien copié contient le dessin lui-même ; toute personne possédant le lien peut l'ouvrir.",
    "L'hébergeur Cloudflare voit les données techniques classiques d'une visite, comme l'adresse IP."
   ]
  ],
  "terms": [
   "Conditions",
   [
    "Le site est gratuit et conçu pour l'apprentissage.",
    "Ne l'utilisez pas pour concevoir ou vérifier de réelles structures. Pour cela, vous avez besoin d'un ingénieur agréé."
   ]
  ],
  "contact": [
   "Contact",
   [
    "Écrivez à support@disserio.com. L'anglais et le russe conviennent."
   ]
  ]
 },
 "ui": {
  "menu": "Menu",
  "skip": "Aller au contenu",
  "lang": "Langue",
  "nf": "Cette page n'existe pas",
  "nfT": "La route s'arrête ici.",
  "back": "Retour au pont",
  "foot": "Pour l'apprentissage. Pas pour la construction réelle."
 }
};
