import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

interface DashboardHeaderProps {
  isHindi: boolean;
  onOpenCustomize: () => void;
}

/** Renders the overview title and view customization control. */
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ isHindi, onOpenCustomize }) => {
  const [now] = useState(() => new Date());
  const dateLabel = now.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div className="space-y-1">
        <span className="text-[11px] font-bold tracking-widest text-slate-600 uppercase block">
          {isHindi ? dateLabel : dateLabel.toLocaleUpperCase('en-IN')}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0e2621] tracking-tight">
          {isHindi ? 'आपके परिवार का दैनिक वायु ब्रीफ' : "Your family's air brief"}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          {isHindi
            ? 'घर के अंदर और बाहर सुरक्षित, स्वस्थ दिन बिताने की स्पष्ट योजना।'
            : 'One clear plan for a safer, healthier day indoors and out.'}
        </p>
      </div>
      <button
        onClick={onOpenCustomize}
        className="self-start sm:self-auto px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl border border-[#d9e2d9] shadow-sm flex items-center gap-2 transition"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
        <span>{isHindi ? 'कस्टमाइज व्यू' : 'Customize view'}</span>
      </button>
    </div>
  );
};
