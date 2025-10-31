import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getDistricts, geolocateByCoordinates, searchDistricts, District } from '@/lib/api';
import { getCurrentLocation } from '@/lib/utils';
import { MapPin, Search, Loader } from 'lucide-react';

interface DistrictSelectorProps {
  onSelect: (district: District) => void;
  selectedDistrict: District | null;
}

export default function DistrictSelector({ onSelect, selectedDistrict }: DistrictSelectorProps) {
  const { t, language } = useLanguage();
  const [districts, setDistricts] = useState<District[]>([]);
  const [filteredDistricts, setFilteredDistricts] = useState<District[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDistricts();
  }, []);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const filtered = districts.filter(
        (d) =>
          d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.state.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredDistricts(filtered);
    } else {
      setFilteredDistricts(districts);
    }
  }, [searchQuery, districts]);

  const loadDistricts = async () => {
    setLoading(true);
    try {
      const data = await getDistricts();
      setDistricts(data);
      setFilteredDistricts(data);
    } catch (err) {
      setError('Failed to load districts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoDetect = async () => {
    setDetecting(true);
    setError(null);

    try {
      const { lat, lon } = await getCurrentLocation();
      const geoData = await geolocateByCoordinates(lat, lon);

      if (geoData.district) {
        onSelect(geoData.district);
      } else {
        setError(t('locationError'));
      }
    } catch (err) {
      setError(t('locationError'));
      console.error(err);
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="card animate-fade-in">
      <h2 className={`text-xl md:text-2xl font-bold mb-4 ${language === 'hi' ? 'hindi-text' : ''}`}>
        {t('selectDistrict')}
      </h2>

      {/* Auto-detect button */}
      <button
        onClick={handleAutoDetect}
        disabled={detecting}
        className="btn-primary w-full mb-4 flex items-center justify-center gap-2"
      >
        {detecting ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            <span className={language === 'hi' ? 'hindi-text' : ''}>{t('detecting')}</span>
          </>
        ) : (
          <>
            <MapPin className="w-5 h-5" />
            <span className={language === 'hi' ? 'hindi-text' : ''}>{t('autoDetect')}</span>
          </>
        )}
      </button>

      {/* Search input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder={t('searchDistrict')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
            language === 'hi' ? 'hindi-text' : ''
          }`}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          <p className={language === 'hi' ? 'hindi-text' : ''}>{error}</p>
        </div>
      )}

      {/* District dropdown */}
      <div className="relative">
        <select
          value={selectedDistrict?.id || ''}
          onChange={(e) => {
            const district = districts.find((d) => d.id === parseInt(e.target.value));
            if (district) onSelect(district);
          }}
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white ${
            language === 'hi' ? 'hindi-text' : ''
          }`}
          disabled={loading}
        >
          <option value="">
            {loading ? t('loading') : t('selectDistrict')}
          </option>
          {filteredDistricts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name}, {district.state}
            </option>
          ))}
        </select>
      </div>

      {selectedDistrict && (
        <div className="mt-4 p-4 bg-primary-50 rounded-lg">
          <p className="text-sm text-gray-600">
            {t('district')}: <span className="font-semibold text-gray-900">{selectedDistrict.name}</span>
          </p>
          <p className="text-sm text-gray-600">
            {t('state')}: <span className="font-semibold text-gray-900">{selectedDistrict.state}</span>
          </p>
        </div>
      )}
    </div>
  );
}
