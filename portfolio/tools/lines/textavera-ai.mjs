// Lines the translator left out, written by hand.
export const SAME = ['ui.word'];
const s = (still) => ({ 'ui.still': still });
export const LINES = {
  fr: s('Le pourcentage a à peine baissé ? C’est normal : la nouvelle version vient aussi d’un modèle, elle est seulement plus vivante. Ce sont vos exemples, vos données et vos conclusions qui rendent le texte personnel. Cliquez sur un paragraphe et ajoutez-les.'),
  es: s('¿El porcentaje apenas ha bajado? Es normal: la nueva versión también la escribió un modelo, solo que con más vida. Lo que hace tuyo el texto son tus ejemplos, tus datos y tus conclusiones. Haz clic en un párrafo y añádelos.'),
  pt: s('A porcentagem quase não caiu? É normal: a nova versão também foi escrita por um modelo, só que mais viva. O que torna o texto seu são os seus exemplos, dados e conclusões. Clique em um parágrafo e acrescente-os.'),
  tr: s('Yüzde neredeyse hiç düşmedi mi? Bu normal: yeni sürümü de bir model yazdı, sadece daha canlı. Metni sizin yapan kendi örnekleriniz, verileriniz ve sonuçlarınızdır. Bir paragrafa tıklayıp bunları ekleyin.'),
  uk: s('Відсоток майже не впав? Це нормально: нову версію теж написала модель, тільки живіше. Своїм текст роблять ваші приклади, дані та висновки. Натисніть на абзац і додайте їх.'),
  it: s('La percentuale è scesa appena? È normale: anche la nuova versione l’ha scritta un modello, solo più viva. A rendere tuo il testo sono i tuoi esempi, dati e conclusioni. Fai clic su un paragrafo e aggiungili.'),
  pl: s('Procent prawie nie spadł? To normalne: nową wersję też napisał model, tylko żywiej. Tekst staje się twój dzięki twoim przykładom, danym i wnioskom. Kliknij akapit i je dodaj.'),
};

/* second pass */
LINES.id = { ...LINES.id, ...{"pages.detector.secs.0.1.1": "Persentase diberikan untuk bahasa Inggris, Rusia, Jerman, Prancis, Spanyol, Portugis, Tionghoa, Jepang, Arab, dan Hindi. Untuk bahasa lain kami hanya menampilkan tanda yang terlihat.", "pages.detector.secs.1.0": "Kapan detektor keliru", "pages.detector.secs.1.1.0": "Paling sering pada teks pendek, definisi, petunjuk, dan tulisan akademis yang kering: manusia pun menulisnya dengan pola."} };
LINES.ja = { ...LINES.ja, ...{"ui.freeP": "1日{n}文字まで無料です。", "price.liveFree.1": "1日{n}文字まで、すべての文体", "price.off": "決済は最終テストのあとに有効になります。それまでは一致レポートを無料で公開し、人間らしい文章への書き換えは1日の上限内で使えます。", "privacy.1": "書き換えの際、段落はCloudflareのサーバーに送られ、公開されている言語モデルが処理します。元の文章も結果も保存せず、学習にも使いません。1日の上限を数えるため、インターネットアドレスの匿名化した指紋をその日の終わりまで保管します。"} };
