# Image briefs for the three satirical sites. Each site has one visual world (STYLE) so the set reads as one shoot.
SPEND_STYLE = "glossy studio product photograph, single hero object centered on a seamless {bg} paper backdrop, soft overhead key light, gentle floor reflection and soft shadow, playful premium advertising still life, crisp detail, square composition, no text, no letters, no logos"
SPEND_BG = {"home": "warm apricot", "wheels": "cornflower blue", "basics": "mint green", "health": "coral pink", "learn": "lavender", "travel": "turquoise", "luxury": "champagne gold", "absurd": "hot magenta", "fun": "tangerine orange", "good": "fresh lime green"}
SPEND = {
 "studio-big-city": ("home", "a tiny cramped apartment diorama the size of a shoebox, bed touching the kitchen sink"),
 "family-house-suburbs": ("home", "a miniature white suburban family house with a red door and a tiny lawn"),
 "cabin-in-woods": ("home", "a miniature wooden log cabin with three tiny pine trees and a smoking chimney"),
 "one-year-rent-city": ("home", "a stack of twelve house keys on a ring with a big brass tag"),
 "penthouse-terrace": ("home", "a miniature glass penthouse on top of a skyscraper slice with a tiny pool terrace"),
 "parking-space": ("home", "a single painted parking bay with a tiny red toy car, absurdly presented like jewelry"),
 "home-renovation": ("home", "a paint roller, a hard hat and a sledgehammer arranged neatly"),
 "furniture-set": ("home", "a stack of flat-pack furniture boxes with a tiny allen key on top"),
 "family-car": ("wheels", "a shiny toy family hatchback car, slightly dusty, with a child seat visible"),
 "electric-car": ("wheels", "a sleek white toy electric car plugged into a charging cable"),
 "supercar": ("wheels", "a low red toy supercar with dramatic reflections"),
 "city-bike": ("wheels", "a mint green city bicycle with a wicker basket of baguettes"),
 "car-insurance-10y": ("wheels", "a toy car wrapped in bubble wrap and tied with a bow"),
 "private-jet-hour": ("wheels", "a sleek toy private jet on a small runway with an hourglass beside it"),
 "yacht": ("wheels", "a white luxury toy yacht floating in a glass bowl of water"),
 "helicopter": ("wheels", "a glossy black toy helicopter with spinning blur rotors"),
 "groceries-1y": ("basics", "an overflowing paper grocery bag with avocados, baguette and milk"),
 "coffee-every-day-1y": ("basics", "a tall tower of stacked takeaway coffee cups leaning dangerously"),
 "utilities-1y": ("basics", "a light bulb, a water tap and a radiator valve arranged like luxury goods"),
 "phone-latest": ("basics", "a brand new smartphone on a velvet pedestal, glowing blank screen"),
 "internet-10y": ("basics", "a wifi router wearing a tiny crown, glowing lights"),
 "streaming-all-1y": ("basics", "a vintage television surrounded by popcorn and many remote controls"),
 "clothes-1y": ("basics", "a neatly folded tower of colorful t-shirts, jeans and socks"),
 "wedding": ("basics", "a three tier white wedding cake with two tiny figurines on top"),
 "raising-child-18y": ("basics", "a baby rattle, a school backpack and a graduation cap in a row"),
 "dog-lifetime": ("basics", "a happy golden retriever puppy sitting with a red ball"),
 "health-insurance-1y": ("health", "a first aid kit opened to reveal neatly arranged bandages"),
 "dental-crown": ("health", "a single shiny gold tooth crown displayed on a velvet ring cushion"),
 "therapy-1y": ("health", "an empty comfortable velvet armchair with a box of tissues"),
 "gym-1y-used": ("health", "a pair of dumbbells with cobwebs being dusted off"),
 "ambulance-ride": ("health", "a toy ambulance with a giant price tag ribbon"),
 "eight-hours-sleep-1y": ("health", "a fluffy pillow with a silk sleep mask on top, cozy"),
 "university-degree": ("learn", "a graduation cap on a stack of thick old books"),
 "online-course": ("learn", "a laptop with a progress bar sticker stuck at ninety percent, a coffee mug"),
 "language-lessons-1y": ("learn", "colorful flashcards fanned out next to a small globe"),
 "private-school-1y": ("learn", "a polished leather school satchel with a striped tie"),
 "mba": ("learn", "a leather briefcase with a framed diploma sticking out"),
 "beach-week": ("travel", "a striped beach towel, sunglasses and a coconut drink on sand"),
 "world-trip-1y": ("travel", "a battered suitcase covered in travel stickers with a globe on top"),
 "first-class-flight": ("travel", "a plush first class airplane seat with champagne glass"),
 "space-tourist-seat": ("travel", "a white astronaut helmet with reflective gold visor"),
 "weekend-city-break": ("travel", "a small weekend bag with a paper city map and a croissant"),
 "luxury-watch": ("luxury", "an elegant gold mechanical wristwatch on a pedestal"),
 "designer-handbag": ("luxury", "a quilted leather designer style handbag, no logo"),
 "diamond-ring": ("luxury", "a sparkling diamond ring in an open velvet box"),
 "private-island-weekend": ("luxury", "a tiny tropical island with one palm tree on a silver platter"),
 "golden-toilet": ("luxury", "a fully gold plated toilet gleaming like a trophy"),
 "celebrity-birthday-video": ("luxury", "a ring light and a smartphone on a tripod with a party hat"),
 "art-painting": ("luxury", "an ornate gilded empty picture frame on an easel"),
 "vintage-wine-case": ("luxury", "an open wooden crate with dusty vintage wine bottles"),
 "right-to-sleep": ("absurd", "a luxury perfume bottle shaped like a crescent moon, filled with starry night liquid"),
 "no-boss-subscription": ("absurd", "an office chair with a big red bow, empty, a tie draped over it"),
 "month-no-bills": ("absurd", "a mailbox with a padlock and a little shield, envelopes bouncing off"),
 "inbox-zero": ("absurd", "a perfectly empty glass jar labeled only with an envelope icon, sparkling"),
 "weekend-extension": ("absurd", "a desk calendar page with an extra hammock-shaped page"),
 "reply-from-landlord": ("absurd", "a golden rotary telephone ringing with a key hanging from the cord"),
 "quiet-neighbours": ("absurd", "a pair of huge fluffy earmuffs on a velvet pillow"),
 "confidence-pack": ("absurd", "a superhero cape folded in a premium gift box"),
 "free-time-bundle": ("absurd", "an hourglass filled with sparkling gold sand tied with a ribbon"),
 "financial-freedom": ("absurd", "a piggy bank with tiny wings flying out of an opened cage"),
 "concert-front-row": ("fun", "a vintage microphone and a glowing ticket stub"),
 "michelin-dinner": ("fun", "an elegant tiny portion on a huge white plate with tweezers"),
 "surprise-party": ("fun", "a bunch of balloons, confetti and a party popper exploding"),
 "skydive": ("fun", "a colorful parachute backpack with goggles"),
 "cooking-class": ("fun", "a chef hat, whisk and a cracked egg on a cutting board"),
 "football-club": ("fun", "a football on a tiny stadium pitch diorama with floodlights"),
 "plant-trees": ("good", "a small sapling in a pot growing from a pile of coins"),
 "pay-off-friend-debt": ("good", "two hands passing a heart-shaped balloon"),
 "animal-shelter-1y": ("good", "a basket with sleeping kittens and a puppy"),
 "scholarship": ("good", "a pencil, an apple and a ribbon-tied scroll"),
 "tip-everyone": ("good", "a small jar overflowing with coins and paper banknotes, a thank you heart"),
}
SPEND_EXTRA = {
 "receipt": "glossy studio photograph of an extremely long curling paper shopping receipt spilling out of a cash register onto the floor, seamless magenta backdrop, playful, no readable text",
 "wallet-empty": "glossy studio photograph of an open empty leather wallet with a single moth flying out, seamless champagne backdrop, comedic, no text",
}
OFFICE_STYLE = "cinematic still photograph, dim government office at night, buzzing fluorescent tube light, pale institutional green painted walls, beige paper, worn linoleum, strict symmetrical framing, muted palette with a single red accent, fine film grain, absurd and melancholic, no readable text"
OFFICE = {
 "hero": "an endless corridor of identical numbered wooden office doors stretching to infinity",
 "clerk": "close up of a tired clerk's hand slamming a big red rubber stamp onto a form, ink spray frozen mid-air",
 "queue": "a long row of empty plastic waiting room chairs with a paper ticket dispenser on a stand",
 "archive": "towering archive shelves of brown cardboard folders reaching the ceiling, a lone ladder",
 "window": "a small service window with frosted glass and a closed sign hanging, a bell on the counter",
 "dept-housing": "a tiny dollhouse on a bureaucrat's desk examined under a magnifying lamp",
 "dept-work": "an office desk buried under paper with a single potted cactus and a dead phone",
 "dept-health": "a waiting room with a clock showing midnight and a single crutch leaning on a chair",
 "dept-money": "a steel cash box with a single coin inside under a desk lamp",
 "dept-tech": "an old beige printer with paper jammed and blinking red light",
 "dept-time": "a wall full of identical clocks all showing different times",
 "dept-sleep": "an office cot with a thin blanket squeezed between filing cabinets",
 "dept-people": "two office chairs facing away from each other across a long empty table",
 "stamp": "a heavy brass rubber stamp and a red ink pad on a stack of forms",
 "approved": "a single golden envelope glowing on a grey desk in a dark office, like a miracle",
}
CORP_STYLE = "parody corporate stock photograph, overly cheerful, bright glass office, oversaturated colors, cheesy forced smiles, shallow depth of field, commercial lighting, absurd and funny, no text, no logos"
CORP = {
 "translator": "a businessman holding a megaphone shouting at a confused colleague who holds a dictionary",
 "job-ad-decoder": "a recruiter holding a magnifying glass over a job advert while a candidate sweats",
 "reply-generator": "a woman typing furiously on a laptop with a halo and a tiny devil on her shoulders",
 "meeting-bingo": "colleagues in a meeting secretly holding bingo cards under the table, one stands up cheering",
 "meeting-cost": "a meeting room where banknotes are burning in a fireplace while people nod at a slide",
 "kpi-generator": "a manager pointing proudly at a chart where the line goes straight up through the roof",
 "performance-review": "an employee sitting on a tiny chair facing a manager on a throne with a clipboard",
 "interview": "a job candidate in a suit being interviewed by a panel of three identical smiling robots",
 "crisis": "office workers calmly drinking coffee while the office around them is on fire, thumbs up",
 "synergy": "two business people awkwardly hugging puzzle pieces that fit together",
 "standup": "a team doing a stand-up meeting while literally standing on their desks",
 "burnout": "a smiling employee wearing a party hat surrounded by a mountain of paperwork",
 "pivot": "a businessman doing a ballet pirouette in the middle of an open space office",
}
AMORIA_WARM = "cinematic film photograph, warm candlelight and rose tones, soft grain, tender and romantic, shallow depth of field, no text, no logos, faces not in focus"
AMORIA_COLD = "cinematic film photograph, cold blue window light, quiet and calm, soft grain, melancholic but hopeful, no text, no logos, faces not in focus"
AMORIA = {
 "hero-together": ("two coffee cups and two pairs of hands touching on a kitchen table at night, fairy lights", AMORIA_WARM),
 "hero-apart": ("a single coffee cup by a rainy window, a suitcase by the door, morning light", AMORIA_COLD),
 "topics/relationships": ("a couple sharing an umbrella on a city street at dusk, seen from behind", AMORIA_WARM),
 "topics/marriage": ("two wedding rings on an open old book with dried flowers", AMORIA_WARM),
 "topics/living-together": ("two toothbrushes in one glass, cosy bathroom, morning", AMORIA_WARM),
 "topics/long-distance": ("an airport arrivals gate with a hand-drawn welcome sign and balloons", AMORIA_WARM),
 "topics/second-marriage": ("an older couple laughing while dancing in a living room, blurred motion", AMORIA_WARM),
 "topics/single-life": ("a person reading alone in a huge bed with coffee and a cat, sunny morning", AMORIA_COLD),
 "topics/divorce": ("a key ring with two keys separated on a wooden table, soft window light", AMORIA_COLD),
 "topics/breakup": ("a tub of ice cream, tissues and a sad film on a laptop on a sofa at night", AMORIA_COLD),
}
AMORIA2_STYLE = "editorial lifestyle photography, soft natural window light, warm milky and powder pink palette with deep wine burgundy accents, fine film grain, shallow depth of field, elegant and intimate, no text, no watermark, no logos"
AMORIA2 = {
 "v2/hero-couple": ("young woman with curly dark hair in a cream knit sweater and young man with tousled dark hair in a burgundy sweater, foreheads touching, eyes closed, tender moment, waist-up, plain powder pink background", 1024, 1152),
 "v2/alina": ("portrait of a young woman with curly dark hair, cream knit sweater, gentle smile, head and shoulders, plain powder pink background", 512, 560),
 "v2/timur": ("portrait of a young man with tousled dark hair, burgundy sweater, calm warm look, head and shoulders, plain powder pink background", 512, 560),
 "v2/flower": ("single translucent pale pink lily flower, delicate glowing petals, isolated on a warm milky background, botanical still life", 896, 896),
 "v2/zodiac": ("hands of a couple holding a small vintage brass astrolabe, close-up, still life on cream linen", 896, 832),
 "v2/names": ("two dried roses tied together with a thin burgundy silk ribbon on cream linen, still life, top view, no letters, no writing", 896, 832),
 "v2/love": ("a couple's hands touching over a breakfast table with coffee cups and a handwritten note, close-up", 896, 832),
 "v2/values": ("stack of old books, reading glasses and two cups of tea on a windowsill, warm still life", 896, 832),
 "v2/money": ("a ceramic piggy bank and a small jar of coins next to a bouquet of dried flowers, still life", 896, 832),
 "v2/home": ("cozy kitchen, two people's hands washing and drying dishes together, close-up, soft steam", 896, 832),
 "v2/closeness": ("close-up of two hands with intertwined fingers resting on a soft cream knit blanket, warm morning light, tender", 896, 832),
 "v2/goals": ("couple seen from behind sitting on a hill looking at a misty sunrise valley, holding hands", 896, 832),
 "v2/intimacy": ("silhouettes of a couple in soft backlight behind a sheer cream curtain, fully clothed, sensual but tasteful, burgundy shadows", 896, 832),
 "v2/secret": ("two smartphones lying side by side on cream linen sheets with a single red rose petal between them, top view", 896, 832),
 "v2/game": ("an old wooden board game with two pawns shaped like a man and a woman on burgundy velvet, still life", 896, 832),
 "v2/report": ("an elegant printed booklet with a burgundy cover and a pen on cream linen next to two coffee cups, still life", 896, 832),
}
def jobs(site):
    if site == "amoria":
        for k, (d, w, h) in AMORIA2.items(): yield k, d + ", " + AMORIA2_STYLE, w, h
        for k, (d, s) in AMORIA.items(): yield k, d + ", " + s, 1280 if k.startswith("hero") else 896, 832
        return
    if site == "spend-it-all":
        for slug, (cat, d) in SPEND.items(): yield f"items/{slug}", SPEND_STYLE.format(bg=SPEND_BG[cat]) + ", " + d, 768, 768
        for k, p in SPEND_EXTRA.items(): yield f"{k}", p, 1280, 896
    elif site == "normal-office":
        for k, d in OFFICE.items(): yield k, d + ", " + OFFICE_STYLE, 1280 if k in ("hero", "queue", "archive") else 896, 896
    elif site == "corporate-bs":
        for k, d in CORP.items(): yield k, d + ", " + CORP_STYLE, 1280 if k == "hero" else 960, 800
