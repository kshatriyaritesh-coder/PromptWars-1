import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useApp } from '../context/AppContext';
import { PERSONA_PRESETS } from '../data/personas';
import { translations } from '../i18n/translations';
import { fetchCityAirQuality } from '../services/aqiService';
import { generateDailySmogPlan } from '../services/riskEngine';
import { FamilyProfileView } from './FamilyProfileView';

vi.mock('../context/AppContext', () => ({ useApp: vi.fn() }));

const mockedUseApp = vi.mocked(useApp);
const household = PERSONA_PRESETS[0].household;

function renderFamily(members = household.members) {
  const currentHousehold = { ...household, members };
  const aqiData = fetchCityAirQuality(currentHousehold.city);
  const context = {
    activeTab: 'my_family',
    setActiveTab: vi.fn(),
    language: 'en' as const,
    setLanguage: vi.fn(),
    t: translations.en,
    selectedPersonaId: 'priya',
    selectPersona: vi.fn(),
    household: currentHousehold,
    updateHousehold: vi.fn(),
    addFamilyMember: vi.fn(),
    removeFamilyMember: vi.fn(),
    updateFamilyMember: vi.fn(),
    aqiData,
    setCity: vi.fn(),
    dailyPlan: generateDailySmogPlan(members, aqiData, true),
    completedHacks: {},
    toggleHackCompleted: vi.fn(),
    emissionLogs: [],
    addEmissionLog: vi.fn(),
    badges: [],
    streakDays: 0,
    seniorMode: false,
    toggleSeniorMode: vi.fn(),
    isReadingAloud: false,
    speakText: vi.fn(),
    stopSpeaking: vi.fn(),
    alertNotification: null,
    dismissAlert: vi.fn(),
  };
  mockedUseApp.mockReturnValue(context);
  const view = render(<FamilyProfileView />);
  return { context, ...view };
}

describe('FamilyProfileView member management', () => {
  beforeEach(() => mockedUseApp.mockReset());
  afterEach(cleanup);

  it('adds a member with normalized fields from the form', () => {
    const { context } = renderFamily();
    fireEvent.click(screen.getByRole('button', { name: /Add Member/i }));
    fireEvent.change(screen.getByPlaceholderText('e.g. Aarav, Dadaji'), {
      target: { value: '  Meera  ' },
    });
    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '27' } });
    fireEvent.change(screen.getByLabelText('Relationship'), { target: { value: 'Parent' } });
    fireEvent.change(screen.getByLabelText('Health Condition'), { target: { value: 'asthma' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Uses inhaler, morning walk habit'), {
      target: { value: '  inhaler  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Member' }));

    expect(context.addFamilyMember).toHaveBeenCalledWith({
      name: 'Meera',
      age: 27,
      relationship: 'Parent',
      condition: 'asthma',
      customNotes: 'inhaler',
    });
    expect(screen.queryByPlaceholderText('e.g. Aarav, Dadaji')).not.toBeInTheDocument();
  });

  it('removes the selected member and prevents removing the final member', () => {
    const { context } = renderFamily();
    const deleteButtons = screen.getAllByTitle('Remove Member');
    fireEvent.click(deleteButtons[0]);
    expect(context.removeFamilyMember).toHaveBeenCalledWith(household.members[0].id);

    cleanup();
    const { context: lastMemberContext } = renderFamily([household.members[0]]);
    expect(screen.getByTitle('Remove Member')).toBeDisabled();
    expect(lastMemberContext.removeFamilyMember).not.toHaveBeenCalled();
  });

  it('refreshes household fields when an external profile change arrives', () => {
    const { context, rerender } = renderFamily();
    fireEvent.change(screen.getByLabelText('Household Head Name'), {
      target: { value: 'Unsaved local edit' },
    });

    const updatedHousehold = {
      ...context.household,
      headName: 'New Household',
      city: 'Mumbai',
    };
    mockedUseApp.mockReturnValue({ ...context, household: updatedHousehold });
    rerender(<FamilyProfileView />);

    expect(screen.getByLabelText('Household Head Name')).toHaveValue('New Household');
    expect(screen.getByLabelText('City')).toHaveValue('Mumbai');
  });

  it('preserves unsaved profile edits when only household members change', () => {
    const { context, rerender } = renderFamily();
    fireEvent.change(screen.getByLabelText('Household Head Name'), {
      target: { value: 'Unsaved local edit' },
    });

    mockedUseApp.mockReturnValue({
      ...context,
      household: {
        ...context.household,
        members: [
          ...context.household.members,
          { ...context.household.members[0], id: 'new-member' },
        ],
      },
    });
    rerender(<FamilyProfileView />);

    expect(screen.getByLabelText('Household Head Name')).toHaveValue('Unsaved local edit');
  });
});
