import React from 'react';
import { AlertTriangle, ArrowUpRight, Clock, MapPin, Wind } from 'lucide-react';
import { AirQualityData } from '../../types';
import { AQI_DASHBOARD_MAX } from '../../constants/aqi';
import { AQI_MODERATE_MAX, AQI_POOR_MAX } from '../../constants/aqi';

interface AirQualityCardProps {
  aqiData: AirQualityData;
  isHindi: boolean;
  onViewDetails: () => void;
}

/** Formats an AQI fetch timestamp and clearly distinguishes live and estimated data. */
function formatFetchTime(lastUpdated: string, isHindi: boolean): string {
  const date = new Date(lastUpdated);
  if (Number.isNaN(date.getTime())) return lastUpdated;
  return date.toLocaleTimeString(isHindi ? 'hi-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Renders the main AQI status and source freshness information. */
export const AirQualityCard: React.FC<AirQualityCardProps> = ({
  aqiData,
  isHindi,
  onViewDetails,
}) => {
  const circumference = 2 * Math.PI * 38;
  const percent = Math.min(1, aqiData.aqi / AQI_DASHBOARD_MAX);
  const outdoorGuidance =
    aqiData.aqi > AQI_POOR_MAX
      ? isHindi
        ? 'खराब वायु गुणवत्ता में संवेदनशील सदस्य गैर-ज़रूरी बाहरी गतिविधि से बचें।'
        : 'Sensitive members should avoid nonessential outdoor activity while air quality is poor.'
      : aqiData.aqi > AQI_MODERATE_MAX
        ? isHindi
          ? 'संवेदनशील सदस्य भारी बाहरी व्यायाम से बचें और लक्षणों पर ध्यान दें।'
          : 'Sensitive members should avoid strenuous outdoor activity and watch for symptoms.'
        : isHindi
          ? 'वायु गुणवत्ता के अनुसार सामान्य बाहरी गतिविधि जारी रखी जा सकती है।'
          : 'Outdoor activity can follow the usual routine for the current air quality.';

  return (
    <div className="lg:col-span-7 bg-[#d9eedf] border border-[#c4e2cd] rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 text-[11px] font-bold text-[#0c362d] shadow-sm">
            <span
              className={`w-2 h-2 rounded-full ${aqiData.isLive ? 'bg-emerald-500' : 'bg-amber-500'}`}
            />
            {aqiData.isLive
              ? isHindi
                ? 'लाइव वायु गुणवत्ता'
                : 'Live air quality'
              : isHindi
                ? 'अनुमानित डेटा — लाइव नहीं'
                : 'Estimated data — not live'}
          </span>
          <span className="text-xs text-[#28574c] font-medium">{aqiData.stationName}</span>
        </div>
        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-6xl sm:text-7xl font-extrabold text-[#09332c]">{aqiData.aqi}</div>
            <div className="mt-2 text-sm sm:text-base font-bold text-[#144f42]">
              {aqiData.cpcbCategory} · {isHindi ? 'CPCB पैमाना' : 'CPCB scale'}
            </div>
          </div>
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 90 90">
              <circle cx="45" cy="45" r="38" stroke="#b9ddc3" strokeWidth="8" fill="transparent" />
              <circle
                cx="45"
                cy="45"
                r="38"
                stroke="#ea580c"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - percent * circumference}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <Wind className="w-5 h-5 text-[#0d3f34]" />
              <span className="text-[10px] font-bold text-[#144f42] uppercase">PM2.5</span>
            </div>
          </div>
        </div>
        <div className="mt-6 p-3 rounded-2xl bg-white/60 border border-white/80 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-[#1e483e] font-medium leading-relaxed">
            <strong>{isHindi ? 'आज की बाहरी गतिविधि: ' : 'Outdoor guidance: '}</strong>
            {outdoorGuidance}
          </p>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-[#c0e0ca] flex items-center justify-between text-xs text-[#28574c] font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {aqiData.isLive
              ? isHindi
                ? 'अंतिम लाइव जांच '
                : 'Last live check '
              : isHindi
                ? 'अनुमान बनाया गया '
                : 'Estimate created '}
            {formatFetchTime(aqiData.lastUpdated, isHindi)}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {aqiData.stationDistanceKm === null
              ? isHindi
                ? 'दूरी उपलब्ध नहीं'
                : 'Distance unavailable'
              : `${aqiData.stationDistanceKm} km ${isHindi ? 'दूर' : 'away'}`}
          </span>
        </div>
        <button
          onClick={onViewDetails}
          className="font-bold text-[#09332c] hover:underline flex items-center gap-1"
        >
          {isHindi ? 'विवरण देखें' : 'View details'} <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
