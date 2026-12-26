// Lines the translator left out, written by hand. The one-letter values of the example are kinds of passages, not words.
export const SAME = [...Array.from({ length: 11 }, (_, i) => `demo.t.${i}.0`), 'demo.t.2.1'];
const k = (t) => ({ 'style.facts.3.1': t });
export const LINES = {
  de: { 'home.description': 'Laden Sie Word oder PDF hoch: Textavera zeigt Übereinstimmungen mit ihren Quellen, prüft das Literaturverzeichnis und hilft beim Korrigieren. Die Datei bleibt bei Ihnen.', 'refs.description': 'Fügen Sie Ihr Literaturverzeichnis ein: Jeder Eintrag wird in Crossref und OpenAlex gesucht, erfundene Werke fallen auf, und aus einer DOI wird eine Angabe nach APA, MLA oder GOST.' },
  fr: { 'home.description': 'Importez un fichier Word ou PDF : Textavera montre les passages communs avec leurs sources, vérifie la bibliographie et aide à corriger. Le fichier reste chez vous.' },
  es: k('Una «а» cirílica en lugar de una latina hace que el archivo parezca sospechoso para cualquier sistema. Devolvemos las letras normales.'),
  pt: k('Um “а” cirílico no lugar de um latino faz o arquivo parecer suspeito para qualquer sistema. Nós devolvemos as letras normais.'),
  tr: { 'app.auto': 'Otomatik algıla', ...k('Latin harfi yerine Kiril “а” harfi, dosyayı her denetim sistemi için şüpheli gösterir. Biz normal harfleri geri koyarız.') },
  uk: {
    'demo.t.4.1': ' Ми порівняли ціни на сорок товарів у трьох міських магазинах за шість місяців. Найшвидше дорожчали яйця й масло, а крупи майже не змінилися.\nКоли ціни довго зростають, покупці змінюють звички. ',
    'demo.t.5.1': 'Грошово-кредитна політика залишається головним інструментом, яким держава стримує ціни.',
    'demo.t.10.1': ' Тому ми пропонуємо окремий індекс для п’ятнадцяти товарів, які люди купують найчастіше.\nСписок літератури\n1. Harris, P. Food prices in large cities. London, 2021.',
    'refs.title': 'Перевірка списку літератури: чи існують джерела',
    'refs.description': 'Вставте список літератури: кожен запис шукаємо в Crossref і OpenAlex, вигадані роботи видно одразу, а DOI стає посиланням у стилі APA, MLA чи ГОСТ.',
    'refs.facts.2.0': 'DOI веде на іншу роботу', 'refs.facts.2.1': 'Номер існує, але належить іншій статті. Так виглядають посилання, які вигадав ШІ.',
    'refs.facts.3.0': 'Не вдалося підтвердити', 'refs.facts.3.1': 'У каталогах немає нічого схожого. Старі книжки, методички та збірники треба перевірити в бібліотеці.',
  },
};
