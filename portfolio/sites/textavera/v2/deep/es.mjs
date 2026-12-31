export default `
= Un ejemplo | El ejemplo es inventado. | Preguntas
# cites | En el trabajo | Qué indica la comprobación
«Los precios subieron un tercio [27].» La lista tiene 25 entradas. | La referencia 27 no lleva a ninguna parte.
La entrada 14 está en la lista, pero ninguna frase la menciona. | La fuente no se usa en el texto.
Las entradas 6 y 19 empiezan con el mismo autor y título. | La fuente aparece dos veces.
? ¿Qué estilos de cita reconoce? | Números entre corchetes, también [3, p. 14] y [1, 3–5], y apellido con año, como (Smith, 2020). Las notas al pie no se comparan con la lista.
? ¿Por qué no se encontró mi bibliografía? | Necesita su propio título, por ejemplo «Bibliografía» o «Referencias». Sin él no se sabe dónde termina el texto principal.
? ¿Comprueba si la fuente existe? | No, solo si el texto y la lista coinciden. Para saber si una obra existe, use la verificación de fuentes: busca cada entrada en Crossref y OpenAlex.
# repeats | Primer pasaje | Segundo pasaje
Capítulo 1: «Las pequeñas empresas rara vez tienen un presupuesto propio para formar a su personal.» | Capítulo 3: «Las pequeñas empresas rara vez tienen un presupuesto propio para formar a su personal.» Repetición exacta.
Capítulo 1: «Los directores de negocios pequeños suelen conocer las nuevas normas gracias a su contable.» | Conclusión: «Los directores de negocios pequeños, gracias a su contable, suelen conocer las nuevas normas.» Repetición casi exacta.
? ¿Repetirse es plagio? | Dentro de un mismo trabajo, no. Pero el lector lo nota y se pierde espacio. Suele bastar con cambiar uno de los pasajes por una breve remisión al otro.
? ¿Hay que borrar todas las repeticiones? | No. Una definición o el objetivo pueden repetirse a propósito, por ejemplo en la introducción y la conclusión. Mire los dos pasajes y decida.
? ¿Encuentra la misma idea con otras palabras? | Solo si las frases comparten la mayoría de las palabras. Una idea escrita de nuevo por completo no se detecta.
# grammar | Antes | Después
Los resultados fue comparados , pero pero la diferencia es pequeña. | Los resultados fueron comparados, pero la diferencia es pequeña.
Preguntamos a 40 docentes (de tres escuelas. | Preguntamos a 40 docentes (de tres escuelas).
? ¿Qué se encuentra al momento y qué necesita la revisión profunda? | La ortografía, las palabras repetidas, los espacios y los paréntesis se revisan al instante en el navegador. La concordancia, como «los resultados fue», la busca la revisión profunda con un modelo de lenguaje.
? ¿Puedo recibir el archivo Word con las correcciones marcadas? | Sí. Si subió un DOCX, las correcciones quedan como control de cambios: en Word acepta o rechaza cada una.
? Marca un apellido o un término. ¿Qué hago? | Añada la palabra a su diccionario con un clic. No volverá a marcarse en este navegador.
# short | Antes | Después
Es importante señalar que en la encuesta que se llevó a cabo participaron 86 personas y que se constató que dos tercios de ellas compran comida preparada con menos frecuencia. | De las 86 personas encuestadas, dos tercios compran comida preparada con menos frecuencia.
? ¿Puedo fijar un número exacto de palabras? | No. El texto suele quedar entre un cuarto y un tercio más corto, y se muestra el nuevo tamaño. Si necesita menos, acorte otra vez el resultado o quite usted un punto entero.
? ¿Qué no se toca? | Las referencias, las citas, los enlaces y las palabras que pida conservar. Los títulos, las líneas cortas y la bibliografía quedan igual. No se acepta un párrafo que haya perdido una referencia o un número.
? ¿Sirve para un resumen académico? | Como primer borrador. Compruebe que siguen ahí el objetivo, el método y el resultado principal: sin el resultado, el resumen ayuda poco.
# expand | Antes | Después
La encuesta fue en mayo. Pocas respuestas: exámenes. | La encuesta fue en mayo. Llegaron pocas respuestas porque en esas fechas había exámenes.
? ¿Añadirá datos que no escribí? | El modelo tiene la instrucción de no hacerlo, y se rechaza un párrafo si aparece un número nuevo. Aun así, una explicación puede ir más lejos de lo que quería: léala como el texto de un coautor.
? ¿Sirve para llegar a la extensión exigida? | Desarrolla una idea demasiado breve. Si faltan partes enteras, más palabras no ayudan: añada un ejemplo, datos o una comparación propia.
? ¿Para qué textos es más útil? | Para notas, esquemas y descripciones cuyas conexiones solo están en su cabeza.
# simple | Antes | Después
El fármaco está contraindicado en personas con insuficiencia renal. | No tome este medicamento si sus riñones no funcionan bien.
El pago deberá efectuarse en un plazo de diez días naturales a partir de la recepción de la factura. | Pague en los diez días siguientes a recibir la factura.
? ¿Se conserva el sentido exacto? | En general sí, pero una frase sencilla siempre pierde matices. En medicina y derecho, compare cada párrafo con el original.
? ¿Qué pasa con los términos? | Puede indicar qué palabras conservar. Quedan letra por letra, igual que las referencias y las citas.
? ¿Es lo mismo que acortar? | No. Un texto sencillo puede ser más largo, porque un término recibe una explicación y una frase larga se convierte en dos.
# trans | Qué queda igual | Por qué
[12], (Smith, 2020) | Las referencias deben seguir llevando a la lista.
«ReLU», «Kaizen» | Términos que pidió no traducir.
10.1038/nature14539, direcciones web | Un solo carácter cambiado rompe el enlace.
? ¿Puedo traducir un archivo Word entero? | Sí, ábralo y elija el idioma. El modelo tiene un límite diario, así que un trabajo largo puede llevar más de un día.
? ¿Y si se pierde un número al traducir? | Se comparan los números de ambos textos. Si falta alguno, el párrafo queda en el idioma original y se marca.
? ¿Puedo enviar la traducción a una revista? | Léala antes, mejor con alguien del área. Los errores más comunes están en los términos que ya tienen una traducción aceptada.
# struct | En el trabajo | Qué indica la comprobación
Después de la sección 2.1 viene la 2.3. | Falta la sección 2.2.
La conclusión ocupa el 2 % del texto. | La conclusión es muy corta.
No hay un título para los métodos. | No se encontró la sección de métodos.
? ¿Cómo reconoce una sección? | Por su título: un número, un nombre habitual como «Introducción» o «Resultados», o una línea en mayúsculas. Una sección con un nombre poco común puede figurar como ausente.
? ¿Cuánto debe ocupar la introducción? | Lo deciden sus normas. En trabajos de más de 3000 palabras avisamos si la introducción supera el 15 % del texto o la conclusión baja del 3 %. Es una orientación, no una regla.
? ¿Sirve para un artículo de revista? | Sí, pero algunas revistas unen resultados y discusión o no piden conclusión. En ese caso, ignore esos avisos.
# goals | Tarea en la introducción | En la conclusión
Comparar la velocidad de lectura de los alumnos de dos escuelas. | Encontrado: «La velocidad de lectura de los alumnos de las dos escuelas difiere en nueve palabras por minuto.»
Preparar consejos para los padres. | Ninguna frase coincide. Falta la respuesta o está escrita con palabras muy distintas.
? ¿Qué partes de la introducción busca? | Relevancia, objetivo, tareas, objeto, hipótesis, métodos, novedad y utilidad práctica. No todas las universidades las piden todas.
? ¿Por qué no se encontraron mis objetivos? | Se reconocen como lista después de expresiones como «objetivos específicos». Ponga cada uno en su línea o sepárelos con punto y coma.
? La respuesta está, pero no se detectó. ¿Es grave? | No por sí solo. Pero si repite en la conclusión las palabras de la tarea, el tribunal también encontrará antes la respuesta.
# methods | En el trabajo | Qué indica la comprobación
Introducción: «Participaron 120 estudiantes.» Capítulo 3: «Se encuestó a 118 estudiantes.» | Los números no coinciden. Explique quién abandonó o corrija uno de ellos.
No se dice nada del consentimiento de los participantes. | No se encontró mención del consentimiento ni de la ética.
? ¿Qué debe incluir la sección de métodos? | Quiénes y cuántos participaron, con qué se recogieron los datos, dónde y cuándo, y cómo se analizaron. Si hubo personas, también cómo dieron su consentimiento.
? No tengo participantes. ¿Qué hago con esos avisos? | Ignórelos. Si trabaja con textos, archivos o modelos, explique cómo y por qué eligió el material.
? ¿Evalúa mi estadística? | No. Ve si se menciona un análisis, no si la prueba es adecuada para sus datos.
# figs | En el trabajo | Qué indica la comprobación
Después de la tabla 4 viene la tabla 6. | Falta el número 5.
«Véase la figura 9», pero esa figura no existe. | El texto remite a una figura que no está.
La tabla 3 no tiene título y nunca se menciona. | Dos avisos: leyenda sin título y sin mención en el texto.
? ¿Entiende la numeración por capítulos? | Sí. Tabla 2.1, tabla 2.2 y las siguientes se cuentan dentro de cada capítulo.
? ¿Por qué no se vio mi leyenda? | Debe estar en su propia línea y empezar por «Tabla» o «Figura» y un número. El texto dentro de una imagen no se lee aquí.
? ¿Hay que mencionar todas las tablas? | La mayoría de las normas lo piden. Sin mención, el lector no sabe para qué está la tabla.
# terms | En el trabajo | Qué indica la comprobación
«PIB» aparece en la página 4 y se explica en la 11. | La sigla se explica después de su primera aparición.
«socio-económico» 14 veces, «socioeconómico» 3 veces. | Dos formas de escribir un mismo término.
? ¿Cómo se presenta una sigla? | La primera vez, completa y con la forma corta entre paréntesis: producto interior bruto (PIB). Después, solo la forma corta.
? ¿Por qué no se marcan algunas siglas? | Las muy conocidas, como UNESCO, ISO o PDF, se dejan fuera. Si su universidad también quiere explicarlas, revíselas usted.
? ¿Para qué sirven los pares de palabras frecuentes? | Muestran de qué trata de verdad el trabajo. Si una palabra clave no está entre ellos, quizá sobre en la lista.
# norm | Ajuste | Valores APA 7 / valores GOST 7.32-2017
Papel y márgenes | Letter, 25,4 mm por cada lado / A4, izquierda 30, derecha 15, arriba y abajo 20 mm
Fuente | Times New Roman 12 / Times New Roman 14
Interlineado y sangría | 2,0 y 12,7 mm / 1,5 y 12,5 mm
? Mi universidad tiene sus propias normas. ¿Qué hago? | Cambie cualquier valor de la tabla. Se guardan en este navegador y el siguiente archivo se comprobará con ellos.
? ¿Por qué solo Word? | Un PDF guarda el aspecto de la página, no sus ajustes. Los márgenes y el interlineado solo se leen con exactitud en un DOCX.
? ¿Se revisan la bibliografía y la portada? | No. Se comparan los ajustes de la página y del texto principal. Revise la portada con el modelo de su departamento.
# topdf | Archivo | Dónde se puede convertir
DOCX | En el ordenador y en el teléfono
DOC, ODT, RTF | En el ordenador
DOCX con gráficos, fórmulas o notas al pie | Mejor en el ordenador: la conversión ligera del teléfono puede no dibujarlos
? ¿Las páginas quedarán como en Word? | Normalmente sí. Las fuentes poco comunes se sustituyen y entonces pueden moverse líneas. Las páginas se muestran antes de descargar: revíselas.
? ¿Se envía mi documento? | No. El navegador descarga el convertidor y trabaja en su dispositivo. Por eso el primer inicio puede tardar más.
? ¿Qué tamaño puede tener? | Hasta 20 MB. Si es mayor, comprima antes las imágenes en Word.
# toword | En el PDF | En el archivo Word
Una tabla con bordes | Una tabla real, con celdas editables
Una lista numerada | Una lista de Word
Una fórmula | Una línea de texto; hay que volver a escribir la fórmula
Una página fotografiada | Texto reconocido que conviene revisar
? ¿Por qué el Word se ve algo distinto? | Un PDF guarda las letras en puntos fijos y no sabe de párrafos. Los párrafos, columnas y tablas se reconstruyen, así que puede haber pequeños desplazamientos.
? ¿Y si el PDF tiene contraseña? | Ábralo donde conozca la contraseña, guarde una copia sin ella y suba la copia.
? Solo quiero corregir una palabra. ¿Necesito Word? | No. El editor de PDF cambia el texto en la propia página.
# ocr | Foto | Qué esperar
Luz uniforme, la página llena la imagen | Pocos errores
Página inclinada, fondo gris | Legible, revise el texto
Foto borrosa, sombra sobre las líneas | Muchos errores, mejor repetirla
Escritura a mano | No es compatible
? ¿Cómo hago una buena foto de una página? | Ponga la hoja plana junto a una ventana, sostenga el teléfono justo encima y llene la imagen con la página. Sin flash: deja una mancha blanca en el papel brillante.
? ¿Puedo añadir varias fotos a la vez? | Sí, hasta 60. Serán las páginas de un solo archivo Word, en el orden en que las eligió.
? Las letras salieron mal. ¿Qué hago? | Mire el idioma bajo el resultado. Si no era el correcto, elija otro y la página se leerá de nuevo.
# count | Qué se cuenta | Cómo
Palabras | Todo lo que está entre dos espacios, como en Word
Página | 1800 caracteres con espacios
Pliego de autor | 40 000 caracteres con espacios
Tiempo de lectura | 200 palabras por minuto
? ¿Por qué otro contador da otra cifra? | Suele deberse a palabras con guion, números y signos sueltos. Contamos como Word, porque las universidades lo toman como referencia.
? ¿Cuenta la bibliografía? | Depende de sus normas. Marque la casilla y la lista no se contará, si tiene su propio título.
? ¿Para qué sirve la lista de palabras frecuentes? | Muestra las palabras que se repiten demasiado. Si no son términos de su tema, cámbielas en algunos lugares.
# gost | Cambia | Se queda
Márgenes y tamaño del papel | Sus palabras
Fuente, tamaño e interlineado del texto principal | Grosor y lugar de los títulos
Sangría y alineación de los párrafos | Tablas e imágenes
? ¿Puede estropearse mi archivo? | El original no se toca: se descarga un DOCX nuevo. Guarde el antiguo hasta revisar el resultado.
? ¿Se numeran los títulos automáticamente? | No. La herramienta ajusta la página y el texto. Los números se revisan en «Estructura del trabajo».
? ¿Puedo usar las normas de mi universidad? | Sí. Empiece con APA 7 o GOST 7.32-2017 y cambie los valores que difieran. El navegador los recuerda.
# merge | Archivos | Resultado
Portada.pdf + Trabajo.pdf + Anexo.pdf | Un PDF, con las páginas sin cambios
Capítulo 1.docx + Capítulo 2.docx | Un archivo Word con el diseño del capítulo 1
Capítulo 1.docx + Anexo.pdf | No se pueden unir directamente: convierta antes el Word en PDF
? ¿Importa el orden? | Sí, los archivos se unen de arriba abajo. Muévalos con las flechas antes de pulsar el botón.
? ¿La numeración de páginas será continua? | En un PDF quedan los números impresos de cada archivo. En Word, revise la numeración después de unir.
? ¿Hay un límite? | Hasta 20 archivos y 100 MB en total. Un PDF con contraseña debe guardarse antes sin ella.
# cut | Usted escribe | Obtiene
5 | La página 5
1-3, 7 | Las páginas 1, 2, 3 y 7
10-12, 1 | Las páginas 10, 11, 12 y luego la 1
? ¿Puedo enviar solo un capítulo? | Sí. Escriba sus páginas como intervalo, por ejemplo 24-41, y descárguelas en un solo archivo.
? ¿Qué número escribo: el impreso o el del archivo? | El del archivo. Si la portada y el índice no llevan número impreso, la cuenta es distinta.
? ¿Se pierde calidad? | No. Las páginas se copian tal cual y no se comprimen otra vez.
# pull | En el PDF | En el texto
«El experi-» al final de la línea, «mento duró» en la siguiente | «El experimento duró»
Letras blancas entre las líneas | Un aviso de que el archivo tiene texto oculto
? ¿Por qué el PDF no da texto? | Seguramente sus páginas son imágenes. Ábralo con «Escaneo y foto a Word», que reconoce el texto.
? ¿Se conservan las tablas? | Solo sus palabras. Si necesita filas y columnas, use «PDF a Word».
? ¿Para qué sirve el texto limpio? | Para traducir, tomar notas y buscar, o cuando un sitio solo admite texto sin formato.
`;
