import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  UserHousehold,
  FamilyMember,
  AirQualityData,
  DailySmogPlan,
  LowEmissionActivity,
  Badge,
} from '../types';
import { PERSONA_PRESETS } from '../data/personas';
import { fetchCityAirQuality, fetchLiveAqiFromWaqi } from '../services/aqiService';
import { generateDailySmogPlan } from '../services/riskEngine';
import { INITIAL_LOGS, INITIAL_BADGES } from '../services/trackerService';
import { translations } from '../i18n/translations';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  t: typeof translations.en;
  selectedPersonaId: string;
  selectPersona: (personaId: string) => void;
  household: UserHousehold;
  updateHousehold: (updated: Partial<UserHousehold>) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (id: string) => void;
  updateFamilyMember: (member: FamilyMember) => void;
  aqiData: AirQualityData;
  setCity: (city: string) => void;
  dailyPlan: DailySmogPlan;
  completedHacks: Record<string, boolean>;
  toggleHackCompleted: (hackId: string) => void;
  emissionLogs: LowEmissionActivity[];
  addEmissionLog: (log: Omit<LowEmissionActivity, 'id' | 'date'>) => void;
  badges: Badge[];
  streakDays: number;
  seniorMode: boolean;
  toggleSeniorMode: () => void;
  isReadingAloud: boolean;
  speakText: (text: string) => boolean;
  stopSpeaking: () => void;
  alertNotification: string | null;
  dismissAlert: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
let familyMemberId = 0;
let emissionLogId = 0;
const STREAK_CALENDAR_REFRESH_MS = 60_000;

interface ActivityStreak {
  days: number;
  lastLogDate: string | null;
}

