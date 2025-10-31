import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatNumber, formatCurrency } from '@/lib/utils';
import { Users, DollarSign, Calendar, Volume2 } from 'lucide-react';

interface MetricCardProps {
  type: 'workers' | 'wages' | 'workdays';
  value: number;
  label: string;
  icon: 'workers' | 'wages' | 'workdays';
  comparisonPercent?: number;
}

export default function MetricCard({ type, value, label, icon, comparisonPercent }: MetricCardProps) {
  const { language, speak } = useLanguage();

  const getIcon = () => {
    switch (icon) {
      case 'workers':
        return <Users className="metric-icon" />;
      case 'wages':
        return <DollarSign className="metric-icon" />;
      case 'workdays':
        return <Calendar className="metric-icon" />;
      default:
        return <Users className="metric-icon" />;
    }
  };

  const getFormattedValue = () => {
    if (type === 'wages') {
      return formatCurrency(value);
    }
    return formatNumber(value);
  };

  const getComparisonColor = () => {
    if (!comparisonPercent) return '';
    if (comparisonPercent > 10) return 'text-green-600';
    if (comparisonPercent < -10) return 'text-red-600';
    return 'text-gray-600';
  };

  const handleSpeak = () => {
    const text = `${label}: ${getFormattedValue()}`;
    speak(text);
  };

  return (
    <div className="metric-card group hover:scale-105 transition-transform duration-200">
      {getIcon()}
      
      <div className="metric-value">{getFormattedValue()}</div>
      
      <div className={`metric-label ${language === 'hi' ? 'hindi-text' : ''}`}>
        {label}
      </div>

      {comparisonPercent !== undefined && (
        <div className={`mt-2 text-sm font-medium ${getComparisonColor()}`}>
          {comparisonPercent > 0 ? '+' : ''}
          {comparisonPercent.toFixed(1)}%
          <span className="text-xs text-gray-500 ml-1">
            {language === 'hi' ? 'राज्य से' : 'vs state'}
          </span>
        </div>
      )}

      {/* TTS Button */}
      <button
        onClick={handleSpeak}
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full hover:bg-gray-100"
        aria-label="Listen to metric"
      >
        <Volume2 className="w-5 h-5 text-gray-600" />
      </button>
    </div>
  );
}
