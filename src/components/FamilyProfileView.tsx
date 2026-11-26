import React, { useEffect, useRef, useState } from 'react';
import { Users, UserPlus, Trash2, MapPin, Check, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FamilyMember, HealthCondition, UserHousehold } from '../types';
import { SUPPORTED_CITIES } from '../services/aqiService';
import { MemberForm } from './MemberForm';
import { SAVE_FEEDBACK_TIMEOUT_MS } from '../constants/timeouts';
import { isVulnerableMember } from '../services/riskEngine';

interface HouseholdFormValues {
  headName: string;
  city: string;
  neighborhood: string;
  workLocation: string;
  schoolLocation: string;
  hasPurifier: boolean;
  alertThreshold: number;
}

function getHouseholdFormValues(household: UserHousehold): HouseholdFormValues {
  return {
    headName: household.headName,
    city: household.city,
    neighborhood: household.neighborhood || '',
    workLocation: household.workLocation || '',
    schoolLocation: household.schoolLocation || '',
    hasPurifier: household.indoorPurifierCount > 0,
    alertThreshold: household.alertThreshold || 200,
  };
}

function areHouseholdFormValuesEqual(
  first: HouseholdFormValues,
  second: HouseholdFormValues,
): boolean {
  return (
    first.headName === second.headName &&
    first.city === second.city &&
    first.neighborhood === second.neighborhood &&
    first.workLocation === second.workLocation &&
    first.schoolLocation === second.schoolLocation &&
    first.hasPurifier === second.hasPurifier &&
    first.alertThreshold === second.alertThreshold
  );
}

