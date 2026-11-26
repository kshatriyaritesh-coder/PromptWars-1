# 🌿 BreatheWell — Urban Air Quality Assistant

> **A calm Progressive Web App that helps Indian urban families respond to air pollution with city-level AQI data, personalized plans, and practical indoor-air tools.**

[![React](https://img.shields.io/badge/React-18-61dafb?style=flat&logo=react)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat&logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.4-646cff?style=flat&logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com)
[![Google Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-API-4285f4?style=flat&logo=google)](https://ai.google.dev)
[![WAQI](https://img.shields.io/badge/WAQI-Live_AQI-00b050?style=flat)](https://waqi.info)

---

## What It Does

BreatheWell is an India-first air quality companion built for urban families. It combines:

- **City-level WAQI AQI** for 8 Indian cities (Delhi NCR, Mumbai, Pune, Lucknow, Bengaluru, Kolkata, Patna, Hyderabad), with a clearly marked modeled estimate when live data is unavailable
- **Personalised household risk engine** — scores every family member (Aarav, Priya, Dadaji, etc.) against CPCB AQI bands using their age and health condition
- **General air-quality information** via Google Gemini 2.5 Flash, with a rule-based local assistant fallback for supported questions
- **Indoor air toolkit** — home checklist, cautious Corsi-Rosenthal DIY guidance, and an illustrative air-cleaner sizing estimate
- **Low-emission activity tracker** — log activities and track streaks with estimated CO₂ and PM2.5 savings
- **Bilingual support** — full English and Hindi (हिंदी) UI with one-tap language toggle
- **PDF export** — download the family's daily smog plan as a PDF, with data sources and estimates identified

---

## Architecture

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the data flow, directory structure, API integration details, and limitations.

```
User → React UI ↔ AppContext
                ↕                     ↕
         aqiService.ts           geminiService.ts
         (WAQI API live)         (Gemini 2.5 Flash)
                ↕                     ↓ fallback
         riskEngine.ts           aiAssistant.ts (local rules)
         (personalised plan)
```

---

## Tech Stack

| Category  | Tool                                                              |
| --------- | ----------------------------------------------------------------- |
| Framework | React 18 + TypeScript 5                                           |
| Build     | Vite 6.4 (Rollup)                                                 |
| Styling   | Tailwind CSS 3 (utility-first, zero runtime CSS)                  |
| Charts    | Recharts (illustrative modeled AQI pattern)                       |
| AI        | Google Gemini 2.5 Flash REST API                                  |
| AQI Data  | WAQI REST API when configured; otherwise labeled local estimates  |
| PDF       | jsPDF (100% client-side, no server)                               |
| State     | React Context + `localStorage` (with local AQI estimate fallback) |

---

## Setup — Step by Step

### Prerequisites

- **Node.js** v18 or above (`node -v`)
- **npm** v9 or above (`npm -v`)
- A free **WAQI API token** from [aqicn.org/data-platform/token](https://aqicn.org/data-platform/token/)
- A **Google Gemini API key** from [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/breathewell.git
cd breathewell
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your keys:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_WAQI_API_TOKEN=your_waqi_token_here
```

> **Note:** The app works without API keys — it falls back to a modeled local AQI estimate (not live station data) and a rule-based local assistant for supported questions.

### 4. Run locally

```bash
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 5. Production build

```bash
npm run build
npm run preview
```

---

## Environment Variables

| Variable              | Required    | Description                                         |
| --------------------- | ----------- | --------------------------------------------------- |
| `VITE_GEMINI_API_KEY` | Recommended | Google Gemini 2.5 Flash API key for air-quality Q&A |
| `VITE_WAQI_API_TOKEN` | Recommended | WAQI token for live station AQI data                |

Copy `.env.example` → `.env` and fill in your values. **Never commit `.env` to Git.**

---

## Features vs PRD Checklist

| PRD Feature                                                                 | Status |
| --------------------------------------------------------------------------- | ------ |
| CPCB 6-band AQI scale (0–500)                                               | ✅     |
| Live WAQI API feed for 8 Indian cities                                      | ✅     |
| Offline AQI fallback with a modeled, non-live estimate                      | ✅     |
| Modeled daily AQI pattern (not a station forecast)                          | ✅     |
| Personalised risk engine per household member                               | ✅     |
| Family vulnerability profiles (Aarav, Priya, Dadaji)                        | ✅     |
| Daily smog plan (illustrative intervals, mask, ventilation guidance)        | ✅     |
| PDF smog plan export (jsPDF)                                                | ✅     |
| Google Gemini 2.5 Flash AI assistant                                        | ✅     |
| Rule-based local assistant fallback for supported questions                 | ✅     |
| Emergency keyword escalation messaging                                      | ✅     |
| Indoor toolkit (checklist, CADR calculator, Corsi-Rosenthal DIY)            | ✅     |
| Low-emission activity tracker + estimated CO₂/PM2.5 savings                 | ✅     |
| Habit streaks and achievement badges                                        | ✅     |
| Illustrative route scenarios with exposure score comparison                 | ✅     |
| Weekly activity report with current AQI (no historical AQI storage)         | ✅     |
| English ↔ Hindi bilingual toggle                                            | ✅     |
| Senior mode (larger text)                                                   | ✅     |
| Text-to-speech audio narration                                              | ✅     |
| PWA service worker registration                                             | ✅     |
| Local-first household storage (Gemini requests may include profile context) | ✅     |
| Responsive layout (mobile + desktop)                                        | ✅     |

---

## Project Structure

```
promptwars/
├── docs/
│   └── ARCHITECTURE.md         System architecture, data flow, API details
├── src/
│   ├── components/             UI components (pure presentation)
│   ├── context/AppContext.tsx   Central React state (AQI, household, language)
│   ├── services/               Business logic + API integrations
│   │   ├── aqiService.ts       WAQI API, CPCB AQI calc, diurnal curve
│   │   ├── geminiService.ts    Gemini 2.5 Flash REST integration
│   │   ├── aiAssistant.ts      Rule-based local assistant fallback
│   │   ├── riskEngine.ts       Personalised risk + smog plan engine
│   │   └── trackerService.ts   Habit logger + CO₂ calculator
│   ├── data/                   Static domain data (hacks, routes, personas)
│   ├── types/index.ts          TypeScript data contracts
│   ├── utils/pdfGenerator.ts   jsPDF client-side export
│   └── i18n/translations.ts    EN + HI string tables
├── .env.example                Environment variable template (commit this)
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Gemini API Integration (Sponsor Tech)

BreatheWell uses Google Gemini 2.5 Flash as the AI backbone for the **Ask BreatheWell** chat drawer.

**How it's integrated (`src/services/geminiService.ts`):**

1. **Context-grounded system prompt** — Gemini requests include the current live or estimated AQI, city, household context, and conversation history. Pollutant concentrations are labeled estimates, not station measurements.
2. **General guidance prompt** — asks the model to explain uncertainty, avoid medical diagnosis, and direct urgent symptoms to emergency services
3. **Emergency triage routing** — keywords like "chest pain" or "breathing difficulty" trigger immediate escalation messaging
4. **15-second `AbortController` timeout** — prevents hanging on slow connections
5. **Typed response parsing** — extracts generated text from the Gemini response and validates that it is present
6. **Automatic fallback** — if Gemini is unavailable, the rule-based local assistant in `aiAssistant.ts` responds to supported topics

**Runtime API key entry** — users can paste their Gemini API key directly in the chat drawer. It is stored in that browser's `localStorage` and sent to Google's Gemini API; client-side storage does not make the key private.

---

## Privacy & Compliance

- Household profiles are stored in the browser's **`localStorage`**.
- When Gemini is used, the request includes the user's question and recent conversation history, AQI context, and household member details used by the assistant (including names, ages, relationships, health conditions, and custom notes). This data is sent directly to Google's Gemini API.
- API keys can be supplied through `.env` or runtime input; client-side values are visible to users and are not secrets.

---

## Security

The app is a browser-based client, so any `VITE_*` value is included in the client bundle and can be inspected by users. A Gemini key entered at runtime is also stored in that browser's `localStorage` and sent to Google from the browser in the `x-goog-api-key` request header. Moving the key from the URL to a header avoids exposing it in URL logs, but does **not** make a client-side key secret. Gemini requests also include the data described in [Privacy & Compliance](#privacy--compliance). The WAQI token is likewise public in this client build and is currently sent as a query parameter to the WAQI API.

For production deployments, proxy Gemini and WAQI requests through a backend you control if their credentials must remain private. Keep secrets in server-side storage, enforce authentication and request/rate limits, and avoid logging credentials or sensitive prompt data. Treat any key used directly in a public client as exposed and restrict or rotate it as needed.

---

## Limitations

This project is an informational prototype, not a medical or clinical decision tool. Member risk scores and AQI timing curves are application heuristics; forecasts, derived pollutant values, route comparisons, and activity savings are estimates rather than measurements. Check current local monitoring and public-health guidance, and consult a qualified clinician for personal medical decisions.

---

## License

MIT © BreatheWell Team — Hackathon Project
