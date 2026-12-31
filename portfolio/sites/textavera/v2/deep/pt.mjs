export default `
= Um exemplo | O exemplo é inventado. | Perguntas
# cites | No trabalho | O que a verificação mostra
“Os preços subiram um terço [27].” A lista tem 25 itens. | A referência 27 não leva a lugar nenhum.
O item 14 está na lista, mas nenhuma frase o menciona. | A fonte não é usada no texto.
Os itens 6 e 19 começam com o mesmo autor e título. | A fonte aparece duas vezes.
? Quais estilos de citação são reconhecidos? | Números entre colchetes, inclusive [3, p. 14] e [1, 3–5], e sobrenome com ano, como (Smith, 2020). Notas de rodapé não são comparadas com a lista.
? Por que minha lista de referências não foi encontrada? | Ela precisa de um título próprio, como “Referências” ou “Bibliografia”. Sem ele, não dá para saber onde termina o texto principal.
? A ferramenta verifica se a fonte existe? | Não, apenas se o texto e a lista combinam. Para saber se uma obra existe, use a verificação de fontes: ela procura cada item no Crossref e no OpenAlex.
# repeats | Primeiro trecho | Segundo trecho
Capítulo 1: “Pequenas empresas raramente têm um orçamento próprio para treinar os seus funcionários.” | Capítulo 3: “Pequenas empresas raramente têm um orçamento próprio para treinar os seus funcionários.” Repetição exata.
Capítulo 1: “Gestores de firmas menores costumam conhecer novas regras por meio do seu contador.” | Conclusão: “Gestores de firmas menores, por meio do seu contador, costumam conhecer novas regras.” Repetição quase exata.
? Repetir a mim mesmo é plágio? | Dentro de um mesmo trabalho, não. Mas o leitor percebe e você perde espaço. Em geral, um dos trechos pode virar uma breve remissão ao outro.
? Devo apagar todas as repetições? | Não. Uma definição ou o objetivo podem ser repetidos de propósito, por exemplo na introdução e na conclusão. Veja os dois trechos e decida.
? A mesma ideia em outras palavras será encontrada? | Só se as frases tiverem a maioria das palavras em comum. Uma ideia totalmente reescrita não é detectada.
# grammar | Antes | Depois
Os resultados foi comparados , e e a diferença é pequena. | Os resultados foram comparados, e a diferença é pequena.
Perguntamos a 40 professores (de três escolas. | Perguntamos a 40 professores (de três escolas).
? O que aparece na hora e o que exige a verificação profunda? | Ortografia, palavras repetidas, espaços e parênteses são verificados na hora, no navegador. A concordância, como em “os resultados foi”, é analisada pela verificação profunda, com um modelo de linguagem.
? Posso receber o Word com as correções marcadas? | Sim. Se você enviou um DOCX, as correções ficam como alterações controladas: no Word, você aceita ou recusa cada uma.
? Um sobrenome ou termo foi marcado. O que faço? | Adicione a palavra ao seu dicionário com um clique. Ela não será mais marcada neste navegador.
# short | Antes | Depois
É importante observar que 86 pessoas participaram da pesquisa que foi realizada e que se constatou que dois terços delas compram comida pronta com menos frequência. | Das 86 pessoas entrevistadas, dois terços compram comida pronta com menos frequência.
? Posso definir um número exato de palavras? | Não. O texto costuma ficar de um quarto a um terço menor, e o novo tamanho aparece na tela. Se precisar de menos, encurte o resultado outra vez ou retire você mesmo um ponto inteiro.
? O que não é alterado? | Referências, citações, links e as palavras que você pedir para manter. Títulos, linhas curtas e a lista de referências ficam como estão. Um parágrafo que perdeu uma referência ou um número não é aceito.
? Serve para um resumo acadêmico? | Como primeiro rascunho. Confira se o objetivo, o método e o resultado principal continuam lá: sem o resultado, o resumo ajuda pouco.
# expand | Antes | Depois
A pesquisa foi em maio. Poucas respostas: provas. | A pesquisa foi em maio. Chegaram poucas respostas, porque as provas aconteciam nessa época.
? Serão incluídos fatos que não escrevi? | O modelo é instruído a não fazer isso, e um parágrafo com um número novo é recusado. Mesmo assim, uma explicação pode ir além do que você queria: leia como se fosse o texto de um coautor.
? Ajuda a atingir o tamanho exigido? | Ajuda a desenvolver uma ideia curta demais. Se faltam partes inteiras, mais palavras não resolvem: acrescente um exemplo, dados ou uma comparação sua.
? Para quais textos é mais útil? | Para notas, roteiros e descrições em que as ligações entre as frases ainda estão só na sua cabeça.
# simple | Antes | Depois
O medicamento é contraindicado para indivíduos com insuficiência renal. | Não tome este remédio se os seus rins não funcionam bem.
O pagamento deverá ser efetuado no prazo de dez dias corridos a contar do recebimento da fatura. | Pague em até dez dias depois de receber a fatura.
? O sentido continua exato? | Em grande parte, mas uma frase simples sempre perde nuances. Em medicina e direito, compare cada parágrafo com o original.
? O que acontece com os termos técnicos? | Você pode listar as palavras que devem ficar. Elas permanecem letra por letra, assim como referências e citações.
? É o mesmo que encurtar? | Não. Um texto simples pode ficar mais longo, porque um termo ganha explicação e uma frase longa vira duas.
# trans | O que fica igual | Por quê
[12], (Smith, 2020) | As referências precisam continuar levando à lista.
“ReLU”, “Kaizen” | Termos que você pediu para não traduzir.
10.1038/nature14539, endereços de sites | Um único caractere alterado quebra o link.
? Posso traduzir um arquivo Word inteiro? | Sim, abra o arquivo e escolha o idioma. O modelo tem um limite diário, então um trabalho longo pode levar mais de um dia.
? E se um número sumir na tradução? | Os números dos dois textos são comparados. Se faltar algum, o parágrafo fica no idioma original e é marcado.
? Posso enviar a tradução a uma revista? | Leia antes, de preferência com alguém da área. Os erros mais comuns estão em termos que já têm uma tradução aceita.
# struct | No trabalho | O que a verificação mostra
Depois da seção 2.1 vem a seção 2.3. | Falta a seção 2.2.
A conclusão ocupa 2% do texto. | A conclusão é muito curta.
Não há título para os métodos. | Nenhuma seção de métodos foi encontrada.
? Como uma seção é reconhecida? | Pelo título: um número, um nome comum como “Introdução” ou “Resultados”, ou uma linha em maiúsculas. Uma seção com nome incomum pode aparecer como ausente.
? Qual deve ser o tamanho da introdução? | Quem decide são as suas normas. Em trabalhos com mais de 3.000 palavras, avisamos quando a introdução passa de 15% do texto ou a conclusão fica abaixo de 3%. É uma orientação, não uma regra.
? Serve para artigo de revista? | Sim, mas algumas revistas juntam resultados e discussão ou dispensam a conclusão. Nesse caso, ignore esses avisos.
# goals | Tarefa na introdução | Na conclusão
Comparar a velocidade de leitura dos alunos de duas escolas. | Encontrado: “A velocidade de leitura dos alunos das duas escolas difere em nove palavras por minuto.”
Preparar conselhos para os pais. | Nenhuma frase correspondente. Ou falta a resposta, ou ela usa palavras bem diferentes.
? Quais partes da introdução são procuradas? | Relevância, objetivo, tarefas, objeto, hipótese, métodos, novidade e utilidade prática. Nem toda universidade pede todas.
? Por que meus objetivos não foram encontrados? | Eles são reconhecidos como lista depois de expressões como “objetivos específicos”. Coloque cada um em uma linha ou separe com ponto e vírgula.
? A resposta existe, mas não foi vista. É um problema? | Por si só, não. Mas, se você repetir na conclusão as palavras da tarefa, a banca também encontrará a resposta mais rápido.
# methods | No trabalho | O que a verificação mostra
Introdução: “Participaram 120 estudantes.” Capítulo 3: “Foram entrevistados 118 estudantes.” | Os números não batem. Explique quem saiu ou corrija um deles.
Nada é dito sobre o consentimento dos participantes. | Nenhuma menção a consentimento ou ética.
? O que a seção de métodos deve conter? | Quem participou e quantas pessoas foram, como os dados foram coletados, onde, quando e como foram analisados. Se houve pessoas, diga também como consentiram.
? Não tenho participantes. O que faço com esses avisos? | Ignore. Se você trabalha com textos, arquivos ou modelos, explique como e por que o material foi escolhido.
? Minha estatística é avaliada? | Não. A ferramenta vê se uma análise é mencionada, não se o teste é adequado aos seus dados.
# figs | No trabalho | O que a verificação mostra
Depois da tabela 4 vem a tabela 6. | Falta o número 5.
“Ver figura 9”, mas essa figura não existe. | O texto cita uma figura que não está no trabalho.
A tabela 3 não tem título e nunca é mencionada. | Dois avisos: legenda sem título e nenhuma menção no texto.
? A numeração por capítulo é reconhecida? | Sim. Tabela 2.1, tabela 2.2 e as seguintes são contadas dentro de cada capítulo.
? Por que minha legenda não foi vista? | Ela deve ficar em uma linha própria e começar com “Tabela” ou “Figura” e um número. O texto dentro de uma imagem não é lido aqui.
? Toda tabela precisa ser mencionada? | A maioria das normas pede isso. Sem menção, o leitor não sabe para que serve a tabela.
# terms | No trabalho | O que a verificação mostra
“PIB” aparece na página 4 e só é explicado na página 11. | A sigla é explicada depois da primeira ocorrência.
“socio-econômico” 14 vezes, “socioeconômico” 3 vezes. | Duas grafias do mesmo termo.
? Como apresentar uma sigla? | Por extenso na primeira vez, com a forma curta entre parênteses: produto interno bruto (PIB). Depois, use só a forma curta.
? Por que algumas siglas não são marcadas? | As muito conhecidas, como UNESCO, ISO ou PDF, ficam de fora. Se a sua instituição quiser que também sejam explicadas, confira você mesmo.
? Para que servem os pares de palavras frequentes? | Mostram do que o trabalho realmente trata. Se uma palavra-chave não está entre eles, talvez não deva estar na lista.
# norm | Ajuste | Valores APA 7 / valores GOST 7.32-2017
Papel e margens | Letter, 25,4 mm em cada lado / A4, esquerda 30, direita 15, superior e inferior 20 mm
Fonte | Times New Roman 12 / Times New Roman 14
Espaçamento e recuo | 2,0 e 12,7 mm / 1,5 e 12,5 mm
? Minha universidade tem normas próprias. E agora? | Mude qualquer valor da tabela. Seus ajustes ficam guardados neste navegador e já valem para o próximo arquivo.
? Por que só Word? | Um PDF guarda a aparência da página, não os ajustes dela. Margens e espaçamento só são lidos com exatidão em um DOCX.
? A lista de referências e a capa são verificadas? | Não. São comparados os ajustes da página e do texto principal. Confira a capa com o modelo do seu departamento.
# topdf | Arquivo | Onde converter
DOCX | No computador e no celular
DOC, ODT, RTF | No computador
DOCX com gráficos, fórmulas ou notas de rodapé | Melhor no computador: a conversão leve do celular pode não desenhá-los
? As páginas ficam como no Word? | Em geral, sim. Fontes raras são substituídas e algumas linhas podem se mover. As páginas aparecem antes do download: dê uma olhada.
? Meu documento é enviado? | Não. O navegador baixa o conversor e trabalha no seu aparelho. Por isso, a primeira vez pode demorar mais.
? Qual o tamanho máximo? | 20 MB. Se o arquivo for maior, comprima antes as imagens no Word.
# toword | No PDF | No arquivo Word
Uma tabela com bordas | Uma tabela de verdade, com células editáveis
Uma lista numerada | Uma lista do Word
Uma fórmula | Uma linha de texto; a fórmula precisa ser digitada de novo
Uma página fotografada | Texto reconhecido, que deve ser conferido
? Por que o Word fica um pouco diferente? | Um PDF guarda as letras em pontos fixos e não conhece parágrafos. Parágrafos, colunas e tabelas são remontados, então pequenos deslocamentos são possíveis.
? E se o PDF tiver senha? | Abra onde você sabe a senha, salve uma cópia sem ela e envie a cópia.
? Quero corrigir só uma palavra. Preciso do Word? | Não. O editor de PDF muda o texto direto na página.
# ocr | Foto | O que esperar
Luz uniforme, a página ocupa toda a imagem | Poucos erros
Página inclinada, fundo cinza | Legível, revise o texto
Foto tremida, sombra sobre as linhas | Muitos erros, melhor fotografar de novo
Texto manuscrito | Não é compatível
? Como tirar uma boa foto da página? | Deixe a folha plana perto de uma janela, segure o celular bem acima e ocupe a imagem toda com a página. Sem flash: ele deixa uma mancha branca no papel brilhante.
? Posso adicionar várias fotos de uma vez? | Sim, até 60. Elas viram páginas de um só arquivo Word, na ordem em que você escolheu.
? As letras saíram erradas. O que faço? | Veja o idioma abaixo do resultado. Se não for o certo, escolha outro e a página será lida novamente.
# count | O que é contado | Como
Palavras | Tudo o que está entre dois espaços, como no Word
Página | 1.800 caracteres com espaços
Folha de autor | 40.000 caracteres com espaços
Tempo de leitura | 200 palavras por minuto
? Por que outro contador mostra outro número? | Em geral, por causa de palavras com hífen, números e sinais isolados. Contamos como o Word, porque as universidades o usam como referência.
? As referências entram na conta? | Depende das suas normas. Marque a caixa e a lista, se tiver título próprio, não será contada.
? Para que serve a lista de palavras frequentes? | Mostra as palavras que se repetem demais. Se não forem termos do seu tema, troque algumas delas.
# gost | Muda | Fica
Margens e tamanho do papel | Suas palavras
Fonte, tamanho e espaçamento do texto principal | Peso e lugar dos títulos
Recuo e alinhamento dos parágrafos | Tabelas e imagens
? Meu arquivo pode estragar? | O original não é alterado: você baixa um DOCX novo. Guarde o antigo até conferir o resultado.
? Os títulos são numerados automaticamente? | Não. A ferramenta ajusta a página e o texto. Os números são verificados em “Estrutura do trabalho”.
? Posso usar as normas da minha universidade? | Sim. Comece com APA 7 ou GOST 7.32-2017 e mude os valores diferentes. O navegador guarda tudo.
# merge | Arquivos | Resultado
Capa.pdf + Trabalho.pdf + Anexo.pdf | Um PDF, com as páginas inalteradas
Capítulo 1.docx + Capítulo 2.docx | Um arquivo Word com o visual do capítulo 1
Capítulo 1.docx + Anexo.pdf | Não dá para unir direto: converta antes o Word em PDF
? A ordem importa? | Sim, os arquivos são unidos de cima para baixo. Mova-os com as setas antes de clicar no botão.
? A numeração das páginas será contínua? | No PDF, ficam os números impressos de cada arquivo. No Word, confira a numeração depois de unir.
? Há um limite? | Até 20 arquivos e 100 MB no total. Um PDF com senha precisa ser salvo antes sem ela.
# cut | Você escreve | Você recebe
5 | A página 5
1-3, 7 | As páginas 1, 2, 3 e 7
10-12, 1 | As páginas 10, 11, 12 e depois a 1
? Posso enviar só um capítulo? | Sim. Escreva as páginas dele como intervalo, por exemplo 24-41, e baixe em um só arquivo.
? Qual número escrever: o impresso ou o do arquivo? | O do arquivo. Se a capa e o sumário não têm número impresso, a contagem é diferente.
? A qualidade piora? | Não. As páginas são copiadas como estão, sem nova compressão.
# pull | No PDF | No texto
“O experi-” no fim da linha, “mento durou” na seguinte | “O experimento durou”
Letras brancas entre as linhas | Um aviso de que o arquivo tem texto oculto
? Por que o PDF não dá texto? | Provavelmente as páginas são imagens. Abra com “Digitalização e foto para Word”, que reconhece o texto.
? As tabelas são mantidas? | Só as palavras. Se precisar de linhas e colunas, use “PDF para Word”.
? Para que serve o texto limpo? | Para traduzir, fazer anotações e pesquisar, ou quando um site só aceita texto simples.
`;
