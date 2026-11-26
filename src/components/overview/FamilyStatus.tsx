import React from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { FamilyMember, MemberRiskAssessment } from '../../types';

interface FamilyStatusProps {
  members: FamilyMember[];
  assessments: MemberRiskAssessment[];
  isHindi: boolean;
  onSelectMember: (id: string) => void;
  onOpenAddMember: () => void;
  onManageFamily: () => void;
}

/** Renders a compact family-risk card and member management action. */
export const FamilyStatus: React.FC<FamilyStatusProps> = ({
  members,
  assessments,
  isHindi,
  onSelectMember,
  onOpenAddMember,
  onManageFamily,
}) => {
  const primaryMembers = members.slice(0, 3);

  return (
    <div className="space-y-3.5 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block">
            {isHindi ? 'आपके परिवार के लिए अनुकूलित' : 'PERSONALIZED FOR YOUR HOUSEHOLD'}
          </span>
          <h3 className="text-lg font-bold text-[#0c2e26]">
            {isHindi ? 'परिवार के सदस्य किस स्थिति में हैं' : 'How everyone is doing'}
          </h3>
        </div>
        <button
          onClick={onManageFamily}
          className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
        >
          {isHindi ? 'परिवार प्रबंधित करें' : 'Manage family'} <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryMembers.map((member, index) => {
          const assessment = assessments.find((item) => item.memberId === member.id);
          const riskScore = assessment?.riskScore ?? 0;
          const riskClass = !assessment
            ? 'bg-slate-100 text-slate-700 border-slate-300'
            : riskScore >= 8
              ? 'bg-rose-100 text-rose-900 border-rose-300'
              : riskScore >= 4
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border-emerald-300';
          const avatarColors = [
            'bg-[#c7ddf4] text-[#1e40af]',
            'bg-[#fae2c8] text-[#9a3412]',
            'bg-[#cde8da] text-[#065f46]',
          ];
          return (
            <button
              key={member.id}
              onClick={() => onSelectMember(member.id)}
              className="bg-white border border-[#e5ebe5] hover:border-[#b8d4c0] rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow transition text-left"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${avatarColors[index]}`}
                >
                  {member.name[0]}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    {member.name} <span className="text-slate-600">{member.age}</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate">
                    {member.customNotes ||
                      (member.condition === 'none' ? 'No sensitivities' : member.condition)}
                  </p>
                </div>
              </div>
              <span
                className={`mt-3 inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${riskClass}`}
              >
                {assessment?.riskLevel ?? (isHindi ? 'मूल्यांकन उपलब्ध नहीं' : 'Not assessed')}
              </span>
            </button>
          );
        })}
        <button
          onClick={onOpenAddMember}
          className="bg-white/80 hover:bg-white border-2 border-dashed border-[#c8ddcd] hover:border-teal-500 rounded-2xl p-4 flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-full bg-[#dff0e4] text-[#0e4b3e] flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-slate-800 text-xs">
              {isHindi ? 'सदस्य जोड़ें' : 'Add a family member'}
            </h4>
            <p className="text-[11px] text-slate-500">
              {isHindi ? 'व्यक्तिगत एयर प्लान बनाएं' : 'Personalize their air plan'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};
