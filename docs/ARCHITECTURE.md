# BreatheWell — System Architecture

## Overview

BreatheWell is a client-side Progressive Web Application (PWA) built with React 18, TypeScript, and Vite 6. It provides city-level air-quality information, household-specific rule-based summaries, and general air-quality Q&A via Google Gemini 2.5 Flash. The app marks modeled AQI data and forecasts as estimates; it does not provide medical advice.

---

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Browser (React 18 + Vite)"]
        UI["UI Layer\nSidebar / TopHeader / OverviewDashboard\nModal & Drawer Components"]
        CTX["AppContext (React Context API)\nAQI, household, language,\ntracker, preferences, speech"]
        AQI["aqiService.ts\nWAQI station AQI when configured\nModeled local fallback\nCPCB category labels"]
        RISK["riskEngine.ts\nPersonalised risk = f(AQI) × vulnerability\n8 health condition tiers\nSmog Action Plan generator"]
        GEM["geminiService.ts\nGemini 2.5 Flash REST API\nSystem-prompt injection\nTimeout + error boundary\nFalls back → aiAssistant.ts"]
        LOCAL["aiAssistant.ts\nRule-based local replies\nEmergency routing\nDual-language (EN / HI)"]
        TRK["trackerService.ts\nLow-emission habit logger\nCO₂ & PM2.5 delta calc\nStreak + badge engine"]
        PDF["pdfGenerator.ts\njsPDF client-side export\nFamily smog plan PDF"]
        LS["localStorage\nHousehold profile\nTracker logs\nUser preferences"]
    end

    subgraph External["External APIs (CDN fetch)"]
        WAQI["WAQI API\napi.waqi.info\nCity query for supported cities"]
        GEMAPI["Google Gemini API\ngenerativelanguage.googleapis.com\nGemini 2.5 Flash"]
    end

    UI --> CTX
    CTX --> AQI
    CTX --> RISK
    CTX --> TRK
    CTX --> LS
    AQI -->|live feed| WAQI
    UI -->|AI chat drawer| GEM
    GEM -->|REST POST| GEMAPI
    GEM -->|fallback| LOCAL
    UI -->|PDF export| PDF
```

---

## Data Flow

### 1. App Initialisation

1. `AppProvider` reads household, checklist, activity, badge, and streak data from `localStorage`.
2. On initial load and when the selected city changes, `fetchLiveAqiFromWaqi()` requests WAQI data if a token is configured. The request times out after 4.5 seconds; absent a token or on request/response failure, it returns a labeled local estimate.
3. Live AQI values receive CPCB category labels. The app derives pollutant and some weather values from AQI or defaults; these are not station measurements. Hourly and daily curves are illustrative models, not station forecasts.
4. `generateDailySmogPlan()` in `riskEngine.ts` creates rule-based member summaries and a household plan. Its time intervals are illustrative; check current local data and public-health guidance.
5. AQI is not automatically polled. It is fetched on initial load and when the selected city changes.

### 2. Household Risk Summaries

The risk engine maps the AQI category and a household member's age/condition to an application-defined label and score from 1 to 10. The score is a heuristic for organizing guidance, not a validated health-risk prediction or clinical assessment. Vulnerability is flagged for children under 12, adults 60 and older, pregnancy, and selected health conditions.

| AQI Range | Category     |
| --------- | ------------ |
| 0–50      | Good         |
| 51–100    | Satisfactory |
| 101–200   | Moderate     |
| 201–300   | Poor         |
| 301–400   | Very Poor    |
| 401–500   | Severe       |

### 3. AI Assistant Pipeline

```
User Question
  → geminiService.ts (builds a prompt with live-or-estimated AQI and household context)
  → Gemini 2.5 Flash REST API (POST with x-goog-api-key header; 15 s timeout)
      ↓ success → generated text + suggested follow-up questions
      ↓ error / no key / locally handled question → aiAssistant.ts rule-based fallback
  → Response displayed in AskBreatheWellDrawer