export const FamilyProfileView: React.FC = () => {
  const {
    household,
    updateHousehold,
    addFamilyMember,
    removeFamilyMember,
    t,
    language,
    seniorMode,
  } = useApp();

  const isHi = language === 'hi';
  const [isAdding, setIsAdding] = useState(false);

  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState<number>(30);
  const [newRole, setNewRole] = useState<FamilyMember['relationship']>('Other');
  const [newCondition, setNewCondition] = useState<HealthCondition>('none');
  const [newNotes, setNewNotes] = useState('');

  const [sourceFormValues, setSourceFormValues] = useState(() => getHouseholdFormValues(household));
  const [formValues, setFormValues] = useState(sourceFormValues);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const saveFeedbackTimer = useRef<number | null>(null);

  const incomingFormValues = getHouseholdFormValues(household);
  if (!areHouseholdFormValuesEqual(sourceFormValues, incomingFormValues)) {
    setSourceFormValues(incomingFormValues);
    setFormValues(incomingFormValues);
  }

  const {
    headName,
    city,
    neighborhood,
    workLocation,
    schoolLocation,
    hasPurifier,
    alertThreshold,
  } = formValues;

  useEffect(
    () => () => {
      if (saveFeedbackTimer.current !== null) {
        window.clearTimeout(saveFeedbackTimer.current);
      }
    },
    [],
  );

  const handleSaveHousehold = (e: React.FormEvent) => {
    e.preventDefault();
    updateHousehold({
      headName: formValues.headName,
      city: formValues.city,
      neighborhood: formValues.neighborhood,
      workLocation: formValues.workLocation,
      schoolLocation: formValues.schoolLocation,
      indoorPurifierCount: formValues.hasPurifier ? 1 : 0,
      alertThreshold: Number(formValues.alertThreshold),
    });
    setSaveFeedback(true);
    if (saveFeedbackTimer.current !== null) {
      window.clearTimeout(saveFeedbackTimer.current);
    }
    saveFeedbackTimer.current = window.setTimeout(
      () => setSaveFeedback(false),
      SAVE_FEEDBACK_TIMEOUT_MS,
    );
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addFamilyMember({
      name: newName.trim(),
      age: Number(newAge),
      relationship: newRole,
      condition: newCondition,
      customNotes: newNotes.trim(),
    });

    setNewName('');
    setNewAge(30);
    setNewRole('Other');
    setNewCondition('none');
    setNewNotes('');
    setIsAdding(false);
  };

  return (
    <div className={`space-y-6 max-w-7xl mx-auto ${seniorMode ? 'text-lg' : 'text-sm'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            className={`${seniorMode ? 'text-3xl font-black' : 'text-2xl font-bold'} text-slate-900 flex items-center gap-2`}
          >
            <Users className="w-6 h-6 text-teal-600" />
            <span>{t.familyTitle}</span>
          </h2>
          <p className="text-xs text-slate-500">{t.familySubtitle}</p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-[#08332c] hover:bg-[#104b40] text-white rounded-xl font-semibold text-xs shadow flex items-center gap-2 self-start sm:self-auto transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isAdding ? (isHi ? 'रद्द करें' : 'Cancel') : t.addMember}</span>
        </button>
      </div>

      {isAdding && (
        <MemberForm
          variant="profile"
          values={{
            name: newName,
            age: newAge,
            relationship: newRole,
            condition: newCondition,
            notes: newNotes,
          }}
          onNameChange={setNewName}
          onAgeChange={setNewAge}
          onRelationshipChange={setNewRole}
          onConditionChange={setNewCondition}
          onNotesChange={setNewNotes}
          onSubmit={handleAddMember}
          onCancel={() => setIsAdding(false)}
          isHindi={isHi}
          labels={{ name: t.name, age: t.age, role: t.role, condition: t.condition }}
          conditionsList={t.conditionsList}
          title={isHi ? 'परिवार में नया सदस्य जोड़ें' : 'Add New Family Member'}
          cancelLabel={isHi ? 'रद्द करें' : 'Cancel'}
          submitLabel={isHi ? 'जोड़ें' : 'Save Member'}
          namePlaceholder="e.g. Aarav, Dadaji"
          notesPlaceholder="e.g. Uses inhaler, morning walk habit"
          maxAge={120}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {household.members.map((member) => {
          const isVulnerable = isVulnerableMember(member);
          return (
            <div
              key={member.id}
              className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-3 relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{member.name}</h4>
                  <span className="text-xs text-slate-500">
                    {member.relationship} · {member.age} yrs
                  </span>
                </div>

                <button
                  onClick={() => removeFamilyMember(member.id)}
                  disabled={household.members.length <= 1}
                  className="p-1.5 text-slate-600 hover:text-rose-700 rounded-lg hover:bg-slate-100 transition disabled:opacity-30 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  title="Remove Member"
                  aria-label={isHi ? `हटाएं: ${member.name}` : `Remove ${member.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span
                  className={`px-2.5 py-0.5 rounded-full font-medium ${
                    isVulnerable
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {isVulnerable
                    ? isHi
                      ? '⚠️ उच्च संवेदनशीलता'
                      : '⚠️ Sensitive / Vulnerable'
                    : isHi
                      ? '✅ सामान्य'
                      : '✅ Standard Risk'}
                </span>

                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                  {t.conditionsList[member.condition] || member.condition}
                </span>
              </div>

              {member.customNotes && (
                <p className="text-xs text-slate-500 italic pt-1 border-t border-slate-100">
                  "{member.customNotes}"
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <MapPin className="w-4 h-4 text-teal-600" />
          <span>
            {isHi ? 'स्थान व घरेलू सेटिंग्स' : 'Hyper-Local Household Locations & Alert Settings'}
          </span>
        </h3>

        <form onSubmit={handleSaveHousehold} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="household-head-name"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'परिवार प्रमुख का नाम' : 'Household Head Name'}
              </label>
              <input
                id="household-head-name"
                type="text"
                value={headName}
                onChange={(e) => setFormValues((prev) => ({ ...prev, headName: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="household-city"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'शहर' : 'City'}
              </label>
              <select
                id="household-city"
                value={city}
                onChange={(e) => setFormValues((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              >
                {SUPPORTED_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="household-neighborhood"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'इलाका / मोहल्ला' : 'Neighborhood / Sector'}
              </label>
              <input
                id="household-neighborhood"
                type="text"
                value={neighborhood}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, neighborhood: e.target.value }))
                }
                placeholder="e.g. Indirapuram, Gomti Nagar"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="household-work-location"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'ऑफिस / कार्यस्थल' : 'Workplace / Commute Destination'}
              </label>
              <input
                id="household-work-location"
                type="text"
                value={workLocation}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, workLocation: e.target.value }))
                }
                placeholder="e.g. Cyber City Gurugram, BKC Mumbai"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="household-school-location"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'बच्चों का स्कूल' : 'School / College Location'}
              </label>
              <input
                id="household-school-location"
                type="text"
                value={schoolLocation}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, schoolLocation: e.target.value }))
                }
                placeholder="e.g. DPS Noida, University Campus"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="household-alert-threshold"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {isHi ? 'AQI अलर्ट थ्रेशोल्ड' : 'AQI Notification Alert Threshold'}
              </label>
              <input
                id="household-alert-threshold"
                type="number"
                min="50"
                max="450"
                step="25"
                value={alertThreshold}
                onChange={(e) =>
                  setFormValues((prev) => ({
                    ...prev,
                    alertThreshold: Number(e.target.value),
                  }))
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none text-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <label
              htmlFor="household-has-purifier"
              className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700"
            >
              <input
                id="household-has-purifier"
                type="checkbox"
                checked={hasPurifier}
                onChange={(e) =>
                  setFormValues((prev) => ({ ...prev, hasPurifier: e.target.checked }))
                }
                className="w-4 h-4 text-teal-600 rounded"
              />
              <span>
                {isHi ? 'घर में HEPA एयर प्यूरीफायर मौजूद है' : 'Household owns a HEPA Air Purifier'}
              </span>
            </label>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#08332c] text-white rounded-xl font-semibold text-xs shadow flex items-center justify-center gap-2 hover:bg-[#104b40] transition"
            >
              {saveFeedback ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>{isHi ? 'सेव हो गया!' : 'Settings Saved!'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t.save}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
