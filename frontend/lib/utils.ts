export const formatNumber = (num: number): string => {
  if (num >= 10000000) {
    return `${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `${(num / 100000).toFixed(2)} L`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(2)} K`;
  }
  return num.toLocaleString('en-IN');
};

export const formatCurrency = (amount: number): string => {
  return `₹${formatNumber(amount)}`;
};

export const formatDate = (dateString: string, language: 'en' | 'hi' = 'en'): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return date.toLocaleDateString(locale, options);
};

export const formatMonthYear = (dateString: string, language: 'en' | 'hi' = 'en'): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'short' 
  };
  
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return date.toLocaleDateString(locale, options);
};

export const getComparisonColor = (percent: number): string => {
  if (percent > 10) return 'text-green-600';
  if (percent < -10) return 'text-red-600';
  return 'text-gray-600';
};

export const getComparisonBadgeClass = (percent: number): string => {
  if (percent > 10) return 'comparison-positive';
  if (percent < -10) return 'comparison-negative';
  return 'comparison-neutral';
};

export const getCurrentMonthDateRange = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    from: firstDay.toISOString().split('T')[0],
    to: lastDay.toISOString().split('T')[0],
  };
};

export const getLastNMonthsDateRange = (n: number) => {
  const now = new Date();
  const fromDate = new Date(now.getFullYear(), now.getMonth() - n, 1);
  
  return {
    from: fromDate.toISOString().split('T')[0],
    to: now.toISOString().split('T')[0],
  };
};

export const getCurrentLocation = (): Promise<{ lat: number; lon: number }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};

export const clsx = (...classes: (string | boolean | undefined | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};
