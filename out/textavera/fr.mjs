// French. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "check": "Vérifier",
  "refs": "Bibliographie",
  "style": "Clarté du texte",
  "compare": "Comparer des versions",
  "langs": "Langues",
  "method": "Fonctionnement",
  "about": "À propos",
  "privacy": "Confidentialité",
  "terms": "Conditions",
  "contact": "Contact"
 },
 "ui": {
  "skip": "Aller au contenu",
  "menu": "Menu",
  "lang": "Langue",
  "nf": "Page introuvable",
  "nfT": "L'adresse contient peut-être une faute de frappe.",
  "back": "Retourner à la vérification",
  "foot": "La simple détection de correspondances ne prouve pas le plagiat. La décision revient à l'humain.",
  "close": "Fermer",
  "theme": "Thème clair ou sombre"
 },
 "home": {
  "title": "Vérificateur de similitudes avec sources et citations",
  "description": "Téléchargez un fichier Word ou PDF : Textavera affiche les passages correspondants avec leurs sources, vérifie votre liste de références et vous aide à corriger votre travail. Le fichier reste chez vous.",
  "h": "Vérifiez vos sources et citations avant de soumettre votre travail",
  "lead": "Téléchargez votre travail et voyez quelles phrases ont déjà été écrites, d'où elles viennent et quoi en faire. Le fichier ne quitte jamais votre appareil.",
  "howH": "Que se passe-t-il après le téléchargement ?",
  "how": [
   [
    "Recherche",
    "Une courte séquence de chaque phrase est recherchée dans Wikipédia dans la langue de votre document et dans des articles de recherche."
   ],
   [
    "Comparaison",
    "Le texte trouvé est comparé au vôtre mot à mot. Les deux passages s'affichent côte à côte."
   ],
   [
    "Références",
    "Chaque entrée de votre liste est vérifiée dans des catalogues de recherche : l'ouvrage existe-t-il et l'année est-elle exacte ?"
   ],
   [
    "Corrections",
    "Ajoutez une référence, mettez la phrase entre guillemets ou réécrivez-la. Le fichier Word reçu contient de véritables suivis des modifications que vous pouvez accepter ou refuser."
   ]
  ],
  "knowH": "Signification du pourcentage",
  "know": [
   "C'est la part de votre texte qui correspond aux sources accessibles. Ce n'est pas un pourcentage de plagiat : une citation avec une référence est aussi une correspondance, et c'est normal.",
   "Textavera recherche dans les sources ouvertes. Nous n'avons pas d'archives privées de travaux d'étudiants, le résultat peut donc différer de celui de votre université.",
   "La vérification ne permet pas de faire « passer » un texte et ne cache pas les emprunts. Elle indique où une référence ou vos propres mots manquent."
  ],
  "faqH": "Questions fréquentes",
  "faq": [
   [
    "Mon travail sera-t-il ajouté à une base de données ?",
    "Non. Votre navigateur lit le fichier. Seules des phrases isolées de huit mots et les entrées de votre bibliographie sont envoyées à la recherche."
   ],
   [
    "Quels fichiers puis-je utiliser ?",
    "DOCX, ODT, TXT et PDF avec une couche de texte. Enregistrez d'abord un ancien fichier DOC au format DOCX. Un scan sans texte ne peut pas être lu."
   ],
   [
    "En quoi cela diffère-t-il de la vérification de mon université ?",
    "L'université recherche également dans ses archives privées de travaux. Textavera vous aide à trouver à l'avance les sources ouvertes, les références oubliées et les erreurs dans la bibliographie."
   ],
   [
    "Le service indique-t-il si un texte a été écrit par une IA ?",
    "Non, et personne ne peut le faire de manière fiable. Nous signalons les phrases types et le rythme monotone, et c'est à vous de décider quoi modifier."
   ]
  ]
 },
 "app": {
  "side": {
   "new": "Nouvelle vérification",
   "docs": "Mes documents",
   "sources": "Sources",
   "refs": "Références",
   "versions": "Historique des modifications",
   "settings": "Paramètres"
  },
  "steps": [
   "Document",
   "Analyse",
   "Corrections",
   "Exportation"
  ],
  "drop": "Déposez un fichier DOCX, PDF, ODT ou TXT, ou collez du texte",
  "pick": "Choisir un fichier",
  "paste": "Coller le texte",
  "pasteH": "Collez le texte de votre travail",
  "pasteGo": "Vérifier",
  "demo": "Exemple",
  "demoN": "Exemple de rapport avec des chiffres fictifs",
  "local": "le fichier reste sur cet appareil",
  "name": "Texte collé",
  "tabs": {
   "match": "Correspondances",
   "refs": "Références",
   "style": "Style",
   "ver": "Modifications"
  },
  "mob": {
   "doc": "Document",
   "res": "Résultats"
  },
  "taken": "Correspondances",
  "cited": "Avec citation",
  "own": "Aucune correspondance",
  "sources": "Sources",
  "note": "La simple détection de similitudes ne prouve pas le plagiat. Vérifiez le contexte et la référence.",
  "cover": "Phrases vérifiées : {n} sur {m}",
  "coverLow": "Le document est long, une partie des phrases de chaque section a donc été vérifiée.",
  "down": "Certaines sources n'ont pas répondu : {n}. Réessayez plus tard.",
  "none": "Aucune similitude n'a été trouvée dans les sources ouvertes.",
  "libs": {
   "wikipedia": "Wikipedia",
   "openalex": "Article de recherche",
   "europepmc": "Article médical",
   "mine": "Votre fichier",
   "demo": "Exemple"
  },
  "match": "Correspondance : {n} %",
  "skip": "Exclure",
  "count": "Inclure",
  "filters": "Critères d'inclusion",
  "fCited": "Inclure les phrases avec une référence ou entre guillemets",
  "fShort": "Inclure les correspondances de moins de 10 mots",
  "first": "Avant exclusions : {n}%",
  "frag": "Passage",
  "yours": "Dans votre texte",
  "theirs": "Dans la source",
  "byPhrase": "La phrase a été trouvée dans le texte intégral de ce travail. Ouvrez la source pour voir l'intégralité du passage.",
  "open": "Ouvrir la source",
  "kinds": {
   "exact": "Correspondance mot à mot",
   "phrase": "Une phrase correspond",
   "cited": "Déjà cité ou entre guillemets",
   "common": "Correspondance courte, peut-être une expression courante"
  },
  "tips": {
   "exact": "Mettez la phrase entre guillemets et ajoutez une référence, ou reformulez l'idée avec vos propres mots en ajoutant une référence.",
   "phrase": "Consultez la source. Si l'idée en provient, ajoutez une référence.",
   "cited": "Assurez-vous que la référence renvoie bien à cette source.",
   "common": "S'il s'agit d'une expression courante, laissez-la telle quelle."
  },
  "quote": "Citer et référencer",
  "reword": "Avec mes propres mots",
  "keep": "Laisser tel quel",
  "undo": "Annuler la modification",
  "prev": "Précédent",
  "next": "Suivant",
  "editH": "Modifier la phrase",
  "editP": "Reformulez l'idée selon votre propre compréhension. Une référence à la source reste nécessaire.",
  "left": "Mots consécutifs correspondant à la source : {n}",
  "clear": "Aucune correspondance longue avec la source",
  "save": "Enregistrer la modification",
  "cancel": "Annuler",
  "tapHint": "Appuyez sur une phrase pour la modifier.",
  "after": "Les passages modifiés ne sont pas inclus dans le pourcentage. Vérifiez à nouveau le texte pour obtenir un résultat exact.",
  "edited": "Modifié",
  "refsNone": "Aucune liste de références n'a été trouvée dans le document. Elle nécessite un titre tel que « Références » ou « Bibliographie ».",
  "refsAsk": "Vérification des entrées : {n} sur {m}",
  "st": {
   "real": "Trouvé",
   "year": "Une autre année : {y}",
   "other": "Le DOI renvoie à un autre ouvrage",
   "law": "Loi ou norme, à vérifier",
   "web": "Page Web, vérifiez le lien",
   "none": "Impossible de confirmer",
   "busy": "Le catalogue n'a pas répondu"
  },
  "refsOk": "Trouvé",
  "refsBad": "À vérifier",
  "cites": "Références dans le texte",
  "orphan": "Dans le texte mais pas dans la liste",
  "unused": "Dans la liste mais pas dans le texte",
  "twice": "Répété",
  "noYear": "Sans année",
  "refsNote": "« Impossible de confirmer » ne signifie pas que la source n'existe pas : les catalogues omettent souvent de vieux livres et collections.",
  "styleNone": "Le texte est trop court pour cela.",
  "styleP": "Conseils pour l'éditeur. Les humains écrivent aussi ainsi, ce n'est donc pas un signe d'IA.",
  "stSent": "Phrases",
  "stAvg": "Mots en moyenne",
  "stMark": "Avec remarques",
  "why": {
   "stamp": "Expression type : {x}",
   "long": "Phrase longue : {x} mots",
   "start": "Beaucoup de phrases commencent de la même façon : « {x} »",
   "even": "Plusieurs phrases consécutives ont la même longueur"
  },
  "tricksH": "Caractères suspects",
  "mixed": "Lettres d'un autre alphabet dans les mots : {n}",
  "hidden": "Caractères invisibles : {n}",
  "odd": "Texte caché ou blanc dans le fichier : {n}",
  "fix": "Rétablir les caractères normaux",
  "clean": "Aucune lettre substituée ni caractère caché.",
  "verNone": "Aucune modification.",
  "verN": "Modifications : {n}",
  "undoAll": "Tout annuler",
  "cmp": "Comparer avec un autre fichier",
  "refTitle": "Références",
  "accessed": "consulté le",
  "exp": "Télécharger",
  "expWord": "Word avec suivi des modifications",
  "expClean": "Word sans marques",
  "expPdf": "Rapport : impression ou PDF",
  "expTxt": "Texte uniquement",
  "lost": "Modifications impossibles à intégrer au fichier original : {n}. Elles se trouvent dans le fichier « Texte uniquement ».",
  "repH": "Rapport de similitude",
  "repList": "Passages trouvés",
  "repEd": "Les pourcentages correspondent au texte avant les modifications.",
  "repBy": "Vérifié dans des sources ouvertes : Wikipedia, OpenAlex, Europe PMC, Crossref.",
  "lockH": "Rapport complet",
  "lockP": "Toutes les sources, passages côte à côte, vérification des références, rapport PDF et Word avec suivi des modifications pour ce travail.",
  "buy": "Accéder pour {x}",
  "freeNow": "Le rapport complet est gratuit pendant la phase de lancement du service.",
  "hiddenSrc": "Source {n}",
  "payH": "Payer le rapport",
  "mail": "E-mail pour cette commande",
  "payGo": "Continuer",
  "payP": "Commande {id}. Ouvrez Kaspi, saisissez {x} et payez. Revenez ici et appuyez sur « J'ai payé ».",
  "kaspi": "Ouvrir Kaspi",
  "paidB": "J'ai payé",
  "wait": "Vérification du paiement en cours. Le rapport s'affichera ici automatiquement ; vous pouvez fermer la page et revenir plus tard.",
  "payErr": "Échec de l'opération. Réessayez dans une minute.",
  "badMail": "Vérifiez l'adresse e-mail.",
  "read": "Lecture du fichier",
  "find": "Recherche de correspondances",
  "stop": "Arrêter",
  "found": "Sources : {n}",
  "err": {
   "old": "Il s'agit d'un ancien fichier DOC ou RTF. Ouvrez-le dans Word et enregistrez-le au format DOCX.",
   "scan": "Ce PDF ne contient aucun texte, seulement des images. Un fichier texte est nécessaire.",
   "kind": "Ce fichier est illisible. Les formats DOCX, ODT, PDF et TXT sont acceptés.",
   "zip": "Le fichier est endommagé ou protégé par un mot de passe.",
   "pdf": "Impossible d'ouvrir le PDF. Il est peut-être protégé par un mot de passe.",
   "short": "Au moins 40 mots sont requis.",
   "big": "Le fichier dépasse 20 Mo.",
   "net": "Impossible d'accéder aux sources. Vérifiez votre connexion et réessayez."
  },
  "docsH": "Mes documents",
  "docsP": "Stockés uniquement dans ce navigateur.",
  "docsNone": "Les documents vérifiés apparaîtront ici.",
  "del": "Supprimer",
  "delAll": "Supprimer tous les documents",
  "delAsk": "Supprimer tous les documents de ce navigateur ? Cette action est irréversible.",
  "openB": "Ouvrir",
  "setH": "Paramètres de vérification",
  "setLang": "Langue du document",
  "auto": "Détection automatique",
  "mineH": "Mes propres sources",
  "mineP": "Ajoutez vos travaux ou articles précédents pour les comparer également. Les fichiers restent dans le navigateur.",
  "mineAdd": "Ajouter un fichier",
  "again": "Vérifier à nouveau",
  "full": "Plein écran",
  "zoom": "Taille du texte"
 },
 "demo": {
  "name": "Comment l'inflation modifie le marché de la consommation",
  "wiki": "Inflation",
  "paper": "Politique monétaire et prix",
  "mine": "Mon travail de l'année dernière",
  "wikiPost": "Elle est mesurée par un indice des prix à la consommation.",
  "t": [
   [
    "o",
    "Comment l'inflation modifie le marché de la consommation"
   ],
   [
    "w",
    "L'inflation est une hausse du niveau général des prix des biens et des services dans une économie."
   ],
   [
    "o",
    " "
   ],
   [
    "w",
    "Lorsque les prix augmentent, une même somme d'argent permet d'acheter moins de biens au fil du temps."
   ],
   [
    "o",
    "Nous avons comparé les prix de 40 produits dans 3 magasins de la ville sur 6 mois. Les œufs et le beurre ont augmenté le plus rapidement, tandis que les céréales ont peu changé.\nLorsque les prix continuent de grimper, les consommateurs changent leurs habitudes."
   ],
   [
    "p",
    "La politique monétaire demeure le principal instrument utilisé par un État pour contrôler les prix."
   ],
   [
    "o",
    "Notre enquête a porté sur 86 personnes, et les deux tiers d'entre elles achètent désormais moins souvent des plats préparés."
   ],
   [
    "c",
    "Selon Harris [1], les produits laitiers ont été les plus touchés par la hausse des prix."
   ],
   [
    "o",
    "En conclusion, la hausse des prix alimentaires est surtout ressentie par les familles à faibles revenus."
   ],
   [
    "m",
    "La part des dépenses alimentaires est supérieure à la moyenne de la ville."
   ],
   [
    "o",
    "Nous suggérons donc un indice distinct pour les quinze produits les plus achetés.\nRéférences\n1. Harris, P. Food prices in large cities. London, 2021."
   ]
  ]
 },
 "refs": {
  "title": "Vérificateur de références : vos sources existent-elles vraiment ?",
  "description": "Collez une liste de références : chaque entrée est vérifiée dans Crossref et OpenAlex, les travaux inexistants sont signalés, et un DOI devient une référence au format APA, MLA ou GOST.",
  "h": "Vérifiez que vos sources sont réelles",
  "lead": "Les textes rédigés par l'IA citent souvent des travaux inexistants. Collez la liste et nous vérifierons chaque entrée dans les catalogues de recherche.",
  "ph": "Collez votre liste de références, une entrée par ligne",
  "go": "Vérifier la liste",
  "ex": "Utiliser un exemple",
  "fmtH": "Formater une référence",
  "fmtP": "Saisissez un DOI ou le titre d'un article. Les données proviennent de Crossref : si un volume ou des pages manquent, nous ne les inventons pas.",
  "fmtPh": "Par exemple, 10.1038/nature14539",
  "fmtGo": "Rechercher",
  "copy": "Copier",
  "copied": "Copié",
  "none": "Aucun résultat trouvé. Essayez le titre exact ou un DOI.",
  "docs": "Vérifier les références dans le document",
  "facts": [
   [
    "Trouvé",
    "Le titre correspond à une entrée du catalogue et l'année est identique ou ne diffère pas de plus d'un an."
   ],
   [
    "Autre année",
    "L'ouvrage existe, mais la liste indique une année différente. Une erreur courante lors de la copie."
   ],
   [
    "Le DOI mène à un autre ouvrage",
    "Le numéro existe mais appartient à un autre article. C'est ainsi que se présentent les références inventées par l'IA."
   ],
   [
    "Impossible à confirmer",
    "Les catalogues ne contiennent rien de similaire. Les vieux livres, polycopiés et collections doivent être vérifiés en bibliothèque."
   ]
  ]
 },
 "style": {
  "title": "Vérification de la clarté : clichés et phrases longues",
  "description": "Collez un texte pour voir les expressions types, les phrases trop longues, les répétitions d'amorces et les lettres substituées. Sans verdict « écrit par l'IA ».",
  "h": "Rendez votre texte plus clair",
  "lead": "Le service signale les formules vides, les phrases de demi-page et le rythme monotone. C'est vous qui décidez quoi changer.",
  "ph": "Collez un paragraphe ou un chapitre",
  "go": "Analyser le texte",
  "facts": [
   [
    "Expression type",
    "Mots que vous pouvez supprimer sans perdre de sens : « il est important de noter », « dans le monde d'aujourd'hui »."
   ],
   [
    "Phrase longue",
    "Plus de 38 mots. Elle contient généralement deux idées qui seraient mieux lues séparément."
   ],
   [
    "Amorces répétées",
    "Quatre phrases ou plus commencent par les mêmes mots."
   ],
   [
    "Lettres substituées",
    "Un « a » cyrillique à la place d'un « a » latin rend un fichier suspect pour tout outil de vérification. Nous rétablissons les lettres normales."
   ]
  ]
 },
 "compare": {
  "title": "Comparer deux versions d'un document en ligne",
  "description": "Téléchargez l'ancienne et la nouvelle version en Word ou PDF : les passages ajoutés, supprimés et modifiés sont affichés mot à mot. Les fichiers restent chez vous.",
  "h": "Voir les changements entre les versions",
  "lead": "Téléchargez deux versions d'un travail. Les mots modifiés ressortent immédiatement, même si votre correcteur n'a pas utilisé le suivi des modifications.",
  "a": "Version précédente",
  "b": "Nouvelle version",
  "ph": "Coller le texte ou choisir un fichier",
  "go": "Comparer",
  "same": "Inchangé",
  "changed": "Modifié",
  "added": "Ajouté",
  "removed": "Supprimé",
  "only": "Afficher uniquement les changements",
  "equal": "Les textes sont identiques.",
  "facts": [
   [
    "Aucun suivi requis",
    "Le texte lui-même est comparé, les fichiers sans marques et même de formats différents conviennent."
   ],
   [
    "Mot à mot",
    "Dans un paragraphe modifié, vous voyez quel mot a été supprimé et par quoi il a été remplacé."
   ],
   [
    "Vos données restent privées",
    "Votre navigateur lit les deux versions. Elles ne sont pas envoyées sur un serveur."
   ]
  ]
 },
 "langs": {
  "title": "Langues de vérification : ce qui fonctionne réellement",
  "description": "Un tableau par langue : où Textavera cherche les correspondances, comment il analyse le texte et ses conseils de style. Il indique également les fonctionnalités manquantes.",
  "h": "Ce qui est vérifié selon la langue",
  "lead": "Un menu traduit ne signifie pas une vérification complète. Le tableau montre les capacités de la recherche.",
  "col": [
   "Langue",
   "Menu",
   "Wikipedia",
   "Articles de recherche",
   "Mots ou caractères",
   "Conseils de style"
  ],
  "yes": "Oui",
  "no": "Non",
  "part": "Moins de sources",
  "w": "Mots",
  "s": "Caractères",
  "notH": "Pas encore disponible dans aucune langue",
  "not": [
   "Lecture de pages scannées.",
   "Recherche de textes traduits d'une autre langue.",
   "Recherche de textes paraphrasés : nous trouvons des mots correspondants, pas un sens similaire.",
   "Accès aux archives fermées de travaux académiques."
  ]
 },
 "method": {
  "title": "Comment Textavera trouve les correspondances et calcule la part",
  "description": "Quelles sources sont consultées, comment la part de texte correspondant est calculée, ce qui quitte votre navigateur et pourquoi le pourcentage n'est pas du plagiat.",
  "h": "Comment ça marche",
  "secs": [
   [
    "Où nous cherchons",
    [
     "Wikipedia dans la langue du travail : l'article complet est comparé à votre texte.",
     "OpenAlex : catalogue de recherche avec recherche dans les textes intégraux et les résumés.",
     "Europe PMC : articles de médecine et de biologie, pour les travaux en anglais.",
     "Vos propres fichiers, si vous les ajoutez."
    ]
   ],
   [
    "Ce qui constitue une correspondance",
    [
     "Au moins sept mots identiques consécutifs. Deux segments séparés par un ou deux mots modifiés comptent pour un.",
     "Une phrase trouvée dans plus de quarante travaux est considérée comme une expression courante et n'est pas signalée."
    ]
   ],
   [
    "Calcul du pourcentage",
    [
     "Le texte principal est pris sans la liste de références. Le pourcentage est la proportion de lettres dans les passages correspondants.",
     "Les correspondances entre guillemets et dans les phrases avec une référence sont affichées séparément."
    ]
   ],
   [
    "Ce qui quitte le navigateur",
    [
     "Les phrases courtes allant jusqu'à huit mots sont envoyées à Wikipedia, OpenAlex et Europe PMC. Les entrées de la liste de références sont envoyées à Crossref et OpenAlex. Ces services voient votre adresse internet, comme lors de toute visite.",
     "Le fichier lui-même n'est envoyé nulle part."
    ]
   ],
   [
    "Ce que nous ne promettons pas",
    [
     "Nous ne pouvons pas garantir qu'un autre système affichera le même résultat : chacun possède ses propres bases de données.",
     "Nous n'aidons pas à contourner les vérifications. Le conseil est toujours le même : une référence, des guillemets ou vos propres mots."
    ]
   ]
  ]
 },
 "pages": {
  "about": [
   "À propos",
   [
    "Textavera vous aide à vérifier votre travail avant de le soumettre : correspondances, sources, bibliographie et clarté de rédaction.",
    "Le service fait partie de Disserio. Il n'y a aucune publicité sur ses pages."
   ]
  ],
  "privacy": [
   "Confidentialité",
   [
    "Les fichiers et les textes sont traités dans votre navigateur et n'y sont conservés que là. Vous pouvez les supprimer dans « Mes documents ».",
    "Pour trouver les correspondances, de courtes phrases sont envoyées à Wikipedia, OpenAlex et Europe PMC, et les entrées de la bibliographie à Crossref et OpenAlex. Le texte intégral n'est transmis à personne.",
    "Nous n'utilisons pas vos travaux pour entraîner des modèles et ne les ajoutons à aucune base de données.",
    "Si vous commandez un rapport, nous conservons le numéro de commande, le montant, votre e-mail et une empreinte numérique du document, à partir de laquelle le texte ne peut pas être restauré. L'e-mail est supprimé après 30 jours.",
    "L'hébergeur Cloudflare voit les données techniques habituelles d'une visite, comme l'adresse internet."
   ]
  ],
  "terms": [
   "Conditions",
   [
    "Le rapport indique les correspondances avec les sources ouvertes accessibles au moment de la vérification. Il ne remplace pas le contrôle effectué par votre université ou votre revue et ne prouve ni la présence ni l'absence de plagiat.",
    "L'auteur est responsable du contenu de son travail et décide des modifications à apporter.",
    "Ne téléchargez pas les travaux d'autrui sans leur autorisation."
   ]
  ],
  "contact": [
   "Contact",
   [
    "Écrivez à support@disserio.com en anglais ou en russe."
   ]
  ]
 }
};
