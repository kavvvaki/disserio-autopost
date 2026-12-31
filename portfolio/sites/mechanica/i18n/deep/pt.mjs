export default { faqH: 'Perguntas',
  'gear-generator': { h: 'Medidas de conjuntos comuns', cols: ['Conjunto', 'Resultado'], rows: [
    ['Duas engrenagens: 18 e 36 dentes, módulo 2', 'Relação 2, eixos a 54 mm, diâmetros externos de 40 e 76 mm'],
    ['Duas engrenagens: 20 e 40 dentes, módulo 1', 'Relação 2, eixos a 30 mm, diâmetros externos de 22 e 42 mm'],
    ['Engrenagem dentro de uma coroa: 18 e 36 dentes, módulo 2', 'Relação 2, eixos a 18 mm, a coroa tem 87 mm de diâmetro'],
    ['Conjunto planetário: solar 18, planetárias 18, módulo 2', 'A coroa fica com 54 dentes, relação 4 com a coroa fixa']], faq: [
    ['Como escolho o módulo?', 'O módulo é o tamanho do dente. O diâmetro primitivo é o módulo vezes o número de dentes, e o externo tem dois módulos a mais. As duas engrenagens precisam do mesmo módulo. Em uma impressora de mesa, um módulo de 1 ou mais sai mais limpo.'],
    ['Como substituo uma engrenagem quebrada?', 'Conte os dentes, meça o diâmetro externo e divida pelo número de dentes mais dois. O resultado é o módulo. Depois confira o ângulo de pressão: a maioria usa 20°, as antigas muitas vezes 14,5°.'],
    ['Por que aparece um aviso com poucos dentes?', 'Com 20°, uma engrenagem com menos de 18 dentes fica com a raiz mais fina, porque a ferramenta tira uma parte dela. Ela ainda gira de modo uniforme, mas é mais fraca. Use mais dentes ou um ângulo de 25°.'],
    ['Por que alguns conjuntos planetários não podem ser montados?', 'A soma dos dentes da solar e da coroa precisa ser divisível pelo número de planetárias. Com 18 e 54 dentes, três planetárias se encaixam por igual, e cinco não.'],
    ['De qual arquivo preciso?', 'STL para impressora 3D, DXF para CAD e corte a laser, SVG para desenho e laser. Os arquivos vêm em um só pacote, cada engrenagem separada, em milímetros.']] },
  worksheets: { h: 'Sobre o que são os problemas', cols: ['Problema', 'Exemplo com resposta'], rows: [
    ['Motor: cilindrada, taxa de compressão, velocidade do pistão', 'Diâmetro 80 mm, curso 90 mm: 452 cm³'],
    ['Câmbio: relação de um conjunto planetário, dentes de uma planetária', 'Solar 24, coroa 72 dentes: o porta-planetas gira 4 vezes mais devagar'],
    ['Diferencial: rotação da roda externa na curva', 'Raio 10 m, 400 rpm em média: 430 rpm'],
    ['Freio: força na pastilha, calor, distância de parada', '90 km/h, frenagem de 5 m/s²: 62,5 m'],
    ['Bomba: vazão e potência do fluxo', '30 l/min a 200 bar: 10 kW'],
    ['Motor elétrico: frequência da corrente, potência', '10 N·m a 3000 rpm: 3,14 kW']], faq: [
    ['Cada aluno recebe números diferentes?', 'Sim. Os problemas são do mesmo tipo e na mesma ordem, só os números mudam. O trabalho tem a mesma dificuldade para todos, e copiar não ajuda.'],
    ['Posso imprimir a mesma folha de novo?', 'Sim. Copie o link: ele guarda os temas, a quantidade de problemas e os números. Ao abrir depois, você recebe a mesma folha.'],
    ['Para que idade é?', 'Os problemas pedem áreas, conversão de unidades, potência e energia. Servem para os últimos anos da escola e o primeiro ano de um curso técnico.'],
    ['Como salvo em PDF?', 'Clique em “Imprimir ou salvar como PDF” e escolha salvar em PDF na janela de impressão. O menu e os botões não são impressos.'],
    ['O que funciona sem o plano Oficina?', 'Uma variante com até 13 problemas e quantas folhas novas você quiser. Várias variantes de uma vez e a página com respostas fazem parte do plano.']] },
  practice: { h: 'Como é a prática', cols: ['Passo', 'O que acontece'], rows: [
    ['Escolher', 'Um mecanismo ou os seis de uma vez'],
    ['Responder', 'Dez perguntas: cinco com a imagem de uma peça e cinco com o trabalho que ela faz. Cada uma tem quatro respostas'],
    ['Conferir', 'A resposta certa aparece na hora'],
    ['Repetir', 'No fim você vê as peças que errou, com links para elas no modelo 3D']], faq: [
    ['As perguntas são sempre as mesmas?', 'Não. As peças e a ordem das respostas são sorteadas a cada vez. As respostas erradas vêm do mesmo mecanismo, então adivinhar pelo tema não funciona.'],
    ['O que aprendo primeiro?', 'Abra o motor no laboratório, desmonte-o e olhe cada peça. Depois faça a prática só desse mecanismo e, por fim, a de todos.'],
    ['Meu resultado fica guardado?', 'O melhor resultado fica guardado neste navegador. Não é preciso ter conta.'],
    ['Serve para uma aula?', 'Sim. Dez perguntas levam alguns minutos, e funciona no celular e na tela da sala de aula.']] } };
