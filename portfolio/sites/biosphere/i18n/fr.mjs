// French. Machine translation checked by rules; made by tools/biosphere/translate.mjs.
export default {
 "nav": {
  "home": "Simulateur",
  "ecosystem": "Écosystème",
  "science": "Science",
  "results": "Résultats",
  "about": "À propos",
  "privacy": "Confidentialité",
  "contact": "Contact",
  "lang": "Langue",
  "menu": "Menu",
  "skip": "Aller au contenu",
  "moto": "Préserver l'équilibre de la nature",
  "foot": "BioSphere est un modèle gratuit de forêt de kelp, basé sur des recherches publiées. Les images sous-marines sont générées par IA ; les chiffres proviennent du modèle."
 },
 "home": {
  "title": "Simulateur de forêt de kelp : que se passe-t-il sans loutres de mer ?",
  "description": "Retirez les loutres de mer et observez la forêt de kelp changer année après année. Un modèle interactif gratuit des loutres, des oursins et du kelp basé sur des recherches publiées.",
  "chip": "Écosystème marin",
  "h1": "La forêt repose",
  "h2": "sur les loutres de mer",
  "lead": "Les loutres de mer mangent les oursins, et les oursins mangent le kelp. Que devient la forêt sous-marine si son protecteur disparaît ?",
  "whyH": "Pourquoi est-ce important ?",
  "why": "Les loutres contrôlent la population d'oursins. Sans elles, la forêt peut se transformer en roche nue et ne revient pas d'elle-même.",
  "more": "En savoir plus",
  "down": "Défiler vers le bas",
  "tryH": "Trois expériences pour commencer",
  "tryT": "Chacune s'ouvre dans le simulateur ci-dessus et se lance immédiatement.",
  "tries": [
   [
    "Retirer les loutres",
    "La forêt tient des années pendant que les oursins se multiplient. Puis elle disparaît en quelques mois."
   ],
   [
    "Réintroduire une seule loutre",
    "Une loutre par km² de roche nue. Voyez combien d'années la forêt met pour revenir."
   ],
   [
    "Récolter les oursins à la main",
    "Les humains font le travail des loutres. La forêt revient, mais que se passe-t-il s'ils s'arrêtent ?"
   ]
  ],
  "run": "Lancer",
  "howH": "Comment lire la scène",
  "how": [
   "Une loutre dans l'eau représente une loutre par km² de mer.",
   "Un oursin sur les rochers représente 40 g d'oursins par m², jusqu'à 28 oursins à l'écran.",
   "Les plantes se raréfient quand la part de la forêt diminue. Quand la forêt est perdue, la roche nue apparaît."
  ],
  "numsH": "Deux chiffres qui décident de tout",
  "nums": [
   [
    "700 g/m²",
    "À environ cette masse d'oursins, la forêt est perdue."
   ],
   [
    "70 g/m²",
    "La forêt ne revient que sous ce seuil. C'est dix fois moins."
   ]
  ]
 },
 "ui": {
  "play": "Lancer la simulation",
  "pause": "Pause",
  "settings": "Paramètres",
  "now": "État actuel",
  "otters": "Loutres",
  "urchins": "Oursins",
  "kelp": "Kelp",
  "perKm": "par km²",
  "perM": "g par m²",
  "ofFull": "d'une forêt complète",
  "control": "Contrôler le modèle",
  "gone": "Retirer les loutres",
  "ret": "Réintroduire les loutres",
  "add": "Ajouter des oursins",
  "change": "Modifier le kelp",
  "year": "Année",
  "from": "Recommencer",
  "ahead": "Avancer",
  "years": "ans",
  "chart": "Loutres, oursins et kelp au fil des ans",
  "scale": "Échelle du graphique : 100 correspond à {o} loutre par km², {u} g d'oursins par m², et une forêt complète.",
  "next": "Lignes pointillées : l'évolution si rien ne change.",
  "lost": "la forêt disparaît",
  "back": "la forêt revient",
  "save": "Enregistrer le résultat",
  "saved": "Enregistré dans « Résultats »",
  "csv": "Télécharger le tableau",
  "share": "Copier le lien",
  "copied": "Lien copié",
  "close": "Fermer",
  "scene": "Forêt de kelp : les loutres de mer, les oursins et le kelp suivent le modèle",
  "set": {
   "ret": "Nombre de loutres de mer à réintroduire",
   "orca": "Les orques mangent les loutres de mer, part annuelle",
   "hunt": "Les humains chassent les loutres de mer, part annuelle",
   "cull": "Les humains récoltent les oursins, part annuelle",
   "kelp": "Quantité de kelp actuelle",
   "speed": "Vitesse, années par seconde",
   "add": "Nombre d'oursins à ajouter"
  },
  "ev": {
   "gone": "loutres de mer retirées",
   "ret": "loutres de mer réintroduites",
   "add": "oursins ajoutés",
   "kelp": "kelp modifié",
   "orca": "orques",
   "hunt": "chasse",
   "cull": "récolte d'oursins"
  },
  "st": {
   "forest": "Forêt",
   "change": "En mutation",
   "barren": "Roche nue"
  },
  "say": {
   "calm": [
    "La forêt repose sur les loutres de mer",
    "Il y a assez de loutres de mer, donc les oursins restent peu nombreux : {u} g par m². Retirez les loutres de mer pour voir ce qu'il se passe."
   ],
   "alone": [
    "Pas de loutres de mer. La forêt tient bon",
    "Rien ne freine les oursins. Il y a {u} g par m² maintenant ; la forêt ne survivra pas à 700."
   ],
   "fewer": [
    "Les loutres de mer disparaissent",
    "Il reste {o} loutres de mer par km². Oursins : {u} g par m²."
   ],
   "many": [
    "La forêt tient, mais les oursins sont nombreux",
    "Il y a {u} g par m² maintenant. La forêt est perdue vers 700."
   ],
   "dying": [
    "La forêt meurt",
    "Oursins : {u} g par m². Cette phase est rapide, environ six mois."
   ],
   "growing": [
    "La forêt revient",
    "Peu d'oursins subsistent : {u} g par m². Le jeune kelp a le temps de pousser."
   ],
   "bare": [
    "Les oursins ont mangé la forêt",
    "Ils sont affamés mais vivants : {u} g par m². La forêt ne reviendra pas seule."
   ],
   "way": [
    "Le chemin du retour est long",
    "La forêt a été perdue vers 700 g d'oursins par m² et ne revient que sous les 70. Il y a actuellement {u}."
   ]
  }
 },
 "eco": {
  "title": "Loutres de mer, oursins et kelp : le fonctionnement de la forêt de kelp",
  "description": "Qui mange qui dans une forêt de kelp, pourquoi les loutres de mer la protègent et pourquoi une forêt perdue ne revient pas d'elle-même.",
  "h": "Une forêt avec trois acteurs",
  "lead": "Au large de l'Alaska, le destin de la forêt sous-marine dépend d'une chaîne de trois maillons. Retirez le premier, et le dernier s'effondre.",
  "who": [
   [
    "Loutre de mer",
    "Elle n'a pas de graisse épaisse, elle se réchauffe donc en mangeant beaucoup : environ un quart de son poids par jour. Là où les loutres sont nombreuses, les oursins restent rares."
   ],
   [
    "Oursin",
    "Il mange le kelp. Quand personne ne chasse les oursins, ils se multiplient et dévorent les plantes vivantes. Sans nourriture, ils s'affaiblissent et meurent de faim, mais peuvent survivre sur la roche nue pendant des années."
   ],
   [
    "Kelp",
    "De grandes algues brunes qui forment une véritable forêt : offrant ombre, abri et nourriture aux poissons. Le kelp pousse vite, mais les jeunes plants ont besoin d'un espace sans oursins."
   ]
  ],
  "orcaH": "Ce qui s'est passé dans les îles Aléoutiennes",
  "orca": "Dans les années 1990, le nombre de loutres de mer y a chuté d'environ un quart chaque année. Les chercheurs ont lié cela aux orques, qui ont commencé à manger les loutres. Les oursins se sont multipliés et les forêts autour des îles ont laissé place à la roche nue.",
  "twoH": "Deux états stables",
  "two": [
   "La forêt de kelp et la roche nue sont toutes deux stables : chacune s'auto-entretient. C'est pourquoi le changement est soudain et le retour en arrière est long.",
   "Une forêt est perdue lorsqu'il y a environ 700 g d'oursins par m². Mais pour la faire revenir, il ne suffit pas de redescendre à 699. La masse d'oursins doit tomber sous les 70 g environ, soit dix fois moins.",
   "Ainsi, protéger une forêt vivante est bien plus facile que d'en restaurer une disparue."
  ],
  "factsH": "Chiffres",
  "facts": [
   [
    "Loutres de mer en équilibre avec leur nourriture",
    "4,2 par km²"
   ],
   [
    "Nourriture d'une loutre par jour",
    "20–33 % du poids corporel"
   ],
   [
    "Perte d'une forêt",
    "environ 6 mois"
   ],
   [
    "Retour d'une forêt",
    "environ 18 mois après la raréfaction des oursins"
   ]
  ],
  "askH": "Questions",
  "ask": [
   [
    "La forêt peut-elle revenir sans les loutres ?",
    "Oui, si un autre élément élimine les oursins, par exemple des humains qui les récoltent. Dans le modèle, la forêt revient, mais elle ne survit que tant que la récolte continue."
   ],
   [
    "Pourquoi ne pas simplement réintroduire quelques loutres ?",
    "C'est possible, mais cela prend plus de temps. Dans le modèle, une loutre par km² a besoin d'environ {few} ans pour rétablir la forêt, et une population complète d'environ {back}."
   ],
   [
    "Est-ce vrai pour toutes les mers ?",
    "Non. Les seuils ont été recueillis sur de nombreux littoraux, et les chiffres des loutres proviennent d'Alaska. D'autres endroits ont d'autres prédateurs d'oursins."
   ]
  ],
  "open": "Ouvrir le simulateur"
 },
 "sci": {
  "title": "Fonctionnement du modèle de forêt de kelp : équations, sources, limites",
  "description": "Équations, chaque constante avec sa source, une comparaison avec des données publiées et une liste honnête de ce que le modèle ne peut pas faire.",
  "h": "Sur quoi reposent les chiffres",
  "lead": "Le modèle utilise trois équations. Chaque constante est marquée : publiée, dérivée, ajustée ou supposée par nous.",
  "eqH": "Équations",
  "eq": [
   "Loutres de mer : leur nombre augmente jusqu'à la limite fixée par la nourriture et diminue à cause des orques et de la chasse.",
   "Oursins : les jeunes s'installent et les adultes prennent du poids tant qu'il y a du kelp ; les loutres et les humains les éliminent.",
   "Kelp : il croît vers une forêt complète et est mangé par les oursins ; quelques spores arrivent toujours."
  ],
  "step": "Le calcul s'effectue dans votre navigateur avec un pas de demi-jour.",
  "constH": "Constantes",
  "col": [
   "Constante",
   "Valeur",
   "Statut"
  ],
  "status": {
   "source": "publiée",
   "derived": "dérivée",
   "fitted": "ajustée",
   "assumed": "supposée par nous"
  },
  "consts": {
   "collapse": "Seuil d'oursins entraînant la perte de la forêt, g/m²",
   "recover": "Oursins sous le seuil de retour, g/m²",
   "otterK": "Loutres de mer à l'équilibre, par km²",
   "otterR": "Croissance de la population de loutres de mer, part par an",
   "orca": "Déclin des années 1990, part par an",
   "h": "Demi-saturation du pâturage",
   "kelpR": "Taux de croissance du kelp, par an",
   "supply": "Arrivée des jeunes oursins, g/m² par an",
   "urchinG": "Croissance de la masse des oursins, part par an",
   "urchinMax": "Limite de la masse des oursins, g/m²",
   "starved": "Croissance sans nourriture, part",
   "urchinCalm": "Oursins maintenus par les loutres de mer, g/m²",
   "mass": "Poids d'une loutre de mer, kg",
   "ration": "Nourriture quotidienne, part du poids corporel",
   "diet": "Part des oursins dans le régime à l'équilibre",
   "spores": "Arrivée des spores, part par an"
  },
  "checkH": "Comparaison avec les données publiées",
  "checkCol": [
   "Élément comparé",
   "Publié",
   "Modèle",
   "Note"
  ],
  "checks": [
   [
    "Perte de la forêt, mois",
    "le modèle a été ajusté sur cette valeur"
   ],
   [
    "Retour de la forêt, mois",
    "le modèle a été ajusté sur cette valeur"
   ],
   [
    "De quelques oursins à un surpâturage, des années",
    "le modèle a été ajusté sur cette valeur"
   ],
   [
    "Loutres de mer restantes après dix ans de déclin, %",
    "vérification indépendante : elle concorde"
   ],
   [
    "Perte de la forêt à Adak, années",
    "vérification indépendante : elle ne concorde pas"
   ]
  ],
  "adak": "La forêt de l'île d'Adak a disparu environ sept ans après le début du déclin. Dans le modèle, cela prend plus de temps. Nous montrons cet écart au lieu de le cacher : l'île réelle présentait des conditions locales que le modèle ne connaît pas.",
  "limH": "Ce que le modèle ne peut pas faire",
  "lim": [
   "Il ne s'agit pas d'une prévision pour une baie spécifique. Les tempêtes, l'eau chaude, les poissons et d'autres prédateurs ne sont pas pris en compte.",
   "Les seuils sont des moyennes calculées sur de nombreux littoraux et espèces d'oursins.",
   "Une partie des sources a été lue sous forme de résumé, et non dans le texte intégral. Elles sont indiquées dans la liste."
  ],
  "srcH": "Sources",
  "read": {
   "text": "lu intégralement",
   "summary": "lu dans le résumé"
  }
 },
 "res": {
  "title": "Résultats : cinq expériences avec une forêt de kelp",
  "description": "Cinq expériences prêtes, calculées par le modèle : sans loutres, avec des orques, loutres de retour, oursins ramassés. Comparez-les à vos résultats.",
  "h": "Ce que montrent les expériences",
  "lead": "Cinq calculs prêts du même modèle, de {n} ans chacun. Ouvrez-en un dans le simulateur et modifiez-le.",
  "names": {
   "gone": "Les loutres de mer disparaissent aussitôt",
   "orca": "Les orques mangent un quart des loutres de mer par an",
   "back": "Toutes les loutres de mer retournent sur la roche nue",
   "few": "Une loutre de mer par km² retourne sur la roche nue",
   "cull": "Les gens récoltent les oursins, il n'y a plus de loutres de mer"
  },
  "lost": "La forêt disparaît après {y} ans",
  "back": "La forêt revient après {y} ans",
  "end": "À la fin : {o} loutres de mer par km², {u} g d'oursins par m², {k}% de kelp",
  "open": "Ouvrir le simulateur",
  "mineH": "Mes résultats",
  "none": "Rien n'est encore enregistré. Lancez la simulation et appuyez sur « Enregistrer le résultat ».",
  "keep": "Les résultats enregistrés restent uniquement dans ce navigateur.",
  "del": "Supprimer",
  "csv": "Télécharger le tableau",
  "year": "Année {y}",
  "sumH": "Les conséquences",
  "sum": [
   "La perte arrive tard et vite : des années de silence, puis quelques mois.",
   "Le retour dépend du nombre de loutres de mer qui reviennent.",
   "La collecte d'oursins ne fonctionne que tant qu'elle se poursuit."
  ]
 },
 "pages": {
  "about": [
   "À propos de BioSphere",
   "BioSphere montre comment une seule espèce maintient tout un écosystème. Vous modifiez la mer, et le modèle calcule les conséquences.",
   "Le modèle est basé sur des recherches publiées. Chaque constante possède une source ou une mention indiquant qu'elle a été estimée.",
   "Les images sous-marines sont générées par IA et servent d'illustrations. Le nombre de loutres de mer, d'oursins et de plantes suit le calcul.",
   "Le site est gratuit et ne nécessite aucun compte. Il fait partie du projet Disserio."
  ],
  "privacy": [
   "Confidentialité",
   "Le site ne propose pas de comptes et ne demande ni votre nom ni votre e-mail.",
   "Le calcul s'effectue dans votre navigateur. Les résultats enregistrés et la langue choisie sont conservés uniquement sur votre appareil ; vous pouvez les supprimer dans les paramètres du navigateur.",
   "Cloudflare diffuse les pages et voit des données techniques comme l'adresse IP. Il aide à choisir la langue selon le pays."
  ],
  "contact": [
   "Contact",
   "Vous avez trouvé une erreur dans les chiffres ou la traduction ? Écrivez-nous, nous vérifierons et corrigerons.",
   "E-mail : info@soavtor.org"
  ]
 },
 "nf": [
  "Cette page a été emportée par le courant",
  "Cette page n'existe pas. La forêt est toujours en place.",
  "Vers le simulateur"
 ]
};
