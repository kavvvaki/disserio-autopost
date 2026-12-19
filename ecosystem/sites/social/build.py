"""social.disserio.com — «журнальная вёрстка»: сетка профиля до и после ведения в рамке телефона; переключатель площадок
меняет формат сетки (Instagram, TikTok, Shorts). Это иллюстрация подхода, не кейс клиента — так и подписано."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "social"
OWN_PAGES = True
PH = {
 "ru": dict(before="До", after="После", demo="Иллюстрация подхода, не профиль клиента", pillars=["Польза", "Кейс", "Команда", "Процесс", "Вопрос", "Продукт"], chaotic=["Акция", "Репост", "Мем", "Акция", "Фото", "Скидка"]),
 "en": dict(before="Before", after="After", demo="An illustration of the approach, not a client profile", pillars=["How-to", "Case", "Team", "Process", "Q&A", "Product"], chaotic=["Promo", "Repost", "Meme", "Promo", "Photo", "Sale"]),
 "kk": dict(before="Дейін", after="Кейін", demo="Тәсілдің иллюстрациясы, клиент профилі емес", pillars=["Пайда", "Кейс", "Команда", "Процесс", "Сұрақ", "Өнім"], chaotic=["Акция", "Репост", "Мем", "Акция", "Фото", "Жеңілдік"]),
}
S = {
"ru": dict(name="Соцсети под ключ", t_home="Ведение соцсетей под ключ: контент, видео, аналитика, автоматизация | DISSERIO",
  d_home="Стратегия и рубрики, производство постов и коротких видео, перевод и озвучка, единый центр сообщений, аналитика и мониторинг упоминаний. Без накруток и серых схем.",
  h1="Профиль, который ведут по плану", lead="Рубрики вместо случайных постов, регулярность вместо рывков, отчёт по реальным метрикам вместо «охватов». Публикации — только через официальные инструменты площадок.",
  cat_h="Услуги", form_ph="Бренд или эксперт, площадки, что есть сейчас (ссылки на профили), цели, бюджет на производство",
  process=[("Аудит и цели", "Смотрим профиль, аудиторию и конкурентов, договариваемся о метриках."), ("Стратегия", "Рубрики, тон, контент-план на месяц, форматы под каждую площадку."), ("Производство", "Тексты, дизайн, короткие видео; вы согласуете перед публикацией."), ("Отчёт", "Ежемесячно: что сработало, что меняем, цифры из кабинетов площадок.")],
  principles=["Не накручиваем подписчиков, лайки и просмотры и не используем ботов.", "Публикуем через официальные API и кабинеты; доступы — по вашему приглашению, без передачи паролей.", "ИИ-контент маркируем там, где этого требует площадка.", "Кейсы показываем только с разрешения клиента и с источником цифр."],
  faq=[("Гарантируете рост подписчиков?", "Нет. Мы отвечаем за план, качество и регулярность и показываем, как меняются метрики. Рост зависит от продукта, ниши и бюджета."), ("Какие площадки?", "Instagram, TikTok, YouTube, Telegram, VK, Facebook, LinkedIn, Threads — по задаче."), ("Можно только видео?", "Да: Reels, Shorts и TikTok отдельно, с переводом и субтитрами.")]),
"en": dict(name="Social media", t_home="Done-for-you social media: content, video, analytics, automation | DISSERIO",
  d_home="Strategy and content pillars, posts and short video, translation and dubbing, a unified inbox, analytics and social listening. No fake followers or grey tactics.",
  h1="A profile run to a plan", lead="Content pillars instead of random posts, consistency instead of bursts, reports on real metrics instead of vanity reach. Publishing only through the platforms' official tools.",
  cat_h="Services", form_ph="Brand or expert, platforms, current profiles (links), goals, production budget",
  process=[("Audit & goals", "Profile, audience and competitors; we agree on metrics."), ("Strategy", "Pillars, tone, a monthly plan, formats per platform."), ("Production", "Copy, design, short video; you approve before publishing."), ("Report", "Monthly: what worked, what changes, figures from platform dashboards.")],
  principles=["No bought followers, likes or views; no bots.", "Publishing via official APIs and dashboards; access by your invite, never by sharing passwords.", "AI content is labelled where the platform requires it.", "Case studies only with client permission and a source for every figure."],
  faq=[("Do you guarantee follower growth?", "No. We own the plan, quality and consistency and show how metrics move. Growth depends on product, niche and budget."), ("Which platforms?", "Instagram, TikTok, YouTube, Telegram, Facebook, LinkedIn, Threads — as needed."), ("Video only?", "Yes: Reels, Shorts and TikTok separately, with translation and subtitles.")]),
"kk": dict(name="Әлеуметтік желілер", t_home="Әлеуметтік желілерді толық жүргізу: контент, видео, аналитика | DISSERIO",
  d_home="Стратегия және айдарлар, посттар мен қысқа видео өндірісі, аударма және дыбыстау, бірыңғай хабарлама орталығы, аналитика. Жасанды арттырусыз.",
  h1="Жоспар бойынша жүргізілетін профиль", lead="Кездейсоқ посттардың орнына айдарлар, серпілістің орнына тұрақтылық, нақты метрикалар бойынша есеп. Жариялау тек алаңдардың ресми құралдары арқылы.",
  cat_h="Қызметтер", form_ph="Бренд немесе сарапшы, алаңдар, қазіргі профильдер (сілтемелер), мақсаттар, өндіріс бюджеті",
  process=[("Аудит және мақсаттар", "Профильді, аудиторияны және бәсекелестерді қарап, метрикаларды келісеміз."), ("Стратегия", "Айдарлар, үн, айлық контент-жоспар."), ("Өндіріс", "Мәтіндер, дизайн, қысқа видео; жарияламас бұрын келісесіз."), ("Есеп", "Ай сайын: не жұмыс істеді, не өзгертеміз.")],
  principles=["Жазылушыларды, лайктарды жасанды арттырмаймыз, бот қолданбаймыз.", "Ресми API және кабинеттер арқылы жариялаймыз; құпия сөзсіз.", "ЖИ-контентті алаң талап еткен жерде белгілейміз.", "Кейстерді тек клиент рұқсатымен көрсетеміз."],
  faq=[("Жазылушылар өсуіне кепілдік бересіз бе?", "Жоқ. Біз жоспар, сапа және тұрақтылық үшін жауап береміз."), ("Қандай алаңдар?", "Instagram, TikTok, YouTube, Telegram, VK, Facebook, LinkedIn, Threads."), ("Тек видео бола ма?", "Иә: Reels, Shorts және TikTok, аударма мен субтитрлермен.")]),
}
NAMES = {
 "en": {"social-automation": ("Social media automation, done for you", "Planning, publishing and reporting flows via official APIs."), "ai-video-factory": ("AI video factory: Reels, Shorts, TikTok", "Regular short videos produced from your materials."),
        "social-inbox-crm": ("Unified social inbox and CRM", "All messages and comments in one place, linked to leads."), "video-translation-dubbing": ("AI video translation, dubbing, subtitles", "Your videos in other languages with checked subtitles."),
        "social-analytics": ("Social media analytics", "Which content works, from platform data, monthly."), "ai-avatars-ugc": ("AI avatars and synthetic UGC", "Labelled AI presenters for product videos, with consent."),
        "social-listening": ("Social listening and reputation monitoring", "Mentions of your brand and competitors, with alerts."), "manual-content": ("Classic content creation, no automation", "Posts and visuals made by people, to your plan.")},
 "kk": {"social-automation": ("Әлеуметтік желілерді автоматтандыру", "Ресми API арқылы жоспарлау, жариялау және есеп."), "ai-video-factory": ("ЖИ-видеофабрика: Reels, Shorts, TikTok", "Материалдарыңыздан тұрақты қысқа видео."),
        "social-inbox-crm": ("Әлеуметтік желі хабарламаларының бірыңғай орталығы", "Барлық хабарлама мен пікір бір жерде."), "video-translation-dubbing": ("Видеоны ЖИ-аудару, дыбыстау, субтитр", "Видеоларыңыз басқа тілдерде."),
        "social-analytics": ("Әлеуметтік желі аналитикасы", "Қай контент жұмыс істейді — алаң деректерінен."), "ai-avatars-ugc": ("ЖИ-аватарлар және синтетикалық UGC", "Келісіммен, белгіленген ЖИ жүргізушілер."),
        "social-listening": ("Social Listening, бедел мониторингі", "Бренд пен бәсекелестердің аталуы."), "manual-content": ("Автоматтандырусыз кәдімгі контент", "Жоспар бойынша адамдар жасайтын посттар.")}}
TAGS = {"social-automation": ["auto"], "ai-video-factory": ["video"], "social-inbox-crm": ["auto"], "video-translation-dubbing": ["video"], "social-analytics": ["data"], "ai-avatars-ugc": ["video"], "social-listening": ["data"], "manual-content": ["content"]}
FILTERS = {"ru": [("content", "Контент"), ("video", "Видео"), ("auto", "Автоматизация"), ("data", "Аналитика")], "en": [("content", "Content"), ("video", "Video"), ("auto", "Automation"), ("data", "Analytics")], "kk": [("content", "Контент"), ("video", "Видео"), ("auto", "Автоматтандыру"), ("data", "Аналитика")]}


def hero(lang, s):
    p = PH[lang]
    def grid(cls, labels):
        return f'<div class="so-grid {cls}">' + "".join(f'<span class="so-t so-t{i % 6}"><b>{E(labels[i % 6])}</b></span>' for i in range(12)) + "</div>"
    plat = "".join(f'<button type="button" data-plat="{k}" aria-pressed="{"true" if k == "ig" else "false"}">{t}</button>' for k, t in (("ig", "Instagram"), ("tt", "TikTok"), ("yt", "Shorts")))
    return f"""<section class="so-hero" data-plat="ig"><div class="so-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p><a class="v-cta" href="#brief">{E(svc.L[lang]['brief_h'])}</a></div>
<div class="so-stage"><div class="so-plat" role="group">{plat}</div><div class="so-phones">
<figure class="so-phone"><figcaption>{E(p['before'])}</figcaption><div class="so-screen">{grid('so-mess', p['chaotic'])}</div></figure>
<figure class="so-phone so-good"><figcaption>{E(p['after'])}</figcaption><div class="so-screen">{grid('so-plan', p['pillars'])}</div></figure></div><p class="so-demo">{E(p['demo'])}</p></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, tags=TAGS, filters=FILTERS, hero=hero, fonts=[("Unbounded", "unbounded"), ("Onest", "onest")],
           light={"bg": "#fff8f3", "fg": "#22181a", "accent": "#c2255c", "link": "#b0204f", "onacc": "#ffffff"}, dark={"bg": "#161113", "fg": "#f3e9ec", "accent": "#f06595", "link": "#f783ac", "onacc": "#161113"},
           preload=["unbounded-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
