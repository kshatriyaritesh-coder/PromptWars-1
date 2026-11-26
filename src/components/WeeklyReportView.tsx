import React, { useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const WeeklyReportView: React.FC = () => {
  const { household, aqiData, dailyPlan, emissionLogs, badges, language, seniorMode, streakDays } =
    useApp();
  const [now] = useState(() => Date.now());
  const isHi = language === 'hi';
  const recentLogs = emissionLogs.filter((log) => {
    if (!log.recordedAt) return false;
    const recordedAt = Date.parse(log.recordedAt);
    return Number.isFinite(recordedAt) && recordedAt >= now - WEEK_MS && recordedAt <= now;
  });
  const totalCo2 = Number(recentLogs.reduce((sum, log) => sum + log.co2SavedKg, 0).toFixed(1));
  const totalPm = Math.round(recentLogs.reduce((sum, log) => sum + log.pmSavedGrams, 0));
  const unlockedBadges = badges.filter((badge) => badge.unlocked).length;

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${seniorMode ? 'text-lg' : 'text-sm'}`}>
      <div>
        <h2
          className={`${seniorMode ? 'text-3xl font-black' : 'text-2xl font-bold'} text-slate-900 flex items-center gap-2`}
        >
          <ShieldAlert className="w-6 h-6 text-teal-600" aria-hidden="true" />
          <span>
            {isHi
              ? 'वायु गुणवत्ता और साप्ताहिक गतिविधि रिपोर्ट'
              : 'Air Quality & Weekly Activity Report'}
          </span>
        </h2>
        <p className="text-xs text-slate-600">
          {isHi
            ? 'वर्तमान AQI और पिछले सात दिनों में दर्ज गतिविधियां। ऐतिहासिक स्टेशन AQI सहेजा नहीं जाता।'
            : 'Current AQI and activities logged in the last seven days. Historical station AQI is not stored.'}
        </p>
      </div>

      <section className="bg-[#08332c] text-white rounded-3xl p-6 border border-[#144f42] shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5eead4]">
              {isHi ? 'वर्तमान AQI' : 'Current AQI'}
            </span>
            <p className="mt-1 text-3xl font-black">
              {aqiData.aqi} <span className="text-base font-semibold">{aqiData.cpcbCategory}</span>
            </p>
          </div>
          <span className="rounded-full bg-[#104b40] px-3 py-1 text-xs font-bold text-white">
            {aqiData.isLive
              ? isHi
                ? 'लाइव'
                : 'Live'
              : isHi
                ? 'अनुमानित · लाइव नहीं'
                : 'Estimated · not live'}
          </span>
        </div>
        <p className="mt-3 text-xs text-[#cde8da]">
          {household.city} · {aqiData.stationName}
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <ReportMetric
          label={isHi ? 'गतिविधियां (7 दिन)' : 'Activities (7 days)'}
          value={recentLogs.length}
        />
        <ReportMetric
          label={isHi ? 'अनुमानित CO₂ बचत' : 'Estimated CO₂ savings'}
          value={`${totalCo2} kg`}
        />
        <ReportMetric
          label={isHi ? 'अनुमानित PM2.5 कमी' : 'Estimated PM2.5 reduction'}
          value={`${totalPm} g`}
        />
        <ReportMetric
          label={isHi ? 'अर्जित बैज' : 'Badges earned'}
          value={`${unlockedBadges} / ${badges.length}`}
        />
        <ReportMetric
          label={isHi ? 'वर्तमान लकीर' : 'Current streak'}
          value={isHi ? `${streakDays} दिन` : `${streakDays} days`}
        />
      </div>

      <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-600" aria-hidden="true" />
          <span>{isHi ? 'आज के स्वास्थ्य उपाय' : 'Guidance for current conditions'}</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ReportGuidance
            title={isHi ? 'बाहर जाने का बेहतर समय' : 'Best outdoor window'}
            detail={isHi ? dailyPlan.bestOutdoorWindowHi : dailyPlan.bestOutdoorWindow}
          />
          <ReportGuidance
            title={isHi ? 'मास्क संबंधी सलाह' : 'Mask guidance'}
            detail={isHi ? dailyPlan.maskRecommendationHi : dailyPlan.maskRecommendation}
          />
          <ReportGuidance
            title={isHi ? 'वेंटिलेशन' : 'Ventilation'}
            detail={isHi ? dailyPlan.ventilationTimingHi : dailyPlan.ventilationTiming}
          />
          <ReportGuidance
            title={isHi ? 'घर की हवा' : 'Indoor air'}
            detail={isHi ? dailyPlan.cookingAndHomeAdviceHi : dailyPlan.cookingAndHomeAdvice}
          />
        </div>
        {recentLogs.length === 0 && (
          <p role="status" className="text-xs text-slate-600">
            {isHi
              ? 'पिछले सात दिनों में कोई गतिविधि दर्ज नहीं हुई है।'
              : 'No activities have been logged in the last seven days.'}
          </p>
        )}
      </section>
    </div>
  );
};

function ReportMetric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1">
      <span className="text-xs text-slate-600">{label}</span>
      <p className="text-2xl font-black text-[#08332c]">{value}</p>
    </div>
  );
}

function ReportGuidance({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
      <h4 className="text-xs font-bold text-slate-900">{title}</h4>
      <p className="mt-1 text-xs text-slate-700">{detail}</p>
    </div>
  );
}
