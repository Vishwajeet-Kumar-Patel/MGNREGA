import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { PerformanceData } from '@/lib/api';
import { formatMonthYear, formatNumber, formatCurrency } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TrendChartProps {
  data: PerformanceData[];
  metric: 'workers' | 'wages' | 'workdays';
}

export default function TrendChart({ data, metric }: TrendChartProps) {
  const { language, t } = useLanguage();

  // Reverse data to show oldest to newest
  const chartData = [...data].reverse().map((item) => ({
    date: formatMonthYear(item.data_date, language),
    value: metric === 'wages' ? parseFloat(item.wages_paid.toString()) : parseInt(item[metric].toString()),
  }));

  const getMetricLabel = () => {
    switch (metric) {
      case 'workers':
        return t('workersEmployed');
      case 'wages':
        return t('wagesPaid');
      case 'workdays':
        return t('workdaysGenerated');
      default:
        return '';
    }
  };

  const formatValue = (value: number) => {
    if (metric === 'wages') {
      return formatCurrency(value);
    }
    return formatNumber(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">{payload[0].payload.date}</p>
          <p className="text-sm text-primary-600 font-semibold">
            {formatValue(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <h3 className={`text-lg md:text-xl font-bold mb-4 ${language === 'hi' ? 'hindi-text' : ''}`}>
        {t('monthlyTrends')} - {getMetricLabel()}
      </h3>

      <div className="w-full h-64 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => formatNumber(value)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#ea580c"
              strokeWidth={3}
              dot={{ fill: '#ea580c', r: 4 }}
              activeDot={{ r: 6 }}
              name={getMetricLabel()}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
