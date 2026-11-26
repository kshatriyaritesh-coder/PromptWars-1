import React from 'react';
import { ArrowUpRight, BarChart2 } from 'lucide-react';
import { HourlyForecast } from '../../types';
import { AQI_FORECAST_CHART_MAX, AQI_SEVERE_DASHBOARD_MIN } from '../../constants/aqi';

interface ForecastCardProps {
  hourlyForecast: HourlyForecast[];
  isHindi: boolean;
  onViewForecast: () => void;
}

/** Renders the next-six-hour AQI forecast strip. */
export const ForecastCard: React.FC<ForecastCardProps> = ({
  hourlyForecast,
  isHindi,
  onViewForecast,
}) => (
  <div className="bg-white border border-[#e5ebe5] rounded-3xl p-6 shadow-sm space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
          {isHindi ? 'अगले 24 घंटे' : 'NEXT 24 HOURS'}
        </span>
        <h4 className="text-base font-bold text-[#0c2e26] flex items-center gap-2">
          <BarChart2 className="w-4 h-4" />{' '}
          {isHindi ? 'वायु गुणवत्ता पूर्वानुमान' : 'Air quality forecast'}
        </h4>
      </div>
      <button
        onClick={onViewForecast}
        className="text-xs font-bold text-slate-600 flex items-center gap-1"
      >
        {isHindi ? 'कल पीक की संभावना' : 'Peak expected tomorrow'}{' '}
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
    <div className="mt-4 grid grid-cols-6 gap-2 text-center text-xs">
      {hourlyForecast.slice(1, 7).map((hour, index) => (
        <div key={index} className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] text-slate-600">{hour.time.replace(':00 ', '')}</span>
          <div className="w-full bg-slate-100 rounded-lg h-16 flex items-end p-1">
            <div
              className={`w-full rounded-md ${hour.isBestWindow ? 'bg-emerald-500' : hour.aqi > AQI_SEVERE_DASHBOARD_MIN ? 'bg-rose-500' : 'bg-amber-500'}`}
              style={{ height: `${Math.min(100, (hour.aqi / AQI_FORECAST_CHART_MAX) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-slate-700">{hour.aqi}</span>
        </div>
      ))}
    </div>
  </div>
);
