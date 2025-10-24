'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, translate, getBrowserLanguage, getInitialLanguage } from '@/lib/translations';

interface TranslationContextType {
  language: Language;
  t: (key: string) => string;
  changeLanguage: (language: Language) => void;
  isEnglish: boolean;
  isSwahili: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface TranslationProviderProps {
  children: ReactNode;
  defaultLanguage?: Language;
}

export function TranslationProvider({ children, defaultLanguage }: TranslationProviderProps) {
  const [language, setLanguage] = useState<Language>(getInitialLanguage()); // Use consistent initial language
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Get saved language or detect browser language only on client side
    const savedLanguage = localStorage.getItem('language') as Language;
    const detectedLanguage = savedLanguage || getBrowserLanguage();
    
    // Only update if different from initial to prevent unnecessary re-renders
    if (detectedLanguage !== getInitialLanguage()) {
      setLanguage(detectedLanguage);
    }
  }, []);

  useEffect(() => {
    // Save language preference to localStorage only after mount
    if (mounted && typeof window !== 'undefined') {
      localStorage.setItem('language', language);
    }
  }, [language, mounted]);

  const t = (key: string): string => {
    return translate(key, language);
  };

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  const value: TranslationContextType = {
    language,
    t,
    changeLanguage,
    isEnglish: language === 'en',
    isSwahili: language === 'sw'
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}