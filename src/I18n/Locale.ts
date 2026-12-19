// Current UI language, persisted in localStorage (no i18n library).
import { ref, watch } from 'vue';
import { LOCALE_STORAGE_KEY } from '../Config';

/** Languages the UI supports; English is the default. */
export const LOCALES = ['en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

/** Language used when nothing has been chosen yet. */
export const DEFAULT_LOCALE: Locale = 'en';

/** Reads the saved language, falling back to the default. */
function loadLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && (LOCALES as readonly string[]).includes(saved)) return saved as Locale;
  } catch {
    // Storage unavailable: use the default.
  }
  return DEFAULT_LOCALE;
}

/** The reactive current language. */
export const locale = ref<Locale>(loadLocale());

watch(
  locale,
  (value) => {
    document.documentElement.lang = value;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, value);
    } catch {
      // Storage may be blocked; the choice then lasts for this visit only.
    }
  },
  { immediate: true },
);
