export default `
= Örnek | Örnek uydurmadır. | Sorular
# cites | Çalışmada | Kontrolün gösterdiği
“Fiyatlar üçte bir arttı [27].” Listede 25 kaynak var. | 27 numaralı atıfın karşılığı yok.
14. kaynak listede var, ama hiçbir cümlede geçmiyor. | Kaynak metinde kullanılmamış.
6. ve 19. kaynaklar aynı yazar ve başlıkla başlıyor. | Kaynak iki kez yazılmış.
? Hangi atıf biçimlerini tanır? | [3, s. 14] ve [1, 3–5] dahil köşeli parantez içindeki numaraları ve (Smith, 2020) gibi soyadı ile yılı tanır. Dipnotlar listeyle karşılaştırılmaz.
? Kaynakçam neden bulunamadı? | “Kaynakça” gibi ayrı bir başlığı olmalı. Yoksa ana metnin nerede bittiği anlaşılmaz.
? Kaynağın gerçekten var olduğunu kontrol eder mi? | Hayır, yalnızca metin ile listenin uyumuna bakar. Bir eserin var olup olmadığını kaynak kontrolü gösterir: her kaydı Crossref ve OpenAlex’te arar.
# repeats | İlk yer | İkinci yer
Bölüm 1: “Küçük işletmelerin çalışanlarını eğitmek için ayrı bir bütçesi nadiren bulunur.” | Bölüm 3: “Küçük işletmelerin çalışanlarını eğitmek için ayrı bir bütçesi nadiren bulunur.” Birebir tekrar.
Bölüm 1: “Küçük firma yöneticileri yeni kuralları genellikle kendi muhasebecilerinden öğrenir.” | Sonuç: “Küçük firma yöneticileri genellikle yeni kuralları kendi muhasebecilerinden öğrenir.” Neredeyse tekrar.
? Kendini tekrar etmek intihal midir? | Aynı çalışmanın içinde değildir. Ama okuyan fark eder ve yer kaybolur. Genellikle iki yerden birini diğerine kısa bir göndermeyle değiştirmek yeter.
? Her tekrarı silmeli miyim? | Hayır. Bir tanım veya amaç, örneğin giriş ve sonuçta, bilerek tekrarlanabilir. İki yere de bakıp karar verin.
? Aynı düşünceyi başka sözlerle bulur mu? | Yalnızca cümlelerin sözcüklerinin çoğu ortaksa. Tamamen yeniden yazılmış bir düşünce bulunmaz.
# grammar | Önce | Sonra
Sonuçlar karşılaştırıldım , ama ama fark küçük. | Sonuçlar karşılaştırıldı, ama fark küçük.
40 öğretmene sorduk (üç okuldan. | 40 öğretmene sorduk (üç okuldan).
? Neler hemen bulunur, neler derin kontrol ister? | Yazım, çift sözcükler, boşluklar ve parantezler tarayıcıda hemen kontrol edilir. “Sonuçlar karşılaştırıldım” gibi uyum hatalarını derin kontrol bir dil modeliyle arar.
? Düzeltmeleri işaretli Word dosyası alabilir miyim? | Evet. DOCX yüklediyseniz düzeltmeler izlenen değişiklik olarak eklenir: Word’de her birini kabul eder veya reddedersiniz.
? Bir soyadı veya terim işaretlendi. Ne yapmalıyım? | Sözcüğü tek tıkla sözlüğünüze ekleyin. Bu tarayıcıda artık işaretlenmez.
# short | Önce | Sonra
Belirtmek gerekir ki, yapılan ankete 86 kişi katılmış ve bunların üçte ikisinin hazır yemeği daha seyrek satın aldığı tespit edilmiştir. | Ankete katılan 86 kişinin üçte ikisi hazır yemeği daha seyrek alıyor.
? Kesin bir sözcük sayısı belirleyebilir miyim? | Hayır. Metin genellikle dörtte bir ile üçte bir arasında kısalır ve yeni uzunluk gösterilir. Yetmezse sonucu bir kez daha kısaltın veya bir maddeyi kendiniz çıkarın.
? Nelere dokunulmaz? | Atıflara, alıntılara, bağlantılara ve korunmasını istediğiniz sözcüklere. Başlıklar, kısa satırlar ve kaynakça olduğu gibi kalır. Bir atıfı veya sayıyı kaybeden paragraf kabul edilmez.
? Özet yazmak için uygun mu? | İlk taslak olarak evet. Amaç, yöntem ve ana sonucun yerinde olduğunu kontrol edin: sonucu olmayan özet okura pek yardımcı olmaz.
# expand | Önce | Sonra
Anket mayısta yapıldı. Az yanıt: sınavlar. | Anket mayısta yapıldı. O sırada sınavlar sürdüğü için az yanıt geldi.
? Yazmadığım bilgiler eklenir mi? | Modele bunu yapmaması söylenir ve yeni bir sayı içeren paragraf reddedilir. Yine de bir açıklama istediğinizden öteye gidebilir: bir ortak yazarın metni gibi okuyun.
? İstenen uzunluğa ulaşmaya yarar mı? | Çok kısa kalmış bir düşünceyi açar. Bütün bölümler eksikse daha çok sözcük işe yaramaz: kendi örneğinizi, verinizi veya karşılaştırmanızı ekleyin.
? En çok hangi metinlere uygun? | Cümleler arasındaki bağın henüz yalnızca aklınızda olduğu notlara, planlara ve açıklamalara.
# simple | Önce | Sonra
İlaç, böbrek yetmezliği bulunan bireylerde kontrendikedir. | Böbrekleriniz iyi çalışmıyorsa bu ilacı almayın.
Ödeme, faturanın tebellüğ tarihinden itibaren on takvim günü içinde ifa edilecektir. | Faturayı aldıktan sonra on gün içinde ödeyin.
? Anlam tam olarak korunur mu? | Büyük ölçüde, ama basit bir cümle her zaman bazı incelikleri kaybeder. Tıp ve hukukta her paragrafı aslıyla karşılaştırın.
? Terimlere ne olur? | Korunacak sözcükleri yazabilirsiniz. Atıflar ve alıntılar gibi harfi harfine kalırlar.
? Kısaltmakla aynı şey mi? | Hayır. Basit metin daha uzun olabilir, çünkü terim açıklanır ve uzun cümle ikiye bölünür.
# trans | Aynı kalanlar | Neden
[12], (Smith, 2020) | Atıflar listeye götürmeye devam etmeli.
“ReLU”, “Kaizen” | Çevrilmemesini istediğiniz terimler.
10.1038/nature14539, web adresleri | Değişen tek bir karakter bağlantıyı bozar.
? Bütün bir Word dosyasını çevirebilir miyim? | Evet, dosyayı açıp dili seçin. Modelin günlük sınırı vardır, bu yüzden uzun bir çalışma bir günden fazla sürebilir.
? Çeviride bir sayı kaybolursa ne olur? | İki metindeki sayılar karşılaştırılır. Biri eksikse paragraf asıl dilde kalır ve işaretlenir.
? Çeviriyi dergiye gönderebilir miyim? | Önce okuyun, tercihen alandan biriyle. En sık hata, yerleşik bir karşılığı olan terimlerde olur.
# struct | Çalışmada | Kontrolün gösterdiği
2.1 bölümünden sonra 2.3 geliyor. | 2.2 bölümü eksik.
Sonuç, metnin %2’sini kaplıyor. | Sonuç çok kısa.
Yöntem için bir başlık yok. | Yöntem bölümü bulunamadı.
? Bir bölüm nasıl tanınır? | Başlığından: bir numara, “Giriş” veya “Bulgular” gibi alışılmış bir ad ya da büyük harfli bir satır. Alışılmadık adlı bir bölüm eksik görünebilir.
? Giriş ne kadar uzun olmalı? | Buna kılavuzunuz karar verir. 3000 sözcüğü aşan çalışmalarda metnin %15’inden uzun girişi ve %3’ünden kısa sonucu gösteririz. Bu bir ipucudur, kural değildir.
? Dergi makalesi için uygun mu? | Evet, ama bazı dergiler bulgularla tartışmayı birleştirir veya ayrı bir sonuç istemez. O durumda bu notları geçin.
# goals | Girişteki görev | Sonuçta
İki okuldaki öğrencilerin okuma hızını karşılaştırmak. | Bulundu: “İki okuldaki öğrencilerin okuma hızı dakikada dokuz sözcük farklıdır.”
Ebeveynler için öneriler hazırlamak. | Uyan cümle yok. Ya yanıt eksik ya da çok farklı sözcüklerle yazılmış.
? Girişte hangi parçalar aranır? | Önem, amaç, görevler, konu, hipotez, yöntemler, yenilik ve uygulamadaki yarar. Her üniversite hepsini istemez.
? Görevlerim neden bulunamadı? | “Araştırma soruları” veya “alt amaçlar” gibi sözlerden sonra gelen liste olarak tanınırlar. Her birini ayrı satıra yazın veya noktalı virgülle ayırın.
? Yanıt var ama görülmedi. Bu kötü mü? | Tek başına değil. Ama sonuçta görevin sözcüklerini kullanırsanız jüri de yanıtı daha çabuk bulur.
# methods | Çalışmada | Kontrolün gösterdiği
Giriş: “Araştırmaya 120 öğrenci katıldı.” Bölüm 3: “Ankete 118 öğrenci katıldı.” | Sayılar farklı. Kimin ayrıldığını açıklayın veya birini düzeltin.
Katılımcıların onamı hakkında bir şey söylenmiyor. | Onam veya etikle ilgili bir ifade bulunamadı.
? Yöntem bölümünde neler olmalı? | Kimlerin ve kaç kişinin katıldığı, verilerin neyle, nerede ve ne zaman toplandığı, nasıl çözümlendiği. Katılanlar insansa onamı nasıl verdikleri de yazılmalı.
? Katılımcım yok. Bu notları ne yapmalıyım? | Geçin. Metin, arşiv veya modellerle çalışıyorsanız malzemenin nasıl ve neden seçildiğini anlatın.
? İstatistiğimi değerlendirir mi? | Hayır. Bir çözümlemeden söz edilip edilmediğini görür, testin verilerinize uygun olup olmadığını değil.
# figs | Çalışmada | Kontrolün gösterdiği
Tablo 4’ten sonra Tablo 6 geliyor. | 5 numara eksik.
“Bkz. Şekil 9” yazıyor, ama böyle bir şekil yok. | Metin olmayan bir şekle gönderiyor.
Tablo 3’ün başlığı yok ve hiç anılmıyor. | İki not: başlıksız tablo yazısı ve metinde anılmama.
? Bölümlere göre numaralamayı anlar mı? | Evet. Tablo 2.1, Tablo 2.2 ve sonrakiler her bölüm içinde sayılır.
? Tablo yazım neden görülmedi? | Ayrı bir satırda olmalı ve “Tablo” veya “Şekil” sözcüğü ile bir numarayla başlamalı. Resim içindeki yazı burada okunmaz.
? Her tablo metinde anılmalı mı? | Çoğu kılavuz bunu ister. Anılmayan bir tablonun ne işe yaradığını okur anlayamaz.
# terms | Çalışmada | Kontrolün gösterdiği
“GSYH” 4. sayfada geçiyor, 11. sayfada açıklanıyor. | Kısaltma ilk kullanıldığı yerden sonra açıklanmış.
“e-posta” 14 kez, “eposta” 3 kez. | Aynı terimin iki yazılışı.
? Kısaltma nasıl tanıtılır? | İlk geçtiği yerde açık yazılır, kısa hâli parantezde verilir: gayrisafi yurt içi hasıla (GSYH). Sonra yalnızca kısa hâli kullanılır.
? Bazı kısaltmalar neden işaretlenmiyor? | UNESCO, ISO veya PDF gibi çok bilinenler atlanır. Üniversiteniz bunların da açıklanmasını istiyorsa kendiniz kontrol edin.
? Sık geçen sözcük çiftleri ne işe yarar? | Çalışmanın gerçekte neyi anlattığını gösterir. Bir anahtar sözcük aralarında yoksa belki listede olmamalı.
# norm | Ayar | APA 7 değerleri / GOST 7.32-2017 değerleri
Kâğıt ve kenar boşlukları | Letter, her yanda 25,4 mm / A4, sol 30, sağ 15, üst ve alt 20 mm
Yazı tipi | Times New Roman 12 / Times New Roman 14
Satır aralığı ve girinti | 2,0 ve 12,7 mm / 1,5 ve 12,5 mm
? Üniversitemin kendi kuralları var. Ne yapmalıyım? | Tablodaki herhangi bir sayıyı değiştirin. Ayarlarınız bu tarayıcıda saklanır ve sonraki dosya hemen onlarla kontrol edilir.
? Neden yalnızca Word? | PDF sayfanın görünümünü saklar, ayarlarını değil. Kenar boşlukları ve satır aralığı yalnızca DOCX’ten tam okunur.
? Kaynakça ve kapak sayfası kontrol edilir mi? | Hayır. Sayfanın ve ana metnin ayarları karşılaştırılır. Kapak sayfasını bölümünüzün örneğiyle karşılaştırın.
# topdf | Dosya | Nerede dönüştürülür
DOCX | Bilgisayarda ve telefonda
DOC, ODT, RTF | Bilgisayarda
Grafik, formül veya dipnot içeren DOCX | En iyisi bilgisayarda: telefondaki hafif dönüştürücü bunları çizemeyebilir
? Sayfalar Word’deki gibi mi olur? | Genellikle evet. Az bulunan yazı tipleri değiştirilir ve satırlar kayabilir. Sayfalar indirmeden önce gösterilir, göz atın.
? Belgem bir yere gönderilir mi? | Hayır. Tarayıcı dönüştürücüyü indirir ve cihazınızda çalışır. Bu yüzden ilk açılış daha uzun sürebilir.
? Dosya ne kadar büyük olabilir? | 20 MB’a kadar. Daha büyükse önce Word’de resimleri sıkıştırın.
# toword | PDF’de | Word dosyasında
Kenarlıklı tablo | Hücreleri düzenlenebilen gerçek bir tablo
Numaralı liste | Word listesi
Formül | Bir metin satırı; formülü yeniden yazmak gerekir
Fotoğraf olan sayfa | Kontrol edilmesi gereken, tanınmış metin
? Word dosyası neden biraz farklı görünüyor? | PDF harfleri sabit noktalarda saklar ve paragraf bilmez. Paragraflar, sütunlar ve tablolar yeniden kurulur, bu yüzden küçük kaymalar olabilir.
? PDF parolalıysa ne yapmalıyım? | Parolayı bildiğiniz yerde açın, parolasız bir kopya kaydedin ve onu yükleyin.
? Tek bir sözcüğü düzelteceğim. Word gerekli mi? | Hayır. PDF düzenleyici metni doğrudan sayfada değiştirir.
# ocr | Fotoğraf | Ne beklenir
Düzgün ışık, sayfa kareyi dolduruyor | Az hata
Eğik sayfa, gri arka plan | Okunur, metne göz atın
Bulanık fotoğraf, satırlarda gölge | Çok hata, yeniden çekmek daha iyi
El yazısı | Desteklenmiyor
? Sayfanın iyi bir fotoğrafı nasıl çekilir? | Kâğıdı pencere kenarında düz koyun, telefonu tam üstünde tutun ve kareyi sayfayla doldurun. Flaş kullanmayın: parlak kâğıtta beyaz leke bırakır.
? Birden çok fotoğraf ekleyebilir miyim? | Evet, 60’a kadar. Seçtiğiniz sırayla tek bir Word dosyasının sayfaları olurlar.
? Harfler yanlış çıktı. Ne yapmalıyım? | Sonucun altındaki dile bakın. Yanlışsa başka bir dil seçin, sayfa yeniden okunur.
# count | Ne sayılır | Nasıl
Sözcükler | Word’deki gibi, iki boşluk arasındaki her şey
Sayfa | Boşluklarla 1800 karakter
Yazar forması | Boşluklarla 40.000 karakter
Okuma süresi | Dakikada 200 sözcük
? Başka bir sayaç neden farklı gösteriyor? | Genellikle kısa çizgili sözcükler, sayılar ve tek duran işaretler yüzünden. Üniversiteler Word’le karşılaştırdığı için biz de Word gibi sayarız.
? Kaynakça sayıma girer mi? | Kılavuzunuza bağlıdır. Kutuyu işaretleyin, kendi başlığı olan liste sayılmaz.
? Sık geçen sözcükler listesi ne işe yarar? | Çok sık tekrarlanan sözcükleri gösterir. Konunuzun terimi değillerse birkaç yerde değiştirin.
# gost | Değişen | Kalan
Kenar boşlukları ve kâğıt boyutu | Sözcükleriniz
Ana metnin yazı tipi, boyutu ve satır aralığı | Başlıkların kalınlığı ve yeri
Paragraf girintisi ve hizalaması | Tablolar ve resimler
? Dosyam bozulabilir mi? | Asıl dosyaya dokunulmaz: yeni bir DOCX indirirsiniz. Sonuca bakana kadar eskisini saklayın.
? Başlıklar otomatik numaralanır mı? | Hayır. Araç sayfayı ve metni ayarlar. Numaraları “Çalışma yapısı” aracıyla kontrol edin.
? Üniversitemin kurallarını kullanabilir miyim? | Evet. APA 7 veya GOST 7.32-2017 ile başlayıp farklı olan sayıları değiştirin. Tarayıcı bunları hatırlar.
# merge | Dosyalar | Sonuç
Kapak.pdf + Çalışma.pdf + Ek.pdf | Tek PDF, sayfalar değişmeden
Bölüm 1.docx + Bölüm 2.docx | Bölüm 1’in tasarımıyla tek Word dosyası
Bölüm 1.docx + Ek.pdf | Doğrudan birleşmez: önce Word’ü PDF’ye çevirin
? Sıra önemli mi? | Evet, dosyalar yukarıdan aşağıya birleşir. Düğmeye basmadan önce oklarla taşıyın.
? Sayfa numaraları sürekli olur mu? | PDF’de her dosyanın basılı numaraları kalır. Word’de birleştirdikten sonra numaralamayı kontrol edin.
? Sınır var mı? | En çok 20 dosya ve toplam 100 MB. Parolalı PDF önce parolasız kaydedilmeli.
# cut | Yazdığınız | Aldığınız
5 | 5. sayfa
1-3, 7 | 1, 2, 3 ve 7. sayfalar
10-12, 1 | 10, 11, 12 ve ardından 1. sayfa
? Yalnızca bir bölüm gönderebilir miyim? | Evet. Sayfalarını aralık olarak yazın, örneğin 24-41, ve tek dosya olarak indirin.
? Hangi numarayı yazmalıyım: basılı olanı mı, dosyadakini mi? | Dosyadakini. Kapak ve içindekiler sayfasında basılı numara yoksa sayım farklı olur.
? Kalite düşer mi? | Hayır. Sayfalar olduğu gibi kopyalanır, yeniden sıkıştırılmaz.
# pull | PDF’de | Metinde
Satır sonunda “Deney sonuç-”, sonraki satırda “ları açıktı” | “Deney sonuçları açıktı”
Satırlar arasında beyaz harfler | Dosyada gizli metin olduğu uyarısı
? PDF neden metin vermiyor? | Sayfaları büyük olasılıkla resim. “Tarama ve fotoğraftan Word’e” aracıyla açın, metin orada tanınır.
? Tablolar korunur mu? | Yalnızca sözcükleri. Satır ve sütunlar gerekiyorsa “PDF'den Word'e” aracını kullanın.
? Temiz metin ne işe yarar? | Çeviri, not alma ve arama için ya da bir site yalnızca düz metin kabul ettiğinde.
`;
