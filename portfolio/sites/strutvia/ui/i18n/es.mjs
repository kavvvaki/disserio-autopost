// Spanish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "nav": {
  "build": "Tallería",
  "tasks": "Tareas",
  "kinds": "Tipos de puente",
  "why": "Cómo funciona",
  "projects": "Mis proyectos",
  "help": "Ayuda"
 },
 "home": {
  "h": "Construye un puente. Mira si aguanta.",
  "lead": "Conecta los puntos, elige el material y pasa un camión. El sitio calcula la fuerza en cada elemento y muestra cuál cede primero.",
  "go": "Empezar a construir",
  "see": "Ver tareas",
  "demo": "Mueve el deslizador para cargar el puente",
  "holds": "Aguanta",
  "falls": "Roto",
  "stepsH": "Cómo funciona",
  "steps": [
   [
    "Elige una tarea",
    "Un arroyo, un desfiladero, una grúa o un tren. La primera tarda un minuto."
   ],
   [
    "Conecta los puntos",
    "Arrastra de punto a punto. Los triángulos dan rigidez al armazón."
   ],
   [
    "Haz la prueba",
    "La carga cruza el puente y verás la fuerza en cada elemento."
   ]
  ],
  "tasksH": "Diez tareas, desde un arroyo hasta un tren",
  "learnH": "Qué aprenderás",
  "learn": [
   [
    "Triángulos",
    "Un cuadrado se dobla en sus uniones, un triángulo no."
   ],
   [
    "Trayectoria de la carga",
    "Cada tonelada debe llegar a los extremos. Verás cómo."
   ],
   [
    "Compresión",
    "Los elementos comprimidos tienden a doblarse hacia los lados, por eso deben ser cortos y gruesos."
   ],
   [
    "Tensión",
    "Los elementos en tensión pueden ser largos y finos. Un cable solo hace esto."
   ],
   [
    "Pérdida de estabilidad",
    "El doble de largo significa cuatro veces menos resistencia a la compresión."
   ]
  ],
  "faqH": "Preguntas y respuestas",
  "faq": [
   [
    "¿Necesito registrarme?",
    "No. Abre la tallería y construye. Tus diseños se quedan en el navegador."
   ],
   [
    "¿Es real el cálculo?",
    "Sí, para un armazón plano con nudos articulados: es el método que aprenden primero los ingenieros. No incluye viento, vibraciones, fatiga del metal ni la resistencia de los nudos."
   ],
   [
    "¿Puedo diseñar un puente real con esto?",
    "No. Es una herramienta de aprendizaje sin márgenes de seguridad. Las estructuras reales las diseñan ingenieros colegiados."
   ],
   [
    "¿Para qué sirven las estrellas?",
    "Por tener poco peso comparado con una solución ligera hallada por ordenador. Puede que no sea la más ligera posible."
   ],
   [
    "¿Funciona en el móvil?",
    "Sí. Dibuja con un dedo, mueve y haz zoom con dos."
   ]
  ]
 },
 "ed": {
  "task": "Tarea {n} de {m}",
  "parts": "Elementos",
  "actions": "Acciones",
  "select": "Seleccionar",
  "redo": "Rehacer",
  "zin": "Acercar",
  "zout": "Alejar",
  "fit": "Ver todo",
  "full": "Pantalla completa",
  "outline": "Contorno de la solución",
  "grid": "Paso de rejilla",
  "pier": "Apoyo",
  "pierT": "Se apoya en el lecho del río. Pulsa un punto debajo de la carretera.",
  "pierMax": "Máximo 6 apoyos.",
  "params": "Propiedades",
  "length": "Longitud",
  "perM": "Peso por metro",
  "maxLen": "Elemento más largo",
  "push": "Compresión",
  "pull": "Tensión",
  "never": "no se puede",
  "price": "Precio por metro",
  "cost": "Coste",
  "budget": "Presupuesto",
  "mass": "Peso",
  "replace": "Cambiar material",
  "pick": "Pulsa un elemento para ver su fuerza y longitud.",
  "used": "Carga",
  "force": "Fuerza",
  "check": "Prueba del puente",
  "wait": "Sin probar aún",
  "going": "Probando",
  "passed": "Aguantó",
  "failed": "Falló",
  "peak": "Elemento más cargado",
  "sag": "Flecha",
  "run": "Hacer la prueba",
  "stop": "Volver al dibujo",
  "over": "El presupuesto se ha excedido por {n}, así que no habrá más de una estrella.",
  "ref": "Las estrellas comparan el peso con una solución ligera que hemos encontrado.",
  "saved": "Guardado",
  "noSave": "Este navegador no permite guardar. Descarga el archivo.",
  "clearAsk": "¿Eliminar todos los elementos? Puedes deshacerlo.",
  "yes": "Sí, eliminar",
  "no": "Cancelar",
  "close": "Cerrar",
  "more": "Más",
  "diffL": "Dificultad",
  "diff": [
   "Fácil",
   "Media",
   "Difícil",
   "Muy difícil",
   "Experto"
  ],
  "done": "Hecho",
  "prev": "Tareas anteriores",
  "next": "Más tareas",
  "hint": "Pista",
  "hintN": "Pista {n} de 3",
  "ghost": "El contorno de una solución válida está en el campo. Dibuja encima.",
  "another": "Siguiente pista",
  "tip": "Conecta los nudos formando triángulos: así el armazón será más rígido.",
  "pause": "Pausa",
  "play": "Continuar",
  "toBad": "Hasta el fallo",
  "again": "Ver de nuevo",
  "graph": "Carga en el elemento más crítico durante la prueba",
  "place": "Posición en la prueba",
  "empty": "Nada sostiene la carretera aún. Dibuja al menos un elemento.",
  "floating": "Algunos elementos no están conectados a los extremos ni a la carretera. Únelos al resto.",
  "swing": "El nudo marcado oscila libremente. Cierra un triángulo a su alrededor.",
  "fix": {
   "bent": "Consejo: divide el elemento con un nudo en el medio o elige uno más grueso.",
   "crushed": "Consejo: añade una segunda vía de carga junto a este elemento.",
   "torn": "Consejo: elige un material más resistente o añade otro elemento cerca."
  },
  "units": "Unidades",
  "metric": "Metros, toneladas",
  "imperial": "Pies, libras",
  "projH": "Mis proyectos",
  "projT": "Los proyectos se guardan en este navegador. Para moverlos a otro dispositivo, descarga el archivo.",
  "projNew": "Guardar dibujo actual",
  "projName": "Nombre del proyecto",
  "projNone": "Aún no hay proyectos.",
  "open": "Abrir",
  "rename": "Renombrar",
  "copy": "Duplicar",
  "del": "Eliminar",
  "undoDel": "Recuperar",
  "file": "Descargar archivo",
  "load": "Abrir archivo",
  "bad": "Este archivo no es un dibujo de Strutvia.",
  "png": "Guardar como imagen",
  "print": "Imprimir",
  "parts2": "Elementos: {n}",
  "helpH": "Ayuda",
  "keys": [
   [
    "Arrastra de punto a punto",
    "dibuja un elemento"
   ],
   [
    "Pulsa un elemento",
    "ver y cambiarlo"
   ],
   [
    "Dos dedos o la rueda del ratón",
    "mover y hacer zoom"
   ],
   [
    "Flechas y Enter",
    "dibujar con el teclado"
   ],
   [
    "Ctrl Z, Ctrl Y",
    "deshacer, rehacer"
   ],
   [
    "Delete",
    "eliminar elemento"
   ],
   [
    "T",
    "hacer la prueba"
   ],
   [
    "H",
    "pista"
   ]
  ],
  "tourAgain": "Ver la lección de nuevo",
  "skip": "Saltar",
  "tour": [
   "Elige con qué construir. Madera basta para el primer puente.",
   "Pulsa el punto en el extremo, debajo de la carretera.",
   "Arrastra hasta el medio de la carretera y suelta. El elemento se colocará.",
   "Ahora haz la prueba y mira pasar el coche."
  ],
  "list": "Lista de todos los elementos",
  "from": "Desde",
  "to": "Hacia"
 },
 "tasks": {
  "plank": [
   "Un puntal transmite el peso del centro de la carretera al extremo.",
   "La carretera se flecta en el centro. Algo debe sostenerla por debajo.",
   "Coloca una viga desde el punto bajo del extremo hasta el centro."
  ],
  "river": [
   "Una carretera larga necesita un apoyo bajo cada nudo.",
   "Los tres nudos centrales de la carretera necesitan ayuda.",
   "Puntales desde ambos extremos sostienen los nudos exteriores. Cuelga el centro entre ellos con un pequeño triángulo."
  ],
  "air": [
   "Una celosía se sitúa sobre la carretera cuando no hay apoyo debajo.",
   "Construye una fila de triángulos sobre la carretera.",
   "Haz la celosía más alta en el centro: ahí la fuerza es mayor."
  ],
  "arch": [
   "Un arco convierte la carga en presión sobre los extremos.",
   "Empieza desde los puntos más bajos de los muros y sube hacia el centro.",
   "Une el arco a la carretera con postes cortos y añade diagonales."
  ],
  "mast": [
   "Los cables sostienen una carretera larga desde un mástil.",
   "Pon un mástil en el apoyo central y hazlo alto.",
   "Extiende cables desde la cima hasta los nudos de la carretera y anclalos en ambos extremos."
  ],
  "wood": [
   "La madera prefiere la compresión y evita la tensión.",
   "Usa elementos cortos y un arco: casi todo estará en compresión.",
   "Evita la compresión en elementos largos o se doblarán hacia los lados."
  ],
  "crate": [
   "Un soporte tira arriba y empuja abajo.",
   "Sujeta la caja con un cable desde el punto más alto del muro.",
   "Bajo el cable, pon un puntal hacia el muro y divídelo con triángulos."
  ],
  "tower": [
   "El viento carga un soporte e intenta levantar el otro.",
   "Cuatro niveles de cruces son más rígidos que dos postes altos.",
   "Haga los soportes más gruesos en la base, donde la compresión es mayor."
  ],
  "roof": [
   "Una cercha de techo deja el salón vacío.",
   "Todos los elementos deben quedar sobre el salón. Construya una celosía entre los muros.",
   "La parte superior se comprime y la inferior se tracciona: haga la parte superior más gruesa."
  ],
  "train": [
   "Un tren carga todo el puente a la vez.",
   "Use los muros profundos: un arco desde los puntos más bajos soporta casi todo.",
   "Asigne un poste a cada nodo de la carretera y refuerce cada tramo con una diagonal."
  ],
  "free": [
   "Su vano, su carga, sus reglas.",
   "Empiece con una carga ligera y auméntela cuando el puente resista.",
   "Añada pilares donde el vano sea demasiado largo."
  ]
 }
};
