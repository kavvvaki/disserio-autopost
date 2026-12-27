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

/* second pass */
LINES.hi = { ...LINES.hi, ...{"style.facts.3.1": "लैटिन “a” की जगह सिरिलिक “а” आ जाए तो कोई भी जाँच फ़ाइल को संदिग्ध मानती है। हम सामान्य अक्षर वापस रख देते हैं।"} };
LINES.it = { ...LINES.it, ...{"style.facts.3.1": "Una “а” cirillica al posto di quella latina rende il file sospetto per qualsiasi controllo. Noi rimettiamo le lettere normali."} };
LINES.nl = { ...LINES.nl, ...{"style.facts.3.1": "Een cyrillische “а” in plaats van een Latijnse maakt een bestand verdacht voor elke controle. Wij zetten de gewone letters terug."} };
LINES.ro = { ...LINES.ro, ...{"style.facts.3.1": "Un „а” chirilic în locul celui latin face fișierul suspect pentru orice verificare. Noi punem la loc literele obișnuite."} };
LINES.th = { ...LINES.th, ...{"style.facts.3.1": "ตัว “а” แบบซีริลลิกที่อยู่แทนตัวละติน ทำให้ไฟล์ดูน่าสงสัยในทุกระบบตรวจ เราเปลี่ยนกลับเป็นตัวอักษรปกติ"} };
LINES.vi = { ...LINES.vi, ...{"style.facts.3.1": "Chữ “а” Kirin nằm thay chữ Latinh khiến tệp trông đáng ngờ với mọi hệ thống kiểm tra. Chúng tôi trả lại chữ cái bình thường."} };
LINES.zh = { ...LINES.zh, ...{"style.facts.3.1": "用西里尔字母“а”代替拉丁字母，会让任何检查系统觉得文件可疑。我们会换回正常字母。"} };
LINES.ko = { ...LINES.ko, ...{"style.facts.3.1": "라틴 문자 대신 키릴 문자 “а”가 들어 있으면 어떤 검사에서도 파일이 수상해 보입니다. 저희가 정상 글자로 되돌립니다.", "demo.t.6.1": " 저희 설문에는 86명이 참여했고, 그중 3분의 2는 즉석식품을 전보다 덜 삽니다. ", "demo.t.10.1": " 그래서 사람들이 가장 자주 사는 열다섯 가지 상품으로 별도의 지수를 만들 것을 제안합니다."} };
LINES.ja = { ...LINES.ja, ...{"style.facts.3.1": "ラテン文字の代わりにキリル文字の「а」が入っていると、どの検査でもファイルが不審に見えます。通常の文字に戻します。", "demo.t.6.1": "私たちの調査には86人が参加し、その3分の2は調理済み食品を買う回数が減ったと答えた。", "demo.t.10.1": "そこで、人々が最もよく買う15品目について独自の指数を作ることを提案する。", "app.libs.wikipedia": "ウィキペディア", "langs.col.2": "ウィキペディア"} };
LINES.pl = { ...LINES.pl, ...{"demo.t.10.1": " Dlatego proponujemy osobny wskaźnik dla piętnastu produktów, które ludzie kupują najczęściej.", "refs.title": "Sprawdzanie bibliografii: czy źródła istnieją", "refs.description": "Wklej bibliografię: każdy wpis sprawdzimy w Crossref i OpenAlex, wskażemy prace, których nie ma, a z DOI zrobimy przypis w stylu APA, MLA lub GOST."} };
