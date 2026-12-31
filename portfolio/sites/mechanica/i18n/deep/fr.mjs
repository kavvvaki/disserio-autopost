export default { faqH: 'Questions',
  'gear-generator': { h: 'Dimensions de jeux courants', cols: ['Jeu', 'Résultat'], rows: [
    ['Deux engrenages : 18 et 36 dents, module 2', 'Rapport 2, axes à 54 mm, diamètres extérieurs de 40 et 76 mm'],
    ['Deux engrenages : 20 et 40 dents, module 1', 'Rapport 2, axes à 30 mm, diamètres extérieurs de 22 et 42 mm'],
    ['Engrenage dans une couronne : 18 et 36 dents, module 2', 'Rapport 2, axes à 18 mm, la couronne mesure 87 mm de diamètre'],
    ['Train épicycloïdal : planétaire 18, satellites 18, module 2', 'La couronne a 54 dents, rapport 4 avec la couronne fixe']], faq: [
    ['Comment choisir le module ?', 'Le module est la taille d’une dent. Le diamètre primitif est le module multiplié par le nombre de dents, et le diamètre extérieur fait deux modules de plus. Les deux engrenages doivent avoir le même module. Sur une imprimante de bureau, un module de 1 ou plus sort plus proprement.'],
    ['Comment remplacer un engrenage cassé ?', 'Comptez les dents, mesurez le diamètre extérieur et divisez-le par le nombre de dents plus deux. Vous obtenez le module. Vérifiez ensuite l’angle de pression : la plupart ont 20°, les anciens souvent 14,5°.'],
    ['Pourquoi un avertissement quand il y a peu de dents ?', 'À 20°, un engrenage de moins de 18 dents a un pied plus fin, car l’outil en enlève une partie. Il tourne toujours régulièrement, mais il est moins solide. Prenez plus de dents ou un angle de 25°.'],
    ['Pourquoi certains trains épicycloïdaux ne se montent-ils pas ?', 'La somme des dents du planétaire et de la couronne doit être divisible par le nombre de satellites. Avec 18 et 54 dents, trois satellites se placent régulièrement, cinq non.'],
    ['De quel fichier ai-je besoin ?', 'STL pour une imprimante 3D, DXF pour la CAO et la découpe laser, SVG pour le dessin et le laser. Les fichiers arrivent dans une archive, chaque engrenage à part, en millimètres.']] },
  worksheets: { h: 'Sur quoi portent les exercices', cols: ['Exercice', 'Exemple avec réponse'], rows: [
    ['Moteur : cylindrée, taux de compression, vitesse du piston', 'Alésage 80 mm, course 90 mm : 452 cm³'],
    ['Boîte de vitesses : rapport d’un train épicycloïdal, dents d’un satellite', 'Planétaire 24, couronne 72 dents : le porte-satellites tourne 4 fois moins vite'],
    ['Différentiel : vitesse de la roue extérieure en virage', 'Rayon 10 m, 400 tr/min en moyenne : 430 tr/min'],
    ['Frein : force sur la plaquette, chaleur, distance d’arrêt', '90 km/h, freinage de 5 m/s² : 62,5 m'],
    ['Pompe : débit et puissance', '30 l/min à 200 bar : 10 kW'],
    ['Moteur électrique : fréquence du courant, puissance', '10 N·m à 3000 tr/min : 3,14 kW']], faq: [
    ['Chaque élève reçoit-il des nombres différents ?', 'Oui. Les exercices sont du même type et dans le même ordre, seuls les nombres changent. Le travail est donc aussi difficile pour tous, et copier ne sert à rien.'],
    ['Peut-on réimprimer la même feuille ?', 'Oui. Copiez le lien : il garde les thèmes, le nombre d’exercices et leurs valeurs. En l’ouvrant plus tard, vous retrouvez la même feuille.'],
    ['Pour quel âge ?', 'Les exercices demandent des aires, des conversions d’unités, de la puissance et de l’énergie. Cela convient aux dernières années de lycée et à la première année d’études techniques.'],
    ['Comment l’enregistrer en PDF ?', 'Cliquez sur « Imprimer ou enregistrer en PDF » et choisissez l’enregistrement en PDF dans la fenêtre d’impression. Le menu et les boutons ne sont pas imprimés.'],
    ['Que peut-on faire sans la formule Atelier ?', 'Une variante de 13 exercices au plus et autant de nouvelles feuilles que vous voulez. Plusieurs variantes à la fois et la page des réponses font partie de la formule.']] },
  practice: { h: 'Déroulement de l’entraînement', cols: ['Étape', 'Ce qui se passe'], rows: [
    ['Choisir', 'Un mécanisme ou les six à la fois'],
    ['Répondre', 'Dix questions : cinq avec l’image d’une pièce, cinq avec son rôle. Chacune a quatre réponses'],
    ['Vérifier', 'La bonne réponse s’affiche tout de suite'],
    ['Revoir', 'À la fin, vous voyez les pièces manquées, avec des liens vers le modèle 3D']], faq: [
    ['Les questions sont-elles toujours les mêmes ?', 'Non. Les pièces et l’ordre des réponses sont tirés à chaque fois. Les mauvaises réponses viennent du même mécanisme : deviner d’après le thème ne marche donc pas.'],
    ['Par quoi commencer ?', 'Ouvrez le moteur dans le laboratoire, démontez-le et regardez chaque pièce. Faites ensuite l’entraînement sur ce seul mécanisme, et seulement après sur tous.'],
    ['Mon résultat est-il gardé ?', 'Le meilleur résultat reste dans ce navigateur. Aucun compte n’est nécessaire.'],
    ['Est-ce adapté à un cours ?', 'Oui. Dix questions prennent quelques minutes, et cela marche sur téléphone comme sur l’écran de la classe.']] } };
