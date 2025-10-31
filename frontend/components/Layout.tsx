import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Volume2 } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Skip to content for accessibility */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-primary-600 text-white shadow-lg no-print">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className={`text-xl md:text-2xl font-bold ${language === 'hi' ? 'hindi-text' : ''}`}>
              {t('appTitle')}
            </h1>
            
            <button
              onClick={toggleLanguage}
              className="btn bg-white text-primary-600 hover:bg-gray-100 text-sm md:text-base"
              aria-label="Change language"
            >
              {t('changeLanguage')}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 container mx-auto px-4 py-6 md:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 no-print">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm md:text-base">
            {language === 'hi' 
              ? 'बिल्ड फॉर भारत फेलोशिप प्रोजेक्ट' 
              : 'Build for Bharat Fellowship Project'}
          </p>
          <p className="text-xs md:text-sm text-gray-400 mt-2">
            {language === 'hi'
              ? 'डेटा स्रोत: data.gov.in'
              : 'Data Source: data.gov.in'}
          </p>
        </div>
      </footer>
    </div>
  );
}
