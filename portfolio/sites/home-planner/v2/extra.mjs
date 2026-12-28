// Words added on 28.12.2026: a part of a wall (rooms that are not a plain rectangle) and the list of furniture. Every language of the site is here.
const K = ['wall', 'list', 'copy', 'done', 'csv', 'total', 'noItems'];
const W = {
  en: ['Wall part, column', 'Furniture list', 'Copy the list', 'Copied', 'Download as a table (CSV)', 'Pieces: {n}', 'Add furniture first, and the list will appear here.'],
  ru: ['Выступ стены, колонна', 'Список мебели', 'Скопировать список', 'Скопировано', 'Скачать таблицей (CSV)', 'Предметов: {n}', 'Сначала добавьте мебель, и здесь появится список.'],
  kk: ['Қабырға шығыңқысы, баған', 'Жиһаз тізімі', 'Тізімді көшіру', 'Көшірілді', 'Кесте етіп жүктеу (CSV)', 'Зат саны: {n}', 'Алдымен жиһаз қосыңыз, сонда тізім шығады.'],
  de: ['Wandvorsprung, Säule', 'Möbelliste', 'Liste kopieren', 'Kopiert', 'Als Tabelle laden (CSV)', 'Teile: {n}', 'Fügen Sie zuerst Möbel hinzu, dann erscheint hier die Liste.'],
  es: ['Saliente de pared, columna', 'Lista de muebles', 'Copiar la lista', 'Copiado', 'Descargar como tabla (CSV)', 'Piezas: {n}', 'Añade primero muebles y aquí aparecerá la lista.'],
  fr: ['Avancée de mur, colonne', 'Liste des meubles', 'Copier la liste', 'Copié', 'Télécharger en tableau (CSV)', 'Pièces : {n}', 'Ajoutez d’abord des meubles et la liste apparaîtra ici.'],
  it: ['Sporgenza del muro, colonna', 'Elenco dei mobili', 'Copia l’elenco', 'Copiato', 'Scarica come tabella (CSV)', 'Pezzi: {n}', 'Aggiungi prima i mobili e qui comparirà l’elenco.'],
  pt: ['Saliência da parede, coluna', 'Lista de móveis', 'Copiar a lista', 'Copiado', 'Baixar como tabela (CSV)', 'Peças: {n}', 'Adicione móveis primeiro e a lista aparecerá aqui.'],
  nl: ['Muuruitbouw, kolom', 'Meubellijst', 'Lijst kopiëren', 'Gekopieerd', 'Als tabel downloaden (CSV)', 'Stuks: {n}', 'Voeg eerst meubels toe, dan verschijnt hier de lijst.'],
  pl: ['Występ ściany, kolumna', 'Lista mebli', 'Kopiuj listę', 'Skopiowano', 'Pobierz jako tabelę (CSV)', 'Sztuk: {n}', 'Najpierw dodaj meble, a pojawi się tu lista.'],
  uk: ['Виступ стіни, колона', 'Список меблів', 'Скопіювати список', 'Скопійовано', 'Завантажити таблицею (CSV)', 'Предметів: {n}', 'Спочатку додайте меблі, і тут з’явиться список.'],
  tr: ['Duvar çıkıntısı, kolon', 'Mobilya listesi', 'Listeyi kopyala', 'Kopyalandı', 'Tablo olarak indir (CSV)', 'Parça: {n}', 'Önce mobilya ekleyin, liste burada görünür.'],
  id: ['Tonjolan dinding, kolom', 'Daftar furnitur', 'Salin daftar', 'Tersalin', 'Unduh sebagai tabel (CSV)', 'Barang: {n}', 'Tambahkan furnitur dulu, daftarnya muncul di sini.'],
  vi: ['Phần tường nhô, cột', 'Danh sách nội thất', 'Sao chép danh sách', 'Đã sao chép', 'Tải về dạng bảng (CSV)', 'Số món: {n}', 'Hãy thêm nội thất trước, danh sách sẽ hiện ở đây.'],
  hi: ['दीवार का उभार, खंभा', 'फ़र्नीचर की सूची', 'सूची कॉपी करें', 'कॉपी हो गया', 'तालिका डाउनलोड करें (CSV)', 'वस्तुएँ: {n}', 'पहले फ़र्नीचर जोड़ें, सूची यहाँ दिखेगी।'],
};
export const LANGS = Object.keys(W), extra = (l) => Object.fromEntries(K.map((k, i) => [k, (W[l] || W.en)[i]]));
