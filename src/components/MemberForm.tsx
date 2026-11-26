import React from 'react';
import { UserPlus, X } from 'lucide-react';
import { FamilyMember, HealthCondition } from '../types';

interface MemberFormValues {
  name: string;
  age: number;
  relationship: FamilyMember['relationship'];
  condition: HealthCondition;
  notes: string;
}

interface MemberFormProps {
  variant: 'profile' | 'modal';
  values: MemberFormValues;
  onNameChange: (name: string) => void;
  onAgeChange: (age: number) => void;
  onRelationshipChange: (relationship: FamilyMember['relationship']) => void;
  onConditionChange: (condition: HealthCondition) => void;
  onNotesChange: (notes: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onCancel: () => void;
  isHindi: boolean;
  labels: {
    name: string;
    age: string;
    role: string;
    condition: string;
  };
  conditionsList: Record<string, string>;
  title: string;
  cancelLabel: string;
  submitLabel: string;
  namePlaceholder: string;
  notesPlaceholder: string;
  maxAge: number;
}

/** Renders the shared add-member fields and submit/cancel controls. */
export const MemberForm: React.FC<MemberFormProps> = ({
  variant,
  values,
  onNameChange,
  onAgeChange,
  onRelationshipChange,
  onConditionChange,
  onNotesChange,
  onSubmit,
  onCancel,
  isHindi,
  labels,
  conditionsList,
  title,
  cancelLabel,
  submitLabel,
  namePlaceholder,
  notesPlaceholder,
  maxAge,
}) => {
  const isModal = variant === 'modal';

  const fieldClass = isModal
    ? 'w-full px-3 py-2 bg-[#f4f7f4] border border-slate-200 rounded-xl outline-none focus:border-teal-600 text-slate-800'
    : 'w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 outline-none text-slate-900';
  const labelClass = isModal
    ? 'block font-bold text-slate-700 mb-1'
    : 'block text-xs font-semibold text-slate-600 mb-1';

  function renderRelationshipSelect() {
    return (
      <select
        id="member-relationship"
        value={values.relationship}
        onChange={(event) =>
          onRelationshipChange(event.target.value as FamilyMember['relationship'])
        }
        className={fieldClass}
      >
        <option value="Self">Self</option>
        <option value="Parent">Parent / Spouse</option>
        <option value="Child">Child</option>
        <option value="Senior">Senior</option>
        <option value="Other">Other</option>
      </select>
    );
  }

  function renderConditionSelect() {
    return (
      <select
        id="member-condition"
        value={values.condition}
        onChange={(event) => onConditionChange(event.target.value as HealthCondition)}
        className={fieldClass}
      >
        {Object.entries(conditionsList).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={
        isModal
          ? 'bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200 text-xs'
          : 'bg-white rounded-3xl p-6 border-2 border-teal-500/40 shadow-lg space-y-4 animate-in fade-in slide-in-from-top-4 duration-300'
      }
    >
      {isModal ? (
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#08332c]" />
            <h3 id="member-form-title" className="font-bold text-base text-slate-900">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={isHindi ? 'फॉर्म बंद करें' : 'Close add member form'}
            className="p-1 rounded-lg text-slate-600 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <h3 className="font-bold text-slate-900 text-base">{title}</h3>
      )}

      {isModal ? (
        <div className="space-y-3">
          <div>
            <label htmlFor="member-name" className={labelClass}>
              {labels.name}
            </label>
            <input
              id="member-name"
              type="text"
              required
              placeholder={namePlaceholder}
              value={values.name}
              onChange={(event) => onNameChange(event.target.value)}
              className={fieldClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="member-age" className={labelClass}>
                {labels.age}
              </label>
              <input
                id="member-age"
                type="number"
                min="0"
                max={maxAge}
                required
                value={values.age}
                onChange={(event) => onAgeChange(Number(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="member-relationship" className={labelClass}>
                {labels.role}
              </label>
              {renderRelationshipSelect()}
            </div>
          </div>
          <div>
            <label htmlFor="member-condition" className={labelClass}>
              {labels.condition}
            </label>
            {renderConditionSelect()}
          </div>
          <div>
            <label htmlFor="member-notes" className={labelClass}>
              {isHindi ? 'दवा / स्वास्थ्य नोट' : 'Medication or routine notes'}
            </label>
            <input
              id="member-notes"
              type="text"
              placeholder={notesPlaceholder}
              value={values.notes}
              onChange={(event) => onNotesChange(event.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="member-name" className={labelClass}>
                {labels.name}
              </label>
              <input
                id="member-name"
                type="text"
                required
                placeholder={namePlaceholder}
                value={values.name}
                onChange={(event) => onNameChange(event.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="member-age" className={labelClass}>
                {labels.age}
              </label>
              <input
                id="member-age"
                type="number"
                min="0"
                max={maxAge}
                required
                value={values.age}
                onChange={(event) => onAgeChange(Number(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="member-relationship" className={labelClass}>
                {labels.role}
              </label>
              {renderRelationshipSelect()}
            </div>
            <div>
              <label htmlFor="member-condition" className={labelClass}>
                {labels.condition}
              </label>
              {renderConditionSelect()}
            </div>
          </div>
          <div>
            <label htmlFor="member-notes" className={labelClass}>
              {isHindi ? 'विशिष्ट स्वास्थ्य नोट / दवाएं' : 'Custom Notes / Medication'}
            </label>
            <input
              id="member-notes"
              type="text"
              placeholder={notesPlaceholder}
              value={values.notes}
              onChange={(event) => onNotesChange(event.target.value)}
              className={fieldClass}
            />
          </div>
        </>
      )}

      <div
        className={
          isModal
            ? 'pt-2 border-t border-slate-100 flex items-center justify-end gap-2'
            : 'flex justify-end gap-2 pt-2'
        }
      >
        <button
          type="button"
          onClick={onCancel}
          className={
            isModal
              ? 'px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-semibold'
              : 'px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-medium'
          }
        >
          {cancelLabel}
        </button>
        <button
          type="submit"
          className={
            isModal
              ? 'px-5 py-2 bg-[#08332c] text-white font-bold rounded-xl hover:bg-[#104b40] transition'
              : 'px-5 py-2 bg-[#08332c] text-white rounded-xl text-xs font-semibold shadow hover:bg-[#104b40]'
          }
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
