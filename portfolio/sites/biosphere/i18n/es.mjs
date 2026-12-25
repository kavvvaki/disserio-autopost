// Spanish. Machine translation checked by rules; made by tools/biosphere/translate.mjs.
export default {
 "nav": {
  "home": "Simulador",
  "ecosystem": "Ecosistema",
  "science": "Ciencia",
  "results": "Resultados",
  "about": "Acerca de",
  "privacy": "Privacidad",
  "contact": "Contacto",
  "lang": "Idioma",
  "menu": "Menú",
  "skip": "Saltar al contenido",
  "moto": "Manteniendo el equilibrio de la naturaleza",
  "foot": "BioSphere es un modelo gratuito de un bosque de kelp, basado en investigaciones publicadas. Las imágenes submarinas fueron creadas con IA; los números provienen del modelo."
 },
 "home": {
  "title": "Simulador de bosque de kelp: qué pasa sin nutrias marinas",
  "description": "Elimina las nutrias marinas y observa cómo cambia el bosque de kelp año tras año. Un modelo interactivo gratuito de nutrias, erizos de mar y kelp basado en investigaciones publicadas.",
  "chip": "Ecosistema marino",
  "h1": "El bosque depende",
  "h2": "de las nutrias marinas",
  "lead": "Las nutrias marinas comen erizos de mar, y los erizos comen kelp. ¿Qué le ocurre al bosque submarino si desaparece su protector?",
  "whyH": "¿Por qué es importante?",
  "why": "Las nutrias mantienen a raya a los erizos. Sin ellas, el bosque puede convertirse en roca desnuda y no regresa por sí solo.",
  "more": "Saber más",
  "down": "Deslizar hacia abajo",
  "tryH": "Tres experimentos para empezar",
  "tryT": "Cada uno se abre en el simulador de arriba y comienza de inmediato.",
  "tries": [
   [
    "Eliminar las nutrias",
    "El bosque resiste años mientras los erizos se multiplican. Luego se pierde en cuestión de meses."
   ],
   [
    "Traer de vuelta una sola nutria",
    "Una nutria por km² de roca desnuda. Mira cuántos años necesita el bosque."
   ],
   [
    "Recolectar los erizos a mano",
    "Las personas hacen el trabajo de las nutrias. El bosque regresa, pero ¿qué pasa si dejan de hacerlo?"
   ]
  ],
  "run": "Ejecutar",
  "howH": "Cómo leer la escena",
  "how": [
   "Una nutria en el agua representa una nutria por km² de mar.",
   "Un erizo en las rocas representa 40 g de erizos por m², hasta un máximo de 28 erizos en pantalla.",
   "Las plantas disminuyen a medida que baja la proporción del bosque. Cuando el bosque se pierde, aparece la roca desnuda."
  ],
  "numsH": "Dos números que lo deciden todo",
  "nums": [
   [
    "700 g/m²",
    "Con aproximadamente esta masa de erizos, el bosque se pierde."
   ],
   [
    "70 g/m²",
    "El bosque solo regresa por debajo de este valor. Es diez veces menos."
   ]
  ]
 },
 "ui": {
  "play": "Ejecutar simulación",
  "pause": "Pausa",
  "settings": "Ajustes",
  "now": "Estado actual",
  "otters": "Nutrias marinas",
  "urchins": "Erizos de mar",
  "kelp": "Kelp (algas pardas)",
  "perKm": "por km²",
  "perM": "g por m²",
  "ofFull": "de un bosque completo",
  "control": "Controlar el modelo",
  "gone": "Eliminar nutrias",
  "ret": "Devolver nutrias",
  "add": "Añadir erizos",
  "change": "Cambiar kelp",
  "year": "Año",
  "from": "Reiniciar",
  "ahead": "Adelantar",
  "years": "años",
  "chart": "Nutrias, erizos y kelp a través de los años",
  "scale": "Escala del gráfico: 100 es {o} nutrias por km², {u} g de erizos por m², un bosque completo.",
  "next": "Líneas discontinuas: qué pasaría si nada cambia.",
  "lost": "el bosque se pierde",
  "back": "el bosque regresa",
  "save": "Guardar resultado",
  "saved": "Guardado en “Resultados”",
  "csv": "Descargar tabla",
  "share": "Copiar enlace",
  "copied": "Enlace copiado",
  "close": "Cerrar",
  "scene": "Bosque de kelp submarino: nutrias marinas, erizos de mar y kelp siguen el modelo",
  "set": {
   "ret": "Cuántas nutrias marinas devolver",
   "orca": "Las orcas comen nutrias marinas, proporción anual",
   "hunt": "Los humanos cazan nutrias marinas, proporción anual",
   "cull": "Los humanos recolectan erizos de mar, proporción anual",
   "kelp": "Kelp (algas pardas) actual",
   "speed": "Velocidad, años por segundo",
   "add": "Cuántos erizos de mar añadir"
  },
  "ev": {
   "gone": "nutrias marinas eliminadas",
   "ret": "nutrias de vuelta",
   "add": "erizos añadidos",
   "kelp": "kelp cambiado",
   "orca": "orcas",
   "hunt": "caza",
   "cull": "recogida de erizos"
  },
  "st": {
   "forest": "Bosque",
   "change": "En cambio",
   "barren": "Roca desnuda"
  },
  "say": {
   "calm": [
    "El bosque depende de las nutrias",
    "Hay suficientes nutrias, así que los erizos son pocos: {u} g por m². Quita las nutrias y mira qué pasa."
   ],
   "alone": [
    "Sin nutrias marinas, el bosque aún resiste",
    "Nada detiene a los erizos de mar. Ahora hay {u} g por m²; cerca de 700 el bosque no sobrevivirá."
   ],
   "fewer": [
    "Las nutrias marinas están desapareciendo",
    "Quedan {o} nutrias marinas por km². Erizos de mar: {u} g por m²."
   ],
   "many": [
    "El bosque resiste, pero hay muchos erizos de mar",
    "Ahora hay {u} g por m². El bosque se pierde cerca de los 700."
   ],
   "dying": [
    "El bosque está muriendo",
    "Erizos de mar: {u} g por m². Esta parte ocurre rápido, en unos seis meses."
   ],
   "growing": [
    "El bosque está regresando",
    "Quedan pocos erizos de mar: {u} g por m². El kelp joven tiene tiempo para crecer."
   ],
   "bare": [
    "Los erizos de mar se han comido el bosque",
    "Están muriendo de hambre pero siguen vivos: {u} g por m². El bosque no regresará por sí solo."
   ],
   "way": [
    "El camino de vuelta es largo",
    "El bosque se perdió cerca de los 700 g de erizos de mar por m² y solo regresa por debajo de 70. Ahora hay {u}."
   ]
  }
 },
 "eco": {
  "title": "Nutrias marinas, erizos de mar y kelp: cómo funciona el bosque de kelp",
  "description": "Quién se come a quién en un bosque de kelp, por qué las nutrias marinas lo protegen y por qué un bosque perdido no regresa por sí solo.",
  "h": "Un bosque con tres protagonistas",
  "lead": "Frente a las costas de Alaska, el destino del bosque submarino depende de una cadena de tres eslabones. Si quitas el superior, el inferior cae.",
  "who": [
   [
    "Nutria marina",
    "No tiene una capa gruesa de grasa, así que se mantiene caliente comiendo mucho: cerca de una cuarta parte de su peso corporal al día. Donde abundan las nutrias, los erizos de mar son pocos."
   ],
   [
    "Erizo de mar",
    "Come kelp. Cuando nadie caza erizos, estos se multiplican y devoran las plantas vivas. Sin comida se encogen y mueren de hambre, pero pueden sobrevivir en roca desnuda durante años."
   ],
   [
    "Kelp (algas pardas)",
    "Grandes algas pardas que forman un verdadero bosque: con sombra, refugio y alimento para los peces. El kelp crece rápido, pero las plantas jóvenes necesitan un lugar libre de erizos."
   ]
  ],
  "orcaH": "Qué ocurrió en las islas Aleutianas",
  "orca": "En la década de 1990 el número de nutrias allí cayó cerca de una cuarta parte cada año. Los investigadores lo relacionaron con las orcas, que empezaron a comer nutrias. Los erizos se multiplicaron y los bosques alrededor de las islas dieron paso a la roca desnuda.",
  "twoH": "Dos estados estables",
  "two": [
   "El bosque de kelp y la roca desnuda son estables: cada uno se mantiene por sí mismo. Por eso el cambio es repentino y el camino de vuelta es largo.",
   "El bosque desaparece cuando hay unos 700 g de erizos de mar por m². Pero para recuperarlo, no basta con bajar a 699. Los erizos deben reducirse a unos 70 g, diez veces menos.",
   "Por eso, proteger un bosque vivo es mucho más fácil que restaurar uno perdido."
  ],
  "factsH": "Cifras",
  "facts": [
   [
    "Nutrias marinas en equilibrio con su alimento",
    "4,2 por km²"
   ],
   [
    "La comida de una nutria al día",
    "20–33% de su peso corporal"
   ],
   [
    "Pérdida de un bosque",
    "unos 6 meses"
   ],
   [
    "Recuperación de un bosque",
    "unos 18 meses después de que los erizos escaseen"
   ]
  ],
  "askH": "Preguntas",
  "ask": [
   [
    "¿Puede volver el bosque sin las nutrias marinas?",
    "Sí, si algo más elimina a los erizos, como la recolección humana. En el modelo el bosque regresa, pero solo sobrevive mientras dure la recolección."
   ],
   [
    "¿Por qué no devolver solo unas pocas nutrias marinas?",
    "Se puede, pero tarda más. En el modelo, una nutria marina por km² necesita unos {few} años para recuperar el bosque, y una población completa unos {back}."
   ],
   [
    "¿Es esto cierto para todos los mares?",
    "No. Los umbrales se obtuvieron de muchas costas y el número de nutrias marinas es de Alaska. Otros lugares tienen otros depredadores de erizos."
   ]
  ],
  "open": "Abrir el simulador"
 },
 "sci": {
  "title": "Cómo funciona el modelo del bosque de kelp: ecuaciones, fuentes y límites",
  "description": "Ecuaciones, cada constante con su fuente, una comparación con datos publicados y una lista honesta de lo que el modelo no puede hacer.",
  "h": "En qué se basan los números",
  "lead": "El modelo tiene tres ecuaciones. Cada constante está marcada: publicada, derivada, ajustada o asumida por nosotros.",
  "eqH": "Ecuaciones",
  "eq": [
   "Nutrias marinas: su número crece hasta el límite fijado por el alimento y disminuye por las orcas y la caza.",
   "Erizos de mar: los jóvenes se asientan y los adultos ganan peso mientras haya kelp; las nutrias marinas y las personas los eliminan.",
   "Kelp (algas pardas): crece hasta formar un bosque completo y es comido por los erizos de mar; siempre llegan algunas esporas."
  ],
  "step": "El cálculo se ejecuta en su navegador con un paso de medio día.",
  "constH": "Constantes",
  "col": [
   "Constante",
   "Valor",
   "Estado"
  ],
  "status": {
   "source": "publicada",
   "derived": "derivada",
   "fitted": "ajustada",
   "assumed": "asumida por nosotros"
  },
  "consts": {
   "collapse": "Erizos con los que se pierde el bosque, g/m²",
   "recover": "Erizos por debajo de los cuales el bosque regresa, g/m²",
   "otterK": "Nutrias marinas en equilibrio, por km²",
   "otterR": "Crecimiento de la población de nutrias marinas, proporción anual",
   "orca": "Descenso de la década de 1990, proporción anual",
   "h": "Semisaturación del pastoreo",
   "kelpR": "Tasa de crecimiento del kelp, por año",
   "supply": "Llegada de erizos de mar jóvenes, g/m² por año",
   "urchinG": "Crecimiento de la masa de erizos de mar, proporción anual",
   "urchinMax": "Límite de la masa de erizos de mar, g/m²",
   "starved": "Crecimiento sin alimento, proporción",
   "urchinCalm": "Erizos mantenidos por las nutrias marinas, g/m²",
   "mass": "Peso de una nutria marina, kg",
   "ration": "Alimento diario, proporción del peso corporal",
   "diet": "Erizos en la dieta en equilibrio, proporción",
   "spores": "Llegada de esporas, proporción anual"
  },
  "checkH": "Comparación con datos publicados",
  "checkCol": [
   "Qué comparamos",
   "Publicado",
   "Modelo",
   "Nota"
  ],
  "checks": [
   [
    "Pérdida del bosque, meses",
    "el modelo fue ajustado a este valor"
   ],
   [
    "Regreso del bosque, meses",
    "el modelo fue ajustado a este valor"
   ],
   [
    "De pocos erizos de mar a sobrepastoreo, años",
    "el modelo fue ajustado a este valor"
   ],
   [
    "Nutrias marinas tras diez años de descenso, %",
    "verificación independiente: coincide"
   ],
   [
    "Pérdida del bosque en Adak, años",
    "verificación independiente: no coincide"
   ]
  ],
  "adak": "El bosque en la isla Adak se perdió unos siete años después de que comenzara el descenso. En el modelo tarda más. Mostramos esta discrepancia en lugar de ocultarla: la isla real tenía condiciones locales que el modelo no conoce.",
  "limH": "Lo que el modelo no puede hacer",
  "lim": [
   "No es un pronóstico para una bahía específica. Se omiten tormentas, aguas cálidas, peces y otros depredadores.",
   "Los umbrales son promedios de muchas costas y especies de erizos de mar.",
   "Parte de las fuentes se leyeron en resumen, no en texto completo. Están marcadas en la lista."
  ],
  "srcH": "Fuentes",
  "read": {
   "text": "leído completo",
   "summary": "leído en resumen"
  }
 },
 "res": {
  "title": "Resultados: cinco experimentos con un bosque de kelp",
  "description": "Cinco experimentos listos calculados por el modelo: sin nutrias marinas, con orcas, regreso de nutrias marinas, recolección de erizos de mar. Compárelos con sus propios resultados.",
  "h": "Qué muestran los experimentos",
  "lead": "Cinco ejecuciones listas del mismo modelo, cada una de {n} años de duración. Abra cualquiera de ellas en el simulador y cámbiela.",
  "names": {
   "gone": "Las nutrias marinas desaparecen de inmediato",
   "orca": "Las orcas comen una cuarta parte de las nutrias marinas al año",
   "back": "Todas las nutrias marinas regresan a la roca desnuda",
   "few": "Una nutria marina por km² regresa a la roca desnuda",
   "cull": "La gente recolecta erizos de mar, no hay nutrias marinas"
  },
  "lost": "El bosque se pierde tras {y} años",
  "back": "El bosque regresa tras {y} años",
  "end": "Al final: {o} nutrias marinas por km², {u} g de erizos de mar por m², kelp {k}%",
  "open": "Abrir en el simulador",
  "mineH": "Mis resultados",
  "none": "Aún no se ha guardado nada. Ejecute la simulación y pulse “Guardar el resultado”.",
  "keep": "Los resultados guardados permanecen solo en este navegador.",
  "del": "Eliminar",
  "csv": "Descargar la tabla",
  "year": "Año {y}",
  "sumH": "Qué se deduce de esto",
  "sum": [
   "La pérdida llega tarde y rápido: años de silencio, luego unos pocos meses.",
   "El camino de vuelta depende de cuántas nutrias marinas regresen.",
   "La recolección de erizos de mar funciona solo mientras se mantenga."
  ]
 },
 "pages": {
  "about": [
   "Sobre BioSphere",
   "BioSphere muestra cómo una especie mantiene unido todo un ecosistema. Usted cambia el mar y el modelo calcula qué sucede después.",
   "El modelo se basa en investigaciones publicadas. Cada constante tiene una fuente o una nota indicando que fue una suposición nuestra.",
   "Las imágenes submarinas fueron creadas con IA y son ilustraciones. El número de nutrias marinas, erizos de mar y plantas en la escena sigue el cálculo.",
   "El sitio es gratuito y no requiere cuenta. Es parte del proyecto Disserio."
  ],
  "privacy": [
   "Privacidad",
   "El sitio no tiene cuentas y no solicita su nombre ni su correo electrónico.",
   "El cálculo se ejecuta en su navegador. Los resultados guardados y el idioma elegido se mantienen solo en su dispositivo; puede eliminarlos en la configuración del navegador.",
   "Cloudflare entrega las páginas y ve datos técnicos como la dirección IP. Ayuda a elegir el idioma según el país."
  ],
  "contact": [
   "Contacto",
   "¿Encontró un error en los números o en la traducción? Escríbanos, lo comprobaremos y corregiremos.",
   "Email: info@soavtor.org"
  ]
 },
 "nf": [
  "Esta página se ha ido con la corriente",
  "Esta página no existe. El bosque sigue en su lugar.",
  "Al simulador"
 ]
};
