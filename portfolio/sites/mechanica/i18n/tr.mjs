// Turkish. Machine translation checked by rules; made by tools/mechanica/translate.mjs.
export default {
 "diff": {
  "short": "Diferansiyel",
  "lines": [
   "Sol tekerlek",
   "Sağ tekerlek"
  ],
  "turn": "Şaft açısı",
  "name": "Diferansiyel",
  "title": "Diferansiyel nasıl çalışır: etkileşimli 3D model",
  "description": "Aksı bir virajdan geçirin, bir tekerleği buza koyun ve diferansiyeli kilitleyin. Her bir tekerleğin hız, tork ve çekiş gücündeki değişimi izleyin.",
  "lead": "Virajda dış tekerlek iç tekerlekten daha fazla yol kateder. Diferansiyel, tekerleklerin farklı hızlarda dönmesine izin verirken her ikisini de tahrik eder.",
  "strokes": [
   [
    "Açık",
    "Tekerlekler farklı hızlarda dönebilir ancak her ikisine de her zaman aynı tork iletilir."
   ],
   [
    "Kilitli",
    "Her iki tekerlek tek bir parça gibi döner. Tutunma sağlayan tekerlek torkun neredeyse tamamını alabilir."
   ]
  ],
  "groups": [
   [
    "Son dişli",
    [
     "pinion",
     "crown"
    ]
   ],
   [
    "Diferansiyel",
    [
     "cage",
     "spiders",
     "sides"
    ]
   ],
   [
    "Aks",
    [
     "shafts",
     "wheels",
     "housing"
    ]
   ]
  ],
  "zc": "Dişler",
  "spin": "Devir",
  "leftW": "Sol tekerlek",
  "rightW": "Sağ tekerlek",
  "final": "Son dişli oranı",
  "track": "Tekerlekler arası mesafe",
  "k": {
   "turn": "Dönüş yarıçapı",
   "left": "Tutunma, sol tekerlek",
   "right": "Tutunma, sağ tekerlek",
   "torque": "Mildeki tork",
   "speed": "Araç hızı",
   "lock": "Diferansiyel"
  },
  "r": {
   "pull": "Aks çekişi, N",
   "tr": "Tork, sağ tekerlek, N·m",
   "tl": "Tork, sol tekerlek, N·m",
   "nl": "Sol tekerlek, dev/dak",
   "nr": "Sağ tekerlek, dev/dak",
   "cage": "Diferansiyel gövdesi, dev/dak",
   "spider": "Planet dişliler, dev/dak",
   "hill": "1.600 kg aracın çıkabileceği eğim, %",
   "used": "Yola iletilen tork, %",
   "scrub": "Tekerlekler arası kilitlenme, N·m"
  },
  "shareH": "Gücü hangi tekerlek alır",
  "energy": {
   "left": "Sola",
   "right": "Sağa"
  },
  "u": {
   "m": "m",
   "nm": "N·m",
   "kmh": "km/sa",
   "rpm": "dev/dak",
   "turns": "devir",
   "straight": "düz"
  },
  "warn": {
   "spin": "Bir tekerlek boşa dönüyor. Diğeri dönen tekerlekten daha fazla tork alamadığı için araç neredeyse hiç ilerlemiyor.",
   "both": "Her iki tekerlek de dönüyor: yolun taşıyabileceğinden daha fazla tork var.",
   "wind": "Virajda kilitlenme: tekerlekler farklı hızlarda dönemez, bu yüzden lastikler kayar ve aks burulur."
  },
  "strokesH": "Açık ve kilitli",
  "parts": {
   "pinion": [
    "Pinyon dişli",
    "Kardan milinin dönüşünü aksa iletir ve 90° döndürür.",
    "Arıza yaparsa: aşınmış pinyon yük altında uğultu yapar, ardından dişlerini kaybeder."
   ],
   "crown": [
    "Çember dişli",
    "Pinyondan yaklaşık dört kat daha fazla dişi vardır, bu nedenle daha yavaş döner ve daha fazla tork üretir.",
    "Arıza yaparsa: aks her dönüşte bir kez vurur ve çekiş kaybolur."
   ],
   "cage": [
    "Diferansiyel gövdesi",
    "Çember dişliye cıvatalanmıştır ve küçük dişlileri beraberinde döndürür.",
    "Arıza yaparsa: dişliler hizalamasını kaybeder ve kırılır."
   ],
   "spiders": [
    "Diferansiyel dişlileri",
    "Düz yolda pimleri üzerinde dönmezler. Virajda yuvarlanarak bir tekerleği yavaşlatır, diğerini hızlandırırlar.",
    "Arıza yaparlarsa: Yeterli yağ olmadan uzun süre patinaj çekilmesi durumunda pime sıkışırlar."
   ],
   "sides": [
    "Aks dişlileri",
    "Her bir tekerlek için bir tane. Her ikisi de aynı küçük dişlilerle temas eder, böylece her ikisi de aynı torku alır.",
    "Biri arızalanırsa: Hiçbir tekerlek tahrik edilmez."
   ],
   "shafts": [
    "Aks milleri",
    "Torku aks dişlilerinden tekerleklere iletir.",
    "Biri kırılırsa: Açık diferansiyel her iki tekerleğin de tahrikini durdurur."
   ],
   "wheels": [
    "Tekerlekler",
    "Beyaz noktalar her bir tekerleğin ne kadar döndüğünü gösterir.",
    "Lastik boyutları farklıysa: Küçük dişliler sürekli döner ve aşınır."
   ],
   "housing": [
    "Aks gövdesi",
    "Dişlileri yerinde tutar, yağı içeride hapseder ve aracın ağırlığını taşır.",
    "Arıza yaparsa: Yağ keçelerden sızar ve dişliler yağsız çalışır."
   ]
  },
  "tries": [
   [
    "Keskin bir viraja girin",
    "Yarıçapı 5 m olarak ayarlayın. Dış tekerlek iç tekerlekten %35 daha hızlı döner ve tork eşit kalır."
   ],
   [
    "Tekerleği buz üzerine koyun",
    "Sol tekerleğin tutuşunu 0,05'e düşürün. Sağ tekerlek kuru yolda duruyor ancak çekiş 400 N'a düşüyor."
   ],
   [
    "Kilitle",
    "Düz yolda yine aynı buz, ancak kilitli. Kuru tekerlek torku alır ve çekiş tekrar 1.804 N'a çıkar."
   ],
   [
    "Virajda kilitle",
    "Şimdi kilitleme zararlıdır: lastiklerin kayması gerekir ve tekerlekler birbirine karşı çalışır."
   ]
  ],
  "modelText": [
   "Devirler kesindir: diş sayıları, dönüş yarıçapı ve tekerlekler arasındaki 1,5 m mesafeden hesaplanır. Dişler gerçek konik dişlidir.",
   "Tork basitleştirilmiştir. Açık bir diferansiyel torku eşit böler ve tutuşu az olan tekerlek sınırı belirler. Her tekerlek 4.000 N taşır ve yarıçapı 0,31 m'dir.",
   "Dönen bir tekerleğin ne kadar hızlı hızlandığı sadece gösterim amaçlıdır. Dişlilerdeki sürtünme, lastik kayması ve virajdaki ağırlık aktarımı ihmal edilmiştir. Virajda kilitlendiğinde, burulma zayıf lastiğin tutuşuna göre tahmin edilir.",
   "Gerçek sınırlı kaymalı diferansiyeller bu iki durum arasında çalışır."
  ]
 },
 "brake": {
  "short": "Fren",
  "step": "Adım",
  "lines": [
   "Hız",
   "Disk sıcaklığı"
  ],
  "turn": "Durma anı",
  "name": "Disk fren",
  "title": "Disk fren nasıl çalışır: etkileşimli 3D model",
  "description": "Aracı herhangi bir hızda durdurun ve enerjinin nereye gittiğini görün. Basıncı, disk ve piston boyutunu değiştirin, duruşu tekrarlayın ve fren şişmesini izleyin.",
  "lead": "Fren, hareketi ısıya dönüştürür. Pedala basarsınız ve disk birkaç saniyede motorun araca verdiği tüm enerjiyi alır.",
  "strokes": [
   [
    "İlk üçte bir",
    "Enerjinin yarısından fazlası burada gider, çünkü enerji hızın karesiyle artar."
   ],
   [
    "İkinci üçte bir",
    "Araç yavaşladığı için disk daha az ısınır."
   ],
   [
    "Son üçte birlik kısım",
    "Enerjinin sadece yaklaşık onda biri kalır."
   ]
  ],
  "groups": [
   [
    "Tekerlek ile birlikte döner",
    [
     "disc",
     "hub"
    ]
   ],
   [
    "Sıkıştırır",
    [
     "pads",
     "piston",
     "line"
    ]
   ],
   [
    "Tutuyor",
    [
     "caliper",
     "bracket"
    ]
   ]
  ],
  "temp": "Yüzey sıcaklığı",
  "thick": "Kalınlık",
  "muN": "En düşük sürtünme",
  "clampN": "Sıkma kuvveti",
  "press": "Basınç",
  "mass": "Bu tekerleğe binen yük",
  "k": {
   "speed": "Hız",
   "bar": "Fren basıncı",
   "disc": "Disk çapı",
   "bore": "Piston çapı",
   "stops": "Ardışık duruş"
  },
  "r": {
   "dist": "Durma mesafesi, m",
   "peak": "En sıcak yüzey, °C",
   "time": "Zaman, s",
   "decel": "Ortalama ivmelenme, g",
   "clamp": "Sıkma kuvveti, kN",
   "torque": "Fren torku, N·m",
   "power": "Başlangıç gücü, kW",
   "heat": "Tek duruşta açığa çıkan ısı, kJ",
   "bulk": "Duruş sonrası disk sıcaklığı, °C",
   "mu": "En düşük balata sürtünmesi"
  },
  "shareH": "Enerji boşalırken",
  "energy": {
   "first": "İlk üçte bir",
   "second": "İkinci üçte bir",
   "third": "Son üçte bir"
  },
  "u": {
   "kmh": "km/sa",
   "bar": "bar",
   "mm": "mm",
   "s": "s",
   "kn": "kN",
   "kg": "kg"
  },
  "warn": {
   "never": "Araç 90 saniye içinde durmuyor.",
   "fade": "Fading: Balatalar çok ısındığında tutuş azalır. Pedal aynı şekilde basılmasına rağmen durma mesafesi uzar.",
   "slip": "Lastik sınırda. Daha fazla basınç durma mesafesini kısaltmaz; burada ABS devreye girerdi."
  },
  "strokesH": "Üç aşamalı tek bir frenleme",
  "parts": {
   "disc": [
    "Fren diski",
    "Tekerlekle birlikte döner ve ısıyı alır. İki yarım arasındaki kanallar içinden hava geçirir.",
    "Arıza durumunda: Aşırı ısınan disk yamulur ve pedalda titreme oluşur."
   ],
   "pads": [
    "Fren balataları",
    "İki blok diski her iki taraftan sıkıştırır. Sürtünmeleri fren torkunu oluşturur.",
    "Aşınırsa: Metal metale sürter ve diski çizer."
   ],
   "piston": [
    "Piston",
    "Sıvı pistonu dışarı iter ve piston iç balatayı diske bastırır.",
    "Sıkışırsa: Balata sürekli sürtünür ve disk aşırı ısınır."
   ],
   "caliper": [
    "Yüzer kaliper",
    "Piston bir yöne doğru ittiğinde, kaliper diğer yöne kayarak dış balatayı çeker.",
    "Eğer sıkışırsa: sadece tek bir balata çalışır ve hızlıca aşınır."
   ],
   "bracket": [
    "Kelepçe ve pimler",
    "Kaliperi aksa sabitler ve iki pim üzerinde kaymasını sağlar.",
    "Eğer pimler paslanırsa: kaliper disk üzerinde kendini merkezleyemez."
   ],
   "line": [
    "Fren hortumu",
    "Pedaldan gelen basıncı iletir. Sıvı neredeyse hiç sıkışmadığı için kuvvet anında iletilir.",
    "Eğer içeri hava veya buhar girerse: pedal çöker ve fren tutmaz."
   ],
   "hub": [
    "Poyra",
    "Diski, tekerleği ve rulmanı birleştirir.",
    "Eğer rulman aşınırsa: tekerlek uğultu yapar ve disk yalpalama yapar."
   ]
  },
  "tries": [
   [
    "Hızı iki katına çıkarın",
    "100 km/s yerine 200 km/s hızla fren yapın. Durma mesafesi yaklaşık dört kat daha uzundur: 64 m yerine 268 m."
   ],
   [
    "Frenleri aşırı ısıtın",
    "Üst üste on frenleme. Disk 550 °C'yi geçer ve son durma mesafesi ilkine göre neredeyse %50 daha uzundur."
   ],
   [
    "Daha sert basın",
    "120 bar basınçta lastik sınırına ulaşır. Mesafe 41 m'dir ve 100 bar basınçta da mesafe aynıdır."
   ],
   [
    "Daha büyük bir disk takın",
    "360 mm disk ile aynı on duruş. Daha fazla kütleye ve daha uzun bir kola sahiptir: 95 m yerine 54 m."
   ]
  ],
  "modelText": [
   "Sıkıştırma kuvveti tamdır: basınç çarpı piston alanı. Dış balata aynı kuvvetle sıkıştırılır.",
   "Duruş küçük adımlarla hesaplanır: hız, mesafe ve diske aktarılan ısı. Bir tekerlek 400 kg taşır, lastik tutunması 0,95'tir ve tüm ısı diske geçer.",
   "Balata sürtünmesi 350 °C'ye kadar 0,40'tır ve 650 °C'de yarıya düşer. Bu belirli bir ürün değil, tipik bir grafiktir. Gerçek balatalar büyük farklılıklar gösterir.",
   "Disk gri dökme demirdir. Yüzey sıcaklığı, kalın bir gövdedeki ısı akışı formülü kullanılarak hesaplanır, bu nedenle bir tahmindir. Sıcak noktalar, hava hızı ve ağırlık transferi hesaba katılmamıştır."
  ]
 },
 "pump": {
  "short": "Pompa",
  "lines": [
   "Debi",
   "Ortalama"
  ],
  "turn": "Tahrik dişlisi açısı",
  "name": "Dişli pompa",
  "title": "Dişli pompa nasıl çalışır: etkileşimli 3D model",
  "description": "Yağın dişliler etrafındaki yolunu izleyin ve neden geri akmadığını görün. Basıncı, hızı, boşluğu ve yağ viskozitesini değiştirerek debiyi ve verimliliği okuyun.",
  "lead": "İki dişli yağı dış kısımda taşır ve birleştikleri noktada geri dönüş yolunu kapatır. Bu tür pompalar motorlarda, ekskavatörlerde ve preslerde yağ beslemesi yapar.",
  "strokes": [
   [
    "Dışarı itildi",
    "Bir diş boşluğa girer ve yağı çıkışa doğru iter."
   ],
   [
    "Doldu",
    "Dişler birbirinden ayrılır, boşluk büyür ve yağ girişten içeri akar."
   ],
   [
    "Yukarı taşındı",
    "Duvar boşluğu kapatır. Yağ dişli ile birlikte hareket eder."
   ],
   [
    "Çıkışa getirildi",
    "Boşluk çıkışa ulaşır ve yüksek basınçla karşılaşır."
   ]
  ],
  "groups": [
   [
    "Dişliler",
    [
     "drive",
     "driven"
    ]
   ],
   [
    "Gövde",
    [
     "body",
     "cover",
     "ports"
    ]
   ],
   [
    "Destek",
    [
     "bushes",
     "seal"
    ]
   ]
  ],
  "zc": "Dişler",
  "dia": "Dış çap",
  "load": "Dişli üzerindeki yük",
  "module": "Diş modülü",
  "k": {
   "bar": "Basınç",
   "rpm": "Devir",
   "gap": "Diş ucu boşluğu",
   "oil": "Yağ viskozitesi",
   "z": "Dişler",
   "width": "Diş genişliği"
  },
  "r": {
   "real": "Debi, l/dk",
   "eff": "Verim, %",
   "V": "Hacim, devir başına cm³",
   "leak": "Geri kaçak, l/dk",
   "ev": "Volumetrik verim, %",
   "torque": "Mil torku, N·m",
   "pin": "Giriş gücü, kW",
   "out": "Hidrolik güç, kW",
   "ripple": "Debi dalgalanması, %",
   "speed": "Diş ucu hızı, m/s",
   "force": "Diş üzerindeki yan yük, kN"
  },
  "shareH": "Gücün gittiği yer",
  "energy": {
   "oil": "Yağın içine",
   "leak": "Sızıntı",
   "drag": "Sürtünme"
  },
  "u": {
   "bar": "bar",
   "rpm": "dev/dak",
   "um": "µm",
   "mpas": "mPa·s",
   "mm": "mm",
   "kn": "kN",
   "lmin": "l/dak"
  },
  "warn": {
   "dry": "Hiçbir şey çıkmıyor: tüm yağ boşluklardan geri sızıyor.",
   "fill": "Çok hızlı: boşluklar zamanında dolamayabilir ve pompa kavitasyona başlar.",
   "worn": "Yağın üçte biri veya daha fazlası geri sızıyor. Aşınmış bir pompa böyle davranır."
  },
  "strokesH": "Bir boşluğun yolu",
  "parts": {
   "drive": [
    "Tahrik dişlisi",
    "Motor onu döndürür, o da ikinci dişliyi döndürür.",
    "Arıza durumunda: kir nedeniyle çizilen dişler yağın geri kaçmasına neden olur."
   ],
   "driven": [
    "Tahrik edilen dişli",
    "Ters yönde döner ve yağın kendi yarısını taşır.",
    "Sıkışma durumunda: mil kırılır veya tahrik durur."
   ],
   "body": [
    "Gövde",
    "Duvar dişlere neredeyse değer ve yağı boşluklarda hapseder.",
    "Aşınma durumunda: basınç dişlileri girişe doğru iter ve duvarı kazırlar."
   ],
   "cover": [
    "Kapak",
    "Dişlilerin uçlarını kapatır. Buradaki boşluk, uçlardaki kadar önemlidir.",
    "Eğilme durumunda: yağ dişli yüzeylerinden sızar."
   ],
   "bushes": [
    "Rulmanlar",
    "Yan yükü karşılar, çünkü basınç her iki dişliyi de girişe doğru iter.",
    "Aşınma durumunda: dişliler merkezden kayar ve gövdeye zarar verir."
   ],
   "seal": [
    "Mil keçesi",
    "Milin kapaktan çıktığı yerde yağı içeride tutar.",
    "Arıza durumunda: pompa damlatır veya hava çeker."
   ],
   "ports": [
    "Giriş ve çıkış",
    "Mavi tanktan gelen yağdır, turuncu basınç altındaki yağdır.",
    "Giriş çok dar olursa: pompa uğultu yapar ve metalde aşınmalar oluşur."
   ]
  },
  "tries": [
   [
    "Pompayı aşındırın",
    "Uç boşluğunu 25'ten 80 µm'ye çıkarın. Sızıntı boşluğun küpüyle artar: 33 kat."
   ],
   [
    "Yağı ısıtın",
    "Sıcak yağ incedir. 10 mPa·s ve 50 µm ile pompa debisinin neredeyse üçte birini kaybeder."
   ],
   [
    "Daha az diş kullanın",
    "On iki yerine dokuz diş: debi daha fazla dalgalanır, %18 yerine %23."
   ],
   [
    "Yavaş döndürün",
    "200 dev/dak ve 60 µm boşlukta her şey geri sızar ve çıkışta hiçbir şey kalmaz."
   ]
  ],
  "modelText": [
   "Geometri ve deplasman gerçek involüt dişler için tamdır: modül 3 mm, basınç açısı 20°. Dalgalanma, dişlerin hareket eden temas noktasından kaynaklanır.",
   "Sızıntı, diş uçlarındaki ve dişli yüzeylerindeki dar bir yarıktan geçen laminer akıştır. Boşluğun küpüyle artar ve viskoziteyle azalır.",
   "Sürtünme; boşluklardaki yağ kayması ile basınç torkunun %3,5'ini kapsar. Gerçek pompalarda rulman ve keçelerden dolayı kayıp daha fazladır.",
   "Sarı boşluk sadece takip edebilmeniz için işaretlenmiştir. 9 m/s hız sınırı pratik bir kuraldır."
  ]
 },
 "motor": {
  "short": "Elektrik motoru",
  "best": "{n} rpm'de maksimum {v}",
  "lines": [
   "Faz A",
   "Faz B",
   "Faz C"
  ],
  "turn": "Rotor açısı",
  "name": "Elektrik motoru",
  "title": "Fırçasız elektrik motoru nasıl çalışır: İnteraktif 3D model",
  "description": "Akımın sargılar etrafında dönerek mıknatısları nasıl çektiğini izleyin. Voltajı, akımı, sarım sayısını ve kutupları değiştirerek torku, hızı ve ısıyı gözlemleyin.",
  "lead": "Üç grup sargı sırayla devreye girer ve mıknatıslar onları takip eder. Bu tür motorlar elektrikli otomobillerde, scooterlarda, dronlarda ve el aletlerinde kullanılır.",
  "strokes": [
   [
    "A fazı önde",
    "A sargılarından en güçlü akım geçer ve en sert çekişi sağlar."
   ],
   [
    "B fazı önde",
    "Akım B sargılarına geçti ve alan onunla birlikte döndü."
   ],
   [
    "C fazı önde",
    "C sargıları devreye girer. Sonra tekrar A'nın sırası gelir."
   ]
  ],
  "groups": [
   [
    "Duruyor",
    [
     "stator",
     "coils",
     "housing",
     "cover"
    ]
   ],
   [
    "Dönüyor",
    [
     "magnets",
     "rotor",
     "shaft"
    ]
   ],
   [
    "Aralarında",
    [
     "bearings"
    ]
   ]
  ],
  "polesN": "Mıknatıslar",
  "field": "Hava aralığındaki alan",
  "heat": "Isınma",
  "temp": "Sıcaklık",
  "slots": "Stator dişleri",
  "kt": "Amper başına tork",
  "length": "Nüve uzunluğu",
  "k": {
   "rpm": "Devir",
   "amp": "Akım",
   "volt": "Besleme gerilimi",
   "turns": "Sargı başına tur sayısı",
   "poles": "Mıknatıslar"
  },
  "r": {
   "torque": "Tork, N·m",
   "out": "Güç, kW",
   "eff": "Verim, %",
   "i": "Akım, A",
   "emf": "Zıt EMF, V",
   "room": "Mevcut gerilim, V",
   "free": "Maksimum hız, rpm",
   "copper": "Bakır ısı kaybı, W",
   "iron": "Demir ısı kaybı, W",
   "temp": "Sargı sıcaklığı, °C",
   "freq": "Akım frekansı, Hz"
  },
  "shareH": "Güç nereye gidiyor",
  "energy": {
   "work": "Mil üzerine",
   "copper": "Bakır",
   "iron": "Demir ve rulmanlar"
  },
  "u": {
   "rpm": "rpm",
   "a": "A",
   "v": "V",
   "t": "T",
   "w": "W",
   "nma": "N·m/A",
   "mm": "mm"
  },
  "warn": {
   "hot": "Aşırı ısınma: Bu şekilde uzun süre çalışırsa sargı 155 °C'yi geçer. İzolasyon yanar.",
   "fast": "Tork yok: Bu hızda mıknatıslar besleme ile aynı gerilimi üretir, bu yüzden akım akmaz.",
   "weak": "Bu hızda tam akım için yeterli gerilim yok."
  },
  "strokesH": "Akım devresini tamamlıyor",
  "parts": {
   "stator": [
    "Stator nüvesi",
    "On iki dişli ince çelik saclar. Manyetik alanı rotora iletirler.",
    "Levhalar birbirine değerse: kaçak akımlar çeliği ısıtır."
   ],
   "coils": [
    "Bobinler",
    "Akım her dişi bir mıknatısa dönüştürür. Turuncu ve mavi iki yönü gösterir.",
    "Yalıtım yanarsa: sargılar kısa devre yapar ve motor durur."
   ],
   "magnets": [
    "Mıknatıslar",
    "Kuzey ve güney kutupları birbirini izler. Bobinlerin bazıları çeker, bazıları iter.",
    "Aşırı ısınırsa: mıknatıslar kalıcı olarak güç kaybeder."
   ],
   "rotor": [
    "Rotor nüvesi",
    "Mıknatısları tutar ve manyetik alanı tamamlar. Delikler yapıyı hafifletir.",
    "Bir mıknatıs yerinden çıkarsa: statora sürter."
   ],
   "shaft": [
    "Mil",
    "Torku dışarı iletir. Kama, kasnağın kaymasını engeller.",
    "Eğilirse: dar boşluk bir taraftan kapanır."
   ],
   "bearings": [
    "Rulmanlar",
    "Rotoru dişlerden bir milimetre uzakta, tam ortada tutar.",
    "Aşınırsa: motor uğultu yapar ve ardından rotor statora değer."
   ],
   "housing": [
    "Gövde",
    "Kanatçıkları ısıyı havaya iletir.",
    "Kirle kaplanırsa: motor normal yükte aşırı ısınır."
   ],
   "cover": [
    "Ön kapak",
    "Ön rulmanı tutar ve bobinleri kapatır.",
    "Gevşerse: rotor merkezden kaçar."
   ]
  },
  "tries": [
   [
    "Maksimum hızı bulun",
    "3.500 rpm isteyin. Mıknatıslar beslemeden daha fazla voltaj üretir ve tork kaybolur."
   ],
   [
    "Daha az sarım yapın",
    "On iki yerine altı sarım: motor 5.000 rpm'i geçer ancak amper başına yarı yarıya daha az tork verir."
   ],
   [
    "Aşırı yükleyin",
    "Üç kat akım, üç kat tork ve bakırda yaklaşık dokuz kat daha fazla ısı sağlar."
   ],
   [
    "Voltajı yarıya indirin",
    "24 V'ta motor aynı güçte çeker ancak maksimum hızı yarıya düşer."
   ]
  ],
  "modelText": [
   "Akım, frekans ve bobin sırası; akımı rotorla uyumlu tutan ideal bir sürücü için tamdır.",
   "Tork; boşluktaki alandan (0,85 T), tel uzunluğundan ve sarım faktöründen gelir: 8 mıknatıs için 0,866, 10 ve 14 mıknatıs için 0,933.",
   "Bakır kaybı, sıcak telin direnciyle oluşur. Demir kaybı ve sıcaklık tahminidir: uzun çalışma sonrası watt başına 0,9 °C.",
   "Tork dalgalanması, ısınan mıknatısların zayıflaması ve alanı zayıflatarak maksimum hızın üzerinde çalışma ihmal edilmiştir."
  ]
 },
 "nav": {
  "menu": "Menü",
  "mechs": "Mekanizmalar",
  "practice": "Pratik yap",
  "workshop": "Dişli atölyesi",
  "sheets": "Çalışma kağıtları",
  "experiments": "Deneyler",
  "saved": "Deneylerim",
  "glossary": "Sözlük",
  "method": "Nasıl hesaplıyoruz?",
  "pricing": "Planlar"
 },
 "cat": {
  "title": "3D Mekanizmalar: motor, dişliler, fren, pompa, elektrik motoru",
  "description": "Altı mekanizmanın çalışan 3D modelleri ve tüm parçalarının listesi. Herhangi birini laboratuvarda açın, parçalarına ayırın ve boyutlarını değiştirin.",
  "lead": "Her biri çalışır, sökülebilir ve değiştirilebilir.",
  "find": "Bir mekanizma veya parça bulun",
  "parts": "Tüm parçalar",
  "none": "Sonuç bulunamadı. Başka bir kelime deneyin.",
  "more": "Açıklama"
 },
 "exp": {
  "title": "Mekanizma deneyleri",
  "description": "Hazır deneyler: tekerleği buza koyun, freni aşırı ısıtın, bir pompayı aşındırın veya bir motoru bozun. Her biri laboratuvarda her şey hazır şekilde açılır.",
  "lead": "Tek tıkla her şey kurulur. Sonra istediğiniz değişiklikleri yapın."
 },
 "prac": {
  "title": "Pratik: parçaları biliyor musunuz?",
  "description": "Motor, şanzıman, diferansiyel, fren, pompa ve elektrik motoru parçaları hakkında on hızlı soru. Cevaplar anında kontrol edilir.",
  "lead": "On soru. Bir parçayı resminden veya işlevinden tanıyın.",
  "start": "Başlat",
  "which": "Bu hangi parça?",
  "does": "Bu işi hangi parça yapar?",
  "right": "Doğru",
  "wrong": "Hayır, bu: {x}",
  "next": "Sonraki",
  "of": "{b} sorusundan {a}. soru",
  "score": "{b} içinde {a}",
  "again": "Tekrar dene",
  "best": "En iyi sonuç: {b} içinde {a}",
  "review": "Tekrar bakmaya değer",
  "all": "Tüm mekanizmalar"
 },
 "saved": {
  "title": "Deneylerim",
  "description": "Laboratuvarda kaydettiğiniz deneyler.",
  "lead": "Yalnızca bu tarayıcıda saklanırlar. Başka bir yerde açmak için bağlantıyı kopyalayın.",
  "empty": "Henüz burada bir şey yok. Laboratuvarda bir şeyi değiştirin ve Kaydet düğmesine basın.",
  "open": "Aç",
  "copy": "Bağlantıyı kopyala"
 },
 "gl": {
  "title": "Mekanizma sözlüğü",
  "description": "Modellerde kullanılan kelimelerin kısa açıklamaları: tork, dişli oranı, modül, sıkıştırma oranı, fren şişmesi, silindir hacmi ve diğerleri.",
  "lead": "Her kelime bir veya iki cümledir.",
  "terms": [
   [
    "Diş boşluğu",
    "Birbirine geçen dişler arasındaki küçük boşluk. Bu boşluk olmazsa dişliler ısındığında sıkışır."
   ],
   [
    "Fren şişmesi",
    "Balatalar çok ısındığında frenleme kuvvetinin azalması."
   ],
   [
    "Kavitasyon",
    "Sıvı basıncının çok düştüğü yerlerde oluşan kabarcıklar. Bu kabarcıklar patladığında metalde aşınmaya yol açar."
   ],
   [
    "Sıkıştırma oranı",
    "Piston üzerindeki hacmin en alt noktadan en üst noktaya kadar kaç kat küçüldüğüdür."
   ],
   [
    "Temas oranı",
    "Ortalama olarak aynı anda çalışan diş çifti sayısıdır. Birin üzerinde kalmalıdır, aksi takdirde iletim sarsıntılı olur."
   ],
   [
    "Hacim",
    "Bir pompanın veya motorun tam bir çevrimde hareket ettirdiği hacimdir."
   ],
   [
    "Verim",
    "Verilen enerjinin faydalı iş olarak çıkan kısmıdır."
   ],
   [
    "Sürtünme katsayısı",
    "Sürtünmenin, iki yüzeyi birbirine bastıran kuvvete oranıdır."
   ],
   [
    "Dişli oranı",
    "Çıkışın bir turu için girişin kaç kez döndüğüdür."
   ],
   [
    "Evolvent",
    "Bir dişlinin diş eğrisidir. Bu formdaki dişlere sahip dişliler, miller biraz uzak olsa bile düzgün döner."
   ],
   [
    "Modül",
    "Diş büyüklüğüdür: bölünen çapın diş sayısına bölünmesiyle bulunur. Dişliler ancak modülleri aynıysa birbirine geçer."
   ],
   [
    "Delik çap",
    "İki dişlinin kaymadan birbirinin üzerinde döndüğü hayali çember."
   ],
   [
    "Güç",
    "Saniye başına yapılan iş. Dönme hareketinde tork çarpı hızdır."
   ],
   [
    "Basınç açısı",
    "Bir dişin diğerine bastırdığı açıdır. Genellikle 20 derecedir."
   ],
   [
    "Strok",
    "Pistonun bir uçtan diğer uca izlediği yol."
   ],
   [
    "Tork",
    "Dönme kuvveti: kuvvetin kaldıraç uzunluğu ile çarpımıdır."
   ],
   [
    "Diş dibi kesilmesi",
    "Az dişli dişlilerde diş dibinin incelmesidir. Kesici takım bunu oluşturur."
   ],
   [
    "Viskozite",
    "Bir sıvının ne kadar yoğun olduğudur. Sıcak yağ, soğuk yağdan daha akışkandır."
   ]
  ]
 },
 "meth": {
  "title": "Mechanica nasıl hesaplar",
  "description": "Her mekanizma için modellerimizde neyin kesin, neyin basitleştirilmiş ve neyin ihmal edildiği.",
  "lead": "Her sayı üç etiketten birini taşır. Aşağıda bunların ne anlama geldiği yazılıdır."
 },
 "ws": {
  "title": "Dişli oluşturucu: STL, DXF ve SVG dosyaları",
  "description": "Bir dişli çifti, bir çember dişli veya bir planet seti tasarlayın, birbirine geçişlerini izleyin ve 3D baskı, lazer kesim veya CAD için dosyaları indirin.",
  "h1": "Dişli atölyesi",
  "lead": "Boyutları ayarlayın, dişlilerin geçişini izleyin ve 3D yazıcı, lazer veya CAD için dosyaları alın.",
  "kinds": [
   "İki dişli",
   "Çember içinde dişli",
   "Planet seti"
  ],
  "k": {
   "m": "Modül, mm",
   "z1": "Diş sayısı, birinci dişli",
   "z2": "Diş sayısı, ikinci dişli",
   "zs": "Diş sayısı, güneş dişli",
   "zp": "Diş sayısı, planet dişli",
   "zr": "Diş sayısı, çember dişli",
   "n": "Planet sayısı",
   "angle": "Basınç açısı",
   "width": "Kalınlık, mm",
   "shape": "Mil deliği",
   "hole": "Delik boyutu, mm",
   "play": "Baskı için diş boşluğu, mm"
  },
  "shapes": [
   "Yuvarlak",
   "D-şekilli",
   "Altıgen"
  ],
  "r": {
   "ratio": "Dişli oranı",
   "a": "Miller arası mesafe, mm",
   "d1": "Dış çap, birinci, mm",
   "d2": "Dış çap, ikinci, mm",
   "rim": "Çember dış çapı, mm",
   "contact": "Temas eden diş sayısı",
   "zr": "Çemberdeki diş sayısı"
  },
  "bad": {
   "hole": "Delik çok büyük: dişlere ulaşıyor.",
   "clash": "Çemberin, içindeki dişliden en az on diş daha fazla olması gerekir.",
   "fit": "Bu set monte edilemez: güneş ve çember dişlerinin toplamı planet sayısına tam bölünmelidir.",
   "touch": "Planet dişliler birbirine değiyor. Sayıyı azaltın veya güneş dişliyi büyütün.",
   "thin": "Az diş: diş dibi gerçek bir kesici gibi inceltilmiştir. Dişli çalışır ancak daha zayıftır.",
   "point": "Dişler sivri uçlu olacaktı, bu yüzden biraz daha kısa yapıldılar."
  },
  "files": "Dosyalar",
  "svgT": "Çizim ve lazer için kontur",
  "dxfT": "CAD ve lazer için kontur",
  "stlT": "3D baskı için katı model",
  "run": "Döndür",
  "stop": "Durdur",
  "link": "Bağlantıyı kopyala",
  "names": [
   "gear-1",
   "gear-2",
   "ring",
   "sun",
   "planet"
  ],
  "notes": [
   [
    "Yazdırma",
    "0,1–0,2 mm diş boşluğu bırakın. Dişliler sıkışırsa biraz daha artırın."
   ],
   [
    "Tam şekil",
    "Dişler, düz bir kesicinin bıraktığı diş dibi ile gerçek involüt formundadır. Birimler milimetredir."
   ],
   [
    "Mukavemet",
    "Bu araç, bir dişlinin yükünüzü taşıyıp taşımayacağını kontrol etmez."
   ]
  ]
 },
 "sh": {
  "title": "Cevapları içeren makine fiziği çalışma kağıtları",
  "description": "Motorlar, dişliler, frenler, pompalar ve elektrik motorları üzerine yazdırılabilir çalışma kağıtları oluşturun. Her öğrenciye farklı sayılar verilir ve cevaplar hazırdır.",
  "h1": "Çalışma Kağıtları",
  "lead": "Sorular aynıdır, her öğrenci için sayılar farklıdır. Cevaplar ayrı bir sayfada gelir.",
  "topics": "Konular",
  "count": "Sorular",
  "variants": "Varyantlar",
  "make": "Farklı sayılar",
  "print": "Yazdır veya PDF olarak kaydet",
  "answers": "Cevaplar",
  "variant": "Varyant {n}",
  "name": "İsim",
  "cls": "Sınıf",
  "key": "Cevaplı",
  "link": "Bağlantıyı kopyala",
  "pick": "En az bir konu seçin.",
  "q": {
   "swept": [
    "Silindirin çapı {b} mm ve stroku {s} mm'dir. Pistonun taradığı hacim nedir?",
    "cm³"
   ],
   "ratio": [
    "Piston {v} cm³ tarar ve üst ölü noktada üzerinde {c} cm³ kalır. Sıkıştırma oranını bulun.",
    ""
   ],
   "piston": [
    "Strok {s} mm ve mil {n} devir/dakika hızla dönmektedir. Pistonun ortalama hızını bulun.",
    "m/s"
   ],
   "sun": [
    "Bir planet dişli mekanizmasında güneş dişlide {s} diş, çember dişlide {r} diş vardır. Çember sabit tutulup güneş dişli döndürülürse, taşıyıcı kaç kat daha yavaş döner?",
    ""
   ],
   "planet": [
    "Güneş dişlide {s} diş, çember dişlide {r} diş vardır. Her bir planet dişli kaç dişe sahiptir?",
    ""
   ],
   "outer": [
    "Bir araç {r} m yarıçaplı bir kavisle dönmektedir. Tekerlekler arası mesafe 1,5 m'dir ve ortalama {n} devir/dakika hızla dönmektedirler. Dış tekerlek ne kadar hızlı döner?",
    "devir/dakika"
   ],
   "clamp": [
    "Fren basıncı {p} bar ve piston çapı {d} mm'dir. Balatayı hangi kuvvetle sıkıştırır?",
    "kN"
   ],
   "heat": [
    "{m} kg kütleli bir araç {v} km/sa hızla seyretmektedir. Araç durduğunda frenler ne kadar ısı emer?",
    "kJ"
   ],
   "stop": [
    "{v} km/sa hızla giden bir araç {a} m/s² ivme ile yavaşlamaktadır. Durma mesafesini bulun.",
    "m"
   ],
   "flow": [
    "Bir pompa {n} devir/dakika hızda tur başına {v} cm³ sıvı taşımaktadır. Hacimsel verimi %{e}'dir. Debiyi bulun.",
    "l/dak"
   ],
   "hydro": [
    "Bir pompa {p} bar basınç altında {q} l/dak debi vermektedir. Akış gücünü bulun.",
    "kW"
   ],
   "hertz": [
    "Bir motor {m} mıknatısa sahiptir ve {n} devir/dakika hızla dönmektedir. Akım frekansını bulun.",
    "Hz"
   ],
   "shaft": [
    "Bir motor {n} devir/dakika hızda {t} N·m tork vermektedir. Gücünü bulun.",
    "kW"
   ]
  }
 },
 "pr": {
  "refunds": "Satın alma ve iade",
  "seller": "Satıcı",
  "title": "Planlar",
  "description": "Laboratuvar ücretsizdir. Ücretli plan; 3D baskı ve CAD için dişli dosyaları, tüm sınıf için çalışma kağıtları, modellerin büyük resimlerini ve videolarını içerir.",
  "lead": "Laboratuvar, uygulama ve sözlük herkes için ücretsizdir ve ücretsiz kalmaya devam edecektir.",
  "free": "Ücretsiz",
  "pro": "Atölye",
  "now": "Ödemeler henüz açılmadı. O zamana kadar aşağıdaki tüm araçlar ücretsizdir.",
  "rows": [
   [
    "Tüm mekanizmalar ve deneyler",
    1,
    1
   ],
   [
    "Dişli tasarımı ve SVG taslağı",
    1,
    1
   ],
   [
    "STL ve DXF dosyaları",
    0,
    1
   ],
   [
    "Çalışma kağıtları, tek varyant",
    1,
    1
   ],
   [
    "Çalışma kağıtları, cevap anahtarlı 30 varyanta kadar",
    0,
    1
   ],
   [
    "1600 px'e kadar resimler",
    1,
    1
   ],
   [
    "Arka plansız 4K resimler ve video",
    0,
    1
   ],
   [
    "Resimlerin ve dosyaların ücretli işlerde kullanımı",
    0,
    1
   ]
  ],
  "plans": {
   "month": "Bir ay",
   "year": "Bir yıl",
   "school": "Okul, bir yıl"
  },
  "planT": {
   "month": "bir kişi",
   "year": "bir kişi",
   "school": "bir okulun tüm öğretmenleri"
  },
  "ways": {
   "card": "Kart, PayPal, Apple Pay",
   "kz": "Kazakistan kartı",
   "crypto": "Kripto para"
  },
  "pay": "Nasıl ödenir?",
  "have": "Anahtarım var",
  "keyL": "Erişim anahtarı",
  "use": "Anahtarı kullan",
  "bad": "Bu anahtar çalışmıyor. Tamamını kopyaladığınızdan emin olun.",
  "ok": "Atölye {d} tarihine kadar açıktır.",
  "wait": "Ödemenin onaylanması bekleniyor. Bu sayfa otomatik olarak güncellenecektir.",
  "save": "Bu anahtarı kaydedin. Diğer cihazlarınızdaki araçları açmanızı sağlar.",
  "once": "Tek ödeme, otomatik yenileme yok.",
  "back": "Eğer araç işinize yaramazsa, 14 gün içinde bize yazın, paranızı iade edelim.",
  "need": "Bunun için Atölye planı gereklidir.",
  "yes": "evet",
  "no": "hayır"
 },
 "media": {
  "pic": "Resim",
  "pic4": "4K Resim",
  "vid": "Video",
  "rec": "Kaydediliyor…",
  "no3d": "Önce 3D'yi başlatın",
  "noVid": "Bu tarayıcı video kaydedemiyor"
 },
 "site": {
  "tagline": "Makineyi şeffaf gör",
  "skip": "İçeriğe atla",
  "home": "Laboratuvar",
  "lang": "Dil",
  "foot": "Gerçek mekanizmaların çalışan modelleri. Bir ölçüyü değiştirin ve makinenin buna nasıl tepki verdiğini görün.",
  "pages": {
   "about": "Hakkında",
   "privacy": "Gizlilik",
   "terms": "Koşullar",
   "contact": "İletişim"
  }
 },
 "home": {
  "title": "Mechanica: İçini görebileceğiniz ve değiştirebileceğiniz çalışan bir motor",
  "description": "Çalışan bir motorun içini 3D olarak görün. Parçaları gizleyin ve izole edin, sıkıştırmayı, stroku veya supap zamanlamasını değiştirin; basınç, güç ve boşlukların nasıl değiştiğini izleyin.",
  "open": "Bu motor hakkında her şey",
  "next": "Başka bir mekanizma"
 },
 "ui": {
  "play": "Çalıştır",
  "pause": "Duraklat",
  "step": "Adım 1°",
  "speedL": "Hız",
  "casing": "Gövde",
  "solid": "Kapalı",
  "glass": "Şeffaf",
  "cutaway": "Kesit",
  "open": "Parçalarına ayır",
  "spread": "Parçalar arası mesafe",
  "reset": "Sıfırla",
  "zin": "Yakınlaştır",
  "zout": "Uzaklaştır",
  "full": "Tam ekran",
  "names": "Etiketler",
  "close": "Kapat",
  "find": "Parça bul",
  "none": "Böyle bir parça yok",
  "only": "Sadece bu",
  "all": "Tüm parçalar",
  "hide": "Gizle",
  "show": "Göster",
  "part": "Parça",
  "list": "Parçalar",
  "exp": "Ya şöyle olursa…",
  "pick": "Listeden bir parça seçin veya model üzerinde tıklayın.",
  "save": "Kaydet",
  "share": "Bağlantıyı kopyala",
  "csv": "CSV indir",
  "saved": "Bu tarayıcıya kaydedildi",
  "noStore": "Tarayıcı kaydetmeye izin vermiyor",
  "copied": "Bağlantı kopyalandı",
  "copy": "Bağlantıyı kopyala",
  "del": "Sil",
  "mine": "Kaydedilen deneyler",
  "base": "Orijinal sürüm",
  "was": "idi",
  "tick": "Mavi işaretler orijinal sürümü gösterir.",
  "start3d": "3D Başlat",
  "load3d": "Model yükleniyor",
  "fail3d": "Model yüklenemedi. Bağlantıyı kontrol edip tekrar deneyin.",
  "retry": "Tekrar dene",
  "marks": [
   "hassas",
   "basitleştirilmiş",
   "görsel amaçlı"
  ],
  "marksH": "Sayılar nereden geliyor?",
  "marksT": [
   "mekanizma geometrisi",
   "bilinen formüllerle hesaplanmış eğitim modeli",
   "hesaplanmamış renk ve parlama"
  ],
  "res": "Sonuç",
  "lab": "Laboratuvarda aç",
  "partsH": "Bileşenler",
  "how": "Deneyilecekler",
  "model": "Modelin doğruluk payı",
  "noGl": "Tarayıcınız burada 3D gösteremiyor. Sayılar ve her parçanın açıklaması hala çalışmaktadır."
 },
 "eng": {
  "short": "Motor",
  "lines": [
   "Basınç",
   "Emme supabı",
   "Egzoz supabı"
  ],
  "turn": "Krank açısı",
  "name": "Dört zamanlı benzinli motor",
  "title": "Dört zamanlı motor nasıl çalışır: etkileşimli 3D model",
  "description": "Dört zamanlı benzinli motoru 3D olarak çalıştırın, kesin ve parçalarına ayırın. Zaman, sıkıştırma, gaz kelebeği ve eksantrik zamanlamasını değiştirerek gücü, basıncı ve supap boşluğunu gözlemleyin.",
  "lead": "Tek silindir, iki supap, 720 derece krank mili dönüşü. Ekrandaki her şey aynı hesaplamaya göre hareket eder.",
  "strokes": [
   [
    "Emme",
    "Piston aşağı iner ve açık emme supabı yakıt-hava karışımının içeri girmesini sağlar."
   ],
   [
    "Sıkıştırma",
    "Her iki supap da kapalıdır. Piston karışımı sıkıştırır ve karışım ısınır."
   ],
   [
    "Güç",
    "Buji karışımı ateşler. Basınç pistonu aşağı iter: bu, iş üreten tek stroktur."
   ],
   [
    "Egzoz",
    "Egzoz supabı açılır ve yükselen piston yanmış gazları dışarı iter."
   ]
  ],
  "groups": [
   [
    "Piston grubu",
    [
     "piston",
     "rod",
     "crankshaft",
     "flywheel"
    ]
   ],
   [
    "Supap mekanizması",
    [
     "camshafts",
     "valves",
     "timing"
    ]
   ],
   [
    "Gövde ve ateşleme",
    [
     "plug",
     "head",
     "block",
     "crankcase"
    ]
   ]
  ],
  "bore": "Çap",
  "strokeN": "Strok",
  "pNow": "Basınç",
  "mps": "Ortalama hız",
  "k": {
   "stroke": "Piston stroku",
   "cr": "Sıkıştırma oranı",
   "throttle": "Yük (gaz)",
   "rpm": "Motor devri",
   "timing": "Eksantrik zamanlama hatası"
  },
  "r": {
   "power": "Güç, kW",
   "torque": "Tork, N·m",
   "eff": "Verim, %",
   "ve": "Hava dolum oranı, %",
   "peak": "Pik basınç, bar",
   "piston": "Piston tepesi, °C",
   "exhaust": "Egzoz, °C",
   "retard": "Gecikmiş ateşleme, °",
   "clear": "Supapdan pistona, mm",
   "cc": "Hacim, cm³"
  },
  "shareH": "Yakıt enerjisi nereye gider",
  "energy": {
   "work": "İş",
   "friction": "Sürtünme",
   "heat": "Soğutma",
   "exhaust": "Egzoz"
  },
  "best": "{n} rpm'de {v}'ye kadar",
  "tPis": "Piston tepesi sıcaklığı",
  "u": {
   "mm": "mm",
   "rpm": "dev/dak",
   "bar": "bar",
   "ms": "m/s"
  },
  "warn": {
   "crash": "Supap pistona çarpar. Bu zamanlamayla gerçek bir motor parçalanırdı.",
   "stall": "Motor stop eder: gazın yaptığı iş, sürtünme ve pompalama kayıplarından daha azdır.",
   "knock": "Vuruntu: ateşleme zaten sınırına kadar geciktirilmiş olmasına rağmen, 95 oktan benzin yine de kendiliğinden patlar.",
   "speed": "Ortalama piston hızı 20 m/s'nin üzerinde, yani yarış motoru seviyesinde."
  },
  "strokesH": "Dört zaman",
  "parts": {
   "piston": [
    "Piston",
    "Gaz basıncını alır ve biyel koluna iletir. Segmanlar, silindir duvarına karşı sızdırmazlık sağlar.",
    "Arızalanırsa: aşınmış segmanlar gaz ve yağ sızdırır, güç düşer ve egzoz duman çıkarır."
   ],
   "rod": [
    "Biyel kolu",
    "Pistonu krank miline bağlar ve doğrusal hareketi dönme hareketine çevirir.",
    "Arızalanırsa: kırılan bir biyel kolu genellikle karteri deler."
   ],
   "crankshaft": [
    "Krank mili",
    "Pistonun itme kuvvetini tork olarak toplar. Karşı ağırlıklar hareketli kütleyi dengeler.",
    "Arızalanırsa: aşınmış yataklar vuruntu yapar, ardından mil sıkışır."
   ],
   "flywheel": [
    "Volan",
    "Güç zamanından gelen enerjiyi depolar ve motorun diğer üç zamanı boyunca hareketi sürdürür.",
    "Olmazsa: tek silindirli bir motor düşük devirde stop eder."
   ],
   "camshafts": [
    "Eksantrik milleri",
    "Kamlar supapları açar. Krank milinin yarı hızında dönerler, bu yüzden her supap iki devirde bir açılır.",
    "Arızalanırsa: aşınmış bir kam supabı daha az açar ve silindir kötü dolum yapar."
   ],
   "valves": [
    "Supaplar ve yaylar",
    "Karışımın içeri girmesini ve yanmış gazın dışarı çıkmasını sağlar. Yaylar onları kapatır ve kam üzerinde tutar.",
    "Arızalanırsa: sızdıran bir supap kompresyon kaybına yol açar; yanan bir supap değiştirilmelidir."
   ],
   "timing": [
    "Triger kayışı",
    "Eksantrik millerini krank mili ile ikiye bir oranında senkronize tutar.",
    "Arızalanırsa: piston hareket etmeye devam ederken supaplar durur ve birçok motorda birbirlerine çarparlar."
   ],
   "plug": [
    "Buji",
    "Piston tepe noktasına ulaşmadan hemen önce karışımı ateşler.",
    "Arızalanırsa: silindir tekleme yapar ve yanmamış yakıt egzoza gider."
   ],
   "head": [
    "Silindir kapağı",
    "Silindiri üstten kapatır; portları, supapları ve bujiyi tutar.",
    "Arızalanırsa: eğilmiş bir kapak, conta üzerinden gaz veya soğutma sıvısı sızdırır."
   ],
   "block": [
    "Silindir bloğu",
    "Pistona kılavuzluk eder. Silindir etrafındaki mavi gömlekten soğutma sıvısı akar.",
    "Arıza durumunda: soğutma sıvısı olmazsa piston genleşir ve silindir duvarını çizer."
   ],
   "crankcase": [
    "Karter",
    "Krank mili yataklarını ve yağı tutar.",
    "Arıza durumunda: düşük yağ seviyesi önce yataklara zarar verir."
   ]
  },
  "tries": [
   [
    "Supabı pistona çarptır",
    "Sıkıştırmayı 13'e çıkarın ve eksantrik zamanlama hatasını −60°'ye getirin. Boşluk sıfıra düşer; bu, triger kayışının atlaması durumudur. Motor neredeyse hiç güç üretmez."
   ],
   [
    "Strok ile devri takas et",
    "Uzun strok, düşük devirde daha fazla tork sağlar. 7000 devirde silindir dolmaya vakit bulamaz, sürtünme artar ve güç düşer."
   ],
   [
    "Gaz kelebeğini kapatın",
    "Verimin düştüğünü gözlemleyin. Motor artık sadece kapalı kelebekten hava geçirmek için iş harcar; benzinli motorların düşük yükte çok yakmasının sebebi budur."
   ],
   [
    "Vuruntuya neden olun",
    "Sıkıştırma 13, tam gaz, düşük devir. Motoru korumak için ateşleme giderek daha fazla geciktirilir, ancak 95 oktan benzin için bu artık yeterli değildir."
   ]
  ],
  "modelText": [
   "Hareket hassastır: piston, biyel kolu, supaplar ve eksantrik milleri, bir krank-biyel mekanizmasının ve düz kam iticilerinin gerçek geometrisini takip eder.",
   "Basınç ve sıcaklık, krank açısına göre adım adım hesaplanır. Hava, gaz kelebeğinden ve açık supaplardan geçer, karışımın yanması zaman alır, ısının bir kısmı duvarlara iletilir ve sürtünme işin bir kısmını tüketir. Formüller bilindik yöntemlerdir: 95 oktan benzin için Woschni (1967) ısı transferi, Chen ve Flynn (1965) sürtünme, Douaud ve Eyzat (1978) vuruntu modelleri kullanılır.",
   "Opel C20NE ile karşılaştırıldı: aynı 86 × 86 mm ölçüler, 9,2 sıkıştırma oranı, 170 N·m ve 85 kW nominal değerler veya silindir başına 42,5 N·m ve 21 kW. Bu ölçülere sahip model 39 N·m ve 14 kW'a kadar değer verir. Tork değerleri yakındır. Yüksek hızda model daha zayıftır; çünkü supapları daha küçüktür ve emme borusundaki hava dalgalarını hesaba katmaz.",
   "Karışım zenginleşmesi, soğuk çalıştırma ve aşınma ihmal edilmiştir. Sıcaklıklar ve güç değerleri yaklaşık değerlerdir. Bu rakamları motor tasarımı veya tamiri için kullanmayın."
  ]
 },
 "planetary": {
  "short": "Şanzıman",
  "lines": [
   "Giriş",
   "Çıkış"
  ],
  "turn": "Giriş mili açısı",
  "name": "Planet dişli seti",
  "title": "Planet dişli nasıl çalışır: etkileşimli 3D model",
  "description": "Çember dişliyi, taşıyıcıyı veya güneş dişliyi sabitleyin; bir dişli setinin nasıl yavaşladığını veya ters yönde döndüğünü görün. Diş sayısını ve planet dişli sayısını değiştirin; torku ve diş yükünü okuyun.",
  "lead": "Aynı dişliler üç farklı oran sağlar. Önemli olan hangi parçayı sabit tuttuğunuzdur: otomatik şanzımanlar, şarjlı matkaplar ve rüzgar türbinlerinin hepsi bu şekilde çalışır.",
  "strokes": [
   [
    "Çember dişli sabit",
    "Giriş güneş dişlide, çıkış planet taşıyıcıda. En yüksek tahvil oranı, aynı yönde dönüş."
   ],
   [
    "Planet taşıyıcı sabit",
    "Giriş güneş dişlide, çıkış çember dişlide. Planetler yerinde döner ve çember dişli ters yöne döner: bu geri vitestir."
   ],
   [
    "Güneş dişli sabit",
    "Giriş çember dişlide, çıkış planet taşıyıcıda. Düşük tahvil oranı, aynı yönde dönüş."
   ]
  ],
  "groups": [
   [
    "Dişliler",
    [
     "sun",
     "planets",
     "ring"
    ]
   ],
   [
    "Planet Taşıyıcı",
    [
     "carrier",
     "bearings"
    ]
   ],
   [
    "Gövde",
    [
     "housing",
     "cover",
     "lock"
    ]
   ]
  ],
  "zc": "Dişler",
  "dia": "Bölüm dairesi çapı",
  "spin": "Ekseninde dönme",
  "force": "Dişlere binen kuvvet",
  "k": {
   "zs": "Güneş dişli dişleri",
   "n": "Planet dişliler",
   "torque": "Giriş torku",
   "rpm": "Giriş hızı"
  },
  "r": {
   "out": "Çıkış torku, N·m",
   "stress": "Diş basıncı, MPa",
   "ratio": "Dişli oranı",
   "rpmOut": "Çıkış hızı, rpm",
   "eff": "Dişli verimi, %",
   "loss": "Sürtünme ısısı, W",
   "safety": "Diş emniyet katsayısı",
   "hold": "Stoper tutuşu, N·m",
   "top": "En yoğun yükteki planet üzerindeki kuvvet, N",
   "planet": "Planet hızı, rpm",
   "zp": "Planet dişleri",
   "gap": "Planetler arası boşluk, mm"
  },
  "shareH": "Güç nereye gidiyor",
  "energy": {
   "useful": "Çıkışa",
   "sun": "Güneş dişlide sürtünme",
   "ring": "Çember dişlide sürtünme"
  },
  "u": {
   "mm": "mm",
   "rpm": "rpm",
   "nm": "N·m",
   "n": "N"
  },
  "warn": {
   "teeth": "Montaj yapılamaz: güneş ve çember dişli toplamı, planet sayısına tam bölünmelidir. Kırmızı planetler çember dişlisine denk gelmiyor.",
   "touch": "Montaj yapılamaz: planetler birbirine değiyor. Daha az planet kullanın veya daha büyük bir güneş dişli seçin.",
   "over": "Aşırı yük: basınç sertleştirilmiş çelik sınırı üzerinde. Dişlerde pürüzlenme (pitting) başlayacaktır.",
   "near": "Sınıra yakın: %20'den az yedek pay var."
  },
  "locked": "Dişliler sıkıştı ve dönmüyor",
  "strokesH": "Tek bir yapıda üç dişli",
  "ringT": "Çember dişli dişleri",
  "module": "Diş modülü",
  "range": "Redüksiyon",
  "parts": {
   "sun": [
    "Güneş dişli",
    "Merkezde bulunur ve aynı anda tüm planet dişlilere temas eder, böylece kuvvet aralarında bölünür.",
    "Arızalanırsa: Dişleri diğerlerinden daha sık çalıştığı için genellikle ilk önce aşınır."
   ],
   "planets": [
    "Planet dişliler",
    "Güneş dişli ile çember dişli arasında dönerler. Her biri kendi pimi etrafında döner ve taşıyıcı ile birlikte güneş dişli etrafında hareket eder.",
    "Biri arızalanırsa: Kırılan bir diş bir sonraki dişli çakışmasına düşer ve şanzımanı kilitler."
   ],
   "ring": [
    "Çember dişli",
    "Dişleri iç kısımdadır. Planet dişliler taşıyıcıyı hareket ettirirken ona baskı uygular.",
    "Stoper kayarsa: Çember serbestçe döner ve çıkış torku kaybolur."
   ],
   "carrier": [
    "Planet taşıyıcı",
    "Planet pimlerini eşit aralıkta tutar ve hareketlerini tek bir mile iletir.",
    "Arızalanırsa: Eğilen bir pim planet dişliyi eğer ve tüm yük diş kenarına biner."
   ],
   "bearings": [
    "İğneli rulmanlar",
    "Her planet dişli, piminin etrafındaki ince rulolar üzerinde döner. İki dişli çakışması aynı anda rulmana baskı uygular.",
    "Eğer arıza olursa: yağsızlık nedeniyle makaralar aşırı ısınır, planet dişli uğultu yapar ve kilitlenir."
   ],
   "housing": [
    "Gövde",
    "Milleri tek bir eksende tutar, yağı muhafaza eder ve stoperin kuvvetini karşılar.",
    "Eğer arıza olursa: cıvatalar gevşerse tüm gövde tork ile birlikte döner."
   ],
   "cover": [
    "Ön kapak",
    "Dişlileri kapatır ve giriş mili yatağını tutar.",
    "Eğer arıza olursa: aşınmış keçeden yağ sızar."
   ],
   "lock": [
    "Stoper",
    "Üç parçadan birini tutar. Otomatik şanzımanlarda bunu frenler ve kavramalar yapar.",
    "O olmadan: her şey serbestçe döner ve çıkış güç iletmez."
   ]
  },
  "tries": [
   [
    "İmkansızı birleştirin",
    "26 dişli bir güneş dişli ve üç planet dişli alın. 26 + 84 = 110 sayısı üçe bölünmez ve planetler çember dişliye sığmaz."
   ],
   [
    "Geri vitese geç",
    "Planet taşıyıcıyı tutun. Dişliler aynıdır, ancak çıkış girişe göre 3,5 kat daha yavaş ve ters yönde döner."
   ],
   [
    "Planetleri iki katına çıkarın",
    "Üç yerine altı planet kullanmak dayanımı iki katına çıkarmaz: dişliler asla kusursuz değildir ve en çok yüklenen dişli ortalamadan %44 daha fazla yük taşır. Aynı güneş dişli üzerindeki üç dişli ile karşılaştırın."
   ],
   [
    "Dişlere aşırı yük bindirin",
    "Giriş torkunu 170 N·m değerine yükseltin. Emniyet katsayısı birin altına düşer. Güneş dişliyi büyütmek katsayıyı geri getirir ancak tahvil oranı küçülür."
   ]
  ],
  "modelText": [
   "Hareket ve geometri kesindir: dişler gerçek evolvent formundadır, modül 1,5 mm, basınç açısı 20°. Tüm hızlar diş sayılarına dayanır. Montaj kontrolü de kesindir.",
   "Diş sürtünmesi, Ohlendorf kayıp faktörü (1958) ve Schlenk sürtünme formülü (1994) kullanılarak hesaplanır. Diş basıncı Hertz formülüne dayanır ve 1240 MPa sınırı, AGMA'ya göre karbürlenmiş ve sertleştirilmiş çelik değeridir. Planetler arası dengesiz yük paylaşımı; üç dişli için 1,10, dört için 1,25, beş için 1,35 ve altı için 1,44'tür (IEC 61400-4'te olduğu gibi).",
   "Karşılaştırma için: Neugart, tek kademeli planet dişli kutuları için %97–98 verimlilik listeler. Bu model yaklaşık %99 verir çünkü sadece diş sürtünmesini hesaplar. Keçeler, yataklar ve yağ çalkalanması geri kalan kaybı oluşturur.",
   "Diş dibi kırılmaları, darbeler, aşınma ve yağ ısınması hesaba katılmamıştır. Şanzıman tasarlamak için bu sayıları kullanmayın."
  ]
 },
 "pagesText": {
  "about": [
   "Mechanica Hakkında",
   "Mechanica, tarayıcıda çalışan mekanizmalar koleksiyonudur. Her model kendi ölçülerine göre oluşturulmuştur; birini değiştirdiğinizde şekil, hareket ve sayılar birlikte değişir.",
   "Her model, neleri tam olarak hesapladığını ve neleri basitleştirdiğini belirtir.",
   "Mechanica, Disserio'nun bir parçasıdır."
  ],
  "privacy": [
   "Gizlilik",
   "Modeller tarayıcınızda çalışır. Seçtiğiniz ayarlar ve kaydettiğiniz deneyler cihazınızda kalır, bize gönderilmez.",
   "Hesap oluşturmanıza gerek yoktur.",
   "Bazı başvuru sayfalarında Google reklamları gösterilir. Google bunları göstermek, ölçmek ve kişiselleştirmek için cookie kullanabilir. Cookie dosyalarını tarayıcınızda engelleyebilir veya silebilir, kişiselleştirmeyi adssettings.google.com adresinden kapatabilirsiniz."
  ],
  "terms": [
   "Şartlar",
   "Modeller eğitim amaçlıdır. Makineleri tasarlamak, onarmak veya sertifikalandırmak için kullanmayın.",
   "Herhangi bir sayfaya bağlantı verebilir ve modelleri sınıfta gösterebilirsiniz."
  ],
  "contact": [
   "İletişim",
   "Bir mekanizmada hata mı buldunuz veya yenisini mi önermek istiyorsunuz? info@soavtor.org adresine yazın."
  ]
 },
 "nf": [
  "Bu parça eksik",
  "Bu adreste bir sayfa bulunamadı. Buradaki motorda piston eksik, bu yüzden çalışması da mümkün değil.",
  "Laboratuvara"
 ]
};
