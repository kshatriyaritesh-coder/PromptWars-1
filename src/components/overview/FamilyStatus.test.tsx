import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fetchCityAirQuality } from '../../services/aqiService';
import { computeMemberRisk } from '../../services/riskEngine';
import { FamilyMember } from '../../types';
import { FamilyStatus } from './FamilyStatus';

const members: FamilyMember[] = [
  { id: 'adult', name: 'Asha', age: 35, relationship: 'Self', condition: 'none' },
  { id: 'senior', name: 'Dadaji', age: 70, relationship: 'Senior', condition: 'none' },
];

describe('FamilyStatus', () => {
  it('shows each member’s risk from their AQI assessment', () => {
    const aqiData = fetchCityAirQuality('Bengaluru');
    const assessments = members.map((member) => computeMemberRisk(member, aqiData));

    render(
      <FamilyStatus
        members={members}
        assessments={assessments}
        isHindi={false}
        onSelectMember={vi.fn()}
        onOpenAddMember={vi.fn()}
        onManageFamily={vi.fn()}
      />,
    );

    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Low-Moderate')).toBeInTheDocument();
  });
});
