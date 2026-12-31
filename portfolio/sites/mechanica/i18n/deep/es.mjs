export default { faqH: 'Preguntas',
  'gear-generator': { h: 'Medidas de juegos habituales', cols: ['Juego', 'Resultado'], rows: [
    ['Dos engranajes: 18 y 36 dientes, módulo 2', 'Relación 2, ejes a 54 mm, diámetros exteriores de 40 y 76 mm'],
    ['Dos engranajes: 20 y 40 dientes, módulo 1', 'Relación 2, ejes a 30 mm, diámetros exteriores de 22 y 42 mm'],
    ['Engranaje dentro de una corona: 18 y 36 dientes, módulo 2', 'Relación 2, ejes a 18 mm, la corona mide 87 mm de diámetro'],
    ['Juego planetario: solar 18, satélites 18, módulo 2', 'La corona tiene 54 dientes, relación 4 con la corona fija']], faq: [
    ['¿Cómo elijo el módulo?', 'El módulo es el tamaño del diente. El diámetro primitivo es el módulo por el número de dientes, y el exterior mide dos módulos más. Los dos engranajes necesitan el mismo módulo. En una impresora de escritorio, un módulo de 1 o más se imprime con más limpieza.'],
    ['¿Cómo sustituyo un engranaje roto?', 'Cuente los dientes, mida el diámetro exterior y divídalo entre el número de dientes más dos. Así obtiene el módulo. Compruebe después el ángulo de presión: la mayoría usa 20°, los antiguos a menudo 14,5°.'],
    ['¿Por qué avisa de que hay pocos dientes?', 'Con 20°, un engranaje de menos de 18 dientes tiene la raíz más fina, porque la herramienta se lleva una parte. Sigue girando con regularidad, pero es más débil. Use más dientes o un ángulo de 25°.'],
    ['¿Por qué algunos juegos planetarios no se pueden montar?', 'La suma de los dientes del solar y de la corona debe dividirse exactamente entre el número de satélites. Con 18 y 54 dientes, tres satélites encajan por igual y cinco no.'],
    ['¿Qué archivo necesito?', 'STL para una impresora 3D, DXF para CAD y corte láser, SVG para dibujo y láser. Los archivos llegan en un solo paquete, cada engranaje por separado, en milímetros.']] },
  worksheets: { h: 'De qué tratan los problemas', cols: ['Problema', 'Ejemplo con respuesta'], rows: [
    ['Motor: cilindrada, relación de compresión, velocidad del pistón', 'Diámetro 80 mm, carrera 90 mm: 452 cm³'],
    ['Caja de cambios: relación de un juego planetario, dientes de un satélite', 'Solar 24, corona 72 dientes: el portasatélites gira 4 veces más despacio'],
    ['Diferencial: velocidad de la rueda exterior en una curva', 'Radio 10 m, 400 rpm de media: 430 rpm'],
    ['Freno: fuerza en la pastilla, calor, distancia de frenado', '90 km/h, frenada de 5 m/s²: 62,5 m'],
    ['Bomba: caudal y potencia del flujo', '30 l/min a 200 bar: 10 kW'],
    ['Motor eléctrico: frecuencia de la corriente, potencia', '10 N·m a 3000 rpm: 3,14 kW']], faq: [
    ['¿Cada estudiante recibe números distintos?', 'Sí. Los problemas son del mismo tipo y van en el mismo orden; solo cambian los números. El trabajo es igual de difícil para todos y copiar no sirve.'],
    ['¿Puedo imprimir otra vez la misma hoja?', 'Sí. Copie el enlace: guarda los temas, la cantidad de problemas y sus números. Al abrirlo más tarde obtendrá la misma hoja.'],
    ['¿Para qué edad es?', 'Los problemas requieren áreas, conversión de unidades, potencia y energía. Va bien para los últimos cursos del instituto y el primer año de formación técnica.'],
    ['¿Cómo la guardo en PDF?', 'Pulse «Imprimir o guardar como PDF» y elija guardar en PDF en la ventana de impresión. El menú y los botones no se imprimen.'],
    ['¿Qué funciona sin el plan Taller?', 'Una variante con hasta 13 problemas y tantas hojas nuevas como quiera. Varias variantes a la vez y la página con respuestas forman parte del plan.']] },
  practice: { h: 'Cómo es la práctica', cols: ['Paso', 'Qué ocurre'], rows: [
    ['Elegir', 'Un mecanismo o los seis a la vez'],
    ['Responder', 'Diez preguntas: cinco con la imagen de una pieza y cinco con el trabajo que hace. Cada una tiene cuatro respuestas'],
    ['Comprobar', 'La respuesta correcta se muestra al momento'],
    ['Repasar', 'Al final ve las piezas que falló, con enlaces a ellas en el modelo 3D']], faq: [
    ['¿Las preguntas son siempre las mismas?', 'No. Las piezas y el orden de las respuestas se sortean cada vez. Las respuestas falsas son del mismo mecanismo, así que no basta con adivinar por el tema.'],
    ['¿Qué aprendo primero?', 'Abra el motor en el laboratorio, desmóntelo y mire cada pieza. Haga después la práctica de ese mecanismo y solo luego la de todos.'],
    ['¿Se guarda mi resultado?', 'El mejor resultado se guarda en este navegador. No necesita una cuenta.'],
    ['¿Sirve para una clase?', 'Sí. Diez preguntas llevan unos minutos y funciona en móviles y en la pantalla del aula.']] } };
