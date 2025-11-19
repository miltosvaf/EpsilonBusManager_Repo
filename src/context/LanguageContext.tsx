import React, { createContext, useContext, useState, ReactNode } from 'react';

export type LanguageCode = 1 | 2;

interface LanguageContextType {
  language: LanguageCode;
  toggleLanguage: () => void;
  isGreek: boolean;
  isEnglish: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>(1);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 1 ? 2 : 1);
  };

  const value = {
    language,
    toggleLanguage,
    isGreek: language === 1,
    isEnglish: language === 2,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
