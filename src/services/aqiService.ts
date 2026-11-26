import { AirQualityData, AQICategory, HourlyForecast, DailyForecast } from '../types';
import {
  AQI_GOOD_MAX,
  AQI_SATISFACTORY_MAX,
  AQI_MODERATE_MAX,
  AQI_POOR_MAX,
  AQI_VERY_POOR_MAX,
  AQI_HAZARDOUS_PM25_MIN,
  AQI_UNHEALTHY_PM25_MIN,
  PM25_AQI_RATIO,
} from '../constants/aqi';
import { WAQI_REQUEST_TIMEOUT_MS } from '../constants/timeouts';
import { logWarning } from '../utils/logger';

interface WaqiMeasurement {
  v?: number | string;
}

interface WaqiFeedData {
  aqi?: number | string;
  city?: {
    name?: string;
  };
  iaqi?: {
    t?: WaqiMeasurement;
    h?: WaqiMeasurement;
    w?: WaqiMeasurement;
  };
}

interface WaqiFeedResponse {
  status: string;
  data?: WaqiFeedData;
}

function getMeasurement(
  value: number | string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= minimum && parsed <= maximum ? parsed : fallback;
}

export function getCpcbCategory(aqi: number): AQICategory {
  if (aqi <= AQI_GOOD_MAX) return 'Good';
  if (aqi <= AQI_SATISFACTORY_MAX) return 'Satisfactory';
  if (aqi <= AQI_MODERATE_MAX) return 'Moderate';
  if (aqi <= AQI_POOR_MAX) return 'Poor';
  if (aqi <= AQI_VERY_POOR_MAX) return 'Very Poor';
  return 'Severe';
}

export function getCategoryColor(category: AQICategory): {
  bg: string;
  text: string;
  badge: string;
  border: string;
  hex: string;
} {
  switch (category) {
    case 'Good':
      return {
        bg: 'bg-emerald-500/10 dark:bg-emerald-950/40',
        text: 'text-emerald-700 dark:text-emerald-300',
        badge: 'bg-emerald-500 text-white',
        border: 'border-emerald-300 dark:border-emerald-800',
        hex: '#10b981',
      };
    case 'Satisfactory':
      return {
        bg: 'bg-lime-500/10 dark:bg-lime-950/40',
        text: 'text-lime-700 dark:text-lime-300',
        badge: 'bg-lime-600 text-white',
        border: 'border-lime-300 dark:border-lime-800',
        hex: '#84cc16',
      };
    case 'Moderate':
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-950/40',
        text: 'text-amber-800 dark:text-amber-300',
        badge: 'bg-amber-500 text-slate-900',
        border: 'border-amber-300 dark:border-amber-700',
        hex: '#eab308',
      };
    case 'Poor':
      return {
        bg: 'bg-orange-500/10 dark:bg-orange-950/40',
        text: 'text-orange-700 dark:text-orange-300',
        badge: 'bg-orange-500 text-white',
        border: 'border-orange-300 dark:border-orange-800',
        hex: '#f97316',
      };
    case 'Very Poor':
      return {
        bg: 'bg-rose-500/15 dark:bg-rose-950/40',
        text: 'text-rose-700 dark:text-rose-300',
        badge: 'bg-rose-600 text-white',
        border: 'border-rose-300 dark:border-rose-800',
        hex: '#ef4444',
      };
    case 'Severe':
    default:
      return {
        bg: 'bg-purple-900/15 dark:bg-purple-950/50',
        text: 'text-purple-900 dark:text-purple-300',
        badge: 'bg-purple-800 text-white',
        border: 'border-purple-300 dark:border-purple-800',
        hex: '#7e22ce',
      };
  }
}

export function getCategoryHindi(category: AQICategory): string {
  switch (category) {
    case 'Good':
      return 'अच्छा (Good)';
    case 'Satisfactory':
      return 'संतोषजनक (Satisfactory)';
    case 'Moderate':
      return 'मध्यम (Moderate)';
    case 'Poor':
      return 'खराब (Poor)';
    case 'Very Poor':
      return 'बहुत खराब (Very Poor)';
    case 'Severe':
      return 'गंभीर (Severe)';
  }
}

export const SUPPORTED_CITIES = [
  'Delhi NCR',
  'Mumbai',
  'Pune',
  'Lucknow',
  'Bengaluru',
  'Kolkata',
  'Patna',
  'Hyderabad',
];

export const CITY_AQI_ESTIMATES: Record<string, number[]> = {
  'Delhi NCR': [342, 328, 350, 318, 310],
  Mumbai: [164, 142, 125],
  Pune: [152, 128, 140],
  Lucknow: [315, 348, 285],
  Bengaluru: [74, 92, 85],
  Kolkata: [242, 228],
  Patna: [372, 388],
  Hyderabad: [135, 148],
};

