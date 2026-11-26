import { AirQualityData, FamilyMember } from '../types';
import { generateAssistantReply } from './aiAssistant';
import { EMERGENCY_KEYWORDS, GEMINI_EMERGENCY_REPLY_TEXT } from '../constants/emergency';
import { GEMINI_REQUEST_TIMEOUT_MS } from '../constants/timeouts';

interface GeminiRequestPayload {
  question: string;
  aqiData: AirQualityData;
  members: FamilyMember[];
  language: 'en' | 'hi';
  customApiKey?: string;
  conversationHistory?: Array<{ sender: 'user' | 'assistant'; text: string }>;
}

interface GeminiResponse {
  replyText: string;
  isWarning: boolean;
  suggestedQuestions: string[];
  isGeminiPowered: boolean;
}

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: unknown }>;
    };
  }>;
}

/** Converts the local assistant result into the Gemini service response shape. */
function createLocalFallback(
  question: string,
  aqiData: AirQualityData,
  members: FamilyMember[],
  language: 'en' | 'hi',
): GeminiResponse {
  const fallback = generateAssistantReply(question, { aqiData, members, language });
  return {
    replyText: fallback.replyText,
    isWarning: fallback.isWarning,
    suggestedQuestions: fallback.suggestedQuestions,
    isGeminiPowered: false,
  };
}

