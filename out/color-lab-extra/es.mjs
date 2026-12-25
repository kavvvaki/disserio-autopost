// Spanish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Cómo usarlo",
 "faq": "Preguntas frecuentes",
 "tools": {
  "palette": {
   "p": [
    "Elige un color base y una gama, o pulsa el botón para obtener un conjunto aleatorio. Bloquea los tonos que te gusten copiándolos: la dirección de la página guarda la paleta, así que puedes enviar el enlace a un colega.",
    "Empieza con un color principal, añade un neutro tranquilo y deja el tono más brillante para botones y acentos. Una proporción común es 60 por ciento fondo, 30 por ciento segundo color y 10 por ciento acento."
   ],
   "q": [
    [
     "¿Cuántos colores necesita un sitio web?",
     "Normalmente un color principal, uno de acento, dos o tres neutros y colores aparte para éxito y error. El resto son pasos más claros o más oscuros de los mismos colores."
    ],
    [
     "¿Cuál es la diferencia entre las gamas?",
     "Los colores complementarios están enfrentados y contrastan con fuerza. Los análogos son vecinos y se ven tranquilos. Una tríada son tres colores a igual distancia: es vibrante, pero necesita un líder."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Establece el color del texto y el fondo: la relación cambia al instante, de 1:1 (invisible) a 21:1 (negro sobre blanco). La vista previa muestra texto grande y normal.",
    "WCAG pide al menos 4.5:1 para texto normal y 3:1 para texto grande, iconos y bordes de botones. El nivel estricto AAA requiere 7:1."
   ],
   "q": [
    [
     "¿Qué se considera texto grande?",
     "A partir de 24 píxeles, o de unos 19 píxeles si es negrita."
    ],
    [
     "El color es de la marca y no pasa la prueba. ¿Qué puedo hacer?",
     "Déjalo para encabezados grandes y decoración, y usa un paso más oscuro o más claro del mismo tono para el texto. A menudo, mover la luminosidad un 10 por ciento es suficiente."
    ]
   ]
  },
  "converter": {
   "p": [
    "Escribe un color en cualquier formato: HEX, rgb(), hsl(), oklch() o un nombre CSS. El resto de las notaciones aparecerán debajo, cada una con su botón de copiar.",
    "HEX y RGB describen la luz en una pantalla. HSL es útil cuando quieres \"lo mismo pero más claro\". OKLCH lo hace de forma más uniforme: dos colores con la misma luminosidad realmente se ven igual de claros."
   ],
   "q": [
    [
     "¿Por qué el color impreso es distinto?",
     "La pantalla emite luz, la tinta solo la refleja. Los valores CMYK aquí son un cálculo simple sin perfil de impresora; pide a la imprenta su perfil y una prueba de color."
    ],
    [
     "¿Puedo usar OKLCH en CSS ya?",
     "Sí, todos los navegadores actuales lo entienden. Para los muy antiguos, pon una línea en HEX antes."
    ]
   ]
  },
  "picker": {
   "p": [
    "Arrastra una foto o una captura de pantalla. Encontraremos sus colores principales, y un clic en la imagen tomará el color de ese punto exacto.",
    "La imagen se queda en tu navegador: nada se sube a la red, así que tus archivos de trabajo también están seguros aquí."
   ],
   "q": [
    [
     "¿Por qué el tono seleccionado no es el que veo?",
     "Una foto tiene ruido y luz: los píxeles vecinos varían. Haz clic varias veces en zonas cercanas o toma un color de la paleta encontrada, que ya está promediado."
    ],
    [
     "¿Qué formatos son compatibles?",
     "JPEG, PNG, WebP, GIF y cualquier otro que tu navegador pueda abrir."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Elige dos o tres colores y un ángulo, luego copia el CSS resultante.",
    "Compara los dos modos. En sRGB, el azul y el amarillo se mezclan en un gris intermedio; en OKLCH, la transición pasa por colores vivos y mantiene su brillo."
   ],
   "q": [
    [
     "¿Cómo evito las bandas de color?",
     "Usa colores que no sean demasiado parecidos, añade un tercero en medio o un poco de ruido encima."
    ],
    [
     "¿Se podrá leer el texto sobre un degradado?",
     "Comprueba el contraste con los extremos más claro y más oscuro. Si uno falla, coloca una capa semitransparente bajo el texto."
    ]
   ]
  }
 }
};
