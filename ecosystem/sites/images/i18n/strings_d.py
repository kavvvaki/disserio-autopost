"""Строки v3: первый экран, блок возможностей. Те же 17 языков."""
K = {}
K["en"] = dict(eyebrow="{n} marketplaces · {l} languages · nothing uploaded", demo_live="Live example", feat_h="What it does",
    b1_t="Files never leave your device", b2_t="Several marketplaces at once", b3_t="Your country's marketplaces first", b3_d="The country is detected automatically; change it in one click.",
    b4_t="Every problem explained with numbers", b5_t="Rules with source and date", b6_t="17 languages", b6_d="Interface, numbers and marketplace order adapt to your country and language.")
K["ru"] = dict(eyebrow="{n} площадка · {l} языков · без загрузки на сервер", demo_live="Живой пример", feat_h="Что умеет сервис",
    b1_t="Файлы не покидают устройство", b2_t="Сразу под несколько площадок", b3_t="Площадки вашей страны — первыми", b3_d="Страна определяется автоматически, сменить её — один клик.",
    b4_t="Каждая ошибка — с цифрами", b5_t="Требования с источником и датой", b6_t="17 языков", b6_d="Интерфейс, числа и порядок площадок подстраиваются под вашу страну и язык.")
K["kk"] = dict(eyebrow="{n} алаң · {l} тіл · серверге жүктеусіз", demo_live="Тірі мысал", feat_h="Сервис не істей алады",
    b1_t="Файлдар құрылғыдан шықпайды", b2_t="Бірден бірнеше алаңға", b3_t="Еліңіздің алаңдары — бірінші", b3_d="Ел автоматты анықталады, бір басумен ауыстыруға болады.",
    b4_t="Әр қате — сандармен", b5_t="Талаптар дереккөзі мен күнімен", b6_t="17 тіл", b6_d="Интерфейс, сандар және алаңдар реті еліңіз бен тіліңізге бейімделеді.")
K["zh"] = dict(eyebrow="{n} 个平台 · {l} 种语言 · 不上传服务器", demo_live="实时示例", feat_h="功能",
    b1_t="文件不离开你的设备", b2_t="一次适配多个平台", b3_t="优先显示你所在国家的平台", b3_d="自动识别国家，一键即可更改。",
    b4_t="每个问题都用数字说明", b5_t="要求附来源和日期", b6_t="17 种语言", b6_d="界面、数字格式和平台顺序会按你的国家和语言调整。")
K["es"] = dict(eyebrow="{n} marketplaces · {l} idiomas · sin subir nada", demo_live="Ejemplo en vivo", feat_h="Qué hace",
    b1_t="Los archivos no salen de tu dispositivo", b2_t="Varios marketplaces a la vez", b3_t="Primero los de tu país", b3_d="El país se detecta solo; cámbialo con un clic.",
    b4_t="Cada problema, con números", b5_t="Requisitos con fuente y fecha", b6_t="17 idiomas", b6_d="La interfaz, los números y el orden de los marketplaces se adaptan a tu país e idioma.")
K["pt"] = dict(eyebrow="{n} marketplaces · {l} idiomas · nada enviado", demo_live="Exemplo ao vivo", feat_h="O que faz",
    b1_t="Os arquivos não saem do aparelho", b2_t="Vários marketplaces de uma vez", b3_t="Primeiro os do seu país", b3_d="O país é detectado automaticamente; troque com um clique.",
    b4_t="Cada problema explicado com números", b5_t="Requisitos com fonte e data", b6_t="17 idiomas", b6_d="Interface, números e ordem dos marketplaces se adaptam ao seu país e idioma.")
K["id"] = dict(eyebrow="{n} marketplace · {l} bahasa · tanpa unggah", demo_live="Contoh langsung", feat_h="Fitur",
    b1_t="File tidak keluar dari perangkat", b2_t="Beberapa marketplace sekaligus", b3_t="Marketplace negara Anda lebih dulu", b3_d="Negara terdeteksi otomatis; ganti dengan satu klik.",
    b4_t="Setiap masalah dijelaskan dengan angka", b5_t="Persyaratan dengan sumber dan tanggal", b6_t="17 bahasa", b6_d="Tampilan, angka, dan urutan marketplace menyesuaikan negara dan bahasa Anda.")
K["vi"] = dict(eyebrow="{n} sàn · {l} ngôn ngữ · không tải lên", demo_live="Ví dụ trực tiếp", feat_h="Tính năng",
    b1_t="Tệp không rời khỏi thiết bị", b2_t="Nhiều sàn cùng lúc", b3_t="Ưu tiên sàn ở nước bạn", b3_d="Quốc gia được nhận diện tự động, đổi chỉ với một cú nhấp.",
    b4_t="Mỗi lỗi đều có số liệu", b5_t="Yêu cầu kèm nguồn và ngày", b6_t="17 ngôn ngữ", b6_d="Giao diện, số liệu và thứ tự các sàn phù hợp với quốc gia và ngôn ngữ của bạn.")
K["tr"] = dict(eyebrow="{n} pazaryeri · {l} dil · yükleme yok", demo_live="Canlı örnek", feat_h="Neler yapar",
    b1_t="Dosyalar cihazdan çıkmaz", b2_t="Aynı anda birden fazla pazaryeri", b3_t="Önce ülkenizin pazaryerleri", b3_d="Ülke otomatik algılanır, tek tıkla değiştirilir.",
    b4_t="Her sorun rakamlarla", b5_t="Kaynak ve tarihli gereksinimler", b6_t="17 dil", b6_d="Arayüz, sayılar ve pazaryeri sırası ülkenize ve dilinize göre ayarlanır.")
