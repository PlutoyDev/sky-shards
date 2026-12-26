import { initReactI18next } from 'react-i18next';
import i18n from 'i18next';
import resourceEn from './en.json';
import { translations, codeLangs } from './locales.json';

export type Translation = typeof resourceEn;

i18n.use(initReactI18next).init({
  resources: {
    en: resourceEn,
    ...translations,
  },
  fallbackLng: 'en',
  debug: import.meta.env.DEV,
  interpolation: {
    escapeValue: false,
  },
});

// The sheet only has three ordinals. Keep any translations added there in the future.
for (const language of Object.keys(translations)) {
  if (!i18n.hasResourceBundle(language, 'shard')) continue;
  i18n.addResourceBundle(
    language,
    'shard',
    { 'ordinal.third': '$t(shard:color.{{color}}) #3', 'ordinal.3': '$t(shard:color.{{color}}) #4' },
    true,
    false,
  );
}

export default i18n;

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: Translation;
  }
}

codeLangs['en'] = 'English';

export const languageCode = codeLangs;
