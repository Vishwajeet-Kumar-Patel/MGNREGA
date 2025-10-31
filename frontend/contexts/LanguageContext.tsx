import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'hi';

interface Translation {
  [key: string]: {
    en: string;
    hi: string;
  };
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  speak: (text: string) => void;
}

const translations: Translation = {
  appTitle: {
    en: 'MGNREGA Performance Dashboard',
    hi: 'मनरेगा प्रदर्शन डैशबोर्ड',
  },
  selectDistrict: {
    en: 'Select Your District',
    hi: 'अपना जिला चुनें',
  },
  autoDetect: {
    en: 'Auto-detect Location',
    hi: 'स्थान स्वतः पता करें',
  },
  workersEmployed: {
    en: 'Workers Employed',
    hi: 'कामगार नियुक्त',
  },
  wagesPaid: {
    en: 'Wages Paid',
    hi: 'मजदूरी भुगतान',
  },
  workdaysGenerated: {
    en: 'Workdays Generated',
    hi: 'कार्यदिवस उत्पन्न',
  },
  viewTrends: {
    en: 'View Trends',
    hi: 'रुझान देखें',
  },
  compareWithState: {
    en: 'Compare with State Average',
    hi: 'राज्य औसत से तुलना करें',
  },
  loading: {
    en: 'Loading...',
    hi: 'लोड हो रहा है...',
  },
  selectDistrictFirst: {
    en: 'Please select a district first',
    hi: 'कृपया पहले जिला चुनें',
  },
  noDataAvailable: {
    en: 'No data available',
    hi: 'कोई डेटा उपलब्ध नहीं',
  },
  lastUpdated: {
    en: 'Last Updated',
    hi: 'अंतिम अपडेट',
  },
  monthlyTrends: {
    en: 'Monthly Trends',
    hi: 'मासिक रुझान',
  },
  districtVsState: {
    en: 'District vs State Average',
    hi: 'जिला बनाम राज्य औसत',
  },
  higher: {
    en: 'Higher',
    hi: 'अधिक',
  },
  lower: {
    en: 'Lower',
    hi: 'कम',
  },
  thanStateAverage: {
    en: 'than state average',
    hi: 'राज्य औसत से',
  },
  listenToData: {
    en: 'Listen to Data',
    hi: 'डेटा सुनें',
  },
  changeLanguage: {
    en: 'हिंदी',
    hi: 'English',
  },
  searchDistrict: {
    en: 'Search district...',
    hi: 'जिला खोजें...',
  },
  detecting: {
    en: 'Detecting your location...',
    hi: 'आपका स्थान पता लगाया जा रहा है...',
  },
  locationError: {
    en: 'Unable to detect location',
    hi: 'स्थान का पता लगाने में असमर्थ',
  },
  rupees: {
    en: '₹',
    hi: '₹',
  },
  workers: {
    en: 'workers',
    hi: 'कामगार',
  },
  days: {
    en: 'days',
    hi: 'दिन',
  },
  district: {
    en: 'District',
    hi: 'जिला',
  },
  state: {
    en: 'State',
    hi: 'राज्य',
  },
  currentMonth: {
    en: 'Current Month',
    hi: 'वर्तमान महीना',
  },
  last6Months: {
    en: 'Last 6 Months',
    hi: 'पिछले 6 महीने',
  },
  last12Months: {
    en: 'Last 12 Months',
    hi: 'पिछले 12 महीने',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  // Load language preference from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'hi')) {
      setLanguage(savedLang);
    }
  }, []);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, speak }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
