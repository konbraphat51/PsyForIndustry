// Looks up UI messages for the current language.
import { locale } from './Locale';
import { messagesEn, type MessageKey } from './MessagesEn';
import { messagesJa } from './MessagesJa';

const catalogs: Record<'en' | 'ja', Record<MessageKey, string>> = { en: messagesEn, ja: messagesJa };

/** Returns the message for `key`, replacing `{name}` placeholders with `params`. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return catalogs[locale.value][key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));
}
