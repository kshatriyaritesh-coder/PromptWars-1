import React from 'react';
import { ArrowUpRight, ChevronRight, Home, ShieldCheck, Sparkles, Sun, Users } from 'lucide-react';
import { DailySmogPlan } from '../../types';

interface DailyPlanCardProps {
  plan: DailySmogPlan;
  isHindi: boolean;
  onOpenFullPlan: () => void;
}

/** Renders the concise daily smog plan summary. */
export const DailyPlanCard: React.FC<DailyPlanCardProps> = ({ plan, isHindi, onOpenFullPlan }) => {
  const higherRiskMembers = plan.memberAssessments
    .filter((assessment) => assessment.riskScore >= 6)
    .map((assessment) => assessment.memberName);

  return (
    <div className="lg:col-span-5 bg-white border border-[#e5ebe5] rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#dff0e4] flex items-center justify-center text-[#0e4b3e]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block">
              {isHindi ? 'आपकी दैनिक योजना' : 'YOUR DAILY PLAN'}
            </span>
            <h3 className="text-base font-bold text-[#0c2e26]">
              {isHindi ? 'आज का स्मॉग प्लान' : "Today's smog plan"}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenFullPlan}
          className="w-full p-3.5 rounded-2xl bg-[#fef6e9] border border-[#fdecd2] flex items-center justify-between hover:bg-[#fdf0dc]"
        >
          <div className="flex items-center gap-3">
            <Sun className="w-5 h-5 text-amber-700" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-900">
                {isHindi ? 'सांकेतिक मॉडल समय' : 'Illustrative model interval'}
              </h4>
              <p className="text-[11px] text-amber-900">
                {isHindi ? plan.bestOutdoorWindowHi : plan.bestOutdoorWindow}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </button>
        <PlanLine
          icon={<ShieldCheck />}
          title={isHindi ? 'मास्क संबंधी सलाह' : 'Mask guidance'}
          detail={isHindi ? plan.maskRecommendationHi : plan.maskRecommendation}
        />
        <PlanLine
          icon={<Home />}
          title={isHindi ? 'घर का वेंटिलेशन' : 'Home ventilation'}
          detail={isHindi ? plan.ventilationTimingHi : plan.ventilationTiming}
        />
        <PlanLine
          icon={<Users />}
          title={isHindi ? 'परिवार के लिए विशेष ध्यान' : 'Household risk'}
          detail={
            higherRiskMembers.length
              ? isHindi
                ? `अतिरिक्त सावधानी: ${higherRiskMembers.join(', ')}`
                : `Extra precautions for: ${higherRiskMembers.join(', ')}`
              : isHindi
                ? 'परिवार के सदस्यों की जोखिम जांच पूरी हुई।'
                : 'No household members are currently assessed as high risk.'
          }
        />
      </div>
      <button
        type="button"
        onClick={onOpenFullPlan}
        className="mt-4 pt-4 border-t border-slate-100 text-xs font-bold text-[#0c362d] hover:underline flex items-center gap-1 self-start"
      >
        {isHindi ? 'पूरा दैनिक प्लान खोलें' : 'Open full daily plan'}{' '}
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

function PlanLine({
  icon,
  title,
  detail,
}: {
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-teal-700 shrink-0">
        {icon}
      </div>
      <div className="text-xs">
        <h5 className="font-bold text-slate-900">{title}</h5>
        <p className="text-slate-500 text-[11px]">{detail}</p>
      </div>
    </div>
  );
}
