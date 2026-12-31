// Tables and answers under the tools. Every number is checked against sim/ by tests/mechanica-deep.test.mjs.
// A language without a block keeps its page as it was.
export const DEEP = {
  en: { faqH: 'Questions',
    'gear-generator': { h: 'Sizes of common sets', cols: ['Set', 'Result'], rows: [
      ['Two gears: 18 and 36 teeth, module 2', 'Ratio 2, shafts 54 mm apart, outer diameters 40 and 76 mm'],
      ['Two gears: 20 and 40 teeth, module 1', 'Ratio 2, shafts 30 mm apart, outer diameters 22 and 42 mm'],
      ['Gear in a ring: 18 and 36 teeth, module 2', 'Ratio 2, shafts 18 mm apart, the ring is 87 mm across'],
      ['Planetary set: sun 18, planets 18, module 2', 'The ring gets 54 teeth, ratio 4 with the ring held']], faq: [
      ['How do I choose the module?', 'The module is the size of a tooth. The pitch diameter is the module times the number of teeth, and the outer diameter is two modules more. Both gears need the same module. For a desktop printer a module of 1 or more is easier to print cleanly.'],
      ['How do I replace a broken gear?', 'Count the teeth, measure the outer diameter and divide it by the number of teeth plus two. That gives the module. Then check the pressure angle: most gears use 20°, old ones often 14.5°.'],
      ['Why does it warn about few teeth?', 'At 20° a gear with fewer than 18 teeth gets a thinner root, because the cutter takes a part of it away. It still turns evenly, but it is weaker. Take more teeth or an angle of 25°.'],
      ['Why can some planetary sets not be assembled?', 'The teeth of the sun and the ring together must divide by the number of planets. With 18 and 54 teeth three planets fit evenly and five do not.'],
      ['Which file do I need?', 'STL for a 3D printer, DXF for CAD and laser cutting, SVG for drawing and laser. The files come in one archive, each gear on its own, in millimetres.']] },
    worksheets: { h: 'What the problems are about', cols: ['Problem', 'Example with an answer'], rows: [
      ['Engine: swept volume, compression ratio, piston speed', 'Bore 80 mm, stroke 90 mm: 452 cm³'],
      ['Gearbox: ratio of a planetary set, teeth of a planet', 'Sun 24, ring 72 teeth: the carrier turns 4 times slower'],
      ['Differential: speed of the outer wheel in a bend', 'Radius 10 m, 400 rpm on average: 430 rpm'],
      ['Brake: force on the pad, heat, stopping distance', '90 km/h, slowing by 5 m/s²: 62.5 m'],
      ['Pump: delivery and power of the flow', '30 l/min at 200 bar: 10 kW'],
      ['Motor: frequency of the current, power', '10 N·m at 3000 rpm: 3.14 kW']], faq: [
      ['Does every student get different numbers?', 'Yes. The problems are of the same kinds and in the same order, only the numbers change. So the work is equally hard for everyone, and copying does not help.'],
      ['Can I print the same sheet again?', 'Yes. Copy the link: it keeps the topics, the number of problems and the numbers in them. Open it later and you get the same sheet.'],
      ['What age is it for?', 'The problems need areas, unit conversion, power and energy. This suits the last years of school and the first year of a technical college.'],
      ['How do I save it as a PDF?', 'Press “Print or save as PDF” and choose saving to PDF in the print window. The menu and buttons are not printed.'],
      ['What works without the Workshop plan?', 'One variant with up to 13 problems, as many new sheets as you like. Several variants at once and the page with answers are part of the plan.']] },
    practice: { h: 'How the practice goes', cols: ['Step', 'What happens'], rows: [
      ['Choose', 'One mechanism or all six at once'],
      ['Answer', 'Ten questions: five with a picture of a part, five with the work it does. There are four answers to each'],
      ['Check', 'The right answer is shown at once'],
      ['Repeat', 'At the end you see the parts you missed, with links to them in the 3D model']], faq: [
      ['Are the questions always the same?', 'No. The parts and the order of the answers are drawn anew each time. The wrong answers come from the same mechanism, so guessing by the topic does not work.'],
      ['What should I learn first?', 'Open the engine in the laboratory, take it apart and look at each part. Then take the practice for that one mechanism, and only after that all of them.'],
      ['Is my result kept?', 'The best result is kept in this browser. You do not need an account.'],
      ['Does it suit a lesson?', 'Yes. Ten questions take a few minutes, and it works on phones and on a classroom screen.']] },
  },
  ru: { faqH: 'Вопросы',
    'gear-generator': { h: 'Размеры готовых наборов', cols: ['Набор', 'Что получится'], rows: [
      ['Две шестерни: 18 и 36 зубьев, модуль 2', 'Передаточное число 2, между валами 54 мм, наружные диаметры 40 и 76 мм'],
      ['Две шестерни: 20 и 40 зубьев, модуль 1', 'Передаточное число 2, между валами 30 мм, наружные диаметры 22 и 42 мм'],
      ['Шестерня в кольце: 18 и 36 зубьев, модуль 2', 'Передаточное число 2, между валами 18 мм, диаметр кольца 87 мм'],
      ['Планетарный набор: солнце 18, сателлиты 18, модуль 2', 'У кольца 54 зуба, передаточное число 4, если кольцо закреплено']], faq: [
      ['Как выбрать модуль?', 'Модуль задаёт размер зуба. Делительный диаметр равен модулю, умноженному на число зубьев, а наружный больше на два модуля. У обеих шестерён модуль должен быть одинаковым. На домашнем принтере чисто напечатать легче при модуле от 1.'],
      ['Как сделать замену сломанной шестерне?', 'Посчитайте зубья, измерьте наружный диаметр и разделите его на число зубьев плюс два. Это и есть модуль. Затем проверьте угол зацепления: чаще всего он 20°, у старых шестерён бывает 14,5°.'],
      ['Почему появляется предупреждение о малом числе зубьев?', 'При угле 20° у шестерни меньше чем с 18 зубьями ножка тоньше, потому что её подрезает инструмент. Вращается она так же ровно, но прочность ниже. Возьмите больше зубьев или угол 25°.'],
      ['Почему некоторые планетарные наборы нельзя собрать?', 'Сумма зубьев солнца и кольца должна делиться на число сателлитов. При 18 и 54 зубьях три сателлита встают ровно, а пять не встают.'],
      ['Какой файл мне нужен?', 'STL для 3D-принтера, DXF для САПР и лазерной резки, SVG для чертежа и лазера. Файлы приходят одним архивом, каждая шестерня отдельно, размеры в миллиметрах.']] },
    worksheets: { h: 'О чём задачи', cols: ['Задачи', 'Пример с ответом'], rows: [
      ['Двигатель: рабочий объём, степень сжатия, скорость поршня', 'Диаметр 80 мм, ход 90 мм: 452 см³'],
      ['Коробка передач: передаточное число планетарного ряда, зубья сателлита', 'Солнце 24, кольцо 72 зуба: водило вращается в 4 раза медленнее'],
      ['Дифференциал: обороты внешнего колеса в повороте', 'Радиус 10 м, в среднем 400 об/мин: 430 об/мин'],
      ['Тормоз: сила на колодке, тепло, тормозной путь', '90 км/ч, замедление 5 м/с²: 62,5 м'],
      ['Насос: подача и мощность потока', '30 л/мин при 200 бар: 10 кВт'],
      ['Электродвигатель: частота тока, мощность', '10 Н·м при 3000 об/мин: 3,14 кВт']], faq: [
      ['У каждого ученика будут свои числа?', 'Да. Виды задач и их порядок одинаковые, меняются только числа. Поэтому сложность у всех равная, а списывать бесполезно.'],
      ['Можно ли напечатать тот же лист ещё раз?', 'Да. Скопируйте ссылку: в ней сохранены темы, количество задач и числа. Откроете её позже и получите тот же лист.'],
      ['Для какого возраста эти задачи?', 'Нужны площадь круга, перевод единиц, мощность и энергия. Это старшие классы и первый курс технического колледжа.'],
      ['Как сохранить в PDF?', 'Нажмите «Напечатать или сохранить в PDF» и в окне печати выберите сохранение в PDF. Меню и кнопки не печатаются.'],
      ['Что работает без тарифа «Мастерская»?', 'Один вариант, до 13 задач, и сколько угодно новых листов. Несколько вариантов сразу и страница с ответами входят в тариф.']] },
    practice: { h: 'Как проходит проверка', cols: ['Шаг', 'Что происходит'], rows: [
      ['Выбор', 'Один механизм или все шесть сразу'],
      ['Ответы', 'Десять вопросов: пять с картинкой детали, пять с описанием её работы. К каждому четыре ответа'],
      ['Проверка', 'Правильный ответ виден сразу'],
      ['Повторение', 'В конце показаны детали, в которых вы ошиблись, со ссылками на них в 3D-модели']], faq: [
      ['Вопросы всегда одинаковые?', 'Нет. Детали и порядок ответов каждый раз выбираются заново. Неверные ответы берутся из того же механизма, поэтому угадать по теме не выйдет.'],
      ['С чего начать?', 'Откройте двигатель в лаборатории, разберите его и посмотрите каждую деталь. Потом пройдите проверку по этому механизму и только затем по всем.'],
      ['Результат сохраняется?', 'Лучший результат хранится в этом браузере. Регистрация не нужна.'],
      ['Подойдёт ли это для урока?', 'Да. Десять вопросов занимают несколько минут, всё работает и на телефонах, и на экране в классе.']] },
  },
};
for (const l of ['es', 'de', 'fr', 'pt']) DEEP[l] = (await import(`./deep/${l}.mjs`)).default;
