// Translation made by tools/translate.mjs, completed and read by Claude.
export default {
 "nav": {
  "build": "Atelier",
  "tasks": "Défis",
  "kinds": "Types de ponts",
  "why": "Comment ça marche",
  "projects": "Mes projets",
  "help": "Aide"
 },
 "home": {
  "h": "Construisez un pont. Voyez s’il tient.",
  "lead": "Reliez les points, choisissez le matériau et faites passer un camion. Le site calcule la force dans chaque pièce et montre laquelle cède la première.",
  "go": "Commencer",
  "see": "Voir les tâches",
  "demo": "Déplacez le curseur pour charger le pont",
  "holds": "Tient",
  "falls": "Cassé",
  "stepsH": "Comment ça marche",
  "steps": [
   [
    "Choisissez une tâche",
    "Un ruisseau, une gorge, une grue ou un train. Le premier prend une minute."
   ],
   [
    "Reliez les points",
    "Glissez de point en point. Les triangles rigidifient la structure."
   ],
   [
    "Lancer le test",
    "La charge traverse le pont et vous voyez la force dans chaque élément."
   ]
  ],
  "tasksH": "Dix tâches, d'un ruisseau à un train",
  "learnH": "Ce que vous allez apprendre",
  "learn": [
   [
    "Triangles",
    "Un carré se plie sur ses articulations, pas un triangle."
   ],
   [
    "Chemin de la charge",
    "Chaque tonne doit atteindre les berges. Vous verrez comment."
   ],
   [
    "Compression",
    "Les éléments comprimés ont tendance à fléchir latéralement, ils sont donc courts et épais."
   ],
   [
    "Traction",
    "Les éléments tendus peuvent être longs et fins. Un câble ne sert qu'à cela."
   ],
   [
    "Flambement",
    "Deux fois plus long signifie quatre fois moins résistant à la compression."
   ]
  ],
  "faqH": "Questions et réponses",
  "faq": [
   [
    "Dois-je m'inscrire ?",
    "Non. Ouvrez l'atelier et construisez. Vos dessins restent dans votre navigateur."
   ],
   [
    "Le calcul est-il réel ?",
    "Oui, pour un cadre plat avec des nœuds articulés : c'est la méthode apprise en premier par les ingénieurs. Le vent, les vibrations, la fatigue du métal et les nœuds eux-mêmes ne sont pas pris en compte."
   ],
   [
    "Puis-je concevoir un vrai pont avec cet outil ?",
    "Non. C'est un outil d'apprentissage sans marges de sécurité. Les structures réelles sont conçues par des ingénieurs agréés."
   ],
   [
    "À quoi servent les étoiles ?",
    "Pour son faible poids par rapport à une solution légère trouvée par ordinateur. Ce n'est peut-être pas la plus légère possible."
   ],
   [
    "Est-ce que cela fonctionne sur téléphone ?",
    "Oui. Dessinez avec un doigt, déplacez et zoomez avec deux."
   ]
  ]
 },
 "ed": {
  "task": "Tâche {n} sur {m}",
  "parts": "Éléments",
  "actions": "Actions",
  "select": "Sélectionner",
  "redo": "Rétablir",
  "zin": "Zoom avant",
  "zout": "Zoom arrière",
  "fit": "Tout afficher",
  "full": "Plein écran",
  "outline": "Contour de la solution",
  "grid": "Pas de la grille",
  "pier": "Pile",
  "pierT": "Repose sur le lit de la rivière. Cliquez sur un point sous la route.",
  "pierMax": "Maximum 6 piles.",
  "params": "Propriétés",
  "length": "Longueur",
  "perM": "Poids au mètre",
  "maxLen": "Élément le plus long",
  "push": "Compression",
  "pull": "Traction",
  "never": "impossible",
  "price": "Prix au mètre",
  "cost": "Coût",
  "budget": "Budget",
  "mass": "Poids",
  "replace": "Changer le matériau",
  "pick": "Cliquez sur un élément pour voir sa force et sa longueur.",
  "used": "Utilisé",
  "force": "Force",
  "check": "Test du pont",
  "wait": "Pas encore testé",
  "going": "Test en cours",
  "passed": "Réussi",
  "failed": "Échoué",
  "peak": "Élément le plus chargé",
  "sag": "Flèche",
  "run": "Lancer le test",
  "stop": "Retour au dessin",
  "over": "Le budget est dépassé de {n}, donc pas plus d'une étoile.",
  "ref": "Les étoiles comparent le poids à une solution légère que nous avons trouvée.",
  "saved": "Enregistré",
  "noSave": "Ce navigateur ne permet pas d'enregistrer. Téléchargez le fichier.",
  "clearAsk": "Supprimer tous les éléments ? Vous pouvez annuler.",
  "yes": "Oui, supprimer",
  "no": "Annuler",
  "close": "Fermer",
  "more": "Plus",
  "diffL": "Difficulté",
  "diff": [
   "Facile",
   "Moyen",
   "Difficile",
   "Très difficile",
   "Expert"
  ],
  "done": "Terminé",
  "prev": "Tâches précédentes",
  "next": "Tâches suivantes",
  "hint": "Indice",
  "hintN": "Indice {n} sur 3",
  "ghost": "Le contour d'une solution viable est sur la zone. Dessinez par-dessus.",
  "another": "Indice suivant",
  "tip": "Reliez les nœuds en triangles : cela rigidifie la structure.",
  "pause": "Pause",
  "play": "Continuer",
  "toBad": "Jusqu'à la rupture",
  "again": "Revoir",
  "graph": "Charge sur l'élément le plus sollicité durant le test",
  "place": "Position au test",
  "empty": "Rien ne soutient encore la route. Dessinez au moins un élément.",
  "floating": "Certains éléments ne sont reliés ni aux rives ni à la route. Connectez-les au reste.",
  "swing": "Le nœud marqué oscille librement. Formez un triangle autour de lui.",
  "fix": {
   "bent": "Astuce : divisez l'élément par un nœud au milieu ou choisissez-en un plus épais.",
   "crushed": "Conseil : ajoutez un second chemin de charge à côté de cet élément.",
   "torn": "Conseil : choisissez un matériau plus résistant ou ajoutez un élément à proximité."
  },
  "units": "Unités",
  "metric": "Mètres, tonnes",
  "imperial": "Pieds, livres",
  "projH": "Mes projets",
  "projT": "Les projets sont conservés dans ce navigateur. Pour les transférer sur un autre appareil, téléchargez le fichier.",
  "projNew": "Enregistrer le dessin actuel",
  "projName": "Nom du projet",
  "projNone": "Aucun projet pour le moment.",
  "open": "Ouvrir",
  "rename": "Renommer",
  "copy": "Dupliquer",
  "del": "Supprimer",
  "undoDel": "Récupérer",
  "file": "Télécharger le fichier",
  "load": "Ouvrir un fichier",
  "bad": "Ce fichier n'est pas un dessin Strutvia.",
  "png": "Enregistrer comme image",
  "print": "Imprimer",
  "parts2": "Éléments : {n}",
  "helpH": "Aide",
  "keys": [
   [
    "Glissez d'un point à un autre",
    "pour tracer un élément"
   ],
   [
    "Cliquez sur un élément",
    "pour le voir et le modifier"
   ],
   [
    "Deux doigts ou molette de la souris",
    "pour déplacer et zoomer"
   ],
   [
    "Flèches et Entrée",
    "pour dessiner au clavier"
   ],
   [
    "Ctrl Z, Ctrl Y",
    "annuler, rétablir"
   ],
   [
    "Delete",
    "supprimer l'élément"
   ],
   [
    "T",
    "lancer le test"
   ],
   [
    "H",
    "indice"
   ]
  ],
  "tourAgain": "Revoir la leçon",
  "skip": "Passer",
  "tour": [
   "Choisissez vos matériaux. Le bois suffit pour le premier pont.",
   "Cliquez sur le point de la rive, sous la route.",
   "Glissez jusqu'au milieu de la route et relâchez. L'élément est en place.",
   "Lancez maintenant le test et regardez la voiture traverser."
  ],
  "list": "Liste de toutes les pièces",
  "from": "De",
  "to": "À"
 },
 "tasks": {
  "plank": [
   "Un montant transfère le poids du milieu de la route vers la rive.",
   "La route s'affaisse au milieu. Il faut la soutenir par le bas.",
   "Placez une poutre du point bas d'une rive vers le milieu."
  ],
  "river": [
   "Une route plus longue nécessite un appui sous chaque nœud.",
   "Les trois nœuds centraux de la route ont tous besoin de soutien.",
   "Des montants depuis les deux rives soutiennent les nœuds extérieurs. Suspendez le centre entre eux avec un petit triangle."
  ],
  "air": [
   "Une poutre en treillis s'élève au-dessus de la route quand rien ne peut la soutenir par le bas.",
   "Construisez une rangée de triangles au-dessus de la route.",
   "Rendez la poutre en treillis plus haute au milieu : c'est là que la force est la plus grande."
  ],
  "arch": [
   "Une arche transforme la charge en pression sur les rives.",
   "Partez des points les plus bas des murs et montez vers le milieu.",
   "Reliez l'arche à la route avec de courts poteaux et ajoutez des diagonales."
  ],
  "mast": [
   "Les câbles soutiennent une longue route depuis un seul mât.",
   "Placez un mât sur l'appui central et rendez-le haut.",
   "Installez les câbles du sommet aux nœuds de la route et ancrez-la sur les deux rives."
  ],
  "wood": [
   "Le bois aime la compression et n'aime pas la traction.",
   "Utilisez des éléments courts et une arche : presque tout y est en compression.",
   "Évitez la compression pour les éléments longs, sinon ils flamberont."
  ],
  "crate": [
   "Une console tire en haut et pousse en bas.",
   "Suspendez la caisse avec un câble depuis le point le plus haut du mur.",
   "Sous le câble, placez un étai contre le mur et divisez-le en triangles."
  ],
  "tower": [
   "Le vent charge un pied et tente de soulever l'autre.",
   "Quatre niveaux de croix sont plus rigides que deux hauts poteaux.",
   "Épaississez les pieds à la base, là où la compression est la plus forte."
  ],
  "roof": [
   "Une ferme de toit laisse la salle vide.",
   "Tous les éléments doivent rester au-dessus de la salle. Construisez un treillis entre les murs.",
   "Le haut est comprimé et le bas est tendu : épaississez le haut."
  ],
  "train": [
   "Un train charge tout le pont à la fois.",
   "Utilisez des murs profonds : une arche partant des points les plus bas supportera l'essentiel.",
   "Placez un poteau à chaque nœud de la route et renforcez chaque travée par une diagonale."
  ],
  "free": [
   "Votre portée, votre charge, vos règles.",
   "Commencez par une charge légère et augmentez-la quand le pont résiste.",
   "Ajoutez des piles là où la portée est trop longue."
  ]
 }
};