export function generateForecast(baseAqi: number): {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
} {
  const hours = [
    { time: '04:00 AM', hour: 4, delta: +25 },
    { time: '06:00 AM', hour: 6, delta: +48, isWorst: true },
    { time: '08:00 AM', hour: 8, delta: +40 },
    { time: '10:00 AM', hour: 10, delta: +10 },
    { time: '12:00 PM', hour: 12, delta: -35, isBest: true },
    { time: '02:00 PM', hour: 14, delta: -45, isBest: true },
    { time: '04:00 PM', hour: 16, delta: -20 },
    { time: '06:00 PM', hour: 18, delta: +15 },
    { time: '08:00 PM', hour: 20, delta: +38 },
    { time: '10:00 PM', hour: 22, delta: +32 },
    { time: '12:00 AM', hour: 0, delta: +20 },
  ];

  const hourly: HourlyForecast[] = hours.map((h) => {
    const val = Math.max(25, Math.round(baseAqi + h.delta));
    const cat = getCpcbCategory(val);
    return {
      time: h.time,
      hour: h.hour,
      aqi: val,
      category: cat,
      pm25: Math.round(val * PM25_AQI_RATIO),
      isBestWindow: h.isBest || false,
      isWorstWindow: h.isWorst || false,
    };
  });

  const daily: DailyForecast[] = [
    {
      day: 'Today',
      date: 'Modeled estimate',
      minAqi: Math.max(30, Math.round(baseAqi - 45)),
      maxAqi: Math.round(baseAqi + 50),
      category: getCpcbCategory(baseAqi),
      summary: 'Estimated range based on current AQI; not an observed daily average.',
      summaryHi: 'वर्तमान AQI से निकली अनुमानित सीमा; यह वास्तविक दैनिक औसत नहीं है।',
    },
    {
      day: 'Tomorrow',
      date: 'Modeled estimate',
      minAqi: Math.max(30, Math.round(baseAqi - 30)),
      maxAqi: Math.round(baseAqi + 40),
      category: getCpcbCategory(Math.round(baseAqi + 10)),
      summary: 'Illustrative range based on current AQI; actual conditions may differ.',
      summaryHi: 'वर्तमान AQI पर आधारित सांकेतिक सीमा; वास्तविक स्थिति अलग हो सकती है।',
    },
    {
      day: 'Day 3',
      date: 'Modeled estimate',
      minAqi: Math.max(30, Math.round(baseAqi - 60)),
      maxAqi: Math.round(baseAqi + 20),
      category: getCpcbCategory(Math.max(40, Math.round(baseAqi - 20))),
      summary: 'Illustrative range based on current AQI; actual conditions may differ.',
      summaryHi: 'वर्तमान AQI पर आधारित सांकेतिक सीमा; वास्तविक स्थिति अलग हो सकती है।',
    },
  ];

  return { hourly, daily };
}

export function fetchCityAirQuality(cityName: string, stationIdx: number = 0): AirQualityData {
  const estimates = CITY_AQI_ESTIMATES[cityName] || CITY_AQI_ESTIMATES['Delhi NCR'];
  const normalizedIndex = ((stationIdx % estimates.length) + estimates.length) % estimates.length;
  const aqi = estimates[normalizedIndex];
  const cpcbCategory = getCpcbCategory(aqi);

  const { hourly, daily } = generateForecast(aqi);

  let inversionRisk: 'Low' | 'Moderate' | 'High' | 'Severe Inversion Trap' = 'Low';
  if (aqi > AQI_POOR_MAX) inversionRisk = 'Severe Inversion Trap';
  else if (aqi > AQI_MODERATE_MAX) inversionRisk = 'High';
  else if (aqi > AQI_SATISFACTORY_MAX) inversionRisk = 'Moderate';

  return {
    city: cityName,
    stationName: `${cityName} modeled estimate`,
    aqi,
    cpcbCategory,
    dominantPollutant: 'PM2.5',
    pollutants: {
      pm25: {
        value: Math.round(aqi * PM25_AQI_RATIO),
        unit: 'µg/m³',
        standardLimit: 60,
        status:
          aqi > AQI_HAZARDOUS_PM25_MIN
            ? 'Hazardous'
            : aqi > AQI_UNHEALTHY_PM25_MIN
              ? 'Unhealthy'
              : 'Moderate',
      },
      pm10: {
        value: Math.round(aqi * 1.25),
        unit: 'µg/m³',
        standardLimit: 100,
        status: aqi > AQI_HAZARDOUS_PM25_MIN ? 'Hazardous' : aqi > 150 ? 'Unhealthy' : 'Moderate',
      },
      no2: {
        value: Math.round(35 + aqi * 0.15),
        unit: 'µg/m³',
        standardLimit: 80,
        status: aqi > AQI_POOR_MAX ? 'Unhealthy' : 'Moderate',
      },
      so2: {
        value: Math.round(14 + aqi * 0.04),
        unit: 'µg/m³',
        standardLimit: 80,
        status: 'Safe',
      },
      co: {
        value: Number((1.2 + aqi * 0.008).toFixed(1)),
        unit: 'mg/m³',
        standardLimit: 2.0,
        status: aqi > AQI_POOR_MAX ? 'Moderate' : 'Safe',
      },
      o3: {
        value: Math.round(28 + aqi * 0.05),
        unit: 'µg/m³',
        standardLimit: 100,
        status: 'Safe',
      },
    },
    weather: {
      temp: aqi > AQI_MODERATE_MAX ? 17 : 24,
      humidity: aqi > AQI_HAZARDOUS_PM25_MIN ? 78 : 55,
      windSpeedKmH: aqi > AQI_POOR_MAX ? 4.5 : 12.0,
      windDirection: 'NW (North-West)',
      inversionRisk,
      condition:
        aqi > AQI_POOR_MAX
          ? 'Dense Winter Smog'
          : aqi > AQI_MODERATE_MAX
            ? 'Hazy / Smoggy'
            : 'Partly Cloudy',
    },
    stationDistanceKm: null,
    lastUpdated: new Date().toISOString(),
    isLive: false,
    hourlyForecast: hourly,
    dailyForecast: daily,
  };
}

