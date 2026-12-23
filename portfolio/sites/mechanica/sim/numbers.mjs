// Locale for writing numbers: ordinary digits everywhere, and a comma for Kazakh, which Chrome formats the English way.
export const numLoc = (l) => ({ kk: 'ru', bn: 'bn-u-nu-latn', fa: 'fa-u-nu-latn', ar: 'ar-u-nu-latn' }[l] || l);
