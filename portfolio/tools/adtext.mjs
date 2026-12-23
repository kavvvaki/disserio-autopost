// The advertising paragraph of every privacy page that shows Adsterra and Google ads. It states what the sites do
// today: ads load without a consent prompt (owner decision, 23.12.2026). If a prompt returns, change this text too.
import { LABEL } from './adx.mjs';
const g = '<a href="https://adssettings.google.com" rel="noopener">adssettings.google.com</a>';
const TEXT = {
  en: (b) => `${b} is free thanks to ads from Adsterra and Google. Ad partners may use cookies to show, measure and tailor ads. You can block or delete cookies in your browser settings. Google ad personalisation: ${g}.`,
  ru: (b) => `Сайт ${b} бесплатен благодаря рекламе Adsterra и Google. Рекламные партнёры могут использовать cookie, чтобы показывать, учитывать и подбирать рекламу. Cookie можно запретить или удалить в настройках браузера. Персонализация рекламы Google: ${g}.`,
  uk: (b) => `Сайт ${b} безкоштовний завдяки рекламі Adsterra та Google. Рекламні партнери можуть використовувати cookie, щоб показувати, враховувати й підбирати рекламу. Cookie можна заборонити або видалити в налаштуваннях браузера. Персоналізація реклами Google: ${g}.`,
  kk: (b) => `${b} Adsterra мен Google жарнамасының арқасында тегін. Жарнама серіктестері жарнаманы көрсету, есептеу және таңдау үшін cookie қолдануы мүмкін. Cookie-ді браузер баптауларында тыйып немесе өшіруге болады. Google жарнамасын баптау: ${g}.`,
  es: (b) => `El sitio ${b} es gratis gracias a anuncios de Adsterra y Google. Los socios publicitarios pueden usar cookies para mostrar, medir y personalizar anuncios. Puedes bloquear o borrar las cookies en tu navegador. Personalización de anuncios de Google: ${g}.`,
  pt: (b) => `O site ${b} é gratuito graças a anúncios da Adsterra e do Google. Os parceiros de publicidade podem usar cookies para exibir, medir e personalizar anúncios. Você pode bloquear ou apagar cookies no navegador. Personalização de anúncios do Google: ${g}.`,
  de: (b) => `${b} ist dank Anzeigen von Adsterra und Google kostenlos. Werbepartner können Cookies nutzen, um Anzeigen auszuspielen, zu messen und anzupassen. Cookies kannst du in deinem Browser blockieren oder löschen. Personalisierung von Google-Anzeigen: ${g}.`,
  fr: (b) => `Le site ${b} est gratuit grâce aux publicités d’Adsterra et de Google. Les partenaires publicitaires peuvent utiliser des cookies pour afficher, mesurer et adapter les annonces. Vous pouvez bloquer ou supprimer les cookies dans votre navigateur. Personnalisation des annonces Google : ${g}.`,
  it: (b) => `Il sito ${b} è gratuito grazie agli annunci di Adsterra e Google. I partner pubblicitari possono usare cookie per mostrare, misurare e personalizzare gli annunci. Puoi bloccare o cancellare i cookie nel browser. Personalizzazione degli annunci Google: ${g}.`,
  nl: (b) => `${b} is gratis dankzij advertenties van Adsterra en Google. Advertentiepartners kunnen cookies gebruiken om advertenties te tonen, te meten en af te stemmen. Je kunt cookies in je browser blokkeren of wissen. Personalisatie van Google-advertenties: ${g}.`,
  pl: (b) => `Serwis ${b} jest darmowy dzięki reklamom Adsterra i Google. Partnerzy reklamowi mogą używać plików cookie, aby wyświetlać, mierzyć i dopasowywać reklamy. Pliki cookie możesz zablokować lub usunąć w przeglądarce. Personalizacja reklam Google: ${g}.`,
  tr: (b) => `${b}, Adsterra ve Google reklamları sayesinde ücretsizdir. Reklam ortakları reklamları göstermek, ölçmek ve kişiselleştirmek için çerez kullanabilir. Çerezleri tarayıcı ayarlarından engelleyebilir veya silebilirsiniz. Google reklam kişiselleştirme: ${g}.`,
  vi: (b) => `${b} miễn phí nhờ quảng cáo từ Adsterra và Google. Đối tác quảng cáo có thể dùng cookie để hiển thị, đo lường và điều chỉnh quảng cáo. Bạn có thể chặn hoặc xóa cookie trong trình duyệt. Cá nhân hóa quảng cáo Google: ${g}.`,
  id: (b) => `${b} gratis berkat iklan dari Adsterra dan Google. Mitra iklan dapat memakai cookie untuk menampilkan, mengukur, dan menyesuaikan iklan. Anda bisa memblokir atau menghapus cookie di peramban. Personalisasi iklan Google: ${g}.`,
};
export const AD_LOCALES = Object.keys(TEXT);
// Sites whose text has an "Advertising" section get the paragraph replaced; Tintory's single paragraph ends with a
// sentence about cookies "with your consent", which gives way to a section of its own.
export function adPrivacy(body, loc, brand) {
  if (!TEXT[loc]) return body;
  const p = `<p>${TEXT[loc](brand)}</p>`;
  if (/<h2>/.test(body)) return body.replace(/(<h2>[^<]*<\/h2>)<p>(?:(?!<\/p>)[\s\S])*?AdSense[\s\S]*?<\/p>/, (m, h) => h + p);
  return `${body.replace(/ [^.]*(?:cookie|çerez)[^.]*\.<\/p>$/i, '</p>')}<h2>${LABEL[loc]}</h2>${p}`;
}
