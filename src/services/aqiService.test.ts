import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchCityAirQuality,
  fetchLiveAqiFromWaqi,
  generateForecast,
  getCpcbCategory,
} from './aqiService';
import { logWarning } from '../utils/logger';

vi.mock('../utils/logger', () => ({ logWarning: vi.fn() }));

describe('getCpcbCategory', () => {
  it.each([
    [50, 'Good'],
    [51, 'Satisfactory'],
    [100, 'Satisfactory'],
    [101, 'Moderate'],
    [200, 'Moderate'],
    [201, 'Poor'],
    [300, 'Poor'],
    [301, 'Very Poor'],
    [400, 'Very Poor'],
    [401, 'Severe'],
  ])('maps AQI %i to %s', (aqi, category) => {
    expect(getCpcbCategory(aqi)).toBe(category);
  });
});

describe('generateForecast', () => {
  it('returns hourly and daily forecasts with categories and window flags', () => {
    const { hourly, daily } = generateForecast(200);
    expect(hourly).toHaveLength(11);
    expect(daily).toHaveLength(3);
    expect(daily.every((day) => day.date === 'Modeled estimate')).toBe(true);
    expect(hourly.find((hour) => hour.hour === 6)?.isWorstWindow).toBe(true);
    expect(hourly.find((hour) => hour.hour === 14)?.isBestWindow).toBe(true);
    expect(
      hourly.every((hour) => hour.aqi >= 25 && hour.category === getCpcbCategory(hour.aqi)),
    ).toBe(true);
  });
});

describe('fetchLiveAqiFromWaqi', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('records the fetch time and preserves valid zero weather readings', async () => {
    vi.stubEnv('VITE_WAQI_API_TOKEN', '');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T14:00:00.000Z'));
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status: 'ok',
          data: {
            aqi: '180',
            city: { name: 'Delhi Test Station' },
            iaqi: { t: { v: '0' }, h: { v: '0' }, w: { v: '0' } },
            time: { iso: '2026-11-26T12:30:00+05:30' },
          },
        }),
      }),
    );

    const result = await fetchLiveAqiFromWaqi('Delhi NCR', 'test-token');
    expect(result.isLive).toBe(true);
    expect(result.aqi).toBe(180);
    expect(result.stationName).toBe('Delhi Test Station');
    expect(result.stationDistanceKm).toBeNull();
    expect(result.lastUpdated).toBe('2026-11-26T14:00:00.000Z');
    expect(result.weather).toMatchObject({ temp: 0, humidity: 0, windSpeedKmH: 0 });
  });

  it('falls back rather than treating an invalid station AQI as live', async () => {
    vi.stubEnv('VITE_WAQI_API_TOKEN', '');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'ok', data: { aqi: 'not available' } }),
      }),
    );

    const result = await fetchLiveAqiFromWaqi('Delhi NCR', 'test-token');

    expect(result.isLive).toBe(false);
    expect(logWarning).toHaveBeenCalledWith('fetchLiveAqiFromWaqi(Delhi NCR)', expect.any(Error));
  });

  it('returns clearly-marked estimate when no token is configured', async () => {
    vi.stubEnv('VITE_WAQI_API_TOKEN', '');
    const result = await fetchLiveAqiFromWaqi('Delhi NCR');
    expect(result.isLive).toBe(false);
    expect(result.lastUpdated).not.toContain('Live');
  });

  it('falls back to estimate after an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    const result = await fetchLiveAqiFromWaqi('Delhi NCR', 'test-token');
    expect(result).toEqual(expect.objectContaining({ isLive: false }));
    expect(logWarning).toHaveBeenCalledWith('fetchLiveAqiFromWaqi(Delhi NCR)', expect.any(Error));
  });

  it('aborts a timed-out request and falls back to estimated data', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, options: RequestInit) =>
          new Promise((_resolve, reject) => {
            options.signal?.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            );
          }),
      ),
    );

    const pending = fetchLiveAqiFromWaqi('Delhi NCR', 'test-token');
    await vi.advanceTimersByTimeAsync(4500);
    const result = await pending;

    expect(result.isLive).toBe(false);
    expect(logWarning).toHaveBeenCalled();
  });

  it('falls back on a WAQI error status', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'error' }),
      }),
    );
    expect((await fetchLiveAqiFromWaqi('Delhi NCR', 'test-token')).isLive).toBe(false);
  });

  it('returns deterministic estimate data for local fallback', () => {
    const result = fetchCityAirQuality('Pune');
    expect(result.isLive).toBe(false);
    expect(result.city).toBe('Pune');
    expect(result.stationName).toBe('Pune modeled estimate');
    expect(result.stationDistanceKm).toBeNull();
    expect(Number.isNaN(Date.parse(result.lastUpdated))).toBe(false);
  });
});