export async function fetchLiveAqiFromWaqi(
  cityName: string,
  apiToken?: string,
): Promise<AirQualityData> {
  const token = apiToken?.trim() || import.meta.env.VITE_WAQI_API_TOKEN?.trim();

  if (!token) {
    return fetchCityAirQuality(cityName);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), WAQI_REQUEST_TIMEOUT_MS);

    const query = cityName === 'Delhi NCR' ? 'delhi' : cityName.toLowerCase();
    let res: Response;
    try {
      res = await fetch(`https://api.waqi.info/feed/${encodeURIComponent(query)}/?token=${token}`, {
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!res.ok) {
      throw new Error(`WAQI HTTP status: ${res.status}`);
    }

    const json: WaqiFeedResponse = await res.json();
    if (json.status !== 'ok' || !json.data) {
      throw new Error('WAQI status not ok');
    }

    const liveAqi = Number(json.data.aqi);
    if (!Number.isFinite(liveAqi) || liveAqi < 0 || liveAqi > 500) {
      throw new Error('WAQI returned an invalid AQI value');
    }

    const fetchedAt = new Date();
    const { hourly, daily } = generateForecast(liveAqi);

    return {
      city: cityName,
      stationName: json.data.city?.name?.trim() || 'WAQI station (name unavailable)',
      aqi: liveAqi,
      cpcbCategory: getCpcbCategory(liveAqi),
      dominantPollutant: 'PM2.5',
      pollutants: {
        pm25: {
          value: Math.round(liveAqi * PM25_AQI_RATIO),
          unit: 'µg/m³',
          standardLimit: 60,
          status: liveAqi > AQI_HAZARDOUS_PM25_MIN ? 'Hazardous' : 'Moderate',
        },
        pm10: {
          value: Math.round(liveAqi * 1.25),
          unit: 'µg/m³',
          standardLimit: 100,
          status: liveAqi > AQI_HAZARDOUS_PM25_MIN ? 'Hazardous' : 'Moderate',
        },
        no2: { value: 42, unit: 'µg/m³', standardLimit: 80, status: 'Moderate' },
        so2: { value: 16, unit: 'µg/m³', standardLimit: 80, status: 'Safe' },
        co: { value: 1.4, unit: 'mg/m³', standardLimit: 2.0, status: 'Safe' },
        o3: { value: 34, unit: 'µg/m³', standardLimit: 100, status: 'Safe' },
      },
      weather: {
        temp: Math.round(getMeasurement(json.data.iaqi?.t?.v, 19, -50, 60)),
        humidity: Math.round(getMeasurement(json.data.iaqi?.h?.v, 72, 0, 100)),
        windSpeedKmH: Math.round(getMeasurement(json.data.iaqi?.w?.v, 6, 0, 400)),
        windDirection: 'NW',
        inversionRisk: liveAqi > AQI_POOR_MAX ? 'Severe Inversion Trap' : 'Moderate',
        condition: 'Dense Winter Smog',
      },
      stationDistanceKm: null,
      lastUpdated: fetchedAt.toISOString(),
      isLive: true,
      hourlyForecast: hourly,
      dailyForecast: daily,
    };
  } catch (error) {
    logWarning(`fetchLiveAqiFromWaqi(${cityName})`, error);
    return fetchCityAirQuality(cityName);
  }
}
