// French. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Comment l'utiliser",
 "faq": "Questions",
 "tools": {
  "palette": {
   "p": [
    "Choisissez une couleur de base et un schéma, ou appuyez sur le bouton pour obtenir un ensemble aléatoire. Verrouillez les nuances qui vous plaisent en les copiant : l'adresse de la page conserve la palette, vous pouvez donc envoyer le lien à un collègue.",
    "Commencez par une couleur principale, ajoutez une neutre apaisante et réservez la nuance la plus vive pour les boutons et les accents. Une proportion courante est de 60 % pour le fond, 30 % pour la deuxième couleur et 10 % pour l'accent."
   ],
   "q": [
    [
     "De combien de couleurs un site a-t-il besoin ?",
     "Généralement une couleur principale, une couleur d'accent, deux ou trois neutres et des couleurs distinctes pour le succès et l'erreur. Le reste est constitué de variantes plus claires ou plus sombres des mêmes couleurs."
    ],
    [
     "Quelle est la différence entre les schémas ?",
     "Les couleurs complémentaires sont opposées et créent un contraste fort. Les couleurs analogues sont voisines et paraissent calmes. Une triade utilise trois couleurs à égale distance : c'est dynamique, mais cela nécessite une couleur dominante."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Définissez la couleur du texte et celle de l'arrière-plan : le ratio change instantanément, de 1:1 (invisible) à 21:1 (noir sur blanc). L'aperçu affiche un texte de grande taille et un texte normal.",
    "Le WCAG exige au moins 4,5:1 pour le texte normal et 3:1 pour le texte large, les icônes et les bordures de boutons. Le niveau strict AAA nécessite 7:1."
   ],
   "q": [
    [
     "Qu'est-ce qu'un texte large ?",
     "À partir de 24 pixels, ou environ 19 pixels s'il est en gras."
    ],
    [
     "La couleur est celle de la marque mais échoue au test. Que faire ?",
     "Utilisez-la pour les grands titres et la décoration, et choisissez une nuance plus sombre ou plus claire de la même teinte pour le texte. Souvent, modifier la luminosité de 10 % suffit."
    ]
   ]
  },
  "converter": {
   "p": [
    "Saisissez une couleur sous n'importe quelle forme : HEX, rgb(), hsl(), oklch() ou un nom CSS. Toutes les autres notations apparaissent en dessous, chacune avec un bouton de copie.",
    "HEX et RGB décrivent la lumière sur un écran. HSL est pratique pour obtenir « la même, mais plus claire ». OKLCH le fait de manière plus uniforme : deux couleurs avec la même luminosité paraissent réellement aussi claires l'une que l'autre."
   ],
   "q": [
    [
     "Pourquoi la couleur imprimée est-elle différente ?",
     "Un écran émet de la lumière, tandis que l'encre ne fait que la réfléchir. Les valeurs CMYK ici sont un calcul simple sans profil d'impression ; demandez le profil et un épreuve à votre imprimeur."
    ],
    [
     "Puis-je utiliser OKLCH en CSS maintenant ?",
     "Oui, tous les navigateurs actuels le comprennent. Pour les très anciens, insérez une ligne HEX avant."
    ]
   ]
  },
  "picker": {
   "p": [
    "Déposez une photo ou une capture d'écran. Nous trouvons ses couleurs principales, et un clic sur l'image permet de prélever la couleur de ce point précis.",
    "L'image reste dans votre navigateur : rien n'est téléchargé, vos fichiers de travail sont donc en sécurité ici aussi."
   ],
   "q": [
    [
     "Pourquoi la nuance prélevée n'est-elle pas celle que je vois ?",
     "Une photo contient du bruit et de la lumière : les pixels voisins diffèrent. Cliquez plusieurs fois à proximité ou utilisez une couleur de la palette trouvée, qui est déjà moyennée."
    ],
    [
     "Quels formats sont acceptés ?",
     "JPEG, PNG, WebP, GIF et tous les autres formats ouverts par votre navigateur."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Choisissez deux ou trois couleurs et un angle, puis copiez le CSS généré.",
    "Comparez les deux modes. En sRGB, le bleu et le jaune se rejoignent dans un gris terne ; en OKLCH, la transition passe par des couleurs vives et conserve sa luminosité."
   ],
   "q": [
    [
     "Comment éviter les bandes de dégradé ?",
     "Utilisez des couleurs qui ne sont pas trop proches, ajoutez une troisième couleur au milieu ou un peu de bruit."
    ],
    [
     "Le texte sera-t-il lisible sur un dégradé ?",
     "Vérifiez le contraste avec les extrémités la plus claire et la plus sombre. Si l'une d'elles échoue, placez un calque semi-transparent sous le texte."
    ]
   ]
  }
 }
};
