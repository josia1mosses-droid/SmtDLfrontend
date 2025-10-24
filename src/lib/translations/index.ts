import { en } from './en';
import { sw } from './sw';

export type Language = 'en' | 'sw';

export const translations = {
  en,
  sw
} as const;

export type TranslationKey = keyof typeof en;

export const defaultLanguage: Language = 'en';

export function getTranslation(language: Language = defaultLanguage) {
  return translations[language];
}

export function translate(key: string, language: Language = defaultLanguage): string {
  const translation = getTranslation(language);
  
  // Support nested keys like 'nav.home' or 'properties.title'
  const keys = key.split('.');
  let value: any = translation;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      // Fallback to English if key not found in current language
      if (language !== 'en') {
        return translate(key, 'en');
      }
      // Return key if not found in English either
      return key;
    }
  }
  
  return typeof value === 'string' ? value : key;
}

// Hook for using translations in components
export function useTranslation(language: Language = defaultLanguage) {
  return {
    t: (key: string) => translate(key, language),
    language,
    setLanguage: (lang: Language) => {
      // This would typically update context or state
      if (typeof window !== 'undefined') {
        localStorage.setItem('language', lang);
        // do not force reload; the TranslationProvider will pick up stored language on next render
      }
    }
  };
}

// Get language from localStorage or browser preference
export function getBrowserLanguage(): Language {
  // This function should only be called on the client side
  if (typeof window === 'undefined') {
    return defaultLanguage;
  }
  
  const stored = localStorage.getItem('language') as Language;
  if (stored && ['en', 'sw'].includes(stored)) {
    return stored;
  }
  
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('sw')) {
    return 'sw';
  }
  
  return defaultLanguage;
}

// Get initial language for SSR (always return default to prevent hydration mismatch)
export function getInitialLanguage(): Language {
  return defaultLanguage;
}