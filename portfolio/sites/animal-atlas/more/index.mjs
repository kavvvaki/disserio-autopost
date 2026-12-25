// Texts of the home screen, the cards and games and the long profiles: more/i18n/<language>.mjs, picked up as soon as the file exists.
import { loadWords } from '../../../tools/words.mjs';
import en from './i18n/en.mjs'; import ru from './i18n/ru.mjs';
const ALL = { en, ru, ...(await loadWords(new URL('./i18n/', import.meta.url))) }, part = (k) => Object.fromEntries(Object.entries(ALL).map(([l, v]) => [l, v[k]]));
export const HERO = part('hero'), CARDS = part('cards'), PROFILE = part('profile');
