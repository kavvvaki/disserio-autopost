// An example and questions under the tools of one document. A page has them only in the languages written here.
// Every sentence describes what the code does (engine/*.mjs, app/files.js); change the text together with the rule.
// tool: { cols: the head of the table, ex: rows of the example, faq: [question, answer] }
import kk from './deep/kk.mjs'; import uk from './deep/uk.mjs'; import de from './deep/de.mjs'; import fr from './deep/fr.mjs'; import es from './deep/es.mjs'; import pt from './deep/pt.mjs'; import it from './deep/it.mjs'; import pl from './deep/pl.mjs'; import tr from './deep/tr.mjs';
/** The other languages are plain text: «=» labels, «#» tool and head of the table, «?» question, any other line is a row of the example. */
export function read(text) {
  const D = {}; let T = null; for (const line of text.split('\n').map((x) => x.trim()).filter(Boolean)) { const k = '=#?'.includes(line[0]) ? line[0] : '', p = line.slice(k ? 1 : 0).split(' | ').map((x) => x.trim()); if (k === '=') [D.exH, D.exP, D.faqH] = p; else if (k === '#') T = D[p[0]] = { cols: p.slice(1), ex: [], faq: [] }; else (k ? T.faq : T.ex).push(p); }
  return D;
}
export const DEEP = {
  en: {
    exH: 'An example', exP: 'The example is made up.', faqH: 'Questions',
    cites: { cols: ['In the paper', 'What the check says'], ex: [['“Prices rose by a third [27].” The list has 25 entries.', 'Reference 27 leads nowhere.'], ['Entry 14 is in the list, but no sentence mentions it.', 'The source is not used in the text.'], ['Entries 6 and 19 start with the same author and title.', 'The source is listed twice.']], faq: [
      ['Which citation styles does it understand?', 'Numbers in square brackets, including [3, p. 14] and [1, 3–5], and a surname with a year, as in (Smith, 2020). Footnotes are not compared with the list.'],
      ['Why was my reference list not found?', 'It needs its own heading, such as “References” or “Bibliography”. Without it the service cannot tell where the main text ends.'],
      ['Does it check that a source is real?', 'No, only that the text and the list agree. To see whether a work exists, use the reference checker: it looks up each entry in Crossref and OpenAlex.']] },
    repeats: { cols: ['First place', 'Second place'], ex: [['Chapter 1: “Small firms rarely have a separate budget for training their staff.”', 'Chapter 3: “Small firms rarely have a separate budget for training their staff.” An exact repeat.'], ['Chapter 1: “Managers of small firms usually learn about new rules from their accountant.”', 'Conclusion: “About new rules managers of small firms usually learn from their accountant.” A near repeat.']], faq: [
      ['Is repeating myself plagiarism?', 'Not inside one paper. But a reader notices it, and a paper with a word limit loses space. Usually one of the two places can become a short pointer to the other.'],
      ['Should I delete every repeat?', 'No. A definition or the aim of the study may be repeated on purpose, for example in the introduction and the conclusion. Look at both places and decide.'],
      ['Will it find the same idea in different words?', 'Only if the sentences share most of their words. A thought that was fully rewritten will not be found.']] },
    grammar: { cols: ['Before', 'After'], ex: [['The results was compared , and the the difference is small.', 'The results were compared, and the difference is small.'], ['We asked 40 teachers (from three schools.', 'We asked 40 teachers (from three schools).']], faq: [
      ['What is found at once and what needs the deep check?', 'Spelling, double words, spaces and brackets are checked in the browser straight away. Agreement, such as “results was”, is found by the deep check with a language model.'],
      ['Can I get the Word file back with the corrections marked?', 'Yes. If you uploaded a DOCX, the downloaded file holds the corrections as tracked changes, and you accept or reject each one in Word.'],
      ['It marks a surname or a term. What should I do?', 'Add the word to your dictionary with one press. It will not be marked again in this browser.']] },
    short: { cols: ['Before', 'After'], ex: [['It is important to note that, in the course of the survey that was carried out, 86 respondents took part, and it was found that two thirds of them buy ready meals less often.', 'Of the 86 people surveyed, two thirds buy ready meals less often.']], faq: [
      ['Can I set an exact number of words?', 'No. The text usually becomes a quarter to a third shorter, and the new size is shown. If you need less, run the result again or cut a whole point yourself.'],
      ['What will not be touched?', 'References, quotations, links and the words you ask to keep. Headings, short lines and the reference list stay as they are. A paragraph that lost a reference or a number is not accepted.'],
      ['Is it good for an abstract?', 'As a first draft. Check that the aim, the method and the main result are still there: an abstract without the result is of little use to a reader.']] },
    expand: { cols: ['Before', 'After'], ex: [['The survey was held in May. Few answers: exams.', 'The survey was held in May. Few answers came in, because the exams were under way at that time.']], faq: [
      ['Will it add facts that I did not write?', 'It is told not to, and a paragraph where a new number appears is rejected. Explanations can still go further than you meant, so read them as you would read a co-author.'],
      ['Can it bring a paper up to the required length?', 'It can unfold a thought that is too brief. If whole parts are missing, more words will not help: add an example, a figure or a comparison of your own.'],
      ['Which texts suit it best?', 'Notes, plans and descriptions where the links between sentences exist only in your head.']] },
    simple: { cols: ['Before', 'After'], ex: [['The medication is contraindicated in individuals presenting with impaired renal function.', 'Do not take this medicine if your kidneys do not work well.'], ['Payment shall be effected within ten calendar days upon receipt of the invoice.', 'Pay within ten days after you receive the invoice.']], faq: [
      ['Does the meaning stay exact?', 'Mostly, but a simpler sentence always loses some shades. For medicine and law, compare each paragraph with the original.'],
      ['What happens to terms?', 'You can list the words to keep. They stay letter for letter, as do references and quotations.'],
      ['Is this the same as shortening?', 'No. A simple text can be longer, because a term gets an explanation and a long sentence turns into two.']] },
    trans: { cols: ['Keep as it is', 'Why'], ex: [['[12], (Smith, 2020)', 'References must still lead to the list.'], ['“ReLU”, “Kaizen”', 'Terms that you entered as not to be translated.'], ['10.1038/nature14539, web addresses', 'One changed character breaks a link.']], faq: [
      ['Can I translate a whole Word file?', 'Yes, open the file and choose the language. The model works within a daily allowance, so a long paper may take more than one day.'],
      ['What if a number disappears in translation?', 'The numbers in both texts are compared. A paragraph that lost one stays in the original language and is marked, so you see where to look.'],
      ['Can I send the translation to a journal?', 'Read it first, or better, show it to someone who knows the field. Terms that have an accepted translation are the most common mistake.']] },
    struct: { cols: ['In the paper', 'What the check says'], ex: [['Section 2.1 is followed by section 2.3.', 'Section 2.2 is missing.'], ['The conclusion takes 2% of the text.', 'The conclusion is very short.'], ['There is no heading for the methods.', 'No methods section was found.']], faq: [
      ['How does it recognise a section?', 'By its heading: a number, a usual name such as “Introduction” or “Results”, or a line in capitals. If a section has an unusual name, it may be reported as missing.'],
      ['How long should an introduction be?', 'Your guidelines decide. In a paper of more than 3,000 words we point out an introduction above 15% of the text and a conclusion below 3%. It is a hint and not a rule.'],
      ['Does it work for a journal article?', 'Yes, but some journals join the results with the discussion or do without a separate conclusion. Ignore those remarks.']] },
    goals: { cols: ['Task in the introduction', 'In the conclusion'], ex: [['Compare the reading speed of pupils in two schools.', 'Found: “The reading speed of pupils in the two schools differs by nine words a minute.”'], ['Prepare advice for parents.', 'No matching sentence. Either the answer is missing or it is written in quite different words.']], faq: [
      ['Which parts of an introduction does it look for?', 'Relevance, aim, tasks, object, hypothesis, methods, novelty and practical use. Not every university asks for all of them.'],
      ['Why were my tasks not found?', 'They are recognised as a list after words such as “objectives” or “research questions”. Put each on its own line or divide them with semicolons.'],
      ['A conclusion exists, but the service missed it. Is that bad?', 'Not in itself. Still, if you use the words of the task in the conclusion, the examiner will also find the answer sooner.']] },
    methods: { cols: ['In the paper', 'What the check says'], ex: [['Introduction: “120 students took part.” Chapter 3: “118 students were surveyed.”', 'The numbers differ. Explain who left, or correct one of them.'], ['Nothing is said about the consent of the participants.', 'No mention of consent or ethics was found.']], faq: [
      ['What should a methods section contain?', 'Who took part and how many, what was used to collect the data, when and where it happened, how the data were analysed and, if people took part, how they agreed to it.'],
      ['I have no participants. What about those remarks?', 'Skip them. For work with texts, archives or models, describe instead how the material was chosen and why.'],
      ['Does it judge my statistics?', 'No. It sees whether an analysis is mentioned, not whether the test is right for your data.']] },
    figs: { cols: ['In the paper', 'What the check says'], ex: [['Table 4 is followed by Table 6.', 'Number 5 is missing.'], ['“See Figure 9”, but there is no such figure.', 'The text refers to a figure that does not exist.'], ['Table 3 has no title and is never mentioned.', 'Two remarks: a caption without a title and no mention in the text.']], faq: [
      ['Does it understand numbers by chapter?', 'Yes: Table 2.1, Table 2.2 and so on are counted inside each chapter.'],
      ['Why was my caption not seen?', 'A caption should be on its own line and begin with a word such as “Table” or “Figure” and a number. Text inside a picture cannot be read here.'],
      ['Does every table have to be mentioned?', 'Most guidelines ask for it. A table without a mention leaves the reader wondering why it is there.']] },
    terms: { cols: ['In the paper', 'What the check says'], ex: [['“GDP” is used on page 4 and explained on page 11.', 'The abbreviation is explained later than it first appears.'], ['“e-learning” 14 times, “elearning” 3 times.', 'Two spellings of one term.']], faq: [
      ['How should an abbreviation be explained?', 'In full at the first use, with the short form in brackets: gross domestic product (GDP). After that, use only the short form.'],
      ['Why are some abbreviations not marked?', 'Widely known ones, such as EU, UN, DNA or PDF, are left out. If your journal wants them explained too, check them yourself.'],
      ['What are the frequent word pairs for?', 'They show what the paper really talks about. If a keyword is not among them, perhaps it does not belong in the list.']] },
    norm: { cols: ['Setting', 'APA 7 set / GOST 7.32-2017 set'], ex: [['Paper and margins', 'Letter, 25.4 mm on every side / A4, left 30, right 15, top and bottom 20 mm'], ['Font', 'Times New Roman 12 / Times New Roman 14'], ['Line spacing and indent', '2.0 and 12.7 mm / 1.5 and 12.5 mm']], faq: [
      ['My university has its own rules. What then?', 'Change any number in the table. Your set is remembered in this browser, so the next file is checked by it at once.'],
      ['Why only Word files?', 'A PDF keeps the look of a page but not the settings behind it. Margins and spacing can be read exactly only from a DOCX.'],
      ['Does it check the reference list and the title page?', 'No. It compares the settings of the page and of the main text. Look at the title page yourself, using the sample from your department.']] },
    topdf: { cols: ['File', 'Where it can be converted'], ex: [['DOCX', 'On a computer and on a phone'], ['DOC, ODT, RTF', 'On a computer'], ['DOCX with charts, formulas or footnotes', 'Best on a computer: the light converter for phones may not draw them']], faq: [
      ['Will the pages look the same as in Word?', 'Usually yes. Rare fonts are replaced, and then lines may move. Look through the pages before you download: they are shown right there.'],
      ['Is my document uploaded?', 'No. The browser downloads the converter and works with your file on your device. That is why the first start may take longer.'],
      ['How large can a file be?', 'Up to 20 MB. If the file is larger, compress the pictures in Word first.']] },
    toword: { cols: ['In the PDF', 'In the Word file'], ex: [['A table with borders', 'A real table: cells can be edited'], ['A list with numbers', 'A Word list'], ['A formula', 'A line of text that has to be typed again'], ['A page that is a photo', 'Recognised text that needs a check']], faq: [
      ['Why does the Word file look a little different?', 'A PDF stores letters at exact points and knows nothing about paragraphs. The service puts paragraphs, columns and tables together again, so small shifts are possible.'],
      ['What if the PDF has a password?', 'Open it in the program where you know the password, save a copy without it and upload the copy.'],
      ['Can I only correct one word in the PDF?', 'Then you do not need Word. The PDF editor changes text right on the page.']] },
    ocr: { cols: ['Photo', 'What to expect'], ex: [['Even light, the page fills the frame', 'Few mistakes'], ['A tilted page, a grey background', 'Readable, look through the text'], ['A blurred photo, a shadow over the lines', 'Many mistakes, better to take it again'], ['Handwriting', 'Not supported']], faq: [
      ['How do I take a good photo of a page?', 'Lay the sheet flat near a window, hold the phone straight above it and fill the frame with the page. Use no flash: it leaves a white spot on glossy paper.'],
      ['Can I add several photos at once?', 'Yes, up to 60. They become pages of one Word file in the order in which you chose them.'],
      ['The letters came out wrong. What can I do?', 'Check the language under the result. If the page was read in the wrong one, choose another, and it will be read again.']] },
    count: { cols: ['What is counted', 'How'], ex: [['Words', 'Anything between two spaces, as Word does'], ['Page', '1,800 characters with spaces'], ['Author’s sheet', '40,000 characters with spaces'], ['Reading time', '200 words a minute']], faq: [
      ['Why does another counter show a different number?', 'The usual reasons are words with a hyphen, numbers and signs that stand alone. We count as Word does, because universities compare with it.'],
      ['Do references count towards the limit?', 'It depends on your guidelines. Tick the box, and the list is left out if it has its own heading.'],
      ['What is the list of frequent words for?', 'It shows words you lean on too often. If one of them is not a term of your topic, try to replace it in a few places.']] },
    gost: { cols: ['Changes', 'Stays'], ex: [['Margins and paper size', 'Your words'], ['Font, size and line spacing of the main text', 'Weight and place of headings'], ['Indent and alignment of paragraphs', 'Tables and pictures']], faq: [
      ['Can it spoil my file?', 'The original is not touched: you download a new DOCX. Keep the old one until you have looked through the result.'],
      ['Are headings numbered automatically?', 'No. The tool sets the look of the page and the text. Check the numbers with the structure check.'],
      ['Can I use the rules of my own university?', 'Yes. Start with APA 7 or GOST 7.32-2017 and change the numbers that differ. The browser remembers them.']] },
    merge: { cols: ['Files', 'Result'], ex: [['Title page.pdf + Paper.pdf + Appendix.pdf', 'One PDF, pages unchanged'], ['Chapter 1.docx + Chapter 2.docx', 'One Word file with the design of chapter 1'], ['Chapter 1.docx + Appendix.pdf', 'Cannot be joined directly: turn the Word file into a PDF first']], faq: [
      ['Does the order matter?', 'Yes, the files are joined from top to bottom. Move them with the arrows before you press the button.'],
      ['Will page numbers run through the whole file?', 'In a PDF the printed numbers stay as they were in each file. In Word, check the numbering after joining.'],
      ['Is there a limit?', 'Up to 20 files and 100 MB together. A PDF with a password has to be saved without it first.']] },
    cut: { cols: ['You type', 'You get'], ex: [['5', 'Page 5'], ['1-3, 7', 'Pages 1, 2, 3 and 7'], ['10-12, 1', 'Pages 10, 11, 12 and then page 1']], faq: [
      ['Can I send only one chapter?', 'Yes. Type its pages as a range, for example 24-41, and download them as one file.'],
      ['Which number should I type: the printed one or the one in the file?', 'The one in the file. If the title page and the contents have no printed numbers, the count differs from the paper version.'],
      ['Does the quality get worse?', 'No. Pages are copied as they are and nothing is compressed again.']] },
    pull: { cols: ['In the PDF', 'In the text'], ex: [['“The experi-” at the end of a line, “ment lasted” on the next one', '“The experiment lasted”'], ['White letters between the lines', 'A warning that the file has hidden text']], faq: [
      ['Why does the PDF give no text?', 'Its pages are probably pictures. Open it with “Scan and photo to Word”: the text is recognised there.'],
      ['Are tables kept?', 'Only their words. If you need rows and columns, use “PDF to Word”.'],
      ['What is the clean text useful for?', 'For translation, notes and search, or when a site accepts only plain text.']] },
  },
  ru: {
    exH: 'Пример', exP: 'Пример придуман.', faqH: 'Вопросы',
    cites: { cols: ['В работе', 'Что скажет проверка'], ex: [['«Цены выросли на треть [27]». В списке 25 источников.', 'Ссылка 27 никуда не ведёт.'], ['Источник 14 есть в списке, но в тексте его нет.', 'Источник не упомянут.'], ['Источники 6 и 19 начинаются с одного автора и названия.', 'Источник записан дважды.']], faq: [
      ['Какие ссылки понимает проверка?', 'Номера в квадратных скобках, в том числе [3, с. 14] и [1, 3–5], и фамилию с годом: (Иванов, 2020). Сноски внизу страницы со списком не сравниваются.'],
      ['Почему список литературы не нашёлся?', 'Ему нужен свой заголовок: «Список литературы» или «Список использованных источников». Иначе непонятно, где кончается основной текст.'],
      ['Проверяется ли, что источник настоящий?', 'Нет, здесь сравниваются только текст и список. Существует ли работа, покажет проверка источников: она ищет каждую запись в Crossref и OpenAlex.']] },
    repeats: { cols: ['Первое место', 'Второе место'], ex: [['Глава 1: «У малых предприятий редко есть отдельный бюджет на обучение сотрудников».', 'Глава 3: «У малых предприятий редко есть отдельный бюджет на обучение сотрудников». Точный повтор.'], ['Глава 1: «Руководители малых фирм обычно узнают о новых правилах от бухгалтера».', 'Заключение: «О новых правилах руководители малых фирм обычно узнают от бухгалтера». Почти повтор.']], faq: [
      ['Повтор внутри работы считается плагиатом?', 'Внутри одной работы нет. Но читатель его замечает, а объём уходит впустую. Обычно одно из двух мест можно заменить короткой отсылкой к другому.'],
      ['Нужно ли удалять все повторы?', 'Нет. Определение или цель иногда повторяют намеренно, например во введении и в заключении. Посмотрите оба места и решите.'],
      ['Найдётся ли та же мысль другими словами?', 'Только если большая часть слов совпадает. Полностью переписанную мысль проверка не заметит.']] },
    grammar: { cols: ['Было', 'Стало'], ex: [['Результаты опроса показал , что что разница невелика.', 'Результаты опроса показали, что разница невелика.'], ['Опросили 40 учителей (из трёх школ.', 'Опросили 40 учителей (из трёх школ).']], faq: [
      ['Что находится сразу, а что при глубокой проверке?', 'Орфография, двойные слова, пробелы и скобки проверяются сразу в браузере. Согласование, например «результаты показал», ищет глубокая проверка с языковой моделью.'],
      ['Можно ли получить Word с отмеченными правками?', 'Да. Если вы загрузили DOCX, в скачанном файле правки записаны в режиме рецензирования: каждую можно принять или отклонить в Word.'],
      ['Отмечена фамилия или термин. Что делать?', 'Добавьте слово в свой словарь одним нажатием. В этом браузере оно больше не будет отмечаться.']] },
    short: { cols: ['Было', 'Стало'], ex: [['Необходимо отметить, что в ходе проведённого опроса приняли участие 86 респондентов, при этом было установлено, что две трети из них стали реже покупать готовую еду.', 'Из 86 опрошенных две трети стали реже покупать готовую еду.']], faq: [
      ['Можно ли задать точное число слов?', 'Нет. Обычно текст становится короче на четверть или треть, новый объём видно сразу. Если нужно меньше, сократите результат ещё раз или уберите целый пункт сами.'],
      ['Что останется нетронутым?', 'Ссылки, цитаты, адреса и слова, которые вы попросили сохранить. Заголовки, короткие строки и список литературы не меняются. Абзац, где потерялась ссылка или число, не принимается.'],
      ['Подойдёт ли это для аннотации?', 'Как черновик. Проверьте, что цель, метод и главный результат на месте: без результата аннотация мало что даёт читателю.']] },
    expand: { cols: ['Было', 'Стало'], ex: [['Опрос провели в мае. Ответов мало: экзамены.', 'Опрос провели в мае. Ответов пришло мало, потому что в это время шли экзамены.']], faq: [
      ['Не появятся ли факты, которых я не писал?', 'Модели это запрещено, а абзац с новым числом отклоняется. Но пояснение может зайти дальше, чем вы хотели, поэтому читайте его внимательно, как текст соавтора.'],
      ['Поможет ли это набрать нужный объём?', 'Инструмент раскроет слишком краткую мысль. Если не хватает целых частей, слова не помогут: добавьте свой пример, цифры или сравнение.'],
      ['Каким текстам это полезнее всего?', 'Заметкам, планам и описаниям, где связь между предложениями осталась только у вас в голове.']] },
    simple: { cols: ['Было', 'Стало'], ex: [['Препарат противопоказан лицам с нарушением функции почек.', 'Не принимайте это лекарство, если у вас плохо работают почки.'], ['Оплата производится в течение десяти календарных дней с момента получения счёта.', 'Оплатите счёт в течение десяти дней после получения.']], faq: [
      ['Сохраняется ли точный смысл?', 'В основном да, но простая фраза всегда теряет оттенки. В медицине и праве сверяйте каждый абзац с исходным.'],
      ['Что будет с терминами?', 'Можно перечислить слова, которые нужно сохранить. Они останутся буква в букву, как ссылки и цитаты.'],
      ['Это то же самое, что сокращение?', 'Нет. Простой текст бывает длиннее: термин получает пояснение, а длинное предложение превращается в два.']] },
    trans: { cols: ['Что остаётся как есть', 'Почему'], ex: [['[12], (Smith, 2020)', 'Ссылки должны вести в список литературы.'], ['«ReLU», «Kaizen»', 'Термины, которые вы попросили не переводить.'], ['10.1038/nature14539, адреса сайтов', 'Один изменённый знак ломает ссылку.']], faq: [
      ['Можно ли перевести целый файл Word?', 'Да, откройте файл и выберите язык. У модели есть дневная норма, поэтому длинная работа может занять больше одного дня.'],
      ['Что, если при переводе пропадёт число?', 'Числа в двух текстах сравниваются. Абзац, где число потерялось, остаётся на исходном языке и отмечается: видно, где смотреть.'],
      ['Можно ли сразу отправить перевод в журнал?', 'Сначала прочитайте его, а лучше покажите специалисту. Чаще всего ошибаются в терминах, у которых есть принятый перевод.']] },
    struct: { cols: ['В работе', 'Что скажет проверка'], ex: [['После раздела 2.1 идёт раздел 2.3.', 'Пропущен раздел 2.2.'], ['Заключение занимает 2 % текста.', 'Заключение очень короткое.'], ['Нет заголовка с методами.', 'Раздел о методах не найден.']], faq: [
      ['Как проверка узнаёт раздел?', 'По заголовку: номеру, привычному названию вроде «Введение» и «Результаты» или строке заглавными буквами. Раздел с необычным названием может попасть в пропущенные.'],
      ['Какой длины должно быть введение?', 'Это решают ваши методические указания. В работе длиннее 3000 слов мы отмечаем введение больше 15 % текста и заключение меньше 3 %. Это подсказка, а не правило.'],
      ['Подходит ли это для статьи?', 'Да, но в некоторых журналах результаты объединяют с обсуждением, а отдельного заключения нет. Такие замечания пропустите.']] },
    goals: { cols: ['Задача во введении', 'В заключении'], ex: [['Сравнить скорость чтения учеников двух школ.', 'Найдено: «Скорость чтения учеников двух школ отличается на девять слов в минуту».'], ['Подготовить советы для родителей.', 'Похожего предложения нет. Либо ответа не хватает, либо он написан совсем другими словами.']], faq: [
      ['Какие части введения ищет проверка?', 'Актуальность, цель, задачи, объект, предмет, гипотезу, методы, новизну и практическую пользу. Не каждый вуз требует все эти части.'],
      ['Почему мои задачи не нашлись?', 'Они распознаются как список после слов «задачи исследования» или похожих. Напишите каждую с новой строки или разделите точкой с запятой.'],
      ['Вывод есть, а сервис его не увидел. Это плохо?', 'Само по себе нет. Но если в выводе повторить слова задачи, комиссия тоже быстрее найдёт ответ.']] },
    methods: { cols: ['В работе', 'Что скажет проверка'], ex: [['Введение: «Участвовали 120 студентов». Глава 3: «Опрошены 118 студентов».', 'Числа расходятся. Объясните, кто выбыл, или исправьте одно из них.'], ['О согласии участников ничего не сказано.', 'Упоминание согласия или этических норм не найдено.']], faq: [
      ['Что должно быть в разделе о методах?', 'Кто и в каком количестве участвовал, чем собирали данные, где и когда это было, как данные обработали. Если участвовали люди, напишите, как они дали согласие.'],
      ['У меня нет участников. Что делать с замечаниями?', 'Пропустите их. Если вы работаете с текстами, архивами или моделями, опишите, как и почему выбран материал.'],
      ['Оценивается ли моя статистика?', 'Нет. Видно только, упомянут ли анализ. Подходит ли критерий к вашим данным, решайте с руководителем.']] },
    figs: { cols: ['В работе', 'Что скажет проверка'], ex: [['После таблицы 4 идёт таблица 6.', 'Пропущен номер 5.'], ['«См. рисунок 9», но такого рисунка нет.', 'Текст ссылается на рисунок, которого нет.'], ['У таблицы 3 нет названия, и в тексте она не упомянута.', 'Два замечания: подпись без названия и нет ссылки в тексте.']], faq: [
      ['Понимает ли проверка номера по главам?', 'Да: таблица 2.1, таблица 2.2 и дальше считаются внутри каждой главы.'],
      ['Почему подпись не нашлась?', 'Она должна стоять отдельной строкой и начинаться со слова «Таблица» или «Рисунок» и номера. Текст внутри картинки здесь не читается.'],
      ['Обязательно ли упоминать каждую таблицу?', 'Большинство требований этого просит. Без упоминания читатель не поймёт, зачем таблица здесь стоит.']] },
    terms: { cols: ['В работе', 'Что скажет проверка'], ex: [['«ВВП» встречается на странице 4, а расшифрован на странице 11.', 'Сокращение объяснено позже первого упоминания.'], ['«онлайн-курс» 14 раз, «онлайн курс» 3 раза.', 'Один термин написан по-разному.']], faq: [
      ['Как правильно ввести сокращение?', 'При первом упоминании напишите полностью, а краткую форму дайте в скобках: валовой внутренний продукт (ВВП). Дальше используйте только краткую.'],
      ['Почему некоторые сокращения не отмечены?', 'Общеизвестные, такие как США, ООН, ГОСТ или ДНК, пропускаются. Если в вашем вузе просят расшифровать и их, проверьте сами.'],
      ['Зачем показаны частые пары слов?', 'Они показывают, о чём работа на самом деле. Если ключевого слова среди них нет, возможно, ему не место в списке.']] },
    norm: { cols: ['Параметр', 'Набор ГОСТ 7.32-2017 / набор APA 7'], ex: [['Лист и поля', 'A4, слева 30, справа 15, сверху и снизу 20 мм / Letter, 25,4 мм со всех сторон'], ['Шрифт', 'Times New Roman 14 / Times New Roman 12'], ['Интервал и отступ', '1,5 и 12,5 мм / 2,0 и 12,7 мм']], faq: [
      ['В моём вузе свои требования. Что делать?', 'Измените любое число в таблице. Набор запомнится в этом браузере, и следующий файл сразу проверится по нему.'],
      ['Почему только Word?', 'PDF хранит вид страницы, но не её настройки. Поля и интервалы можно точно прочитать только из DOCX.'],
      ['Проверяются ли список литературы и титульный лист?', 'Нет. Сравниваются настройки страницы и основного текста. Титульный лист сверьте с образцом кафедры.']] },
    topdf: { cols: ['Файл', 'Где его можно перевести в PDF'], ex: [['DOCX', 'На компьютере и на телефоне'], ['DOC, ODT, RTF', 'На компьютере'], ['DOCX с диаграммами, формулами или сносками', 'Лучше на компьютере: облегчённый способ для телефона может их не нарисовать']], faq: [
      ['Страницы будут такими же, как в Word?', 'Обычно да. Редкие шрифты заменяются, и тогда строки могут сдвинуться. Просмотрите страницы перед скачиванием: они показаны тут же.'],
      ['Отправляется ли документ на сервер?', 'Нет. Браузер загружает программу преобразования и работает с файлом на вашем устройстве. Поэтому первый запуск может быть дольше.'],
      ['Какой размер файла подойдёт?', 'До 20 МБ. Если файл больше, сначала сожмите в Word картинки.']] },
    toword: { cols: ['В PDF', 'В файле Word'], ex: [['Таблица с рамками', 'Настоящая таблица, ячейки можно править'], ['Нумерованный список', 'Список Word'], ['Формула', 'Строка текста, формулу нужно набрать заново'], ['Страница-фотография', 'Распознанный текст, его нужно проверить']], faq: [
      ['Почему Word немного отличается от PDF?', 'PDF хранит буквы в точных местах и ничего не знает об абзацах. Сервис собирает абзацы, колонки и таблицы заново, поэтому возможны небольшие сдвиги.'],
      ['Что делать, если на PDF стоит пароль?', 'Откройте файл там, где вы знаете пароль, сохраните копию без него и загрузите её.'],
      ['Мне нужно исправить одно слово. Нужен ли Word?', 'Нет. Редактор PDF меняет текст прямо на странице.']] },
    ocr: { cols: ['Снимок', 'Чего ждать'], ex: [['Ровный свет, страница на весь кадр', 'Ошибок мало'], ['Лист под наклоном, серый фон', 'Читается, текст стоит просмотреть'], ['Снимок смазан, на строках тень', 'Ошибок много, лучше переснять'], ['Рукописный текст', 'Не поддерживается']], faq: [
      ['Как хорошо снять страницу?', 'Положите лист ровно у окна, держите телефон прямо над ним и заполните страницей весь кадр. Вспышку выключите: на глянцевой бумаге от неё остаётся белое пятно.'],
      ['Можно ли добавить сразу несколько снимков?', 'Да, до 60. Они станут страницами одного файла Word в том порядке, в котором вы их выбрали.'],
      ['Буквы распознались неверно. Что делать?', 'Посмотрите на язык под результатом. Если страница прочитана не на том языке, выберите другой, и она распознается заново.']] },
    count: { cols: ['Что считается', 'Как'], ex: [['Слова', 'Всё, что стоит между пробелами, как в Word'], ['Страница', '1800 знаков с пробелами'], ['Авторский лист', '40 000 знаков с пробелами'], ['Время чтения', '200 слов в минуту']], faq: [
      ['Почему другой счётчик показывает иначе?', 'Чаще всего из-за слов с дефисом, чисел и отдельно стоящих знаков. Мы считаем как Word, потому что вузы сверяются с ним.'],
      ['Входит ли список литературы в объём?', 'Зависит от ваших требований. Поставьте отметку, и список с отдельным заголовком не будет считаться.'],
      ['Зачем показаны частые слова?', 'Видно, какие слова повторяются слишком часто. Если это не термин вашей темы, попробуйте заменить его в нескольких местах.']] },
    gost: { cols: ['Меняется', 'Остаётся'], ex: [['Поля и размер листа', 'Ваши слова'], ['Шрифт, размер и интервал основного текста', 'Начертание и место заголовков'], ['Отступ и выравнивание абзацев', 'Таблицы и картинки']], faq: [
      ['Может ли файл испортиться?', 'Исходный файл не меняется: вы скачиваете новый DOCX. Сохраните старый, пока не просмотрите результат.'],
      ['Нумеруются ли заголовки?', 'Нет. Инструмент настраивает вид страницы и текста. Номера проверьте в разделе «Структура работы».'],
      ['Можно ли задать требования своего вуза?', 'Да. Возьмите ГОСТ 7.32-2017 или APA 7 и поменяйте отличающиеся числа. Браузер их запомнит.']] },
    merge: { cols: ['Файлы', 'Результат'], ex: [['Титул.pdf + Работа.pdf + Приложение.pdf', 'Один PDF, страницы без изменений'], ['Глава 1.docx + Глава 2.docx', 'Один файл Word с оформлением первой главы'], ['Глава 1.docx + Приложение.pdf', 'Напрямую не соединить: сначала переведите Word в PDF']], faq: [
      ['Важен ли порядок файлов?', 'Да, они соединяются сверху вниз. Переставьте их стрелками до нажатия кнопки.'],
      ['Будет ли общая нумерация страниц?', 'В PDF напечатанные номера останутся такими, как в каждом файле. В Word проверьте нумерацию после соединения.'],
      ['Есть ли ограничение?', 'До 20 файлов и 100 МБ вместе. PDF с паролем сначала сохраните без пароля.']] },
    cut: { cols: ['Вы пишете', 'Получаете'], ex: [['5', 'Страницу 5'], ['1-3, 7', 'Страницы 1, 2, 3 и 7'], ['10-12, 1', 'Страницы 10, 11, 12, а затем страницу 1']], faq: [
      ['Можно ли отправить только одну главу?', 'Да. Напишите её страницы через дефис, например 24-41, и скачайте одним файлом.'],
      ['Какой номер писать: напечатанный или в файле?', 'Номер в файле. Если у титула и содержания номера не напечатаны, счёт отличается от бумажного.'],
      ['Станет ли хуже качество?', 'Нет. Страницы копируются как есть и заново не сжимаются.']] },
    pull: { cols: ['В PDF', 'В тексте'], ex: [['«Экспери-» в конце строки и «мент длился» на следующей', '«Эксперимент длился»'], ['Белые буквы между строками', 'Предупреждение, что в файле есть скрытый текст']], faq: [
      ['Почему из PDF не получается текст?', 'Скорее всего, страницы в нём хранятся как картинки. Откройте файл в «Скан и фото в Word»: там текст распознаётся.'],
      ['Сохраняются ли таблицы?', 'Только их слова. Если нужны строки и столбцы, возьмите «PDF в Word».'],
      ['Для чего нужен чистый текст?', 'Для перевода, заметок и поиска или когда сайт принимает только обычный текст.']] },
  },
  ...Object.fromEntries(Object.entries({ kk, uk, de, fr, es, pt, it, pl, tr }).map(([l, t]) => [l, read(t)])),
};
