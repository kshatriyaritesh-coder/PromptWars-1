import React from 'react';
import { Check } from 'lucide-react';

interface QuickHack {
  id: string;
  title: string;
  desc: string;
}

interface IndoorToolkitCardProps {
  quickHacks: QuickHack[];
  completedHacks: Record<string, boolean>;
  isHindi: boolean;
  onToggleHack: (id: string) => void;
  onOpenToolkit: () => void;
}

/** Renders the concise indoor air checklist. */
export const IndoorToolkitCard: React.FC<IndoorToolkitCardProps> = ({
  quickHacks,
  completedHacks,
  isHindi,
  onToggleHack,
  onOpenToolkit,
}) => {
  const doneCount = quickHacks.filter((hack) => completedHacks[hack.id]).length;
  return (
    <div className="bg-white border border-[#e5ebe5] rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
            {isHindi ? 'इनडोर टूलकिट' : 'INDOOR TOOLKIT'}
          </span>
          <h4 className="text-base font-bold text-[#0c2e26]">
            {isHindi ? 'घर पर स्वच्छ सांस लें' : 'Breathe better at home'}
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#edf4ee] text-[#104b40]">
          {doneCount} of {quickHacks.length} {isHindi ? 'पूरा' : 'done'}
        </span>
      </div>
      <div className="space-y-2.5">
        {quickHacks.map((hack) => {
          const isDone = completedHacks[hack.id] || false;
          return (
            <button
              key={hack.id}
              onClick={() => onToggleHack(hack.id)}
              className={`w-full p-3 rounded-2xl border flex items-center gap-3 text-left ${
                isDone ? 'bg-[#f0f8f2] border-[#c0e0c8]' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center ${isDone ? 'bg-emerald-600 text-white' : 'border border-slate-400'}`}
              >
                {isDone && <Check className="w-3.5 h-3.5" />}
              </div>
              <div>
                <h5
                  className={`text-xs font-bold ${isDone ? 'text-emerald-900 line-through' : 'text-slate-900'}`}
                >
                  {hack.title}
                </h5>
                <p className="text-[11px] text-slate-500">{hack.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
      <button onClick={onOpenToolkit} className="text-[#09332c] font-bold text-xs hover:underline">
        {isHindi ? 'टूलकिट खोलें' : 'Open toolkit'} →
      </button>
    </div>
  );
};
