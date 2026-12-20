// Text that carries both languages, used by content data (cases, real cases, design pairs).
import { locale, type Locale } from './Locale';

/** One string per supported language. */
export type LocalizedText = Record<Locale, string>;

/** Picks the text for the current language. */
export function localize(text: LocalizedText): string {
  return text[locale.value];
}
