import { describe, expect, it, vi } from 'vitest';
import { AirQualityData, FamilyMember } from '../types';
import { fetchCityAirQuality } from './aqiService';
import { generateAssistantReply } from './aiAssistant';
import { askGeminiOrLocalAssistant } from './geminiService';

const member: FamilyMember = {
  id: 'member-1',
  name: 'Asha',
  age: 35,
  relationship: 'Self',
  condition: 'none',
};
const aqiData: AirQualityData = fetchCityAirQuality('Delhi NCR');

describe('askGeminiOrLocalAssistant', () => {
  it('uses the Gemini response when a valid candidate is returned', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [
            { content: { parts: [{ text: 'First sentence.' }, { text: 'Second sentence.' }] } },
          ],
        }),
      }),
    );

    const result = await askGeminiOrLocalAssistant({
      question: 'Tell me something about clean city air.',
      aqiData,
      members: [member],
      language: 'en',
      customApiKey: 'test-key',
    });

    expect(result).toMatchObject({
      replyText: 'First sentence.\nSecond sentence.',
      isGeminiPowered: true,
      isWarning: false,
    });
  });

  it('falls back to the local answer when Gemini fetch rejects', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network unavailable'));
    vi.stubGlobal('fetch', fetchMock);
    const payload = {
      question: 'Tell me something about clean city air.',
      aqiData,
      members: [member],
      language: 'en' as const,
      customApiKey: 'test-key',
    };

    const actual = await askGeminiOrLocalAssistant(payload);
    const expected = generateAssistantReply(payload.question, payload);
    expect(actual).toEqual({ ...expected, isGeminiPowered: false });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      expect.objectContaining({
        headers: expect.objectContaining({ 'x-goog-api-key': 'test-key' }),
      }),
    );
  });

  it('falls back to the local answer on an unsuccessful HTTP response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => 'server error',
      }),
    );
    const actual = await askGeminiOrLocalAssistant({
      question: 'Tell me about clean city air.',
      aqiData,
      members: [member],
      language: 'hi',
      customApiKey: 'test-key',
    });
    const expected = generateAssistantReply('Tell me about clean city air.', {
      aqiData,
      members: [member],
      language: 'hi',
    });

    expect(actual).toEqual({ ...expected, isGeminiPowered: false });
  });

  it('uses the local responder when no API key is configured', async () => {
    const payload = {
      question: 'Tell me something about clear air.',
      aqiData,
      members: [member],
      language: 'en' as const,
      customApiKey: '',
    };
    const actual = await askGeminiOrLocalAssistant(payload);
    expect(actual.isGeminiPowered).toBe(false);
    expect(actual.replyText).toBe(generateAssistantReply(payload.question, payload).replyText);
  });

  it('falls back when Gemini returns no usable candidate text', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 42 }] } }] }),
      }),
    );
    const question = 'Tell me something about clean city air.';

    const result = await askGeminiOrLocalAssistant({
      question,
      aqiData,
      members: [member],
      language: 'en',
      customApiKey: 'test-key',
    });

    expect(result.isGeminiPowered).toBe(false);
    expect(result.replyText).toBe(
      generateAssistantReply(question, { aqiData, members: [member], language: 'en' }).replyText,
    );
  });
});
