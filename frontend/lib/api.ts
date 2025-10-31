import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface District {
  id: number;
  name: string;
  state: string;
  district_code: string;
}

export interface PerformanceData {
  id: number;
  data_date: string;
  workers: number;
  wages_paid: number;
  workdays: number;
  district_name?: string;
  state?: string;
  district_code?: string;
}

export interface PerformanceResponse {
  success: boolean;
  data: {
    district: District;
    latest: PerformanceData;
    history: PerformanceData[];
    summary: {
      total_workers: number;
      total_wages: number;
      total_workdays: number;
      avg_workers: number;
      avg_wages: number;
      avg_workdays: number;
      period_months: number;
    };
  };
  cached?: boolean;
}

export interface ComparisonData {
  date: string;
  district: {
    workers: number;
    wages_paid: number;
    workdays: number;
  };
  state_average: {
    workers: number;
    wages_paid: number;
    workdays: number;
  } | null;
  comparison: {
    workers_diff_percent: string;
    wages_diff_percent: string;
    workdays_diff_percent: string;
  } | null;
}

export interface ComparisonResponse {
  success: boolean;
  data: {
    district_name: string;
    state: string;
    comparison: ComparisonData[];
  };
  cached?: boolean;
}

export interface GeolocateResponse {
  success: boolean;
  data: {
    lat: number;
    lon: number;
    place_name: string;
    district: District | null;
    address?: {
      state: string | null;
      district: string | null;
      subdistrict: string | null;
      village: string | null;
    };
  };
  cached?: boolean;
  source?: string;
}

// Get all districts
export const getDistricts = async (): Promise<District[]> => {
  try {
    const response = await api.get('/api/districts');
    return response.data.data;
  } catch (error) {
    console.error('Error fetching districts:', error);
    throw error;
  }
};

// Get districts by state
export const getDistrictsByState = async (state: string): Promise<District[]> => {
  try {
    const response = await api.get(`/api/districts/state/${state}`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching districts by state:', error);
    throw error;
  }
};

// Get district performance data
export const getDistrictPerformance = async (
  districtId: number,
  params?: { from?: string; to?: string; limit?: number }
): Promise<PerformanceResponse['data']> => {
  try {
    const response = await api.get<PerformanceResponse>(`/api/district/${districtId}/performance`, { params });
    return response.data.data;
  } catch (error) {
    console.error('Error fetching district performance:', error);
    throw error;
  }
};

// Compare district with state average
export const compareDistrictWithState = async (
  districtId: number,
  params?: { from?: string; to?: string; limit?: number }
): Promise<ComparisonResponse['data']> => {
  try {
    const response = await api.get<ComparisonResponse>(`/api/district/${districtId}/compare`, { params });
    return response.data.data;
  } catch (error) {
    console.error('Error comparing district:', error);
    throw error;
  }
};

// Geolocate by coordinates
export const geolocateByCoordinates = async (lat: number, lon: number): Promise<GeolocateResponse['data']> => {
  try {
    const response = await api.get<GeolocateResponse>('/api/geolocate', {
      params: { lat, lon },
    });
    return response.data.data;
  } catch (error) {
    console.error('Error geolocating:', error);
    throw error;
  }
};

// Search districts
export const searchDistricts = async (query: string): Promise<District[]> => {
  try {
    const response = await api.get('/api/geolocate/search', {
      params: { q: query },
    });
    return response.data.data;
  } catch (error) {
    console.error('Error searching districts:', error);
    throw error;
  }
};

export default api;
