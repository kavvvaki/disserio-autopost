// Strings of the top section (layouts, "will it fit?"): v2/i18n/<language>.mjs, picked up as soon as the file exists.
import { loadWords } from '../../../tools/words.mjs';
import en from './i18n/en.mjs'; import ru from './i18n/ru.mjs';
export default { en, ru, ...(await loadWords(new URL('./i18n/', import.meta.url))) };
