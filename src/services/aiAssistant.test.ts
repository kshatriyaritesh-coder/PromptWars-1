import { describe, expect, it } from 'vitest';
import { FamilyMember } from '../types';
import { fetchCityAirQuality } from './aqiService';
import { generateAssistantReply } from './aiAssistant';

const member: FamilyMember = {
  id: 'member-1',
  name: 'Asha',
  age: 35,
  relationship: 'Self',
  condition: 'none',
};
const aqiData = fetchCityAirQuality('Delhi NCR');

function reply(question: string, language: 'en' | 'hi') {
  return generateAssistantReply(question, { aqiData, members: [member], language });
}

describe('generateAssistantReply', () => {
  it.each([
    ['en', 'I have chest pain', 'URGENT MEDICAL NOTICE'],
    ['hi', 'मुझे छाती में दर्द है', 'आपातकालीन चिकित्सा चेतावनी'],
  ] as const)('handles emergency questions in %s', (language, question, expected) => {
    const result = reply(question, language);
    expect(result.isWarning).toBe(true);
    expect(result.replyText).toContain(expected);
  });

  it.each([
    ['en', 'What should my child do at school?', 'Pediatric N95/FFP2'],
    ['hi', 'बच्चों को स्कूल में क्या सावधानी रखनी चाहिए?', 'बच्चों के लिए आज की योजना'],
  ] as const)('handles child guidance in %s', (language, question, expected) => {
    expect(reply(question, language).replyText).toContain(expected);
  });

  it.each([
    ['en', 'Which mask should I wear?', 'N95 / FFP2'],
    ['hi', 'कौन सा मास्क पहनना चाहिए?', 'N95 / FFP2'],
  ] as const)('handles mask guidance in %s', (language, question, expected) => {
    expect(reply(question, language).replyText).toContain(expected);
  });

  it.each([
    ['en', 'AQI is 350 what should I do?', 'AQI **350 (Very Poor)** is very poor'],
    ['hi', 'AQI 350 पर क्या करना चाहिए?', 'AQI **350 (बहुत खराब (Very Poor))**'],
  ] as const)('handles numeric AQI guidance in %s', (language, question, expected) => {
    const result = reply(question, language);
    expect(result.isWarning).toBe(true);
    expect(result.replyText).toContain(expected);
  });

  it.each([
    ['en', 'AQI is 250 what should I do?', 'AQI **250 (Poor)**'],
    ['hi', 'AQI 250 पर क्या करना चाहिए?', 'AQI **250 (खराब (Poor))**'],
    ['en', 'AQI is 450 what should I do?', 'CPCB Severe band'],
    ['hi', 'AQI 450 पर क्या करना चाहिए?', 'AQI 450 CPCB के गंभीर (Severe) स्तर'],
  ] as const)(
    'uses the correct CPCB category for %s numeric guidance',
    (language, question, expected) => {
      const result = reply(question, language);
      expect(result.isWarning).toBe(true);
      expect(result.replyText).toContain(expected);
    },
  );

  it('handles AQI guidance in the moderate range without warning', () => {
    const result = reply('AQI is 150 what should I do?', 'en');
    expect(result.isWarning).toBe(false);
    expect(result.replyText).toContain('AQI **150 (Moderate)**');
  });
});
