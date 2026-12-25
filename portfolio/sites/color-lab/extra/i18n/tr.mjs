// Turkish. Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "how": "Nasıl kullanılır",
 "faq": "Sorular",
 "tools": {
  "palette": {
   "p": [
    "Bir temel renk ve şema seçin veya butona basarak rastgele bir set alın. Beğendiğiniz tonları kopyalayarak sabitleyin: sayfa adresi paleti saklar, böylece bağlantıyı bir meslektaşınıza gönderebilirsiniz.",
    "Bir ana renk ile başlayın, sakin bir nötr renk ekleyin ve en parlak tonu butonlar ile vurgular için ayırın. Yaygın oran şöyledir: yüzde 60 zemin, yüzde 30 ikinci renk, yüzde 10 vurgu."
   ],
   "q": [
    [
     "Bir web sitesi kaç renge ihtiyaç duyar?",
     "Genellikle bir ana renk, bir vurgu rengi, iki veya üç nötr renk ve başarı ile hata durumları için ayrı renkler kullanılır. Geri kalanı, aynı renklerin daha açık ve koyu tonlarıdır."
    ],
    [
     "Şemalar arasındaki fark nedir?",
     "Tamamlayıcı renkler birbirinin karşısındadır ve güçlü bir kontrast oluşturur. Benzer renkler yan yanadır ve sakin görünür. Triad, eşit mesafedeki üç renktir: canlıdır ancak bir lider renge ihtiyaç duyar."
    ]
   ]
  },
  "contrast": {
   "p": [
    "Metin rengini ve arka planı belirleyin: oran 1:1'den (görünmez) 21:1'e (beyaz üzerine siyah) kadar anında değişir. Önizleme, büyük ve normal metni gösterir.",
    "WCAG, normal metinler için en az 4,5:1; büyük metinler, simgeler ve buton kenarlıkları için 3:1 oranını ister. Katı AAA seviyesi için 7:1 gereklidir."
   ],
   "q": [
    [
     "Hangi metinler büyük metin sayılır?",
     "24 pikselden büyük veya kalınsa yaklaşık 19 pikselden büyük olanlar."
    ],
    [
     "Renk markanın bir parçası ama testi geçemiyor. Ne yapabilirim?",
     "Bu rengi büyük başlıklar ve dekorasyon için saklayın, metinler için ise aynı tonun daha koyu veya açık bir varyasyonunu seçin. Genellikle parlaklığı yüzde 10 değiştirmek yeterlidir."
    ]
   ]
  },
  "converter": {
   "p": [
    "Rengi herhangi bir formatta girin: HEX, rgb(), hsl(), oklch() veya bir CSS adı. Diğer tüm gösterimler, her birinin yanında kopyalama butonuyla birlikte aşağıda görünür.",
    "HEX ve RGB, ekrandaki ışığı tanımlar. HSL, \"aynısı ama daha açık\" istediğinizde kullanışlıdır. OKLCH bunu daha dengeli yapar: aynı parlaklıktaki iki renk gerçekten eşit derecede açık görünür."
   ],
   "q": [
    [
     "Baskıdaki renk neden farklı çıkıyor?",
     "Ekran ışık yayar, boya ise sadece yansıtır. Buradaki CMYK değerleri, yazıcı profili olmadan yapılan basit bir hesaplamadır; matbaadan profilini ve bir prova baskı isteyin."
    ],
    [
     "OKLCH'yi şu an CSS'de kullanabilir miyim?",
     "Evet, tüm güncel tarayıcılar bunu destekler. Çok eski tarayıcılar için üst satıra bir HEX kodu ekleyin."
    ]
   ]
  },
  "picker": {
   "p": [
    "Bir fotoğraf veya ekran görüntüsü sürükleyin. Ana renkleri buluruz ve resme tıkladığınızda tam o noktanın rengini alırız.",
    "Resim tarayıcınızda kalır: hiçbir şey yüklenmez, bu nedenle çalışma dosyalarınız burada da güvendedir."
   ],
   "q": [
    [
     "Seçilen ton neden gördüğüm ton değil?",
     "Fotoğraflarda gürültü ve ışık vardır: komşu pikseller farklılık gösterir. Yakın çevresine birkaç kez tıklayın veya zaten ortalanmış olan bulunan paletten bir renk seçin."
    ],
    [
     "Hangi formatlar uygun?",
     "JPEG, PNG, WebP, GIF ve tarayıcınızın açabildiği diğer her şey."
    ]
   ]
  },
  "gradient": {
   "p": [
    "İki veya üç renk ve bir açı seçin, ardından hazır CSS'yi kopyalayın.",
    "İki modu karşılaştırın. sRGB'de mavi ve sarı gri bir ortada buluşur; OKLCH'de geçiş canlı renkler üzerinden gerçekleşir ve parlaklığını korur."
   ],
   "q": [
    [
     "Belirgin çizgilerden nasıl kaçınırım?",
     "Birbirine çok yakın olmayan renkler seçin, ortaya üçüncü bir renk ekleyin veya üzerine biraz gürültü ekleyin."
    ],
    [
     "Gradyan üzerinde metin okunur mu?",
     "En açık ve en koyu uçlarla kontrastı kontrol edin. Eğer biri başarısız olursa, metnin altına yarı saydam bir katman ekleyin."
    ]
   ]
  }
 }
};
