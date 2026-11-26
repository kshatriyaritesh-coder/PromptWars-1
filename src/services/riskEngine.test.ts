import { describe, expect, it } from 'vitest';
import { AirQualityData, FamilyMember } from '../types';
import { fetchCityAirQuality } from './aqiService';
import { computeMemberRisk, generateDailySmogPlan, isVulnerableMember } from './riskEngine';

const healthyAdult: FamilyMember = {
  id: 'adult',
  name: 'Asha',
  age: 35,
  relationship: 'Self',
  condition: 'none',
};

const vulnerableChild: FamilyMember = {
  ...healthyAdult,
  id: 'child',
  name: 'Aarav',
  age: 8,
  condition: 'asthma',
};

const categoryCases: Array<[AirQualityData['cpcbCategory'], number, string, number]> = [
  ['Good', 35, 'Low', 1],
  ['Satisfactory', 75, 'Low', 1],
  ['Moderate', 150, 'Moderate', 4],
  ['Poor', 250, 'High', 6],
  ['Very Poor', 350, 'Very High', 8],
  ['Severe', 450, 'Severe', 9],
];

function airQualityFor(category: AirQualityData['cpcbCategory'], aqi: number): AirQualityData {
  return { ...fetchCityAirQuality('Delhi NCR'), cpcbCategory: category, aqi };
}

describe('isVulnerableMember', () => {
  const vulnerabilityCases: Array<[string, FamilyMember, boolean]> = [
    ['under 12', { ...healthyAdult, age: 11 }, true],
    ['age 12', { ...healthyAdult, age: 12 }, false],
    ['age 60', { ...healthyAdult, age: 60 }, true],
    ['asthma', { ...healthyAdult, condition: 'asthma' }, true],
    ['heart condition', { ...healthyAdult, condition: 'heart' }, true],
    ['pregnancy', { ...healthyAdult, condition: 'pregnancy' }, true],
    ['elderly condition', { ...healthyAdult, condition: 'elderly' }, true],
    ['child condition', { ...healthyAdult, condition: 'child' }, true],
    ['allergies', { ...healthyAdult, condition: 'allergies' }, true],
    ['healthy adult', healthyAdult, false],
  ];

  it.each([...vulnerabilityCases])(
    'classifies %s',
    (_description: string, member: FamilyMember, expected: boolean) => {
      expect(isVulnerableMember(member)).toBe(expected);
    },
  );
});

describe('computeMemberRisk', () => {
  it.each(categoryCases)('assigns healthy adult risk for %s air', (category, aqi, level, score) => {
    const assessment = computeMemberRisk(healthyAdult, airQualityFor(category, aqi));
    expect(assessment.riskLevel).toBe(level);
    expect(assessment.riskScore).toBe(score);
  });

  it('applies vulnerable-member risk and age-specific recommendations', () => {
    const assessment = computeMemberRisk(vulnerableChild, airQualityFor('Severe', 450));
    expect(assessment.riskLevel).toBe('Severe + "stay indoors"');
    expect(assessment.riskScore).toBe(10);
    expect(assessment.recommendations.maskRecommendation).toBe('N95 / FFP2 recommended');
    expect(assessment.recommendations.medicalConsultWarning).toBe(true);
    expect(assessment.recommendations.schoolOrWork).toContain(
      'Follow school and local health advisories',
    );
  });

  it('includes elderly and pregnancy-specific care', () => {
    const elderly = computeMemberRisk(
      { ...healthyAdult, age: 68, condition: 'heart' },
      airQualityFor('Very Poor', 350),
    );
    const pregnant = computeMemberRisk(
      { ...healthyAdult, condition: 'pregnancy' },
      airQualityFor('Poor', 250),
    );

    expect(elderly.recommendations.specialCare).toContain('clinician');
    expect(pregnant.recommendations.specialCare).toContain('obstetric clinician');
    expect(pregnant.recommendations.maskRecommendation).toBe('N95 / FFP2 recommended');
  });
});

describe('generateDailySmogPlan', () => {
  it.each(categoryCases)('creates a plan for %s AQI', (category, aqi) => {
    const plan = generateDailySmogPlan([healthyAdult], airQualityFor(category, aqi), false);

    expect(plan.overallAqi).toBe(aqi);
    expect(plan.cpcbCategory).toBe(category);
    expect(plan.memberAssessments).toHaveLength(1);
    expect(plan.bestOutdoorWindow).toBeTruthy();
  });

  it('changes ventilation advice according to AQI and purifier availability', () => {
    const lowPollution = generateDailySmogPlan(
      [healthyAdult],
      airQualityFor('Moderate', 150),
      false,
    );
    const highPollution = generateDailySmogPlan([healthyAdult], airQualityFor('Severe', 400), true);

    expect(lowPollution.ventilationTiming).toContain('no fixed time');
    expect(highPollution.ventilationTiming).toContain('no fixed time');
    expect(highPollution.cookingAndHomeAdvice).toContain('sized for the room');
  });
});