K["ar"] = dict(eyebrow="{n} متجرًا · {l} لغة · بلا رفع", demo_live="مثال حي", feat_h="ما الذي يقدمه",
    b1_t="لا تغادر الملفات جهازك", b2_t="عدة متاجر دفعة واحدة", b3_t="متاجر بلدك أولًا", b3_d="يُحدَّد البلد تلقائيًا، وتغييره بنقرة واحدة.",
    b4_t="كل مشكلة بالأرقام", b5_t="متطلبات مع المصدر والتاريخ", b6_t="17 لغة", b6_d="تتكيف الواجهة والأرقام وترتيب المتاجر مع بلدك ولغتك.")
K["de"] = dict(eyebrow="{n} Marktplätze · {l} Sprachen · kein Upload", demo_live="Live-Beispiel", feat_h="Was es kann",
    b1_t="Dateien bleiben auf deinem Gerät", b2_t="Mehrere Marktplätze auf einmal", b3_t="Marktplätze deines Landes zuerst", b3_d="Das Land wird automatisch erkannt und lässt sich mit einem Klick ändern.",
    b4_t="Jedes Problem mit Zahlen erklärt", b5_t="Anforderungen mit Quelle und Datum", b6_t="17 Sprachen", b6_d="Oberfläche, Zahlen und Reihenfolge der Marktplätze passen sich Land und Sprache an.")
K["fr"] = dict(eyebrow="{n} marketplaces · {l} langues · aucun envoi", demo_live="Exemple en direct", feat_h="Ce que fait le service",
    b1_t="Les fichiers restent sur votre appareil", b2_t="Plusieurs marketplaces à la fois", b3_t="Les marketplaces de votre pays d’abord", b3_d="Le pays est détecté automatiquement ; changez-le en un clic.",
    b4_t="Chaque problème chiffré", b5_t="Exigences avec source et date", b6_t="17 langues", b6_d="Interface, nombres et ordre des marketplaces s’adaptent à votre pays et à votre langue.")
K["ja"] = dict(eyebrow="{n}のマーケットプレイス · {l}言語 · アップロードなし", demo_live="ライブ例", feat_h="できること",
    b1_t="ファイルは端末から出ません", b2_t="複数の販売先に一度に対応", b3_t="お住まいの国の販売先を先頭に", b3_d="国は自動で判定し、ワンクリックで変更できます。",
    b4_t="問題をすべて数値で説明", b5_t="出典と確認日つきの要件", b6_t="17言語", b6_d="画面、数値表記、販売先の並びが国と言語に合わせて変わります。")
K["ko"] = dict(eyebrow="마켓 {n}곳 · {l}개 언어 · 업로드 없음", demo_live="실시간 예시", feat_h="주요 기능",
    b1_t="파일이 기기 밖으로 나가지 않습니다", b2_t="여러 마켓에 한 번에", b3_t="내 국가 마켓을 먼저", b3_d="국가는 자동으로 감지되며 클릭 한 번으로 바꿀 수 있습니다.",
    b4_t="모든 문제를 숫자로 설명", b5_t="출처와 날짜가 있는 요건", b6_t="17개 언어", b6_d="화면, 숫자 표기, 마켓 순서가 국가와 언어에 맞게 바뀝니다.")
K["uk"] = dict(eyebrow="{n} майданчик · {l} мов · без завантаження на сервер", demo_live="Живий приклад", feat_h="Що вміє сервіс",
    b1_t="Файли не залишають пристрій", b2_t="Одразу під кілька майданчиків", b3_t="Майданчики вашої країни — першими", b3_d="Країна визначається автоматично, змінити — один клік.",
    b4_t="Кожна помилка — з цифрами", b5_t="Вимоги з джерелом і датою", b6_t="17 мов", b6_d="Інтерфейс, числа й порядок майданчиків підлаштовуються під вашу країну та мову.")
K["it"] = dict(eyebrow="{n} marketplace · {l} lingue · nessun caricamento", demo_live="Esempio dal vivo", feat_h="Cosa fa",
    b1_t="I file restano sul tuo dispositivo", b2_t="Più marketplace insieme", b3_t="Prima quelli del tuo paese", b3_d="Il paese viene rilevato automaticamente; cambialo con un clic.",
    b4_t="Ogni problema spiegato con i numeri", b5_t="Requisiti con fonte e data", b6_t="17 lingue", b6_d="Interfaccia, numeri e ordine dei marketplace si adattano al tuo paese e alla tua lingua.")
K["pl"] = dict(eyebrow="{n} platform · {l} języków · bez wysyłania", demo_live="Przykład na żywo", feat_h="Co potrafi",
    b1_t="Pliki nie opuszczają urządzenia", b2_t="Kilka platform naraz", b3_t="Najpierw platformy z twojego kraju", b3_d="Kraj wykrywany jest automatycznie, zmienisz go jednym kliknięciem.",
    b4_t="Każdy problem z liczbami", b5_t="Wymagania ze źródłem i datą", b6_t="17 języków", b6_d="Interfejs, liczby i kolejność platform dopasowują się do kraju i języka.")
