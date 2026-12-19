"""Семья сайтов DISSERIO: публичные названия на RU/KK/EN и группа — для подвала и перекрёстных ссылок."""
GROUPS = {"services": {"ru": "Сделаем за вас", "kk": "Біз жасаймыз", "en": "Done for you"},
          "tools": {"ru": "Сделайте сами", "kk": "Өзіңіз жасаңыз", "en": "Do it yourself"},
          "products": {"ru": "Продукты", "kk": "Өнімдер", "en": "Products"}}
SITES = [
    ("science", "services", {"ru": "Наука", "kk": "Ғылым", "en": "Science"}),
    ("engineering", "services", {"ru": "Инженерия", "kk": "Инженерия", "en": "Engineering"}),
    ("software", "services", {"ru": "Разработка ПО", "kk": "Бағдарлама жасау", "en": "Software"}),
    ("automation", "services", {"ru": "Автоматизация", "kk": "Автоматтандыру", "en": "Automation"}),
    ("social", "services", {"ru": "Соцсети под ключ", "kk": "Әлеуметтік желілер", "en": "Social media"}),
    ("business", "services", {"ru": "Бизнес-аналитика", "kk": "Бизнес-талдау", "en": "Business"}),
    ("3d", "services", {"ru": "3D и чертежи", "kk": "3D және сызбалар", "en": "3D & drawings"}),
    ("technical", "services", {"ru": "Техдокументация", "kk": "Техникалық құжаттама", "en": "Technical docs"}),
    ("write", "tools", {"ru": "Текст", "kk": "Мәтін", "en": "Text"}),
    ("images", "tools", {"ru": "Фото для маркетплейсов", "kk": "Маркетплейс суреттері", "en": "Product photos"}),
    ("video", "tools", {"ru": "Видео и аудио", "kk": "Бейне және аудио", "en": "Video & audio"}),
    ("convert", "tools", {"ru": "Документы и PDF", "kk": "Құжаттар және PDF", "en": "Documents & PDF"}),
    ("cad", "tools", {"ru": "CAD и 3D-просмотр", "kk": "CAD және 3D", "en": "CAD & 3D viewer"}),
    ("seo", "tools", {"ru": "SEO-проверка", "kk": "SEO тексеру", "en": "SEO check"}),
    ("post", "tools", {"ru": "Для соцсетей", "kk": "Әлеуметтік желілерге", "en": "Social tools"}),
    ("shop", "tools", {"ru": "Для продавцов", "kk": "Сатушыларға", "en": "Seller tools"}),
    ("dev", "tools", {"ru": "Разработчикам", "kk": "Әзірлеушілерге", "en": "Developer tools"}),
    ("plant", "tools", {"ru": "Производство", "kk": "Өндіріс", "en": "Industry"}),
    ("study", "tools", {"ru": "Учёба и наука", "kk": "Оқу және ғылым", "en": "Study"}),
    ("bots", "tools", {"ru": "Боты", "kk": "Боттар", "en": "Bots"}),
    ("store", "tools", {"ru": "Шаблоны", "kk": "Үлгілер", "en": "Templates"}),
    ("studio", "products", {"ru": "Social Studio", "kk": "Social Studio", "en": "Social Studio"}),
    ("room", "products", {"ru": "Комната: репетиции", "kk": "Бөлме: дайындық", "en": "Room: rehearsal"}),
    ("passport", "products", {"ru": "Паспорт оборудования", "kk": "Жабдық паспорты", "en": "Equipment passport"}),
    ("visibility", "products", {"ru": "Видимость в ИИ-поиске", "kk": "ЖИ-іздеудегі көріну", "en": "AI search visibility"}),
    ("grow", "products", {"ru": "Рост каналов", "kk": "Арналар өсімі", "en": "Channel growth"}),
]
HOST = {"images": "images.disserio.com"}
def host(uid):
    return f"{uid}.disserio.com"