interface StreakCalendar {
  today: string;
  yesterday: string;
}

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStreakCalendar(): StreakCalendar {
  const today = new Date();
  return {
    today: getLocalDateKey(today),
    yesterday: getLocalDateKey(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
    ),
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('priya');

  const [household, setHousehold] = useLocalStorage<UserHousehold>(
    'saans_household',
    PERSONA_PRESETS[0].household,
  );
  const language = household.language || 'en';
  const seniorMode = household.seniorMode || false;

  const [aqiData, setAqiData] = useState<AirQualityData>(() => {
    return fetchCityAirQuality(household.city || 'Delhi NCR');
  });

  const dailyPlan = useMemo(
    () => generateDailySmogPlan(household.members, aqiData, household.indoorPurifierCount > 0),
    [household.members, household.indoorPurifierCount, aqiData],
  );

  const [completedHacks, setCompletedHacks] = useLocalStorage<Record<string, boolean>>(
    'saans_hacks',
    {},
  );

  const [emissionLogs, setEmissionLogs] = useLocalStorage<LowEmissionActivity[]>(
    'saans_logs',
    INITIAL_LOGS,
  );

  const [badges, setBadges] = useLocalStorage<Badge[]>('saans_badges', INITIAL_BADGES);
  const [streakState, setStreakState] = useLocalStorage<ActivityStreak>('saans_streak', {
    days: 0,
    lastLogDate: null,
  });
  const [streakCalendar, setStreakCalendar] = useState(getStreakCalendar);
  const streakDays =
    streakState.lastLogDate === streakCalendar.today ||
    streakState.lastLogDate === streakCalendar.yesterday
      ? streakState.days
      : 0;
  const [dismissedAlertKey, setDismissedAlertKey] = useState<string | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const alertKey =
    aqiData.city === household.city && aqiData.aqi >= household.alertThreshold
      ? `${aqiData.city}|${aqiData.aqi}|${aqiData.lastUpdated}|${household.alertThreshold}|${language}`
      : null;

  if (alertKey === null && dismissedAlertKey !== null) {
    setDismissedAlertKey(null);
  }

  const alertNotification =
    alertKey && dismissedAlertKey !== alertKey
      ? language === 'hi'
        ? `⚠️ चेतावनी: ${household.city} में AQI ${aqiData.aqi} (${aqiData.cpcbCategory}) आपके अलर्ट थ्रेशोल्ड (${household.alertThreshold}) तक पहुंच गया है या उससे अधिक है।`
        : `⚠️ Smog Alert: AQI in ${household.city} is ${aqiData.aqi} (${aqiData.cpcbCategory}), at or above your alert threshold of ${household.alertThreshold}.`
      : null;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const currentCalendar = getStreakCalendar();
      setStreakCalendar((previous) =>
        previous.today === currentCalendar.today ? previous : currentCalendar,
      );
    }, STREAK_CALENDAR_REFRESH_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchLiveAqiFromWaqi(household.city).then((newAqi) => {
      if (!isMounted) return;
      setAqiData(newAqi);
    });

    return () => {
      isMounted = false;
    };
  }, [household.city]);

  const setLanguage = useCallback(
    (lang: 'en' | 'hi') => {
      setHousehold((prev) => ({ ...prev, language: lang }));
    },
    [setHousehold],
  );

  const toggleSeniorMode = useCallback(() => {
    setHousehold((h) => ({ ...h, seniorMode: !h.seniorMode }));
  }, [setHousehold]);

  const selectPersona = useCallback(
    (personaId: string) => {
      const preset = PERSONA_PRESETS.find((p) => p.id === personaId);
      if (!preset) return;
      setSelectedPersonaId(personaId);
      setHousehold({ ...preset.household });
      const newAqi = fetchCityAirQuality(preset.household.city);
      setAqiData(newAqi);
    },
    [setHousehold],
  );

  const updateHousehold = useCallback(
    (updated: Partial<UserHousehold>) => {
      setHousehold((prev) => ({ ...prev, ...updated }));
    },
    [setHousehold],
  );

  const setCity = useCallback(
    (city: string) => {
      updateHousehold({ city });
    },
    [updateHousehold],
  );

  const addFamilyMember = useCallback(
    (member: Omit<FamilyMember, 'id'>) => {
      const newMember: FamilyMember = {
        ...member,
        id: `m-${Date.now()}-${familyMemberId++}`,
      };
      setHousehold((prev) => ({
        ...prev,
        members: [...prev.members, newMember],
      }));
    },
    [setHousehold],
  );

  const removeFamilyMember = useCallback(
    (id: string) => {
      setHousehold((prev) => {
        if (prev.members.length <= 1 || !prev.members.some((member) => member.id === id)) {
          return prev;
        }
        return {
          ...prev,
          members: prev.members.filter((member) => member.id !== id),
        };
      });
    },
    [setHousehold],
  );

  const updateFamilyMember = useCallback(
    (member: FamilyMember) => {
      setHousehold((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === member.id ? member : m)),
      }));
    },
    [setHousehold],
  );

  const toggleHackCompleted = useCallback(
    (hackId: string) => {
      setCompletedHacks((prev) => ({
        ...prev,
        [hackId]: !prev[hackId],
      }));
    },
    [setCompletedHacks],
  );

  const addEmissionLog = useCallback(
    (log: Omit<LowEmissionActivity, 'id' | 'date'>) => {
      const now = new Date();
      const today = getLocalDateKey(now);
      const yesterday = getLocalDateKey(
        new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1),
      );
      const nextStreakDays =
        streakState.lastLogDate === today
          ? streakState.days
          : streakState.lastLogDate === yesterday
            ? streakState.days + 1
            : 1;
      const metroTrips =
        emissionLogs.filter((activity) => activity.type === 'metro').length +
        (log.type === 'metro' ? 1 : 0);
      const cleanCookingLogs =
        emissionLogs.filter((activity) => activity.type === 'induction_lpg').length +
        (log.type === 'induction_lpg' ? 1 : 0);
      const newLog: LowEmissionActivity = {
        ...log,
        id: `log-${now.getTime()}-${emissionLogId++}`,
        date: now.toLocaleString(),
        recordedAt: now.toISOString(),
      };
      setEmissionLogs((prev) => [newLog, ...prev]);
      if (streakState.lastLogDate !== today) {
        setStreakState({ days: nextStreakDays, lastLogDate: today });
      }

      setBadges((prev) =>
        prev.map((b) => {
          if (b.id === 'badge-metro-first') {
            const next = Math.min(b.maxProgress, metroTrips);
            return { ...b, progress: next, unlocked: next >= b.maxProgress };
          }
          if (b.id === 'badge-zero-smoke') {
            const next = Math.min(b.maxProgress, cleanCookingLogs);
            return { ...b, progress: next, unlocked: next >= b.maxProgress };
          }
          if (b.id === 'badge-co2-century') {
            const next = Math.min(b.maxProgress, b.progress + log.co2SavedKg);
            return { ...b, progress: next, unlocked: next >= b.maxProgress };
          }
          if (b.id === 'badge-pm-shield') {
            const next = Math.min(b.maxProgress, b.progress + log.pmSavedGrams);
            return { ...b, progress: next, unlocked: next >= b.maxProgress };
          }
          if (b.id === 'badge-streak-7') {
            const next = Math.min(b.maxProgress, nextStreakDays);
            return { ...b, progress: next, unlocked: next >= b.maxProgress };
          }
          return b;
        }),
      );
    },
    [emissionLogs, setEmissionLogs, setBadges, setStreakState, streakState],
  );

  const speakText = useCallback(
    (text: string) => {
      if (!('speechSynthesis' in window)) {
        return false;
      }
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      utterance.onstart = () => setIsReadingAloud(true);
      utterance.onend = () => setIsReadingAloud(false);
      utterance.onerror = () => setIsReadingAloud(false);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [language],
  );

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReadingAloud(false);
  }, []);

  const dismissAlert = useCallback(() => setDismissedAlertKey(alertKey), [alertKey]);

  const t = translations[language];

  const contextValue = useMemo<AppContextType>(
    () => ({
      activeTab,
      setActiveTab,
      language,
      setLanguage,
      t,
      selectedPersonaId,
      selectPersona,
      household,
      updateHousehold,
      addFamilyMember,
      removeFamilyMember,
      updateFamilyMember,
      aqiData,
      setCity,
      dailyPlan,
      completedHacks,
      toggleHackCompleted,
      emissionLogs,
      addEmissionLog,
      badges,
      streakDays,
      seniorMode,
      toggleSeniorMode,
      isReadingAloud,
      speakText,
      stopSpeaking,
      alertNotification,
      dismissAlert,
    }),
    [
      activeTab,
      language,
      t,
      selectedPersonaId,
      selectPersona,
      household,
      updateHousehold,
      addFamilyMember,
      removeFamilyMember,
      updateFamilyMember,
      aqiData,
      setCity,
      dailyPlan,
      completedHacks,
      toggleHackCompleted,
      emissionLogs,
      addEmissionLog,
      badges,
      streakDays,
      seniorMode,
      toggleSeniorMode,
      isReadingAloud,
      speakText,
      stopSpeaking,
      alertNotification,
      dismissAlert,
      setLanguage,
    ],
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
