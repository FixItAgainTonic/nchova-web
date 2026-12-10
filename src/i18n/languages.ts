// The languages nchova dictates and transcribes. The one place to change them: every sentence on the site that counts
// or lists languages is built from this list.

/** Parakeet's European languages, in every plan (from 1.5 the app has no other engine). */
export const PARAKEET = ['bg', 'cs', 'hr', 'da', 'et', 'fi', 'fr', 'el', 'en', 'it', 'lv', 'lt', 'mt', 'nl', 'pl', 'pt', 'ro', 'ru', 'sk', 'sl', 'es', 'sv', 'de', 'uk', 'hu'];

import type { Lang } from '../config';

/** Hand-written for the first two languages; the others ask Intl (names as written mid-sentence, as the table's). */
const NAMES: Partial<Record<Lang, Record<string, string>>> = {
  it: {
    it: 'italiano', en: 'inglese', fr: 'francese', de: 'tedesco', es: 'spagnolo', pt: 'portoghese',
    bg: 'bulgaro', cs: 'ceco', hr: 'croato', da: 'danese', et: 'estone', fi: 'finlandese', el: 'greco',
    lv: 'lettone', lt: 'lituano', mt: 'maltese', nl: 'olandese', pl: 'polacco', ro: 'rumeno', ru: 'russo',
    sk: 'slovacco', sl: 'sloveno', sv: 'svedese', uk: 'ucraino', hu: 'ungherese',
  },
  en: {
    it: 'Italian', en: 'English', fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese',
    bg: 'Bulgarian', cs: 'Czech', hr: 'Croatian', da: 'Danish', et: 'Estonian', fi: 'Finnish', el: 'Greek',
    lv: 'Latvian', lt: 'Lithuanian', mt: 'Maltese', nl: 'Dutch', pl: 'Polish', ro: 'Romanian', ru: 'Russian',
    sk: 'Slovak', sl: 'Slovenian', sv: 'Swedish', uk: 'Ukrainian', hu: 'Hungarian',
  },
};

const nameIn = (lang: Lang) => {
  const table = NAMES[lang];
  if (table) return (code: string) => table[code];
  const intl = new Intl.DisplayNames([lang], { type: 'language' });
  return (code: string) => intl.of(code) ?? code;
};

const join = (names: string[], lang: Lang) =>
  new Intl.ListFormat(lang, { style: 'long', type: 'conjunction' }).format(names);

/** The languages, as ISO codes with their names. */
export function languageCodes(lang: Lang) {
  const name = nameIn(lang);
  return PARAKEET.map((code) => ({ code, name: name(code) })).sort((x, y) => x.code.localeCompare(y.code));
}

/** The tokens the copy uses: {all}, every language by name, and {nAll}, how many. */
export function languageTokens(lang: Lang): Record<string, string> {
  const name = nameIn(lang);
  const byName = (a: string, b: string) => name(a).localeCompare(name(b), lang);
  return {
    all: join([...PARAKEET].sort(byName).map(name), lang),
    nAll: String(PARAKEET.length),
  };
}
