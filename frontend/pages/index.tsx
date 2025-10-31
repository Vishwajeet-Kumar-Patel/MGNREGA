import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '@/components/Layout';
import DistrictSelector from '@/components/DistrictSelector';
import MetricCard from '@/components/MetricCard';
import TrendChart from '@/components/TrendChart';
import { useLanguage } from '@/contexts/LanguageContext';
import { District, getDistrictPerformance, compareDistrictWithState, PerformanceData } from '@/lib/api';
import { Loader, TrendingUp } from 'lucide-react';

export default function Home() {
  const { t, language } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [performanceData, setPerformanceData] = useState<any | null>(null);
  const [comparisonData, setComparisonData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    if (selectedDistrict) {
      loadDistrictData();
    }
  }, [selectedDistrict]);

  const loadDistrictData = async () => {
    if (!selectedDistrict) return;

    setLoading(true);
    try {
      // Load performance data (last 12 months)
      const perfData = await getDistrictPerformance(selectedDistrict.id, { limit: 12 });
      setPerformanceData(perfData);

      // Load comparison data (last 6 months)
      const compData = await compareDistrictWithState(selectedDistrict.id, { limit: 6 });
      setComparisonData(compData);
    } catch (error) {
      console.error('Error loading district data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getComparisonPercent = (metric: 'workers' | 'wages_paid' | 'workdays') => {
    if (!comparisonData || !comparisonData.comparison || comparisonData.comparison.length === 0) {
      return undefined;
    }
    
    const latest = comparisonData.comparison[0];
    if (!latest.comparison) return undefined;
    
    const key = `${metric}_diff_percent`;
    return parseFloat(latest.comparison[key]);
  };

  return (
    <>
      <Head>
        <title>{t('appTitle')}</title>
        <meta name="description" content="MGNREGA Performance Dashboard for Indian Districts" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* District Selector */}
          <DistrictSelector
            selectedDistrict={selectedDistrict}
            onSelect={setSelectedDistrict}
          />

          {/* Loading State */}
          {loading && (
            <div className="card flex items-center justify-center py-12">
              <Loader className="w-8 h-8 animate-spin text-primary-600" />
              <span className={`ml-3 text-lg ${language === 'hi' ? 'hindi-text' : ''}`}>
                {t('loading')}
              </span>
            </div>
          )}

          {/* Performance Metrics */}
          {!loading && performanceData && (
            <>
              {/* Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MetricCard
                  type="workers"
                  value={performanceData.latest.workers}
                  label={t('workersEmployed')}
                  icon="workers"
                  comparisonPercent={getComparisonPercent('workers')}
                />
                <MetricCard
                  type="wages"
                  value={performanceData.latest.wages_paid}
                  label={t('wagesPaid')}
                  icon="wages"
                  comparisonPercent={getComparisonPercent('wages_paid')}
                />
                <MetricCard
                  type="workdays"
                  value={performanceData.latest.workdays}
                  label={t('workdaysGenerated')}
                  icon="workdays"
                  comparisonPercent={getComparisonPercent('workdays')}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => setShowTrends(!showTrends)}
                  className="btn-primary flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-5 h-5" />
                  <span className={language === 'hi' ? 'hindi-text' : ''}>
                    {showTrends ? (language === 'hi' ? 'रुझान छिपाएं' : 'Hide Trends') : t('viewTrends')}
                  </span>
                </button>
                
                <button
                  onClick={() => setShowComparison(!showComparison)}
                  className="btn-secondary flex items-center justify-center gap-2"
                >
                  <span className={language === 'hi' ? 'hindi-text' : ''}>
                    {showComparison 
                      ? (language === 'hi' ? 'तुलना छिपाएं' : 'Hide Comparison')
                      : t('compareWithState')}
                  </span>
                </button>
              </div>

              {/* Trend Charts */}
              {showTrends && (
                <div className="space-y-6 animate-fade-in">
                  <TrendChart data={performanceData.history} metric="workers" />
                  <TrendChart data={performanceData.history} metric="wages" />
                  <TrendChart data={performanceData.history} metric="workdays" />
                </div>
              )}

              {/* Comparison View */}
              {showComparison && comparisonData && (
                <div className="card animate-fade-in">
                  <h3 className={`text-lg md:text-xl font-bold mb-4 ${language === 'hi' ? 'hindi-text' : ''}`}>
                    {t('districtVsState')}
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${language === 'hi' ? 'hindi-text' : ''}`}>
                            {language === 'hi' ? 'महीना' : 'Month'}
                          </th>
                          <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${language === 'hi' ? 'hindi-text' : ''}`}>
                            {t('workersEmployed')}
                          </th>
                          <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${language === 'hi' ? 'hindi-text' : ''}`}>
                            {t('wagesPaid')}
                          </th>
                          <th className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${language === 'hi' ? 'hindi-text' : ''}`}>
                            {t('workdaysGenerated')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {comparisonData.comparison.map((item: any, index: number) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(item.date).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { 
                                month: 'short', 
                                year: 'numeric' 
                              })}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{item.district.workers.toLocaleString()}</div>
                              {item.comparison && (
                                <div className={`text-xs ${parseFloat(item.comparison.workers_diff_percent) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {item.comparison.workers_diff_percent}%
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">₹{item.district.wages_paid.toLocaleString()}</div>
                              {item.comparison && (
                                <div className={`text-xs ${parseFloat(item.comparison.wages_diff_percent) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {item.comparison.wages_diff_percent}%
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{item.district.workdays.toLocaleString()}</div>
                              {item.comparison && (
                                <div className={`text-xs ${parseFloat(item.comparison.workdays_diff_percent) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {item.comparison.workdays_diff_percent}%
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* No District Selected */}
          {!loading && !selectedDistrict && (
            <div className="card text-center py-12">
              <p className={`text-lg text-gray-600 ${language === 'hi' ? 'hindi-text' : ''}`}>
                {t('selectDistrictFirst')}
              </p>
            </div>
          )}
        </div>
      </Layout>
    </>
  );
}