```

### 4. Offline / Fallback Strategy

- **AQI Service**: Missing token or failed WAQI request → a modeled city estimate, marked as not live. The fallback is not a measurement.
- **AI Assistant**: Emergency keywords, selected common topics, missing Gemini key, or Gemini errors → rule-based local responses. This is not a retrieval system or clinical knowledge base.

---

## Directory Structure

```
promptwars/
├── docs/
│   └── ARCHITECTURE.md          ← You are here
├── src/
│   ├── components/              ← All UI components (no business logic)
│   │   ├── Sidebar.tsx
│   │   ├── TopHeader.tsx
│   │   ├── OverviewDashboard.tsx
│   │   ├── overview/              ← Focused dashboard cards
│   │   ├── AqiForecastView.tsx
│   │   ├── FamilyProfileView.tsx
│   │   ├── IndoorToolkitView.tsx
│   │   ├── LowEmissionTrackerView.tsx
│   │   ├── RoutePlannerView.tsx
│   │   ├── WeeklyReportView.tsx
│   │   ├── FloatingAssistantPill.tsx
│   │   ├── AskBreatheWellDrawer.tsx
│   │   ├── CustomizeModal.tsx
│   │   ├── FullPlanModal.tsx
│   │   ├── MemberDetailModal.tsx
│   │   └── AddMemberModal.tsx
│   ├── context/
│   │   └── AppContext.tsx        ← Central React Context state
│   ├── services/                 ← Pure business logic + API integrations
│   │   ├── aqiService.ts         ← WAQI API + CPCB AQI calc + diurnal curve
│   │   ├── geminiService.ts      ← Gemini 2.5 Flash REST integration
│   │   ├── aiAssistant.ts        ← Rule-based local assistant fallback
│   │   ├── riskEngine.ts         ← Personalised risk engine + plan generator
│   │   └── trackerService.ts     ← Low-emission habit + CO₂ calculator
│   ├── data/
│   │   ├── indoorHacks.ts        ← Indoor toolkit: hacks, myths, Corsi-Rosenthal
│   │   ├── routesData.ts         ← Commute route exposure comparison
│   │   └── personas.ts           ← Demo household presets
│   ├── types/
│   │   └── index.ts              ← All TypeScript data contracts
│   ├── utils/
│   │   └── pdfGenerator.ts       ← jsPDF client-side PDF export
│   ├── i18n/
│   │   └── translations.ts       ← EN + HI string tables
│   ├── App.tsx                   ← Root layout wiring
│   └── main.tsx                  ← Vite entry point
├── .env.example                  ← Required environment variable template
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Tech Stack

| Layer      | Technology                   | Rationale                                                |
| ---------- | ---------------------------- | -------------------------------------------------------- |
| Framework  | React 18 (Hooks)             | Component model for interactive household and AQI state  |
| Language   | TypeScript 5                 | Full type safety on AQI + risk domain models             |
| Build tool | Vite 6                       | HMR and production bundling                              |
| Styling    | Tailwind CSS 3               | Utility-first; zero runtime CSS overhead                 |
| Charts     | Recharts                     | Lightweight SVG diurnal forecast charts                  |
| PDF        | jsPDF                        | 100% client-side; no server or external service needed   |
| AI         | Google Gemini 2.5 Flash      | General air-quality Q&A                                  |
| AQI Data   | WAQI REST API                | Station AQI when configured; modeled estimates otherwise |
| State      | React Context + localStorage | Persists household and activity preferences              |

---

## API Integration Details

### WAQI (World Air Quality Index)

- **Endpoint**: `https://api.waqi.info/feed/{city}/?token={token}`
- **Auth**: Token via `VITE_WAQI_API_TOKEN` environment variable
- **Timeout**: 4.5-second `AbortController` timeout
- **Fallback**: Labeled modeled estimate if fetch fails or the token is missing
- **Limitations**: The app's pollutant concentrations and some weather fields are derived or defaulted values, not WAQI station measurements.

### Google Gemini 2.5 Flash

- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`
- **Auth**: API key via `VITE_GEMINI_API_KEY` or user-entered at runtime
- **Authentication**: API key sent in the `x-goog-api-key` request header
- **Prompt context**: AQI source, city, derived pollutant/weather values, household member details, and recent conversation history
- **Timeout**: 15-second `AbortController` with clean error boundary
- **Fallback**: Rule-based local assistant in `aiAssistant.ts`

---

## Environmental Compliance & Privacy

- Household profiles and runtime Gemini keys are stored in browser `localStorage`.
- Gemini requests include the user question, recent chat history, AQI context, and household details including names, ages, relationships, health conditions, and custom notes. This data is sent directly to Google's Gemini API when Gemini is used.
- `VITE_*` keys are bundled into the client and are visible to users. The WAQI token is sent in its API query string; the Gemini key is sent in a header. Neither is secret in a public client.
- For production, proxy credentialed API calls through a backend you control, restrict access, and avoid logging credentials or sensitive prompt data.

---

## Limitations

This application is an informational prototype, not a medical or clinical decision tool. Member risk scores, timing curves, and purifier sizing are application heuristics. Forecasts, derived pollutant values, route comparisons, and activity savings are estimates rather than measurements. Verify current local conditions and public-health guidance, and consult a qualified clinician for personal medical decisions.
