// Portuguese (Brazil). Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferencial",
  "lines": [
   "Roda esquerda",
   "Roda direita"
  ],
  "turn": "Ângulo do cardã",
  "name": "Diferencial",
  "title": "Como funciona um diferencial: modelo 3D interativo",
  "description": "Faça o eixo passar por uma curva, coloque uma roda no gelo e bloqueie o diferencial. Veja a velocidade, o torque e a tração de cada roda mudarem.",
  "lead": "Em uma curva, a roda externa percorre uma distância maior que a interna. O diferencial permite que elas girem em velocidades diferentes e ainda assim acione ambas.",
  "strokes": [
   [
    "Aberto",
    "As rodas podem girar em velocidades diferentes, mas ambas sempre recebem o mesmo torque."
   ],
   [
    "Bloqueado",
    "Ambas as rodas giram como uma só. A roda com aderência pode assumir quase todo o torque."
   ]
  ],
  "groups": [
   [
    "Redução final",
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
    "Eixo",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Dentes",
  "spin": "Rotação",
  "leftW": "Roda esquerda",
  "rightW": "Roda direita",
  "final": "Relação de transmissão final",
  "track": "Distância entre rodas",
  "k": {
   "turn": "Raio de curva",
   "left": "Aderência, roda esquerda",
   "right": "Aderência, roda direita",
   "torque": "Torque no eixo",
   "speed": "Velocidade do carro",
   "lock": "Diferencial"
  },
  "r": {
   "pull": "Tração do eixo, N",
   "tr": "Torque, roda direita, N·m",
   "tl": "Torque, roda esquerda, N·m",
   "nl": "Roda esquerda, rpm",
   "nr": "Roda direita, rpm",
   "cage": "Caixa, rpm",
   "spider": "Satélites no pino, rpm",
   "hill": "Inclinação que um carro de 1.600 kg pode subir, %",
   "used": "Torque que chega à estrada, %",
   "scrub": "Torção entre as rodas, N·m"
  },
  "shareH": "Qual roda recebe a potência",
  "energy": {
   "left": "Esquerda",
   "right": "Direita"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/h",
   "rpm": "rpm",
   "turns": "voltas",
   "straight": "reto"
  },
  "warn": {
   "spin": "Uma roda gira em falso. A outra não recebe mais torque do que a que está girando, então o carro quase não traciona.",
   "both": "Ambas as rodas giram em falso: há mais torque do que a estrada consegue suportar.",
   "wind": "Bloqueado em uma curva: as rodas não podem girar em velocidades diferentes, então os pneus deslizam e o eixo sofre torção."
  },
  "strokesH": "Aberto e bloqueado",
  "parts": {
   "pinion": [
    "Pinhão de ataque",
    "Leva a rotação do cardã para o eixo e a transforma em 90°.",
    "Se falhar: um pinhão gasto chia sob carga e depois perde os dentes."
   ],
   "crown": [
    "Coroa",
    "Tem quase quatro vezes mais dentes que o pinhão, por isso gira mais devagar e com mais torque.",
    "Se falhar: o eixo bate uma vez por volta e a tração é perdida."
   ],
   "cage": [
    "Caixa do diferencial",
    "É parafusada à coroa e carrega as engrenagens menores junto com ela.",
    "Se falhar: as engrenagens perdem o alinhamento e quebram."
   ],
   "spiders": [
    "Engrenagens satélites",
    "Em uma reta, eles não giram em seu próprio eixo. Em uma curva, eles rolam, reduzindo a velocidade de uma roda e aumentando a da outra.",
    "Se falharem: após muito patinar sem óleo suficiente, eles travam no eixo."
   ],
   "sides": [
    "Engrenagens satélites",
    "Uma para cada roda. Ambas tocam as mesmas engrenagens pequenas, portanto, ambas recebem o mesmo torque.",
    "Se uma falhar: nenhuma roda recebe tração."
   ],
   "shafts": [
    "Semieixos",
    "Levam o torque das engrenagens satélites para as rodas.",
    "Se um quebrar: um diferencial aberto para de tracionar ambas as rodas."
   ],
   "wheels": [
    "Rodas",
    "Pontos brancos mostram o quanto cada roda girou.",
    "Se os pneus tiverem tamanhos diferentes: as engrenagens pequenas giram o tempo todo e se desgastam."
   ],
   "housing": [
    "Carcaça do diferencial",
    "Mantém as engrenagens no lugar, retém o óleo e suporta o peso do carro.",
    "Se falhar: o óleo vaza pelos retentores e as engrenagens trabalham a seco."
   ]
  },
  "tries": [
   [
    "Faça uma curva fechada",
    "Defina o raio para 5 m. A roda externa gira 35 % mais rápido que a interna, e o torque permanece igual."
   ],
   [
    "Coloque uma roda no gelo",
    "Reduza a aderência da roda esquerda para 0,05. A roda direita está em estrada seca, mas a tração cai para 400 N."
   ],
   [
    "Bloqueie",
    "O mesmo gelo em uma reta, mas bloqueado. A roda seca assume o torque e a tração volta para 1.804 N."
   ],
   [
    "Bloqueie em uma curva",
    "Agora o bloqueio é prejudicial: os pneus precisam deslizar e as rodas trabalham uma contra a outra."
   ]
  ],
  "modelText": [
   "As velocidades são exatas: elas derivam do número de dentes, do raio de curva e dos 1,5 m entre as rodas. Os dentes são engrenagens cônicas reais.",
   "O torque é simplificado. Um diferencial aberto o divide igualmente, e a roda com menos aderência define o limite. Cada roda suporta 4.000 N e tem um raio de 0,31 m.",
   "A velocidade com que uma roda girando escapa é apenas ilustrativa. O atrito interno nas engrenagens, o deslizamento do pneu e a transferência de peso na curva foram omitidos. Quando bloqueado em uma curva, o esforço de torção é estimado pela aderência do pneu mais fraco.",
   "Diferenciais de deslizamento limitado reais operam entre esses dois estados."
  ]
 },
 "brake": {
  "short": "Freio",
  "step": "Passo",
  "lines": [
   "Velocidade",
   "Temperatura do disco"
  ],
  "turn": "Momento da frenagem",
  "name": "Freio a disco",
  "title": "Como funciona um freio a disco: modelo 3D interativo",
  "description": "Pare um carro de qualquer velocidade e veja para onde vai a energia. Altere a pressão, o tamanho do disco e do pistão, repita a frenagem e observe o fading (perda de eficiência).",
  "lead": "Um freio transforma movimento em calor. Pressione o pedal e, em poucos segundos, o disco absorve toda a energia que o motor deu ao carro.",
  "strokes": [
   [
    "Primeiro terço",
    "Agora mais da metade da energia é dissipada, pois a energia cresce com o quadrado da velocidade."
   ],
   [
    "Segunda terça parte",
    "O carro é mais lento, então o disco aquece menos."
   ],
   [
    "Última terça parte",
    "Resta apenas cerca de um décimo da energia."
   ]
  ],
  "groups": [
   [
    "Gira com a roda",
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
    "Segura",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Temperatura da superfície",
  "thick": "Espessura",
  "muN": "Menor atrito",
  "clampN": "Força de aperto",
  "press": "Pressão",
  "mass": "Carga nesta roda",
  "k": {
   "speed": "Velocidade",
   "bar": "Pressão de frenagem",
   "disc": "Diâmetro do disco",
   "bore": "Diâmetro do pistão",
   "stops": "Frenagens seguidas"
  },
  "r": {
   "dist": "Distância de parada, m",
   "peak": "Superfície mais quente, °C",
   "time": "Tempo, s",
   "decel": "Desaceleração média, g",
   "clamp": "Força de aperto, kN",
   "torque": "Torque de frenagem, N·m",
   "power": "Potência inicial, kW",
   "heat": "Calor de uma frenagem, kJ",
   "bulk": "Disco após a parada, °C",
   "mu": "Menor atrito da pastilha"
  },
  "shareH": "Quando a energia se dissipa",
  "energy": {
   "first": "Primeira terça parte",
   "second": "Segunda terça parte",
   "third": "Última terça parte"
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
   "never": "O carro não para em 90 segundos.",
   "fade": "Fading: as pastilhas estão muito quentes e perdem aderência. O pedal é pressionado como antes, mas a distância aumenta.",
   "slip": "O pneu está no limite. Mais pressão não encurtará a parada; aqui o ABS atuaria."
  },
  "strokesH": "Uma frenagem em três partes",
  "parts": {
   "disc": [
    "Disco de freio",
    "Gira com a roda e dissipa o calor. Os canais entre suas duas metades bombeiam ar através dele.",
    "Se falhar: um disco superaquecido empena e o pedal pulsa."
   ],
   "pads": [
    "Pastilhas de freio",
    "Dois blocos comprimem o disco de ambos os lados. O atrito deles gera o torque de frenagem.",
    "Se desgastarem: metal contra metal desgasta o disco."
   ],
   "piston": [
    "Pistão",
    "O fluido o empurra e ele pressiona a pastilha interna contra o disco.",
    "Se travar: a pastilha continua raspando e o disco superaquece."
   ],
   "caliper": [
    "Pinça flutuante",
    "Quando o pistão empurra para um lado, a pinça desliza para o outro e puxa a pastilha externa.",
    "Se emperrar: apenas uma pastilha funciona e se desgasta rapidamente."
   ],
   "bracket": [
    "Suporte e pinos",
    "Prende a pinça ao eixo e permite que ela deslize em dois pinos.",
    "Se os pinos enferrujarem: a pinça não consegue se centralizar no disco."
   ],
   "line": [
    "Mangueira de freio",
    "Transporta a pressão do pedal. O fluido quase não comprime, então a força chega instantaneamente.",
    "Se entrar ar ou vapor: o pedal afunda e o freio não morde."
   ],
   "hub": [
    "Cubo",
    "Une o disco, a roda e o rolamento.",
    "Se o rolamento desgastar: a roda faz um zumbido e o disco oscila."
   ]
  },
  "tries": [
   [
    "Dobre a velocidade",
    "Freie a 200 km/h em vez de 100. A distância é cerca de quatro vezes maior: 268 m em vez de 64 m."
   ],
   [
    "Superaqueça os freios",
    "Dez frenagens seguidas. O disco passa de 550 °C e a última frenagem é quase 50 % mais longa que a primeira."
   ],
   [
    "Pressione com mais força",
    "A 120 bar o pneu atinge seu limite. A distância é 41 m, e 100 bar resulta no mesmo."
   ],
   [
    "Instale um disco maior",
    "As mesmas dez frenagens com um disco de 360 mm. Ele tem mais massa e um braço de alavanca maior: 54 m em vez de 95 m."
   ]
  ],
  "modelText": [
   "A força de aperto é exata: pressão vezes a área do pistão. A pastilha externa é pressionada com a mesma força.",
   "A frenagem é calculada em pequenos passos: velocidade, distância e o calor transferido para o disco. Uma roda suporta 400 kg, o pneu tem aderência de 0,95 e todo o calor vai para o disco.",
   "O atrito da pastilha é 0,40 até 350 °C e cai pela metade até 650 °C. Este é um gráfico típico, não um produto específico. Pastilhas reais variam muito.",
   "O disco é de ferro fundido cinzento. A temperatura da superfície usa a fórmula de fluxo térmico em corpo espesso, portanto é uma estimativa. Pontos quentes, velocidade do ar e transferência de peso para frente não foram considerados."
  ]
 },
 "pump": {
  "short": "Bomba",
  "lines": [
   "Vazão",
   "Média"
  ],
  "turn": "Ângulo da engrenagem motora",
  "name": "Bomba de engrenagens",
  "title": "Como funciona uma bomba de engrenagens: modelo 3D interativo",
  "description": "Siga o óleo ao redor das engrenagens e veja por que ele não retorna. Altere a pressão, velocidade, folga e viscosidade do óleo para ler a vazão e a eficiência.",
  "lead": "Duas engrenagens transportam o óleo pela parte externa e fecham o caminho de retorno onde se encontram. Essas bombas alimentam óleo de motores, escavadeiras e prensas.",
  "strokes": [
   [
    "Expulsão",
    "Um dente entra no vão e empurra o óleo para a saída."
   ],
   [
    "Preenchimento",
    "Nos dentes, o espaço aumenta e o óleo entra pela admissão."
   ],
   [
    "Transportado para cima",
    "A parede fecha a folga. O óleo viaja com a engrenagem."
   ],
   [
    "Movimento para a saída",
    "A folga chega à saída e encontra alta pressão."
   ]
  ],
  "groups": [
   [
    "Engrenagens",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Carcaça",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Suportes",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Dentes",
  "dia": "Diâmetro externo",
  "load": "Carga na engrenagem",
  "module": "Módulo do dente",
  "k": {
   "bar": "Pressão",
   "rpm": "Rotação",
   "gap": "Folga de topo",
   "oil": "Viscosidade do óleo",
   "z": "Dentes",
   "width": "Largura da engrenagem"
  },
  "r": {
   "real": "Vazão, l/min",
   "eff": "Eficiência, %",
   "V": "Deslocamento, cm³ por volta",
   "leak": "Vazamento interno, l/min",
   "ev": "Eficiência volumétrica, %",
   "torque": "Torque no eixo, N·m",
   "pin": "Potência de entrada, kW",
   "out": "Potência hidráulica, kW",
   "ripple": "Pulsação da vazão, %",
   "speed": "Velocidade no topo do dente, m/s",
   "force": "Carga lateral na engrenagem, kN"
  },
  "shareH": "Para onde vai a potência",
  "energy": {
   "oil": "Para o óleo",
   "leak": "Vazamento",
   "drag": "Atrito"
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
   "dry": "Nada sai: todo o óleo vaza de volta pelas folgas.",
   "fill": "Muito rápido: as folgas podem não preencher a tempo e a bomba começa a cavitar.",
   "worn": "Um terço do óleo ou mais vaza de volta. É assim que uma bomba desgastada se comporta."
  },
  "strokesH": "O caminho de uma folga",
  "parts": {
   "drive": [
    "Engrenagem motora",
    "O motor a gira, e ela gira a segunda engrenagem.",
    "Se falhar: dentes riscados por sujeira deixam o óleo escapar de volta."
   ],
   "driven": [
    "Engrenagem movida",
    "Gira no sentido oposto e carrega sua metade do óleo.",
    "Se travar: o eixo quebra ou o acionamento para."
   ],
   "body": [
    "Corpo",
    "A parede quase toca os dentes e fecha o óleo nas folgas.",
    "Se desgastar: a pressão empurra as engrenagens em direção à entrada e elas raspam na parede."
   ],
   "cover": [
    "Tampa",
    "Fecha as extremidades das engrenagens. A folga aqui é tão importante quanto nas pontas.",
    "Se empenar: o óleo vaza pelas faces das engrenagens."
   ],
   "bushes": [
    "Rolamentos",
    "Suportam a carga lateral, pois a pressão empurra ambas as engrenagens em direção à entrada.",
    "Se desgastarem: as engrenagens saem do centro e danificam o corpo."
   ],
   "seal": [
    "Retentor",
    "Mantém o óleo dentro de onde o eixo sai da tampa.",
    "Se falhar: a bomba goteja ou suga ar."
   ],
   "ports": [
    "Entrada e saída",
    "Azul é o óleo do tanque, laranja é o óleo sob pressão.",
    "Se a entrada for muito estreita: a bomba uiva e o metal sofre cavitação."
   ]
  },
  "tries": [
   [
    "Desgaste da bomba",
    "Aumente a folga da ponta de 25 para 80 µm. O vazamento cresce com o cubo da folga: 33 vezes."
   ],
   [
    "Aqueça o óleo",
    "Óleo quente é fino. Com 10 mPa·s e 50 µm, a bomba perde quase um terço de sua vazão."
   ],
   [
    "Use menos dentes",
    "Nove dentes em vez de doze: a vazão pulsa mais, 23 % em vez de 18 %."
   ],
   [
    "Gire lentamente",
    "A 200 rpm com uma folga de 60 µm, tudo vaza de volta e nada sai."
   ]
  ],
  "modelText": [
   "A geometria e o deslocamento são exatos para dentes evolventes reais: módulo 3 mm, ângulo de pressão 20°. A pulsação vem do ponto de contato móvel dos dentes.",
   "O vazamento é um fluxo laminar através de uma fenda estreita nas pontas dos dentes e nas faces das engrenagens. Ele cresce com o cubo da folga e diminui com a viscosidade.",
   "O atrito considera o óleo cisalhado nas folgas mais 3,5% do torque de pressão. Bombas reais perdem mais em rolamentos e vedações.",
   "A fenda amarela é marcada apenas para facilitar o acompanhamento. O limite de velocidade de 9 m/s é uma regra prática."
  ]
 },
 "motor": {
  "short": "Motor",
  "best": "Pico de {v} a {n} rpm",
  "lines": [
   "Fase A",
   "Fase B",
   "Fase C"
  ],
  "turn": "Ângulo do rotor",
  "name": "Motor elétrico",
  "title": "Como funciona um motor elétrico sem escovas: modelo 3D interativo",
  "description": "Observe a corrente percorrer as bobinas e puxar os ímãs. Altere a tensão, corrente, número de espiras e polos para ver o torque, a velocidade e o calor.",
  "lead": "Três grupos de bobinas alternam-se e os ímãs os seguem. Motores assim acionam carros elétricos, patinetes, drones e ferramentas.",
  "strokes": [
   [
    "Fase A lidera",
    "As bobinas A carregam a corrente mais forte e exercem a maior tração."
   ],
   [
    "Fase B lidera",
    "A corrente passou para as bobinas B, e o campo girou com ela."
   ],
   [
    "Fase C lidera",
    "As bobinas C assumem o controle. Em seguida, é a vez de A novamente."
   ]
  ],
  "groups": [
   [
    "Parado",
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
    "Entre eles",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Ímãs",
  "field": "Campo no entreferro",
  "heat": "Aquecimento",
  "temp": "Temperatura",
  "slots": "Dentes do estator",
  "kt": "Torque por ampere",
  "length": "Comprimento do núcleo",
  "k": {
   "rpm": "Rotação",
   "amp": "Corrente",
   "volt": "Tensão de alimentação",
   "turns": "Espiras por bobina",
   "poles": "Ímãs"
  },
  "r": {
   "torque": "Torque, N·m",
   "out": "Potência, kW",
   "eff": "Eficiência, %",
   "i": "Corrente real, A",
   "emf": "Tensão de oposição, V",
   "room": "Tensão disponível, V",
   "free": "Velocidade máxima, rpm",
   "copper": "Aquecimento no cobre, W",
   "iron": "Aquecimento no ferro, W",
   "temp": "Temperatura do enrolamento, °C",
   "freq": "Frequência da corrente, Hz"
  },
  "shareH": "Para onde vai a potência",
  "energy": {
   "work": "Para o eixo",
   "copper": "Cobre",
   "iron": "Ferro e rolamentos"
  },
  "u": {
   "rpm": "rpm",
   "a": "A",
   "v": "V",
   "t": "Tl",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Superaquecimento: se operasse assim por muito tempo, o enrolamento passaria de 155 °C. O isolamento queima.",
   "fast": "Sem torque: nesta velocidade, os ímãs geram tanto quanto a alimentação fornece, então não há fluxo de corrente.",
   "weak": "Não há tensão suficiente para a corrente total nesta velocidade."
  },
  "strokesH": "A corrente circula",
  "parts": {
   "stator": [
    "Núcleo do estator",
    "Lâminas de aço finas com doze dentes. Elas conduzem o campo magnético para o rotor.",
    "Se as lâminas se tocarem: correntes parasitas aquecem o aço."
   ],
   "coils": [
    "Bobinas",
    "A corrente transforma cada dente em um ímã. Laranja e azul mostram as duas direções.",
    "Se o isolamento queimar: as espiras entram em curto e o motor para."
   ],
   "magnets": [
    "Ímãs",
    "Os polos norte e sul se alternam. As bobinas atraem alguns e repelem outros.",
    "Se superaquecerem: perdem a força permanentemente."
   ],
   "rotor": [
    "Núcleo do rotor",
    "Segura os ímãs e fecha o caminho do campo. Os furos o tornam mais leve.",
    "Se um ímã se soltar: ele raspa o estator."
   ],
   "shaft": [
    "Eixo",
    "Transmite o torque. A chaveta impede que a polia deslize.",
    "Se empenar: o folga estreita fecha de um lado."
   ],
   "bearings": [
    "Rolamentos",
    "Mantêm o rotor no centro, a um milímetro dos dentes.",
    "Se desgastarem: o motor zune e o rotor toca o estator."
   ],
   "housing": [
    "Carcaça",
    "Suas aletas dissipam o calor para o ar.",
    "Se estiver coberta de sujeira: o motor superaquece em carga normal."
   ],
   "cover": [
    "Tampa frontal",
    "Suporta o rolamento dianteiro e fecha as bobinas.",
    "Se estiver solta: o rotor perde o centro."
   ]
  },
  "tries": [
   [
    "Encontre a velocidade máxima",
    "Peça 3.500 rpm. Os ímãs girando geram mais tensão do que a alimentação possui, e o torque desaparece."
   ],
   [
    "Enrole menos espiras",
    "Seis espiras em vez de doze: o motor passa de 5.000 rpm, mas entrega metade do torque por ampere."
   ],
   [
    "Sobrecarregue-o",
    "Três vezes a corrente gera três vezes o torque e quase nove vezes o calor no cobre."
   ],
   [
    "Reduza a tensão pela metade",
    "Em 24 V o motor tem a mesma força, mas sua velocidade máxima é a metade."
   ]
  ],
  "modelText": [
   "Corrente, frequência e ordem das bobinas são exatas para um acionamento ideal que mantém a corrente em sincronia com o rotor.",
   "O torque vem do campo no entreferro (0,85 T), do comprimento do fio e do fator de enrolamento: 0,866 com 8 ímãs, 0,933 com 10 e 14.",
   "A perda no cobre decorre da resistência do fio quando quente. Perda no ferro e temperatura são estimativas: 0,9 °C por watt, após funcionamento prolongado.",
   "A oscilação do torque, o enfraquecimento dos ímãs com o calor e o funcionamento acima da velocidade máxima por enfraquecimento do campo não foram considerados."
  ]
 },
 "nav": {
  "menu": "Menu",
  "mechs": "Mecanismos",
  "practice": "Praticar",
  "workshop": "Oficina de engrenagens",
  "sheets": "Folhas de exercícios",
  "experiments": "Experimentos",
  "saved": "Meus experimentos",
  "glossary": "Glossário",
  "method": "Como calculamos",
  "pricing": "Planos"
 },
 "cat": {
  "title": "Mecanismos em 3D: motor, engrenagens, freio, bomba, motor elétrico",
  "description": "Modelos 3D funcionais de seis mecanismos e uma lista de todas as suas peças. Abra qualquer um no laboratório, desmonte e altere suas dimensões.",
  "lead": "Cada um funciona, pode ser desmontado e alterado.",
  "find": "Encontrar um mecanismo ou peça",
  "parts": "Todas as peças",
  "none": "Nada encontrado. Tente outra palavra.",
  "more": "Descrição"
 },
 "exp": {
  "title": "Experimentos com mecanismos",
  "description": "Experimentos prontos: coloque uma roda no gelo, superaqueça um freio, desgaste uma bomba ou quebre um motor. Cada um abre no laboratório já configurado.",
  "lead": "Um clique configura tudo. Depois, altere o que desejar."
 },
 "prac": {
  "title": "Prática: você conhece as peças?",
  "description": "Dez perguntas rápidas sobre as peças de um motor, caixa de câmbio, diferencial, freio, bomba e motor elétrico. As respostas são corrigidas na hora.",
  "lead": "Dez perguntas. Identifique a peça pela imagem ou pela sua função.",
  "start": "Começar",
  "which": "Que peça é esta?",
  "does": "Qual peça faz isto?",
  "right": "Correto",
  "wrong": "Não, isto é: {x}",
  "next": "Próximo",
  "of": "Pergunta {a} de {b}",
  "score": "{a} de {b}",
  "again": "Tentar novamente",
  "best": "Melhor resultado: {a} de {b}",
  "review": "Vale a pena rever",
  "all": "Todos os mecanismos"
 },
 "saved": {
  "title": "Meus experimentos",
  "description": "Experimentos que você salvou no laboratório.",
  "lead": "Eles são salvos apenas neste navegador. Para abrir em outro lugar, copie o link.",
  "empty": "Nada aqui ainda. Altere algo no laboratório e clique em Salvar.",
  "open": "Abrir",
  "copy": "Copiar link"
 },
 "gl": {
  "title": "Glossário de mecanismos",
  "description": "Explicações curtas dos termos usados nos modelos: torque, relação de transmissão, módulo, taxa de compressão, fading de freio, deslocamento e outros.",
  "lead": "Cada termo em uma ou duas frases.",
  "terms": [
   [
    "Folga entre dentes",
    "O pequeno espaço entre os dentes em engrenamento. Sem isso, as engrenagens travam quando aquecem."
   ],
   [
    "Fading de freio",
    "Perda da força de frenagem quando as pastilhas ficam muito quentes."
   ],
   [
    "Cavitação",
    "Bolhas que se formam onde a pressão do líquido cai demais. Quando colapsam, causam erosão no metal."
   ],
   [
    "Taxa de compressão",
    "Quantas vezes o volume acima do pistão diminui do ponto mais baixo ao mais alto."
   ],
   [
    "Razão de contato",
    "Quantos pares de dentes trabalham simultaneamente em média. Deve ser maior que um, ou a transmissão terá solavancos."
   ],
   [
    "Deslocamento",
    "O volume que uma bomba ou um motor desloca em um ciclo completo."
   ],
   [
    "Eficiência",
    "A parcela da energia aplicada que é convertida em trabalho útil."
   ],
   [
    "Coeficiente de atrito",
    "O quão grande é o atrito em relação à força que pressiona duas superfícies."
   ],
   [
    "Relação de transmissão",
    "Quantas vezes a entrada gira para cada volta da saída."
   ],
   [
    "Evolvente",
    "A curva do dente de uma engrenagem. Engrenagens com esse perfil giram suavemente mesmo se os eixos estiverem levemente afastados."
   ],
   [
    "Módulo",
    "O tamanho do dente de uma engrenagem: diâmetro primitivo dividido pelo número de dentes. As engrenagens só engrenam se os módulos forem iguais."
   ],
   [
    "Círculo primitivo",
    "O círculo imaginário no qual duas engrenagens rolam sem deslizar."
   ],
   [
    "Potência",
    "Trabalho realizado por segundo. Em rotação, é o torque multiplicado pela velocidade."
   ],
   [
    "Ângulo de pressão",
    "O ângulo no qual um dente empurra outro. Geralmente 20 graus."
   ],
   [
    "Curso",
    "O caminho do pistão de uma extremidade à outra."
   ],
   [
    "Torque",
    "Força de rotação: a força multiplicada pelo comprimento da alavanca."
   ],
   [
    "Subcorte",
    "Uma raiz de dente afinada em engrenagens com poucos dentes. A ferramenta de corte a remove."
   ],
   [
    "Viscosidade",
    "O quão espesso um líquido é. Óleo quente é mais fino que óleo frio."
   ]
  ]
 },
 "meth": {
  "title": "Como a Mechanica calcula",
  "description": "O que é exato em nossos modelos, o que é simplificado e o que é deixado de fora, para cada mecanismo.",
  "lead": "Cada número possui uma das três etiquetas. Abaixo está o que elas significam."
 },
 "ws": {
  "title": "Gerador de engrenagens: arquivos STL, DXF e SVG",
  "description": "Projete um par de engrenagens, uma coroa ou um conjunto planetário, veja o engrenamento e baixe arquivos para impressão 3D, corte a laser ou CAD.",
  "h1": "Oficina de engrenagens",
  "lead": "Defina o tamanho, observe o engrenamento e baixe os arquivos para impressora 3D, laser ou CAD.",
  "kinds": [
   "Duas engrenagens",
   "Engrenagem em uma coroa",
   "Conjunto planetário"
  ],
  "k": {
   "m": "Módulo, mm",
   "z1": "Dentes, primeira engrenagem",
   "z2": "Dentes, segunda engrenagem",
   "zs": "Dentes, solar",
   "zp": "Dentes, planetária",
   "zr": "Dentes, coroa",
   "n": "Número de planetárias",
   "angle": "Ângulo de pressão",
   "width": "Espessura, mm",
   "shape": "Furo do eixo",
   "hole": "Tamanho do furo, mm",
   "play": "Folga para impressão, mm"
  },
  "shapes": [
   "Redondo",
   "Formato em D",
   "Hexágono"
  ],
  "r": {
   "ratio": "Relação de transmissão",
   "a": "Distância entre eixos, mm",
   "d1": "Diâmetro externo, primeira, mm",
   "d2": "Diâmetro externo, segunda, mm",
   "rim": "Diâmetro externo da coroa, mm",
   "contact": "Dentes em contato",
   "zr": "Dentes na coroa"
  },
  "bad": {
   "hole": "O furo é muito grande: ele atinge os dentes.",
   "clash": "A coroa precisa de pelo menos dez dentes a mais que a engrenagem interna.",
   "fit": "Este conjunto não pode ser montado: a soma dos dentes da solar e da coroa deve ser divisível pelo número de planetárias.",
   "touch": "As planetárias se tocam. Use menos planetárias ou uma solar maior.",
   "thin": "Poucos dentes: a raiz fica mais fina, como a deixa uma fresa real. A engrenagem funciona, mas é mais fraca.",
   "point": "Os dentes ficariam pontiagudos, por isso são feitos um pouco mais curtos."
  },
  "files": "Arquivos",
  "svgT": "contorno para desenho e laser",
  "dxfT": "contorno para CAD e laser",
  "stlT": "sólido para impressão 3D",
  "run": "Girar",
  "stop": "Parar",
  "link": "Copiar link",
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
    "Deixe um folga de 0,1–0,2 mm entre os dentes. Se as engrenagens prenderem, aumente um pouco."
   ],
   [
    "Forma exata",
    "Os dentes são evolventes reais com a raiz deixada por uma fresa reta. Unidades em milímetros."
   ],
   [
    "Resistência",
    "Esta ferramenta não verifica se uma engrenagem suportará sua carga."
   ]
  ]
 },
 "sh": {
  "title": "Exercícios de física de máquinas com respostas",
  "description": "Crie listas de exercícios sobre motores, engrenagens, freios, bombas e motores. Cada aluno recebe números diferentes e as respostas já estão prontas.",
  "h1": "Exercícios",
  "lead": "Mesmos problemas, números diferentes para cada aluno. As respostas vêm em uma página separada.",
  "topics": "Tópicos",
  "count": "Problemas",
  "variants": "Variantes",
  "make": "Novos números",
  "print": "Imprimir ou salvar como PDF",
  "answers": "Respostas",
  "variant": "Variante {n}",
  "name": "Nome",
  "cls": "Turma",
  "key": "Com respostas",
  "link": "Copiar link",
  "pick": "Escolha pelo menos um tópico.",
  "q": {
   "swept": [
    "Um cilindro tem um diâmetro de {b} mm e um curso de {s} mm. Qual o volume deslocado pelo pistão?",
    "cm³"
   ],
   "ratio": [
    "O pistão desloca {v} cm³, e restam {c} cm³ acima dele no topo. Encontre a taxa de compressão.",
    ""
   ],
   "piston": [
    "O curso é de {s} mm e o eixo gira a {n} rpm. Encontre a velocidade média do pistão.",
    "m/s"
   ],
   "sun": [
    "Uma engrenagem planetária tem {s} dentes na solar e {r} na coroa. A coroa está fixa e a solar é acionada. Quantas vezes mais devagar o porta-planetas gira?",
    ""
   ],
   "planet": [
    "A solar tem {s} dentes e a coroa {r}. Quantos dentes tem cada planetária?",
    ""
   ],
   "outer": [
    "Um carro faz uma curva com raio de {r} m. As rodas estão a 1,5 m de distância e giram a uma média de {n} rpm. Qual a velocidade da roda externa?",
    "rpm"
   ],
   "clamp": [
    "A pressão do freio é {p} bar e o pistão tem {d} mm de diâmetro. Com que força ele pressiona a pastilha?",
    "kN"
   ],
   "heat": [
    "Um carro de {m} kg para partindo de {v} km/h. Quanto calor os freios absorvem?",
    "kJ"
   ],
   "stop": [
    "Um carro viaja a {v} km/h e desacelera a {a} m/s². Encontre a distância de frenagem.",
    "m"
   ],
   "flow": [
    "Uma bomba desloca {v} cm³ por rotação a {n} rpm. Sua eficiência volumétrica é de {e} %. Encontre a vazão.",
    "l/min"
   ],
   "hydro": [
    "Uma bomba fornece {q} l/min a {p} bar. Encontre a potência do fluxo.",
    "kW"
   ],
   "hertz": [
    "Um motor tem {m} ímãs e gira a {n} rpm. Encontre a frequência da corrente.",
    "Hz"
   ],
   "shaft": [
    "Um motor fornece {t} N·m a {n} rpm. Encontre sua potência.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Compras e reembolsos",
  "seller": "Vendedor",
  "title": "Planos",
  "description": "O laboratório é gratuito. Um plano pago adiciona arquivos de engrenagens para impressão 3D e CAD, exercícios para a turma toda e imagens e vídeos grandes dos modelos.",
  "lead": "O laboratório, a prática e o glossário são gratuitos para todos e continuarão assim.",
  "free": "Gratuito",
  "pro": "Oficina",
  "now": "Os pagamentos ainda não estão liberados. Até lá, todas as ferramentas abaixo são gratuitas.",
  "rows": [
   [
    "Todos os mecanismos e experimentos",
    1,
    1
   ],
   [
    "Projeto de engrenagens e contorno SVG",
    1,
    1
   ],
   [
    "Arquivos STL e DXF",
    0,
    1
   ],
   [
    "Listas de exercícios, uma variante",
    1,
    1
   ],
   [
    "Listas de exercícios, até 30 variantes com respostas",
    0,
    1
   ],
   [
    "Imagens de até 1600 px",
    1,
    1
   ],
   [
    "Imagens 4K sem fundo e vídeo",
    0,
    1
   ],
   [
    "Uso de imagens e arquivos em trabalhos pagos",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Um mês",
   "year": "Um ano",
   "school": "Escola, um ano"
  },
  "planT": {
   "month": "uma pessoa",
   "year": "uma pessoa",
   "school": "todos os professores de uma escola"
  },
  "ways": {
   "card": "Cartão, PayPal, Apple Pay",
   "kz": "Cartão emitido no Cazaquistão",
   "crypto": "Criptomoeda"
  },
  "pay": "Como pagar",
  "have": "Eu tenho uma chave",
  "keyL": "Chave de acesso",
  "use": "Usar chave",
  "bad": "Esta chave não funciona. Verifique se você copiou tudo corretamente.",
  "ok": "A oficina está aberta até {d}.",
  "wait": "Aguardando confirmação do pagamento. Esta página será atualizada automaticamente.",
  "save": "Salve esta chave. Ela libera as ferramentas em seus outros dispositivos.",
  "once": "Pagamento único, sem renovação automática.",
  "back": "Se uma ferramenta não funcionar para você, escreva para nós em até 14 dias e devolveremos o dinheiro.",
  "need": "Isto requer o plano Oficina.",
  "yes": "sim",
  "no": "não"
 },
 "media": {
  "pic": "Imagem",
  "pic4": "Imagem 4K",
  "vid": "Vídeo",
  "rec": "Gravando…",
  "no3d": "Inicie o 3D primeiro",
  "noVid": "Este navegador não pode gravar vídeo"
 },
 "site": {
  "tagline": "Ver através da máquina",
  "skip": "Ir para o conteúdo",
  "home": "Laboratório",
  "lang": "Idioma",
  "foot": "Modelos funcionais de mecanismos reais. Altere uma dimensão e veja como a máquina reage.",
  "pages": {
   "about": "Sobre",
   "privacy": "Privacidade",
   "terms": "Termos",
   "contact": "Contato"
  }
 },
 "home": {
  "title": "Mechanica: um motor em funcionamento que você pode ver através e modificar",
  "description": "Veja o interior de um motor em funcionamento em 3D. Oculte e isole peças, altere a compressão, o curso ou o sincronismo de válvulas e observe a resposta da pressão, potência e folgas.",
  "open": "Tudo sobre este motor",
  "next": "Outro mecanismo"
 },
 "ui": {
  "play": "Iniciar",
  "pause": "Pausar",
  "step": "Passo 1°",
  "speedL": "Velocidade",
  "casing": "Carcaça",
  "solid": "Fechado",
  "glass": "Transparente",
  "cutaway": "Vista de corte",
  "open": "Desmontar",
  "spread": "Distância entre as peças",
  "reset": "Redefinir",
  "zin": "Aproximar",
  "zout": "Afastar",
  "full": "Tela cheia",
  "names": "Legendas",
  "close": "Fechar",
  "find": "Encontrar uma peça",
  "none": "Peça não encontrada",
  "only": "Apenas esta",
  "all": "Todas as peças",
  "hide": "Ocultar",
  "show": "Mostrar",
  "part": "Peça",
  "list": "Peças",
  "exp": "E se…",
  "pick": "Escolha uma peça na lista ou clique nela no modelo.",
  "save": "Salvar",
  "share": "Copiar link",
  "csv": "Download CSV",
  "saved": "Salvo neste navegador",
  "noStore": "O navegador não permite salvar",
  "copied": "Link copiado",
  "copy": "Copiar o link",
  "del": "Excluir",
  "mine": "Experimentos salvos",
  "base": "Versão original",
  "was": "era",
  "tick": "Marcas azuis mostram a versão original.",
  "start3d": "Iniciar 3D",
  "load3d": "Carregando o modelo",
  "fail3d": "O modelo não carregou. Verifique a conexão e tente novamente.",
  "retry": "Tentar novamente",
  "marks": [
   "exato",
   "simplificado",
   "para exibição"
  ],
  "marksH": "De onde vêm os números",
  "marksT": [
   "geometria do mecanismo",
   "modelo didático com fórmulas publicadas",
   "cor e brilho, não calculados"
  ],
  "res": "Resultado",
  "lab": "Abrir no laboratório",
  "partsH": "Do que é feito",
  "how": "O que testar",
  "model": "O quão fiel é este modelo",
  "noGl": "Seu navegador não pode exibir 3D aqui. Os números e a descrição de cada peça ainda funcionam."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Pressão",
   "Válvula de admissão",
   "Válvula de escape"
  ],
  "turn": "Ângulo do virabrequim",
  "name": "Motor a gasolina de quatro tempos",
  "title": "Como funciona um motor de quatro tempos: modelo 3D interativo",
  "description": "Ligue, corte e desmonte um motor a gasolina de quatro tempos em 3D. Altere o curso, a compressão, o acelerador e o comando de válvulas e veja a potência, a pressão e a folga de válvula.",
  "lead": "Um cilindro, duas válvulas, 720 graus de rotação do virabrequim. Tudo na tela se move de acordo com o mesmo cálculo.",
  "strokes": [
   [
    "Admissão",
    "O pistão desce e a válvula de admissão aberta permite a entrada da mistura de combustível e ar."
   ],
   [
    "Compressão",
    "Ambas as válvulas estão fechadas. O pistão comprime a mistura, e ela aquece."
   ],
   [
    "Expansão",
    "A vela de ignição acende a mistura. A pressão empurra o pistão para baixo: o único tempo que gera trabalho."
   ],
   [
    "Escape",
    "A válvula de escape abre e o pistão subindo empurra os gases queimados para fora."
   ]
  ],
  "groups": [
   [
    "Conjunto do pistão",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Trem de válvulas",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Carcaça e ignição",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Diâmetro",
  "strokeN": "Curso",
  "pNow": "Pressão",
  "mps": "Velocidade média",
  "k": {
   "stroke": "Curso do pistão",
   "cr": "Taxa de compressão",
   "throttle": "Carga (acelerador)",
   "rpm": "Rotação do motor",
   "timing": "Erro de sincronismo de comando"
  },
  "r": {
   "power": "Potência, kW",
   "torque": "Torque, N·m",
   "eff": "Eficiência, %",
   "ve": "Enchimento de ar, %",
   "peak": "Pressão de pico, bar",
   "piston": "Topo do pistão, °C",
   "exhaust": "Escape, °C",
   "retard": "Atraso de ignição, °",
   "clear": "Válvula ao pistão, mm",
   "cc": "Cilindrada, cm³"
  },
  "shareH": "Para onde vai a energia do combustível",
  "energy": {
   "work": "Trabalho",
   "friction": "Atrito",
   "heat": "Arrefecimento",
   "exhaust": "Exaustão"
  },
  "best": "até {v} a {n}",
  "tPis": "Temperatura da coroa",
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "A válvula bate no pistão. Com esse sincronismo, um motor real seria destruído.",
   "stall": "O motor morre: o trabalho dos gases é menor que o gasto com atrito e bombeamento.",
   "knock": "Detonação: o ponto de ignição já está no limite, mas a gasolina de 95 octanas ainda explode sozinha.",
   "speed": "A velocidade média do pistão está acima de 20 m/s, nível de motor de corrida."
  },
  "strokesH": "Quatro tempos",
  "parts": {
   "piston": [
    "Pistão",
    "Recebe a pressão dos gases e a transmite para a biela. Os anéis vedam o espaço contra a parede do cilindro.",
    "Se falhar: anéis gastos deixam passar gases e óleo, a potência cai e o escapamento solta fumaça."
   ],
   "rod": [
    "Biela",
    "Liga o pistão ao virabrequim e transforma o movimento linear em rotação.",
    "Se falhar: uma biela quebrada geralmente perfura o cárter."
   ],
   "crankshaft": [
    "Virabrequim",
    "Transforma os empuxos do pistão em torque. Seus contrapesos equilibram as massas móveis.",
    "Se falhar: bronzinas gastas batem e, depois, o eixo trava."
   ],
   "flywheel": [
    "Volante do motor",
    "Armazena a energia do tempo de expansão e mantém o motor girando nos outros três tempos.",
    "Sem ele: um motor monocilíndrico morreria em baixas rotações."
   ],
   "camshafts": [
    "Comandos de válvulas",
    "Os ressaltos abrem as válvulas. Eles giram na metade da velocidade do virabrequim, então cada válvula abre uma vez a cada duas voltas.",
    "Se falhar: um ressalto gasto abre menos a válvula e o cilindro respira mal."
   ],
   "valves": [
    "Válvulas e molas",
    "Deixam a mistura entrar e os gases queimados saírem. As molas as fecham e as mantêm sobre o comando.",
    "Se falhar: uma válvula com vazamento perde compressão; uma queimada precisa ser trocada."
   ],
   "timing": [
    "Correia dentada",
    "Mantém os comandos de válvulas sincronizados com o virabrequim na relação de dois para um.",
    "Se falhar: as válvulas param enquanto o pistão continua se movendo e, em muitos motores, eles colidem."
   ],
   "plug": [
    "Vela de ignição",
    "Inflama a mistura pouco antes do pistão chegar ao topo.",
    "Se falhar: o cilindro falha e o combustível não queimado vai para o escapamento."
   ],
   "head": [
    "Cabeçote",
    "Fecha o cilindro por cima e abriga as galerias, válvulas e a vela.",
    "Se falhar: um cabeçote empenado deixa passar gases ou líquido de arrefecimento pela junta."
   ],
   "block": [
    "Bloco do motor",
    "Guia o pistão. O líquido de arrefecimento flui pela camisa azul ao redor do cilindro.",
    "Se falhar: sem líquido de arrefecimento, o pistão expande e risca a parede."
   ],
   "crankcase": [
    "Cárter",
    "Acomoda os mancais do virabrequim e o óleo.",
    "Se falhar: o baixo nível de óleo destrói os mancais primeiro."
   ]
  },
  "tries": [
   [
    "Faça a válvula bater no pistão",
    "Aumente a compressão para 13 e desloque o erro de sincronismo do comando para −60°. A folga cai para zero, como ocorre quando a correia dentada pula. O motor quase não tem força."
   ],
   [
    "Troque curso por velocidade",
    "Um curso mais longo gera mais torque em baixa rotação. A 7000 rpm, o cilindro não tem tempo de encher, o atrito aumenta e a potência cai."
   ],
   [
    "Feche a borboleta",
    "Observe a eficiência cair. O motor agora gasta trabalho apenas para puxar o ar através da borboleta fechada, por isso motores a gasolina são gastões em carga baixa."
   ],
   [
    "Causar detonação",
    "Compressão 13, borboleta totalmente aberta, baixa rotação. O ponto de ignição é atrasado cada vez mais para salvar o motor, mas para gasolina de 95 octanas isso não é mais suficiente."
   ]
  ],
  "modelText": [
   "O movimento é exato: pistão, biela, válvulas e comando seguem a geometria real de um mecanismo biela-manivela e seguidores de comando planos.",
   "Pressão e temperatura são calculadas passo a passo conforme o ângulo do virabrequim. O ar passa pela borboleta e pelas válvulas abertas, a mistura leva tempo para queimar, parte do calor vai para as paredes e o atrito consome parte do trabalho. As fórmulas são conhecidas: transferência de calor por Woschni (1967), atrito por Chen e Flynn (1965), detonação por Douaud e Eyzat (1978) para gasolina de 95 octanas.",
   "Verificamos com o Opel C20NE: os mesmos 86 × 86 mm, compressão 9,2, nominal de 170 N·m e 85 kW, ou 42,5 N·m e 21 kW por cilindro. O modelo com essas dimensões entrega até 39 N·m e 14 kW. O torque é próximo. Em alta rotação o modelo é mais fraco, pois suas válvulas são menores e ele não considera as ondas de ar no coletor de admissão.",
   "Enriquecimento de mistura, partidas a frio e desgaste não foram considerados. Temperaturas e potência são aproximadas. Não use estes valores para projetar ou reparar um motor."
  ]
 },
 "planetary": {
  "short": "Caixa de engrenagens",
  "lines": [
   "Entrada",
   "Saída"
  ],
  "turn": "Ângulo do eixo de entrada",
  "name": "Conjunto de engrenagens planetárias",
  "title": "Como funciona uma engrenagem planetária: modelo 3D interativo",
  "description": "Trave a coroa, o porta-planetas ou a engrenagem solar e veja um conjunto de engrenagens reduzir a velocidade ou girar ao contrário. Altere o número de dentes e de planetárias e veja o torque e a carga nos dentes.",
  "lead": "As mesmas engrenagens oferecem três relações diferentes. O que importa é qual parte você trava: caixas automáticas, parafusadeiras sem fio e turbinas eólicas funcionam todas desta forma.",
  "strokes": [
   [
    "Coroa travada",
    "Entrada na solar, saída no porta-planetas. A maior redução, girando no mesmo sentido."
   ],
   [
    "Porta-planetas travado",
    "Entrada na solar, saída na coroa. Os planetas giram no próprio eixo e a coroa gira para trás: isto é a marcha à ré."
   ],
   [
    "Engrenagem solar travada",
    "Entrada na coroa, saída no porta-planetas. Uma redução leve, girando no mesmo sentido."
   ]
  ],
  "groups": [
   [
    "Engrenagens",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Porta-planetas",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Carcaça",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Dentes",
  "dia": "Diâmetro primitivo",
  "spin": "Gira em seu pino",
  "force": "Força nos dentes",
  "k": {
   "zs": "Dentes da solar",
   "n": "Planetas",
   "torque": "Torque de entrada",
   "rpm": "Rotação de entrada"
  },
  "r": {
   "out": "Torque de saída, N·m",
   "stress": "Pressão no dente, MPa",
   "ratio": "Relação de transmissão",
   "rpmOut": "Rotação de saída, rpm",
   "eff": "Eficiência de engrenamento, %",
   "loss": "Calor por atrito, W",
   "safety": "Fator de segurança do dente",
   "hold": "Retenção do estopador, N·m",
   "top": "Força no planeta mais solicitado, N",
   "planet": "Rotação do planeta, rpm",
   "zp": "Dentes do planeta",
   "gap": "Folga entre planetas, mm"
  },
  "shareH": "Para onde a potência vai",
  "energy": {
   "useful": "Para a saída",
   "sun": "Atrito na solar",
   "ring": "Atrito na coroa"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Não é possível montar: a soma dos dentes da solar e da coroa deve ser divisível pelo número de planetas. Os planetas vermelhos não encaixam nos dentes da coroa.",
   "touch": "Não é possível montar: as engrenagens planetárias se tocam. Use menos planetárias ou uma engrenagem solar maior.",
   "over": "Sobrecarga: a pressão está acima do limite para aço temperado. Os dentes começarão a sofrer pitting.",
   "near": "Próximo ao limite: menos de 20% de reserva."
  },
  "locked": "As engrenagens estão travadas e não giram.",
  "strokesH": "Três engrenagens em uma",
  "ringT": "Dentes da coroa",
  "module": "Módulo do dente",
  "range": "Redução",
  "parts": {
   "sun": [
    "Engrenagem solar",
    "Fica no centro e toca todas as planetárias ao mesmo tempo, dividindo a força entre elas.",
    "Se falhar: seus dentes trabalham mais que os outros e geralmente sofrem pitting primeiro."
   ],
   "planets": [
    "Engrenagens planetárias",
    "Rolin entre a solar e a coroa. Cada uma gira em seu pino e percorre a solar com o porta-planetas.",
    "Se uma falhar: um dente quebrado cai no próximo engrenamento e trava a caixa de engrenagens."
   ],
   "ring": [
    "Coroa",
    "Seus dentes são internos. As planetárias empurram contra ela ao acionar o porta-planetas.",
    "Se o retentor deslizar: o anel gira livremente e o torque de saída é perdido."
   ],
   "carrier": [
    "Porta-planetas",
    "Mantém os pinos planetários com espaçamento uniforme e transmite o movimento para um único eixo.",
    "Se falhar: um pino empenado inclina a engrenagem planetária, e toda a carga recai sobre a extremidade do dente."
   ],
   "bearings": [
    "Rolamentos de agulha",
    "Cada planetária gira sobre roletes finos ao redor de seu pino. Dois engrenamentos pressionam o rolamento simultaneamente.",
    "Se falhar: sem óleo os roletes superaquecem, a engrenagem planetária chia e trava."
   ],
   "housing": [
    "Carcaça",
    "Mantém os eixos em um único eixo, retém o óleo e recebe o esforço do estoper.",
    "Se falhar: com parafusos soltos, toda a carcaça gira com o torque."
   ],
   "cover": [
    "Tampa frontal",
    "Fecha as engrenagens e aloja o rolamento do eixo de entrada.",
    "Se falhar: o óleo vaza pelo retentor gasto."
   ],
   "lock": [
    "Estoper",
    "Segura um dos três componentes. Em uma caixa automática, freios e embreagens fazem isso.",
    "Sem ele: tudo gira livremente e a saída não tem tração."
   ]
  },
  "tries": [
   [
    "Monte o impossível",
    "Use uma solar com 26 dentes e três planetárias. 26 + 84 = 110 não é divisível por três, e as planetárias não encaixam na coroa."
   ],
   [
    "Engate a ré",
    "Segure o porta-planetas. As engrenagens são as mesmas, mas a saída gira no sentido oposto, 3,5 vezes mais devagar que a entrada."
   ],
   [
    "Dobre as planetárias",
    "Seis planetárias em vez de três não dobram a resistência: engrenagens nunca são perfeitas, e a mais carregada suporta 44 % a mais que a média. Compare com três na mesma solar."
   ],
   [
    "Sobrecarga nos dentes",
    "Aumente o torque de entrada para 170 N·m. O fator de segurança cai abaixo de um. Uma solar maior o recupera, mas a redução diminui."
   ]
  ],
  "modelText": [
   "Movimento e geometria são exatos: os dentes são evolventes reais, módulo 1,5 mm, ângulo de pressão 20°. Todas as velocidades derivam do número de dentes. A verificação de montagem também é exata.",
   "O atrito nos dentes usa o fator de perda de Ohlendorf (1958) e a fórmula de atrito de Schlenk (1994). A pressão no dente segue Hertz, e o limite de 1240 MPa é o valor AGMA para aço cementado e temperado. A distribuição desigual entre as planetárias é 1,10 para três, 1,25 para quatro, 1,35 para cinco e 1,44 para seis, conforme IEC 61400-4.",
   "Para comparação, a Neugart lista 97–98 % de eficiência para suas caixas de engrenagens planetárias de estágio único. Este modelo entrega cerca de 99 % porque considera apenas o atrito nos dentes. Retentores, rolamentos e o revolvimento do óleo consomem o restante.",
   "Quebra de dente na raiz, choques, desgaste e aquecimento do óleo não foram considerados. Não use estes números para projetar uma caixa de engrenagens."
  ]
 },
 "pagesText": {
  "about": [
   "Sobre a Mechanica",
   "A Mechanica é uma coleção de mecanismos que funcionam no navegador. Cada modelo é construído com suas próprias dimensões; ao alterar uma, a forma, o movimento e os números mudam juntos.",
   "Cada modelo indica o que calcula com precisão e o que simplifica.",
   "A Mechanica faz parte da Disserio."
  ],
  "privacy": [
   "Privacidade",
   "Os modelos rodam no seu navegador. As configurações escolhidas e os experimentos salvos ficam no seu dispositivo e não são enviados para nós.",
   "Não solicitamos cadastro.",
   "Algumas páginas de consulta mostram anúncios do Google. O Google pode usar cookies para os exibir, medir e personalizar. Pode bloquear ou apagar os cookies no navegador e desativar a personalização em adssettings.google.com."
  ],
  "terms": [
   "Termos",
   "Os modelos são para fins didáticos. Não os utilize para projetar, reparar ou certificar máquinas.",
   "Você pode linkar para qualquer página e exibir os modelos em aula."
  ],
  "contact": [
   "Contato",
   "Encontrou um erro em um mecanismo ou quer sugerir o próximo? Escreva para info@soavtor.org."
  ]
 },
 "nf": [
  "Esta peça está faltando",
  "Não existe uma página neste endereço. O motor aqui está sem pistão, então também não vai sair do lugar.",
  "Para o laboratório"
 ]
};
