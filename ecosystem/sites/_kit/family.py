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
    ("study", "tools", {"ru": "Учёба и наука", "kk": "Оқу және ғылым", "en": "Study"}),
    ("room", "products", {"ru": "Комната: репетиции", "kk": "Бөлме: дайындық", "en": "Room: rehearsal"}),
]
HOST = {"images": "images.disserio.com"}
def host(uid):
    return f"{uid}.disserio.com"
