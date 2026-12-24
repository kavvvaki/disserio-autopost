// Spanish. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferencial",
  "lines": [
   "Rueda izquierda",
   "Rueda derecha"
  ],
  "turn": "Ángulo del árbol de transmisión",
  "name": "Diferencial",
  "title": "Cómo funciona un diferencial: modelo 3D interactivo",
  "description": "Conduzca el eje por una curva, ponga una rueda sobre hielo y bloquee el diferencial. Observe cómo cambian la velocidad, el par motor y la tracción de cada rueda.",
  "lead": "En una curva, la rueda exterior recorre más distancia que la interior. El diferencial permite que giren a distintas velocidades y siga impulsando ambas.",
  "strokes": [
   [
    "Abierto",
    "Las ruedas pueden girar a distintas velocidades, pero ambas reciben siempre el mismo par motor."
   ],
   [
    "Bloqueado",
    "Ambas ruedas giran como una sola. La rueda con agarre puede absorber casi todo el par motor."
   ]
  ],
  "groups": [
   [
    "Reducción final",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Diferencial",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Eje",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Dientes",
  "spin": "Velocidad",
  "leftW": "Rueda izquierda",
  "rightW": "Rueda derecha",
  "final": "Relación de transmisión final",
  "track": "Distancia entre ruedas",
  "k": {
   "turn": "Radio de giro",
   "left": "Agarre, rueda izquierda",
   "right": "Agarre, rueda derecha",
   "torque": "Par en el eje",
   "speed": "Velocidad del coche",
   "lock": "Diferencial"
  },
  "r": {
   "pull": "Tracción del eje, N",
   "tr": "Par, rueda derecha, N·m",
   "tl": "Par, rueda izquierda, N·m",
   "nl": "Rueda izquierda, rpm",
   "nr": "Rueda derecha, rpm",
   "cage": "Portasatélites, rpm",
   "spider": "Satélites en su eje, rpm",
   "hill": "Pendiente que un coche de 1600 kg puede subir, %",
   "used": "Par que llega al suelo, %",
   "scrub": "Torsión entre las ruedas, N·m"
  },
  "shareH": "Qué rueda recibe la potencia",
  "energy": {
   "left": "Izquierda",
   "right": "Derecha"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "rpm",
   "turns": "vueltas",
   "straight": "recto"
  },
  "warn": {
   "spin": "Una rueda patina. La otra no recibe más par que la que patina, por lo que el coche apenas avanza.",
   "both": "Ambas ruedas patinan: hay más par del que el suelo puede soportar.",
   "wind": "Bloqueado en curva: las ruedas no pueden girar a distintas velocidades, por lo que los neumáticos patinan y el eje se tuerce."
  },
  "strokesH": "Abierto y bloqueado",
  "parts": {
   "pinion": [
    "Piñón de ataque",
    "Transmite la rotación del árbol de transmisión al eje y la gira 90°.",
    "Si falla: un piñón desgastado zumba bajo carga y luego pierde dientes."
   ],
   "crown": [
    "Corona",
    "Tiene casi cuatro veces más dientes que el piñón, por lo que gira más lento y con más par motor.",
    "Si falla: el eje golpea una vez por vuelta y se pierde la tracción."
   ],
   "cage": [
    "Portasatélites",
    "Va atornillado a la corona y hace girar los engranajes pequeños con ella.",
    "Si falla: los engranajes pierden su alineación y se rompen."
   ],
   "spiders": [
    "Satélites",
    "En una recta no giran sobre su eje. En una curva ruedan: una rueda se frena y la otra se acelera.",
    "Si fallan: tras un patinaje prolongado sin suficiente aceite, se gripan en el eje."
   ],
   "sides": [
    "Engranajes laterales",
    "Uno para cada rueda. Ambos tocan los mismos satélites, por lo que reciben el mismo par motor.",
    "Si uno falla: ninguna rueda recibe tracción."
   ],
   "shafts": [
    "Semiejes",
    "Transmiten el par motor desde los engranajes laterales a las ruedas.",
    "Si uno se rompe: un diferencial abierto deja de transmitir tracción a ambas ruedas."
   ],
   "wheels": [
    "Ruedas",
    "Los puntos blancos muestran cuánto ha girado cada rueda.",
    "Si los neumáticos tienen tamaños distintos: los satélites giran constantemente y se desgastan."
   ],
   "housing": [
    "Carcasa del eje",
    "Mantiene los engranajes en su sitio, retiene el aceite y soporta el peso del coche.",
    "Si falla: el aceite se escapa por los retenes y los engranajes trabajan en seco."
   ]
  },
  "tries": [
   [
    "Girar en una curva cerrada",
    "Ajuste el radio a 5 m. La rueda exterior gira un 35 % más rápido que la interior, y el par motor se mantiene igual."
   ],
   [
    "Poner una rueda sobre hielo",
    "Reduzca el agarre de la rueda izquierda a 0,05. La rueda derecha está en carretera seca, pero la tracción cae a 400 N."
   ],
   [
    "Bloquear",
    "El mismo hielo en recta, pero bloqueado. La rueda seca absorbe el par motor y la tracción vuelve a 1804 N."
   ],
   [
    "Bloquear en una curva",
    "Ahora el bloqueo es perjudicial: los neumáticos deben deslizar y las ruedas trabajan la una contra la otra."
   ]
  ],
  "modelText": [
   "Las velocidades son exactas: derivan del número de dientes, el radio de giro y los 1,5 m entre ruedas. Los dientes son engranajes cónicos reales.",
   "El par motor está simplificado. Un diferencial abierto lo divide equitativamente, y la rueda con menos agarre marca el límite. Cada rueda soporta 4000 N y tiene un radio de 0,31 m.",
   "La velocidad de rotación de una rueda que patina es solo ilustrativa. No se incluye la fricción interna de los engranajes, el deslizamiento del neumático ni la transferencia de peso en curva. Con el bloqueo en curva, la tensión se estima según el agarre del neumático más débil.",
   "Los diferenciales de deslizamiento limitado reales trabajan entre estos dos estados."
  ]
 },
 "brake": {
  "short": "Freno",
  "step": "Paso",
  "lines": [
   "Velocidad",
   "Temperatura del disco"
  ],
  "turn": "Momento de la frenada",
  "name": "Freno de disco",
  "title": "Funcionamiento de un freno de disco: modelo 3D interactivo",
  "description": "Detenga un coche desde cualquier velocidad y vea a dónde va la energía. Cambie la presión, el tamaño del disco y del pistón, repita la frenada y observe el desvanecimiento del freno.",
  "lead": "Un freno convierte el movimiento en calor. Pulse el pedal y, en pocos segundos, el disco absorbe toda la energía que el motor entregó al coche.",
  "strokes": [
   [
    "Primer tercio",
    "Ahora se disipa más de la mitad de la energía, ya que esta aumenta con el cuadrado de la velocidad."
   ],
   [
    "Segunda tercera parte",
    "El coche va más lento, por lo que el disco se calienta menos."
   ],
   [
    "Última tercera parte",
    "Solo queda aproximadamente una décima parte de la energía."
   ]
  ],
  "groups": [
   [
    "Gira con la rueda",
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
    "Sostiene",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Temperatura superficial",
  "thick": "Espesor",
  "muN": "Menor fricción",
  "clampN": "Fuerza de sujeción",
  "press": "Presión",
  "mass": "Carga en esta rueda",
  "k": {
   "speed": "Velocidad",
   "bar": "Presión de frenado",
   "disc": "Diámetro del disco",
   "bore": "Diámetro del pistón",
   "stops": "Frenadas consecutivas"
  },
  "r": {
   "dist": "Distancia de frenado, m",
   "peak": "Superficie más caliente, °C",
   "time": "Tiempo, s",
   "decel": "Deceleración media, g",
   "clamp": "Fuerza de sujeción, kN",
   "torque": "Par de frenado, N·m",
   "power": "Potencia inicial, kW",
   "heat": "Calor por frenada, kJ",
   "bulk": "Disco tras la frenada, °C",
   "mu": "Menor fricción de las pastillas"
  },
  "shareH": "Cuando se disipa la energía",
  "energy": {
   "first": "Primer tercio",
   "second": "Segundo tercio",
   "third": "Último tercio"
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
   "never": "El coche no se detiene en 90 segundos.",
   "fade": "Fading: las pastillas están demasiado calientes y tienen menos agarre. La presión del pedal es la misma, pero la distancia aumenta.",
   "slip": "El neumático está al límite. Más presión no acorta la frenada; aquí actuaría el ABS."
  },
  "strokesH": "Una frenada en tres partes",
  "parts": {
   "disc": [
    "Disco de freno",
    "Gira con la rueda y absorbe el calor. Los canales entre sus dos mitades bombean aire a través de él.",
    "Si falla: un disco sobrecalentado se deforma y el pedal vibra."
   ],
   "pads": [
    "Pastillas de freno",
    "Dos bloques presionan el disco desde ambos lados. Su fricción genera el par de frenado.",
    "Si se desgastan: el metal roza con el metal y raya el disco."
   ],
   "piston": [
    "Pistón",
    "El fluido lo empuja y este presiona la pastilla interna contra el disco.",
    "Si se gripa: la pastilla roza constantemente y el disco se sobrecalienta."
   ],
   "caliper": [
    "Pinza flotante",
    "Cuando el pistón empuja en un sentido, la pinza se desliza en el otro y acerca la pastilla exterior.",
    "Si se atasca: solo funciona una pastilla y se desgasta rápidamente."
   ],
   "bracket": [
    "Soporte y pasadores",
    "Sujeta la pinza al eje y permite que se deslice sobre dos pasadores.",
    "Si los pasadores se oxidan: la pinza no puede centrarse sobre el disco."
   ],
   "line": [
    "Latiguillo de freno",
    "Transmite la presión del pedal. El fluido casi no se comprime, por lo que la fuerza llega de inmediato.",
    "Si entra aire o vapor: el pedal se va al fondo y el freno no muerde."
   ],
   "hub": [
    "Buje",
    "Une el disco, la rueda y el rodamiento.",
    "Si el rodamiento se desgasta: la rueda zumba y el disco oscila."
   ]
  },
  "tries": [
   [
    "Duplique la velocidad",
    "Frene desde 200 km/h en lugar de 100. La distancia es casi cuatro veces mayor: 268 m en lugar de 64 m."
   ],
   [
    "Sobrecaliente los frenos",
    "Diez frenadas seguidas. El disco supera los 550 °C y la última frenada es casi un 50 % más larga que la primera."
   ],
   [
    "Presione más fuerte",
    "A 120 bar el neumático llega a su límite. La distancia es de 41 m, y a 100 bar es la misma."
   ],
   [
    "Instale un disco más grande",
    "Las mismas diez frenadas con un disco de 360 mm. Tiene más masa y un brazo de palanca más largo: 54 m en lugar de 95 m."
   ]
  ],
  "modelText": [
   "La fuerza de cierre es exacta: presión por área del pistón. La pastilla exterior se presiona con la misma fuerza.",
   "La frenada se calcula en pasos pequeños: velocidad, distancia y el calor que entra en el disco. Una rueda soporta 400 kg, el neumático tiene un agarre de 0,95 y todo el calor va al disco.",
   "La fricción de la pastilla es de 0,40 hasta 350 °C y luego cae a la mitad a los 650 °C. Es una curva típica, no de un producto específico. Las pastillas reales varían mucho.",
   "El disco es de fundición gris. La temperatura superficial se calcula con la fórmula de flujo térmico en un cuerpo grueso, por lo que es una estimación. No se consideran puntos calientes, velocidad del aire ni transferencia de carga hacia adelante."
  ]
 },
 "pump": {
  "short": "Bomba",
  "lines": [
   "Caudal",
   "Promedio"
  ],
  "turn": "Ángulo del engranaje conductor",
  "name": "Bomba de engranajes",
  "title": "Cómo funciona una bomba de engranajes: modelo 3D interactivo",
  "description": "Siga el aceite alrededor de los engranajes y vea por qué no retrocede. Cambie la presión, la velocidad, el juego y la viscosidad del aceite para ver el caudal y el rendimiento.",
  "lead": "Dos engranajes transportan el aceite por el exterior y cierran el paso de retorno donde se encuentran. Estas bombas alimentan el aceite de motores, excavadoras y prensas.",
  "strokes": [
   [
    "Expulsión",
    "Un diente entra en el hueco y empuja el aceite hacia la salida."
   ],
   [
    "Llenado",
    "Los dientes se separan, el espacio aumenta y el aceite entra por la admisión."
   ],
   [
    "Transporte",
    "La pared cierra el hueco. El aceite viaja con el engranaje."
   ],
   [
    "Hacia la salida",
    "El hueco llega a la salida y encuentra alta presión."
   ]
  ],
  "groups": [
   [
    "Engranajes",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Carcasa",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Soportes",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Dientes",
  "dia": "Diámetro exterior",
  "load": "Carga en un engranaje",
  "module": "Módulo del diente",
  "k": {
   "bar": "Presión",
   "rpm": "Velocidad",
   "gap": "Juego de punta",
   "oil": "Viscosidad del aceite",
   "z": "Dientes",
   "width": "Ancho del engranaje"
  },
  "r": {
   "real": "Caudal, l/min",
   "eff": "Rendimiento, %",
   "V": "Desplazamiento, cm³ por revolución",
   "leak": "Fuga de retorno, l/min",
   "ev": "Rendimiento volumétrico, %",
   "torque": "Par de torsión en el eje, N·m",
   "pin": "Potencia de entrada, kW",
   "out": "Potencia hidráulica, kW",
   "ripple": "Pulsación de la entrega, %",
   "speed": "Velocidad en la punta del diente, m/s",
   "force": "Carga lateral en un engranaje, kN"
  },
  "shareH": "A dónde va la potencia",
  "energy": {
   "oil": "Al aceite",
   "leak": "Fugas",
   "drag": "Fricción"
  },
  "u": {
   "bar": "bar",
   "rpm": "rpm",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/min"
  },
  "warn": {
   "dry": "No sale nada: todo el aceite se fuga hacia atrás por las holguras.",
   "fill": "Demasiado rápido: las cavidades pueden no llenarse a tiempo y la bomba empieza a cavitar.",
   "worn": "Se fuga un tercio del aceite o más. Así se comporta una bomba desgastada."
  },
  "strokesH": "El recorrido de una cavidad",
  "parts": {
   "drive": [
    "Engranaje de mando",
    "El motor lo hace girar y este mueve al segundo engranaje.",
    "Si falla: los dientes rayados por la suciedad dejan pasar el aceite hacia atrás."
   ],
   "driven": [
    "Engranaje conducido",
    "Gira en sentido contrario y transporta su mitad de aceite.",
    "Si se gripa: el eje se rompe o el accionamiento se detiene."
   ],
   "body": [
    "Cuerpo",
    "La pared casi toca los dientes y cierra el aceite en las cavidades.",
    "Si se desgasta: la presión empuja los engranajes hacia la entrada y rozan la pared."
   ],
   "cover": [
    "Tapa",
    "Cierra los extremos de los engranajes. La holgura aquí es tan importante como en las puntas.",
    "Si se dobla: el aceite se fuga por las caras de los engranajes."
   ],
   "bushes": [
    "Rodamientos",
    "Soportan la carga lateral, ya que la presión empuja ambos engranajes hacia la entrada.",
    "Si se desgastan: los engranajes se descentran y dañan el cuerpo."
   ],
   "seal": [
    "Retén",
    "Evita que el aceite escape por donde el eje sale de la tapa.",
    "Si falla: la bomba gotea o aspira aire."
   ],
   "ports": [
    "Entrada y salida",
    "El azul es aceite del tanque, el naranja es aceite bajo presión.",
    "Si la entrada es muy estrecha: la bomba aúlla y el metal se pica."
   ]
  },
  "tries": [
   [
    "Desgaste de la bomba",
    "Aumente la holgura de la punta de 25 a 80 µm. La fuga crece con el cubo de la holgura: 33 veces."
   ],
   [
    "Caliente el aceite",
    "El aceite caliente es fluido. Con 10 mPa·s y 50 µm, la bomba pierde casi un tercio de su entrega."
   ],
   [
    "Use menos dientes",
    "Nueve dientes en lugar de doce: la entrega pulsa más, 23 % en lugar de 18 %."
   ],
   [
    "Gire lentamente",
    "A 200 rpm con una holgura de 60 µm, todo se fuga hacia atrás y no sale nada."
   ]
  ],
  "modelText": [
   "La geometría y el desplazamiento son exactos para dientes de evolvente reales: módulo 3 mm, ángulo de presión 20°. La pulsación proviene del movimiento del punto de contacto de los dientes.",
   "La fuga es un flujo laminar a través de una ranura estrecha en las puntas de los dientes y en las caras de los engranajes. Crece con el cubo de la holgura y disminuye con la viscosidad.",
   "La fricción cuenta el aceite cizallado en las holguras más el 3,5 % del par de presión. Las bombas reales pierden más en los rodamientos y retenes.",
   "El hueco amarillo se marca solo para que se pueda seguir. El límite de velocidad de 9 m/s es una regla empírica."
  ]
 },
 "motor": {
  "short": "Motor eléctrico",
  "best": "Máximo {v} a {n} rpm",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Ángulo del rotor",
  "name": "Motor eléctrico",
  "title": "Cómo funciona un motor eléctrico sin escobillas: modelo 3D interactivo",
  "description": "Observe cómo la corriente recorre las bobinas y arrastra los imanes. Cambie el voltaje, la corriente, las espiras y los polos para ver el par motor, la velocidad y el calor.",
  "lead": "Tres grupos de bobinas se activan por turnos y los imanes los siguen. Motores como este impulsan coches eléctricos, patinetes, drones y herramientas.",
  "strokes": [
   [
    "Lidera la fase A",
    "Las bobinas A llevan la corriente más fuerte y ejercen la mayor tracción."
   ],
   [
    "Lidera la fase B",
    "La corriente se ha desplazado a las bobinas B y el campo ha girado con ella."
   ],
   [
    "Lidera la fase C",
    "Las bobinas C toman el control. Luego es el turno de A otra vez."
   ]
  ],
  "groups": [
   [
    "Detenido",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Gira",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Entre ellos",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Imanes",
  "field": "Campo en el entrehierro",
  "heat": "Calor",
  "temp": "Temperatura",
  "slots": "Dientes del estátor",
  "kt": "Par por amperio",
  "length": "Longitud del núcleo",
  "k": {
   "rpm": "Velocidad",
   "amp": "Corriente",
   "volt": "Tensión de alimentación",
   "turns": "Vueltas por bobina",
   "poles": "Imanes"
  },
  "r": {
   "torque": "Par, N·m",
   "out": "Potencia, kW",
   "eff": "Eficiencia, %",
   "i": "Corriente real, A",
   "emf": "Fuerza contraelectromotriz, V",
   "room": "Tensión disponible, V",
   "free": "Velocidad máxima, rpm",
   "copper": "Calor en el cobre, W",
   "iron": "Calor en el hierro, W",
   "temp": "Temperatura del bobinado, °C",
   "freq": "Frecuencia de corriente, Hz"
  },
  "shareH": "Destino de la potencia",
  "energy": {
   "work": "Al eje",
   "copper": "Cobre",
   "iron": "Hierro y rodamientos"
  },
  "u": {
   "rpm": "rpm",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Sobrecalentamiento: el bobinado superaría los 155 °C si funcionara así durante mucho tiempo. El aislamiento se quema.",
   "fast": "Sin par motor: a esta velocidad los imanes generan tanto voltaje como el suministro, por lo que no fluye corriente.",
   "weak": "No hay suficiente voltaje para la corriente completa a esta velocidad."
  },
  "strokesH": "La corriente circula",
  "parts": {
   "stator": [
    "Núcleo del estátor",
    "Láminas de acero delgadas con doce dientes. Conducen el campo magnético al rotor.",
    "Si las láminas se tocan: las corrientes parásitas calientan el acero."
   ],
   "coils": [
    "Bobinas",
    "La corriente convierte cada diente en un imán. El naranja y el azul muestran las dos direcciones.",
    "Si el aislamiento se quema: las espiras entran en cortocircuito y el motor se detiene."
   ],
   "magnets": [
    "Imanes",
    "Los polos norte y sur se alternan. Las bobinas atraen unos y repelen otros.",
    "Si se sobrecalientan: pierden su fuerza de forma permanente."
   ],
   "rotor": [
    "Núcleo del rotor",
    "Sujeta los imanes y cierra el circuito del campo. Los agujeros lo hacen más ligero.",
    "Si un imán se suelta: roza el estátor."
   ],
   "shaft": [
    "Eje",
    "Transmite el par motor. La chaveta evita que la polea patine.",
    "Si se dobla: el espacio estrecho se cierra por un lado."
   ],
   "bearings": [
    "Rodamientos",
    "Mantienen el rotor centrado, a un milímetro de los dientes.",
    "Si se desgastan: el motor zumba y luego el rotor toca el estátor."
   ],
   "housing": [
    "Carcasa",
    "Sus aletas disipan el calor al aire.",
    "Si se cubre de suciedad: el motor se sobrecalienta con carga normal."
   ],
   "cover": [
    "Tapa frontal",
    "Sujeta el rodamiento delantero y cierra las bobinas.",
    "Si está floja: el rotor se desalinea."
   ]
  },
  "tries": [
   [
    "Encuentre la velocidad máxima",
    "Solicite 3500 rpm. Los imanes giratorios generan más voltaje que el suministro y el par motor desaparece."
   ],
   [
    "Menos espiras",
    "Seis espiras en lugar de doce: el motor supera las 5000 rpm, pero ofrece la mitad de par por amperio."
   ],
   [
    "Sobrecárguelo",
    "El triple de corriente da el triple de par y casi nueve veces más calor en el cobre."
   ],
   [
    "Reduzca el voltaje a la mitad",
    "A 24 V el motor tiene la misma fuerza, pero su velocidad máxima es la mitad."
   ]
  ],
  "modelText": [
   "La corriente, la frecuencia y el orden de las bobinas son exactos para un accionamiento ideal que mantiene la corriente sincronizada con el rotor.",
   "El par motor proviene del campo en el entrehierro (0,85 T), la longitud del cable y el factor de bobinado: 0,866 con 8 imanes, 0,933 con 10 y 14.",
   "La pérdida en el cobre deriva de la resistencia del cable al calentarse. Las pérdidas en el hierro y la temperatura son estimaciones: 0,9 °C por vatio tras un funcionamiento prolongado.",
   "No se consideran las pulsaciones de par, el debilitamiento de los imanes por calor ni el funcionamiento por encima de la velocidad máxima mediante el debilitamiento del campo."
  ]
 },
 "nav": {
  "menu": "Menú",
  "mechs": "Mecanismos",
  "practice": "Práctica",
  "workshop": "Taller de engranajes",
  "sheets": "Hojas de trabajo",
  "experiments": "Experimentos",
  "saved": "Mis experimentos",
  "glossary": "Glosario",
  "method": "Cómo calculamos",
  "pricing": "Planes"
 },
 "cat": {
  "title": "Mecanismos en 3D: motor, engranajes, freno, bomba, motor eléctrico",
  "description": "Modelos 3D funcionales de seis mecanismos y una lista de todas sus piezas. Ábralo en el laboratorio, desármelo y cambie sus dimensiones.",
  "lead": "Cada uno funciona, se puede desarmar y modificar.",
  "find": "Buscar un mecanismo o pieza",
  "parts": "Todas las piezas",
  "none": "No se encontró nada. Intente con otra palabra.",
  "more": "Descripción"
 },
 "exp": {
  "title": "Experimentos con mecanismos",
  "description": "Experimentos listos: ponga una rueda sobre hielo, sobrecaliente un freno, desgaste una bomba o rompa un motor. Cada uno se abre en el laboratorio ya configurado.",
  "lead": "Un clic lo configura todo. Luego cambie lo que desee."
 },
 "prac": {
  "title": "Práctica: ¿conoce las piezas?",
  "description": "Diez preguntas rápidas sobre las piezas de un motor, caja de cambios, diferencial, freno, bomba y motor eléctrico. Las respuestas se comprueban al instante.",
  "lead": "Diez preguntas. Identifica la pieza por su imagen o por su función.",
  "start": "Empezar",
  "which": "¿Qué pieza es esta?",
  "does": "¿Qué pieza realiza esta función?",
  "right": "Correcto",
  "wrong": "No, esto es: {x}",
  "next": "Siguiente",
  "of": "Pregunta {a} de {b}",
  "score": "{a} de {b}",
  "again": "Inténtalo de nuevo",
  "best": "Mejor resultado: {a} de {b}",
  "review": "Vale la pena revisarlo",
  "all": "Todos los mecanismos"
 },
 "saved": {
  "title": "Mis experimentos",
  "description": "Experimentos guardados en el laboratorio.",
  "lead": "Se guardan solo en este navegador. Para abrirlos en otro lugar, copia el enlace.",
  "empty": "Aún no hay nada aquí. Cambia algo en el laboratorio y pulsa Guardar.",
  "open": "Abrir",
  "copy": "Copiar enlace"
 },
 "gl": {
  "title": "Glosario de mecanismos",
  "description": "Breves explicaciones de los términos usados en los modelos: par motor, relación de transmisión, módulo, relación de compresión, desvanecimiento de frenado, cilindrada y otros.",
  "lead": "Cada término en una o dos frases.",
  "terms": [
   [
    "Juego entre dientes",
    "El pequeño espacio entre los dientes que engranan. Sin él, los engranajes se atascan al calentarse."
   ],
   [
    "Fatiga de los frenos",
    "Pérdida de fuerza de frenado cuando las pastillas se calientan demasiado."
   ],
   [
    "Cavitación",
    "Burbujas que se forman donde la presión del líquido baja demasiado. Al colapsar, pican el metal."
   ],
   [
    "Relación de compresión",
    "Cuántas veces se reduce el volumen sobre el pistón desde su punto más bajo al más alto."
   ],
   [
    "Cociente de contacto",
    "Cuántos pares de dientes trabajan simultáneamente en promedio. Debe ser superior a uno para evitar sacudidas en la transmisión."
   ],
   [
    "Cilindrada",
    "El volumen que una bomba o un motor desplaza en un ciclo completo."
   ],
   [
    "Eficiencia",
    "La parte de la energía suministrada que se convierte en trabajo útil."
   ],
   [
    "Coeficiente de fricción",
    "Qué tan grande es la fricción en comparación con la fuerza que presiona dos superficies."
   ],
   [
    "Relación de transmisión",
    "Cuántas veces gira la entrada por cada vuelta de la salida."
   ],
   [
    "Evolvente",
    "La curva de un diente de engranaje. Los engranajes con este perfil giran uniformemente incluso si están ligeramente separados."
   ],
   [
    "Módulo",
    "El tamaño del diente: diámetro primitivo dividido por el número de dientes. Los engranajes solo engranan si sus módulos coinciden."
   ],
   [
    "Círculo de paso",
    "El círculo imaginario sobre el cual dos engranajes ruedan sin deslizar."
   ],
   [
    "Potencia",
    "Trabajo realizado por segundo. En rotación es el par motor por la velocidad."
   ],
   [
    "Ángulo de presión",
    "El ángulo con el que un diente empuja a otro. Normalmente es de 20 grados."
   ],
   [
    "Carrera",
    "La trayectoria del pistón de un extremo al otro."
   ],
   [
    "Par motor",
    "Fuerza de giro: la fuerza multiplicada por la longitud de la palanca."
   ],
   [
    "Socavado",
    "Un adelgazamiento en la raíz del diente en engranajes con pocos dientes. La herramienta de corte lo produce."
   ],
   [
    "Viscosidad",
    "Qué tan espeso es un líquido. El aceite caliente es más fluido que el aceite frío."
   ]
  ]
 },
 "meth": {
  "title": "Cómo calcula Mechanica",
  "description": "Qué es exacto en nuestros modelos, qué es simplificado y qué se omite en cada mecanismo.",
  "lead": "Cada número tiene una de tres etiquetas. A continuación se explica su significado."
 },
 "ws": {
  "title": "Generador de engranajes: archivos STL, DXF y SVG",
  "description": "Diseña un par de engranajes, una corona o un conjunto planetario, observa su engrane y descarga archivos para impresión 3D, corte láser o CAD.",
  "h1": "Taller de engranajes",
  "lead": "Define el tamaño, observa el engrane y descarga los archivos para impresora 3D, láser o CAD.",
  "kinds": [
   "Dos engranajes",
   "Engranaje en una corona",
   "Conjunto planetario"
  ],
  "k": {
   "m": "Módulo, mm",
   "z1": "Dientes, primer engranaje",
   "z2": "Dientes, segundo engranaje",
   "zs": "Dientes, engranaje solar",
   "zp": "Dientes, satélite",
   "zr": "Dientes, corona",
   "n": "Número de satélites",
   "angle": "Ángulo de presión",
   "width": "Espesor, mm",
   "shape": "Agujero para el eje",
   "hole": "Tamaño del agujero, mm",
   "play": "Holgura de dientes para impresión, mm"
  },
  "shapes": [
   "Redondo",
   "Forma de D",
   "Hexágono"
  ],
  "r": {
   "ratio": "Relación de transmisión",
   "a": "Distancia entre ejes, mm",
   "d1": "Diámetro exterior, primero, mm",
   "d2": "Diámetro exterior, segundo, mm",
   "rim": "Diámetro exterior de la corona, mm",
   "contact": "Dientes en contacto",
   "zr": "Dientes en la corona"
  },
  "bad": {
   "hole": "El agujero es demasiado grande: llega a los dientes.",
   "clash": "La corona necesita al menos diez dientes más que el engranaje en su interior.",
   "fit": "Este conjunto no se puede montar: la suma de los dientes del solar y la corona debe ser divisible por el número de satélites.",
   "touch": "Los satélites chocan entre sí. Usa menos satélites o un engranaje solar más grande.",
   "thin": "Pocos dientes: la raíz está adelgazada como lo haría una fresa real. El engranaje funciona, pero es más débil.",
   "point": "Los dientes terminarían en punta, por lo que se hacen un poco más cortos."
  },
  "files": "Archivos",
  "svgT": "contorno para dibujo y láser",
  "dxfT": "contorno para CAD y láser",
  "stlT": "sólido para impresión 3D",
  "run": "Girar",
  "stop": "Parar",
  "link": "Copiar enlace",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Imprimir",
    "Deje un juego de dientes de 0,1–0,2 mm. Si los engranajes se traban, aumente un poco más."
   ],
   [
    "Forma exacta",
    "Los dientes son evolventes reales con la raíz dejada por una fresa recta. Unidades en milímetros."
   ],
   [
    "Resistencia",
    "Esta herramienta no comprueba si un engranaje soportará su carga."
   ]
  ]
 },
 "sh": {
  "title": "Ejercicios de física sobre máquinas, con respuestas",
  "description": "Cree hojas de ejercicios imprimibles sobre motores, engranajes, frenos, bombas y motores eléctricos. Cada estudiante recibe números diferentes y las respuestas están listas.",
  "h1": "Ejercicios",
  "lead": "Mismos problemas, diferentes números para cada estudiante. Las respuestas aparecen en una página aparte.",
  "topics": "Temas",
  "count": "Problemas",
  "variants": "Variantes",
  "make": "Nuevos números",
  "print": "Imprimir o guardar como PDF",
  "answers": "Respuestas",
  "variant": "Variante {n}",
  "name": "Nombre",
  "cls": "Curso",
  "key": "Con respuestas",
  "link": "Copiar enlace",
  "pick": "Elige al menos un tema.",
  "q": {
   "swept": [
    "Un cilindro tiene un diámetro de {b} mm y una carrera de {s} mm. ¿Qué volumen desplaza el pistón?",
    "cm³"
   ],
   "ratio": [
    "El pistón desplaza {v} cm³ y quedan {c} cm³ sobre él en el punto muerto superior. Calcula la relación de compresión.",
    ""
   ],
   "piston": [
    "La carrera es de {s} mm y el eje gira a {n} rpm. Calcula la velocidad media del pistón.",
    "m/s"
   ],
   "sun": [
    "Un engranaje planetario tiene {s} dientes en el solar y {r} en la corona. La corona está fija y el solar es el conductor. ¿Cuántas veces más lento gira el portasatélites?",
    ""
   ],
   "planet": [
    "El solar tiene {s} dientes y la corona {r}. ¿Cuántos dientes tiene cada satélite?",
    ""
   ],
   "outer": [
    "Un coche gira con un radio de {r} m. La distancia entre ruedas es de 1,5 m y giran a una media de {n} rpm. ¿A qué velocidad gira la rueda exterior?",
    "rpm"
   ],
   "clamp": [
    "La presión de freno es de {p} bar y el pistón mide {d} mm de diámetro. ¿Con qué fuerza presiona la pastilla?",
    "kN"
   ],
   "heat": [
    "Un coche de {m} kg se detiene desde {v} km/h. ¿Cuánto calor absorben los frenos?",
    "kJ"
   ],
   "stop": [
    "Un coche circula a {v} km/h y desacelera a {a} m/s². Calcula la distancia de frenado.",
    "m"
   ],
   "flow": [
    "Una bomba desplaza {v} cm³ por revolución a {n} rpm. Su eficiencia volumétrica es del {e} %. Calcula el caudal.",
    "l/min"
   ],
   "hydro": [
    "Una bomba suministra {q} l/min a {p} bar. Calcula la potencia del flujo.",
    "kW"
   ],
   "hertz": [
    "Un motor tiene {m} imanes y gira a {n} rpm. Calcula la frecuencia de la corriente.",
    "Hz"
   ],
   "shaft": [
    "Un motor entrega {t} N·m a {n} rpm. Calcula su potencia.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Compras y reembolsos",
  "seller": "Vendedor",
  "title": "Planes",
  "description": "El laboratorio es gratuito. Un plan de pago añade archivos de engranajes para impresión 3D y CAD, hojas de trabajo para toda la clase, y imágenes y vídeos de gran tamaño de los modelos.",
  "lead": "El laboratorio, la práctica y el glosario son gratuitos para todos y así seguirán siendo.",
  "free": "Gratis",
  "pro": "Taller",
  "now": "Los pagos aún no están habilitados. Hasta entonces, todas las herramientas de abajo son gratuitas.",
  "rows": [
   [
    "Todos los mecanismos y experimentos",
    1,
    1
   ],
   [
    "Diseño de engranajes y contorno SVG",
    1,
    1
   ],
   [
    "Archivos STL y DXF",
    0,
    1
   ],
   [
    "Hojas de trabajo, una variante",
    1,
    1
   ],
   [
    "Hojas de trabajo, hasta 30 variantes con respuestas",
    0,
    1
   ],
   [
    "Imágenes de hasta 1600 px",
    1,
    1
   ],
   [
    "Imágenes 4K sin fondo y video",
    0,
    1
   ],
   [
    "Uso de imágenes y archivos en trabajos remunerados",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Un mes",
   "year": "Un año",
   "school": "Escuela, un año"
  },
  "planT": {
   "month": "una persona",
   "year": "una persona",
   "school": "todos los profesores de una escuela"
  },
  "ways": {
   "card": "Tarjeta, PayPal, Apple Pay",
   "kz": "Tarjeta emitida en Kazajistán",
   "crypto": "Criptomoneda"
  },
  "pay": "Cómo pagar",
  "have": "Tengo una clave",
  "keyL": "Clave de acceso",
  "use": "Aplicar clave",
  "bad": "Esta clave no funciona. Comprueba que la hayas copiado completa.",
  "ok": "El Taller está abierto hasta el {d}.",
  "wait": "Esperando confirmación del pago. Esta página se actualizará automáticamente.",
  "save": "Guarda esta clave. Abre las herramientas en tus otros dispositivos.",
  "once": "Un solo pago, sin renovación automática.",
  "back": "Si una herramienta no te sirve, escríbenos en un plazo de 14 días y te devolveremos el dinero.",
  "need": "Esto requiere el plan Taller.",
  "yes": "sí",
  "no": "no"
 },
 "media": {
  "pic": "Imagen",
  "pic4": "Imagen 4K",
  "vid": "Video",
  "rec": "Grabando…",
  "no3d": "Inicia el 3D primero",
  "noVid": "Este navegador no puede grabar video"
 },
 "site": {
  "tagline": "Ver a través de la máquina",
  "skip": "Ir al contenido",
  "home": "Laboratorio",
  "lang": "Idioma",
  "foot": "Modelos funcionales de mecanismos reales. Cambia una dimensión y observa cómo reacciona la máquina.",
  "pages": {
   "about": "Acerca de",
   "privacy": "Privacidad",
   "terms": "Términos",
   "contact": "Contacto"
  }
 },
 "home": {
  "title": "Mechanica: un motor en marcha que puedes ver a través de él y modificar",
  "description": "Mira el interior de un motor en funcionamiento en 3D. Oculta e isola piezas, cambia la compresión, la carrera o la sincronización de las válvulas y observa cómo responden la presión, la potencia y las holguras.",
  "open": "Todo sobre este motor",
  "next": "Otro mecanismo"
 },
 "ui": {
  "play": "Arrancar",
  "pause": "Pausa",
  "step": "Paso 1°",
  "speedL": "Velocidad",
  "casing": "Carcasa",
  "solid": "Cerrado",
  "glass": "Transparente",
  "cutaway": "Corte esquemático",
  "open": "Desmontar",
  "spread": "Distancia entre piezas",
  "reset": "Restablecer",
  "zin": "Acercar",
  "zout": "Alejar",
  "full": "Pantalla completa",
  "names": "Etiquetas",
  "close": "Cerrar",
  "find": "Buscar una pieza",
  "none": "No existe tal pieza",
  "only": "Solo esta",
  "all": "Todas las piezas",
  "hide": "Ocultar",
  "show": "Mostrar",
  "part": "Pieza",
  "list": "Piezas",
  "exp": "¿Qué pasa si…?",
  "pick": "Elige una pieza en la lista o haz clic en ella en el modelo.",
  "save": "Guardar",
  "share": "Copiar enlace",
  "csv": "Descargar CSV",
  "saved": "Guardado en este navegador",
  "noStore": "El navegador no permite guardar",
  "copied": "Enlace copiado",
  "copy": "Copiar el enlace",
  "del": "Eliminar",
  "mine": "Experimentos guardados",
  "base": "Versión original",
  "was": "era",
  "tick": "Las marcas azules muestran la versión original.",
  "start3d": "Iniciar 3D",
  "load3d": "Cargando el modelo",
  "fail3d": "El modelo no cargó. Compruebe la conexión e inténtelo de nuevo.",
  "retry": "Reintentar",
  "marks": [
   "exacto",
   "simplificado",
   "esquemático"
  ],
  "marksH": "Origen de los datos",
  "marksT": [
   "geometría del mecanismo",
   "modelo didáctico con fórmulas publicadas",
   "color y brillo, sin cálculos"
  ],
  "res": "Resultado",
  "lab": "Abrir en el laboratorio",
  "partsH": "Composición",
  "how": "Qué probar",
  "model": "Precisión del modelo",
  "noGl": "Su navegador no puede mostrar el 3D aquí. Los números y la descripción de cada pieza siguen funcionando."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Presión",
   "Válvula de admisión",
   "Válvula de escape"
  ],
  "turn": "Ángulo del cigüeñal",
  "name": "Motor de gasolina de cuatro tiempos",
  "title": "Cómo funciona un motor de cuatro tiempos: modelo 3D interactivo",
  "description": "Arranca, secciona y desmonta un motor de gasolina de cuatro tiempos en 3D. Cambia el ciclo, la compresión, el acelerador y la distribución para ver la potencia, la presión y el juego de válvulas.",
  "lead": "Un cilindro, dos válvulas, 720 grados de rotación del cigüeñal. Todo en pantalla se mueve según el mismo cálculo.",
  "strokes": [
   [
    "Admisión",
    "El pistón baja y la válvula de admisión abierta deja entrar la mezcla de aire y combustible."
   ],
   [
    "Compresión",
    "Ambas válvulas están cerradas. El pistón comprime la mezcla y esta se calienta."
   ],
   [
    "Combustión",
    "La bujía enciende la mezcla. La presión empuja el pistón hacia abajo: es el único ciclo que genera trabajo."
   ],
   [
    "Escape",
    "La válvula de escape se abre y el pistón al subir expulsa los gases quemados."
   ]
  ],
  "groups": [
   [
    "Grupo de pistones",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Tren de válvulas",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Carcasa y encendido",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diámetro",
  "strokeN": "Carrera",
  "pNow": "Presión",
  "mps": "Velocidad media",
  "k": {
   "stroke": "Carrera del pistón",
   "cr": "Relación de compresión",
   "throttle": "Carga (acelerador)",
   "rpm": "Régimen del motor",
   "timing": "Error de sincronización de levas"
  },
  "r": {
   "power": "Potencia, kW",
   "torque": "Par motor, N·m",
   "eff": "Eficiencia, %",
   "ve": "Llenado de aire, %",
   "peak": "Presión máxima, bar",
   "piston": "Corona del pistón, °C",
   "exhaust": "Escape, °C",
   "retard": "Retraso de encendido, °",
   "clear": "Válvula a pistón, mm",
   "cc": "Cilindrada, cm³"
  },
  "shareH": "Hacia dónde va la energía del combustible",
  "energy": {
   "work": "Trabajo",
   "friction": "Fricción",
   "heat": "Enfriamiento",
   "exhaust": "Escape"
  },
  "best": "hasta {v} a {n}",
  "tPis": "Temperatura de la corona",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "La válvula golpea el pistón. Con este calado, un motor real quedaría destrozado.",
   "stall": "El motor se cala: la energía de los gases no es suficiente para vencer la fricción y el bombeo.",
   "knock": "Detonación: el encendido ya está retrasado al límite, pero la gasolina de 95 octanos explota por sí sola.",
   "speed": "La velocidad media del pistón supera los 20 m/s, territorio de motores de competición."
  },
  "strokesH": "Cuatro tiempos",
  "parts": {
   "piston": [
    "Pistón",
    "Recibe la presión de los gases y la transmite a la biela. Los anillos sellan el espacio contra la pared del cilindro.",
    "Si falla: unos anillos desgastados dejan pasar gases y aceite; la potencia cae y el escape echa humo."
   ],
   "rod": [
    "Biela",
    "Une el pistón al cigüeñal y convierte el movimiento lineal en rotación.",
    "Si falla: una biela rota suele perforar el cárter."
   ],
   "crankshaft": [
    "Cigüeñal",
    "Recoge el empuje del pistón en forma de par motor. Sus contrapesos equilibran las masas móviles.",
    "Si falla: unos cojinetes desgastados golpean y luego el cigüeñal se gripa."
   ],
   "flywheel": [
    "Volante de inercia",
    "Almacena la energía del tiempo de expansión y mantiene el motor en movimiento durante los otros tres tiempos.",
    "Sin él: un motor monocilíndrico se calaría a bajas revoluciones."
   ],
   "camshafts": [
    "Árboles de levas",
    "Las levas abren las válvulas. Giran a la mitad de la velocidad del cigüeñal, por lo que cada válvula abre una vez cada dos vueltas.",
    "Si falla: una leva desgastada abre menos la válvula y el cilindro respira mal."
   ],
   "valves": [
    "Válvulas y muelles",
    "Permiten la entrada de la mezcla y la salida de los gases quemados. Los muelles las cierran y las mantienen sobre la leva.",
    "Si falla: una válvula con fugas pierde compresión; una quemada debe sustituirse."
   ],
   "timing": [
    "Correa de distribución",
    "Mantiene los árboles de levas sincronizados con el cigüeñal en una relación de dos a uno.",
    "Si falla: las válvulas se detienen mientras el pistón sigue moviéndose y, en muchos motores, colisionan."
   ],
   "plug": [
    "Bujía",
    "Enciende la mezcla poco antes de que el pistón llegue al punto muerto superior.",
    "Si falla: el cilindro tiene fallos de encendido y el combustible sin quemar sale por el escape."
   ],
   "head": [
    "Culata",
    "Cierra el cilindro por arriba y aloja los conductos, las válvulas y la bujía.",
    "Si falla: una culata deformada deja pasar gases o refrigerante a través de la junta."
   ],
   "block": [
    "Bloque de cilindros",
    "Guía el pistón. El refrigerante fluye por la camisa azul alrededor del cilindro.",
    "Si falla: sin refrigerante el pistón se expande y raya la pared."
   ],
   "crankcase": [
    "Cárter",
    "Sostiene los cojinetes del cigüeñal y el aceite.",
    "Si falla: la falta de aceite destruye primero los cojinetes."
   ]
  },
  "tries": [
   [
    "Haz que la válvula golpee el pistón",
    "Sube la compresión a 13 y desplaza el error de sincronización de la leva a −60°. El juego cae a cero, que es lo que ocurre cuando salta la correa de distribución. El motor apenas tiene potencia."
   ],
   [
    "Cambia carrera por velocidad",
    "Una carrera más larga da más par motor a bajas revoluciones. A 7000 rpm el cilindro no tiene tiempo de llenarse, la fricción aumenta y la potencia cae."
   ],
   [
    "Cierra el acelerador",
    "Observa la caída de la eficiencia. El motor ahora gasta trabajo solo para aspirar aire a través del acelerador cerrado, razón por la cual los motores de gasolina son gastones con poca carga."
   ],
   [
    "Provoca detonación",
    "Compresión 13, acelerador a fondo, bajas revoluciones. El encendido se retrasa cada vez más para salvar el motor, pero con gasolina de 95 octanos eso ya no es suficiente."
   ]
  ],
  "modelText": [
   "El movimiento es exacto: pistón, biela, válvulas y levas siguen la geometría real de un mecanismo de biela-manivela y seguidores de leva planos.",
   "La presión y la temperatura se calculan paso a paso según el ángulo del cigüeñal. El aire pasa por el acelerador y las válvulas abiertas, la mezcla tarda en quemarse, parte del calor se va a las paredes y la fricción consume parte del trabajo. Las fórmulas son conocidas: transferencia de calor según Woschni (1967), fricción según Chen y Flynn (1965), y detonación según Douaud y Eyzat (1978) para gasolina de 95 octanos.",
   "Lo comprobamos con un Opel C20NE: los mismos 86 × 86 mm, compresión 9.2, con 170 N·m y 85 kW nominales, o 42.5 N·m y 21 kW por cilindro. El modelo con esas dimensiones da hasta 39 N·m y 14 kW. El par es cercano. A altas revoluciones el modelo es más débil porque sus válvulas son más pequeñas y no considera las ondas de aire en el conducto de admisión.",
   "No se consideran el enriquecimiento de la mezcla, los arranques en frío ni el desgaste. Las temperaturas y la potencia son aproximadas. No use estos datos para diseñar o reparar un motor."
  ]
 },
 "planetary": {
  "short": "Reductor",
  "lines": [
   "Entrada",
   "Salida"
  ],
  "turn": "Ángulo del eje de entrada",
  "name": "Tren de engranajes planetarios",
  "title": "Cómo funciona un engranaje planetario: modelo 3D interactivo",
  "description": "Bloquea la corona, el portasatélites o el engranaje solar y observa cómo un tren de engranajes reduce la velocidad o gira hacia atrás. Cambia el número de dientes y de satélites para ver el par y la carga en los dientes.",
  "lead": "Los mismos engranajes ofrecen tres relaciones distintas. Lo importante es qué pieza bloquees: las cajas de cambios automáticas, los taladros inalámbricos y los aerogeneradores funcionan así.",
  "strokes": [
   [
    "Corona bloqueada",
    "Entrada en el solar, salida en el portasatélites. La reducción más alta, girando en el mismo sentido."
   ],
   [
    "Portasatélites bloqueado",
    "Entrada en el solar, salida en la corona. Los satélites giran sobre sí mismos y la corona gira hacia atrás: esto es la reversa."
   ],
   [
    "Engranaje solar bloqueado",
    "Entrada en la corona, salida en el portasatélites. Una reducción leve, girando en el mismo sentido."
   ]
  ],
  "groups": [
   [
    "Engranajes",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Portasatélites",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Carcasa",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Dientes",
  "dia": "Diámetro primitivo",
  "spin": "Gira sobre su eje",
  "force": "Fuerza en los dientes",
  "k": {
   "zs": "Dientes del solar",
   "n": "Satélites",
   "torque": "Par de entrada",
   "rpm": "Velocidad de entrada"
  },
  "r": {
   "out": "Par de salida, N·m",
   "stress": "Presión en el diente, MPa",
   "ratio": "Relación de transmisión",
   "rpmOut": "Velocidad de salida, rpm",
   "eff": "Eficiencia de engranaje, %",
   "loss": "Calor por fricción, W",
   "safety": "Factor de seguridad del diente",
   "hold": "Retención del tope, N·m",
   "top": "Fuerza en el satélite crítico, N",
   "planet": "Velocidad del satélite, rpm",
   "zp": "Dientes del satélite",
   "gap": "Holgura entre satélites, mm"
  },
  "shareH": "Flujo de potencia",
  "energy": {
   "useful": "Hacia la salida",
   "sun": "Fricción en el solar",
   "ring": "Fricción en la corona"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "No se puede montar: la suma de los dientes del engranaje solar y de la corona debe ser divisible por el número de satélites. Los satélites rojos no encajan con los dientes de la corona.",
   "touch": "No se puede montar: los satélites chocan entre sí. Use menos satélites o un engranaje solar más grande.",
   "over": "Sobrecarga: la presión supera el límite para el acero templado. Los dientes empezarán a sufrir picadura.",
   "near": "Cerca del límite: menos del 20 % de reserva."
  },
  "locked": "Los engranajes están trabados y no giran",
  "strokesH": "Tres transmisiones en una",
  "ringT": "Dientes de la corona",
  "module": "Módulo del diente",
  "range": "Reducción",
  "parts": {
   "sun": [
    "Engranaje solar",
    "Se sitúa en el centro y toca todos los satélites a la vez, por lo que la fuerza se reparte entre ellos.",
    "Si falla: sus dientes trabajan más que los demás y suelen sufrir picadura primero."
   ],
   "planets": [
    "Satélites",
    "Ruedan entre el engranaje solar y la corona. Cada uno gira sobre su eje y recorre el engranaje solar con el portasatélites.",
    "Si falla: un diente roto cae en el siguiente engranaje y bloquea la caja de cambios."
   ],
   "ring": [
    "Corona",
    "Sus dientes están en el interior. Los satélites empujan contra ella al mover el portasatélites.",
    "Si el tope patina: la corona gira libremente y se pierde el par motor de salida."
   ],
   "carrier": [
    "Portasatélites",
    "Mantiene los ejes de los satélites espaciados uniformemente y transmite su movimiento a un solo eje.",
    "Si falla: un pasador doblado inclina el satélite y toda la carga recae en el borde del diente."
   ],
   "bearings": [
    "Rodamientos de agujas",
    "Cada satélite gira sobre rodillos delgados alrededor de su pasador. Dos engranajes presionan el rodamiento a la vez.",
    "Si falla: sin aceite los rodillos se sobrecalientan, el satélite zumba y se gripa."
   ],
   "housing": [
    "Carcasa",
    "Mantiene los ejes en un mismo eje, contiene el aceite y soporta el esfuerzo del tope.",
    "Si falla: con los pernos sueltos, toda la carcasa gira con el par motor."
   ],
   "cover": [
    "Tapa frontal",
    "Cierra los engranajes y aloja el rodamiento del eje de entrada.",
    "Si falla: el aceite se escapa por el retén desgastado."
   ],
   "lock": [
    "Tope",
    "Sujeta uno de los tres elementos. En una caja automática, esto lo hacen los frenos y embragues.",
    "Sin esto: todo gira libremente y la salida no transmite movimiento."
   ]
  },
  "tries": [
   [
    "Ensambla lo imposible",
    "Toma un solar de 26 dientes y tres satélites. 26 + 84 = 110 no es divisible por tres, y los satélites no encajan en la corona."
   ],
   [
    "Engranar reversa",
    "Sujeta el portasatélites. Los engranajes son los mismos, pero la salida gira en sentido contrario, 3,5 veces más lento que la entrada."
   ],
   [
    "Duplica los satélites",
    "Seis satélites en lugar de tres no duplican la resistencia: los engranajes nunca son perfectos y el más cargado soporta un 44 % más que el promedio. Compáralo con tres sobre el mismo solar."
   ],
   [
    "Sobrecarga los dientes",
    "Sube el par de entrada a 170 N·m. El factor de seguridad cae por debajo de uno. Un solar más grande lo recupera, pero la reducción disminuye."
   ]
  ],
  "modelText": [
   "El movimiento y la geometría son exactos: los dientes son evolventes reales, módulo 1,5 mm, ángulo de presión 20°. Todas las velocidades derivan del número de dientes. La comprobación del montaje también es exacta.",
   "La fricción de los dientes usa el factor de pérdida de Ohlendorf (1958) y la fórmula de fricción de Schlenk (1994). La presión en el diente sigue a Hertz, y el límite de 1240 MPa es el valor AGMA para acero cementado y templado. La distribución desigual entre satélites es 1,10 para tres, 1,25 para cuatro, 1,35 para cinco y 1,44 para seis, según IEC 61400-4.",
   "Para comparar, Neugart indica una eficiencia del 97–98 % para sus reductores planetarios de una etapa. Este modelo da cerca del 99 % porque solo cuenta la fricción de los dientes. Los retenes, rodamientos y la agitación del aceite consumen el resto.",
   "No se consideran la rotura de dientes en la raíz, los impactos, el desgaste y el calentamiento del aceite. No use estos valores para diseñar una caja de cambios."
  ]
 },
 "pagesText": {
  "about": [
   "Acerca de Mechanica",
   "Mechanica es una colección de mecanismos que funcionan en el navegador. Cada modelo se construye con sus propias dimensiones; si cambias una, la forma, el movimiento y los números cambian juntos.",
   "Cada modelo indica qué calcula con exactitud y qué simplifica.",
   "Mechanica es parte de Disserio."
  ],
  "privacy": [
   "Privacidad",
   "Los modelos se ejecutan en tu navegador. Los ajustes que elijas y los experimentos que guardes permanecen en tu dispositivo y no se nos envían.",
   "No solicitamos registro.",
   "Algunas páginas de consulta muestran anuncios de Google. Google puede usar cookies para mostrarlos, medirlos y personalizarlos. Puede bloquear o borrar las cookies en su navegador y desactivar la personalización en adssettings.google.com."
  ],
  "terms": [
   "Términos",
   "Los modelos son para aprendizaje. No los use para diseñar, reparar o certificar maquinaria.",
   "Puede enlazar a cualquier página y mostrar los modelos en clase."
  ],
  "contact": [
   "Contacto",
   "¿Encontró un error en un mecanismo o quiere sugerir el siguiente? Escriba a info@soavtor.org."
  ]
 },
 "nf": [
  "Falta esta pieza",
  "No existe ninguna página en esta dirección. Al motor aquí le falta un pistón, así que tampoco irá a ninguna parte.",
  "Ir al laboratorio"
 ]
};
