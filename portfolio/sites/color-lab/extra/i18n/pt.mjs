// Portuguese (Brazil). Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Como usar",
 "faq": "Perguntas frequentes",
 "tools": {
  "palette": {
   "p": [
    "Escolha uma cor base e um esquema, ou clique no botão para obter um conjunto aleatório. Bloqueie os tons que você gostou copiando-os: o endereço da página mantém a paleta, então você pode enviar o link para um colega.",
    "Comece com uma cor principal, adicione um neutro suave e reserve o tom mais brilhante para botões e acentos. Uma proporção comum é 60% de fundo, 30% de cor secundária e 10% de destaque."
   ],
   "q": [
    [
     "Quantas cores um site precisa?",
     "Geralmente uma cor principal, um destaque, dois ou três neutros e cores separadas para sucesso e erro. O restante são variações mais claras e escuras das mesmas cores."
    ],
    [
     "Qual a diferença entre os esquemas?",
     "Cores complementares são opostas e criam alto contraste. Cores análogas são vizinhas e transmitem calma. Uma tríade usa três cores em distâncias iguais: é vibrante, mas precisa de um elemento principal."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Defina a cor do texto e o fundo: a proporção muda instantaneamente, de 1:1 (invisível) a 21:1 (preto no branco). A visualização mostra textos grandes e comuns.",
    "O WCAG exige pelo menos 4.5:1 para texto comum e 3:1 para texto grande, ícones e bordas de botões. O nível rigoroso AAA exige 7:1."
   ],
   "q": [
    [
     "O que é considerado texto grande?",
     "A partir de 24 pixels, ou cerca de 19 pixels se for negrito."
    ],
    [
     "A cor é da marca e não passa no teste. O que eu faço?",
     "Use-a para títulos grandes e decoração, e utilize um tom mais escuro ou mais claro da mesma matiz para o texto. Muitas vezes, alterar a luminosidade em 10% é o suficiente."
    ]
   ]
  },
  "converter": {
   "p": [
    "Digite uma cor em qualquer formato: HEX, rgb(), hsl(), oklch() ou um nome CSS. Todas as outras notações aparecerão abaixo, cada uma com um botão de cópia.",
    "HEX e RGB descrevem a luz em uma tela. HSL é útil quando você quer “a mesma cor, mas mais clara”. O OKLCH faz isso de forma mais uniforme: duas cores com a mesma luminosidade realmente parecem igualmente claras."
   ],
   "q": [
    [
     "Por que a cor impressa é diferente?",
     "A tela emite luz, a tinta apenas reflete. Os valores CMYK aqui são um cálculo simples sem perfil de impressão; peça o perfil e uma prova de cor à gráfica."
    ],
    [
     "Já posso usar OKLCH no CSS?",
     "Sim, todos os navegadores atuais entendem. Para navegadores muito antigos, coloque uma linha em HEX antes."
    ]
   ]
  },
  "picker": {
   "p": [
    "Arraste uma foto ou um print. Nós encontramos as cores principais, e um clique na imagem captura a cor exatamente daquele ponto.",
    "A imagem permanece no seu navegador: nada é enviado para o servidor, então seus arquivos de trabalho também estão seguros aqui."
   ],
   "q": [
    [
     "Por que o tom selecionado não é o que eu estou vendo?",
     "Fotos possuem ruído e luz: pixels vizinhos variam. Clique algumas vezes em áreas próximas ou use uma cor da paleta gerada, que já é uma média das cores."
    ],
    [
     "Quais formatos são aceitos?",
     "JPEG, PNG, WebP, GIF e todos os outros que seu navegador consegue abrir."
    ]
   ]
  },
  "gradient": {
   "p": [
    "Escolha duas ou três cores e um ângulo, depois copie o CSS pronto.",
    "Compare os dois modos. No sRGB, o azul e o amarelo se encontram em um cinza no meio; no OKLCH, a transição passa por cores vivas e mantém o brilho."
   ],
   "q": [
    [
     "Como evitar faixas visíveis?",
     "Use cores que não sejam muito próximas, adicione uma terceira cor no meio ou um pouco de ruído por cima."
    ],
    [
     "O texto será legível sobre um gradiente?",
     "Verifique o contraste com as extremidades mais clara e mais escura. Se uma delas falhar, coloque uma camada semitransparente sob o texto."
    ]
   ]
  }
 }
};
