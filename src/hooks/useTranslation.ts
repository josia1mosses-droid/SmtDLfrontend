import { useState, useEffect } from 'react';
import { Language, translate, getInitialLanguage, getBrowserLanguage } from '@/lib/translations';

export function useTranslation(initialLanguage?: Language) {
  const [language, setLanguage] = useState<Language>(
    initialLanguage || getInitialLanguage()
  );

  useEffect(() => {
    // Only update language on client side after mount
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('language') as Language;
      if (savedLanguage && ['en', 'sw'].includes(savedLanguage)) {
        setLanguage(savedLanguage);
      } else {
        setLanguage(getBrowserLanguage());
      }
    }
  }, []);

  useEffect(() => {
    // Save language preference to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', language);
    }
  }, [language]);

  const t = (key: string): string => {
    return translate(key, language);
  };

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  return {
    t,
    language,
    changeLanguage,
    isEnglish: language === 'en',
    isSwahili: language === 'sw'
  };
}