export async function askGeminiOrLocalAssistant(
  payload: GeminiRequestPayload,
): Promise<GeminiResponse> {
  const { question, aqiData, members, language, customApiKey, conversationHistory = [] } = payload;
  const isHi = language === 'hi';

  const lowerQ = question.toLowerCase();
  const isEmergency = EMERGENCY_KEYWORDS.some((kw) => lowerQ.includes(kw));

  if (isEmergency) {
    return {
      replyText: isHi ? GEMINI_EMERGENCY_REPLY_TEXT.hi : GEMINI_EMERGENCY_REPLY_TEXT.en,
      isWarning: true,
      suggestedQuestions: isHi
        ? ['इनहेलर का सही उपयोग कैसे करें?', 'स्मॉग में प्राथमिक उपचार क्या है?']
        : ['How to properly use an inhaler spacer?', 'Emergency steps for severe smog spikes?'],
      isGeminiPowered: false,
    };
  }

  const normalizedQuestion = question
    .toLowerCase()
    .replace(/\baqiiis\b/g, 'aqi')
    .replace(/\baqiis\b/g, 'aqi')
    .replace(/\baqii\b/g, 'aqi');
  const mentionedAqiMatch = normalizedQuestion.match(/\baqi\s*(?:is|at|=|of|:)?\s*(\d{2,4})/i);
  const asksAqiAction =
    /(?:what\s+(?:should|do|can|will)|need\s+(?:to\s+)?do|i\s+need|guidance|advice|safe|precaution)/i.test(
      normalizedQuestion,
    );

  if (mentionedAqiMatch && asksAqiAction) {
    return createLocalFallback(question, aqiData, members, language);
  }

  const directLocalPatterns = [
    /\b(child|children|kid|kids|school)\b/i,
    /(?:स्कूल|बच्च)/i,
    /\b(mask|n95|ffp2)\b/i,
    /(?:मास्क)/i,
    /\b(purifier|plant|window|ventilation|walk|morning)\b/i,
    /(?:प्यूरीफायर|पौध|खिड़क|हवा|टहल|सुबह)/i,
  ];

  if (directLocalPatterns.some((pattern) => pattern.test(question))) {
    return createLocalFallback(question, aqiData, members, language);
  }

  const apiKey = customApiKey?.trim() || import.meta.env.VITE_GEMINI_API_KEY?.trim() || '';

  if (!apiKey) {
    return createLocalFallback(question, aqiData, members, language);
  }

  try {
    const membersSummary = members
      .map(
        (m) =>
          `- ${m.name}: Age ${m.age}, Relationship: ${m.relationship}, Vulnerability: ${m.condition}${m.customNotes ? ` (${m.customNotes})` : ''}`,
      )
      .join('\n');

    const systemPrompt = `You are BreatheWell AI, providing general air-quality and exposure-prevention information. You are not a clinician and do not diagnose conditions or prescribe treatment.

Conversation behavior:
- Act as a helpful, conversational assistant and remember the conversation context.
- Answer general follow-ups naturally, especially when they refer to a previous answer.
- Stay grounded in the AQI source and household context below; do not describe an estimate as live data.
- Explain uncertainty; pollutant concentrations are modeled estimates, not station measurements, and weather fields may also be estimates.
- Do not promise that a purifier, mask, ventilation schedule, or activity choice will make exposure or health risk safe.
- Do not give fixed outdoor or ventilation times as universally safe; advise checking current local AQI and public-health guidance.
- For urgent or severe symptoms, advise seeking emergency medical help. For individual medical decisions, recommend a qualified clinician.
- If the user asks about a topic outside air quality or health, answer briefly and then gently connect it to their request or BreatheWell context where relevant.

Current AQI and Atmospheric Context:
- AQI source: ${aqiData.isLive ? 'Live WAQI station reading' : 'Local estimate (not live station data)'}
- Pollutant concentrations are estimated from AQI and are not station measurements.
- City: ${aqiData.city}
- Station: ${aqiData.stationName}${aqiData.stationDistanceKm === null ? '' : ` (${aqiData.stationDistanceKm} km away)`}
- Current AQI: ${aqiData.aqi} (${aqiData.cpcbCategory})
- Primary Pollutant: ${aqiData.dominantPollutant} (${aqiData.pollutants.pm25.value} µg/m³)
- Meteorology (may include estimates): ${aqiData.weather.temp}°C, ${aqiData.weather.humidity}% Humidity, Wind ${aqiData.weather.windSpeedKmH} km/h ${aqiData.weather.windDirection}
- Boundary Layer Inversion: ${aqiData.weather.inversionRisk}
- Household Profile:
${membersSummary}

Core Guidelines:
1. For particulate protection, discuss well-fitting certified respirators as an option and note that fit and appropriate use affect protection.
2. Base ventilation advice on current outdoor air and indoor sources; never advise blocking ventilation required for fuel-burning appliances.
3. Recommend selecting and maintaining air cleaners according to room size and manufacturer instructions; do not promise a specific indoor pollutant level.
4. If asked in Hindi, respond fluently in Hindi with Devanagari script. If asked in English, respond in English.
5. Keep responses clear, empathetic, and concise (under 180 words), and distinguish general guidance from medical advice.`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), GEMINI_REQUEST_TIMEOUT_MS);

    const response = await (async (): Promise<Response> => {
      const endpoint =
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
      try {
        return await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              ...conversationHistory
                .slice(-10)
                .filter(
                  (message, index) =>
                    !(index === 0 && message.sender === 'assistant') &&
                    (message.text || '').trim().length > 0,
                )
                .map((message) => ({
                  role: message.sender === 'user' ? 'user' : 'model',
                  parts: [{ text: message.text }],
                })),
              {
                role: 'user',
                parts: [
                  {
                    text: `${systemPrompt}\n\nUser Question: ${question}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.35,
              maxOutputTokens: 600,
            },
          }),
        });
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Gemini API error: ${response.status}${errorText ? ` - ${errorText.slice(0, 200)}` : ''}`,
      );
    }

    const data: GeminiApiResponse = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter((text): text is string => typeof text === 'string' && text.length > 0)
      .join('\n');

    if (!generatedText) {
      throw new Error('Empty Gemini response parts');
    }

    const suggested = isHi
      ? ['प्यूरीफायर रात में कैसे चलाएं?', 'बच्चों के लिए N95 मास्क गाइड', 'सुबह टहलने का सही समय']
      : [
          'Should I run purifier on sleep mode?',
          'Pediatric N95 fitting guidelines',
          'Best time for outdoor errands',
        ];

    return {
      replyText: generatedText.trim(),
      isWarning: false,
      suggestedQuestions: suggested,
      isGeminiPowered: true,
    };
  } catch {
    return createLocalFallback(question, aqiData, members, language);
  }
}
