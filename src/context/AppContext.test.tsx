import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from './AppContext';

const providerWrapper = ({ children }: { children: React.ReactNode }) => (
  <AppProvider>{children}</AppProvider>
);

describe('AppContext family invariants', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubEnv('VITE_WAQI_API_TOKEN', '');
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('does not allow the last household member to be removed', async () => {
    const { result } = renderHook(() => useApp(), { wrapper: providerWrapper });
    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      for (const member of result.current.household.members.slice(0, -1)) {
        result.current.removeFamilyMember(member.id);
      }
    });

    const remainingMember = result.current.household.members[0];
    act(() => result.current.removeFamilyMember(remainingMember.id));

    expect(result.current.household.members).toHaveLength(1);
    expect(result.current.household.members[0].id).toBe(remainingMember.id);
  });

  it('counts unique consecutive activity days instead of counting each log as a day', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T10:00:00.000Z'));
    const { result } = renderHook(() => useApp(), { wrapper: providerWrapper });
    await act(async () => {
      await Promise.resolve();
    });

    const activity = {
      type: 'metro' as const,
      title: 'Metro ride',
      titleHi: 'मेट्रो यात्रा',
      co2SavedKg: 1.8,
      pmSavedGrams: 12,
      details: 'Logged metro commute',
      detailsHi: 'मेट्रो यात्रा दर्ज की',
    };

    act(() => result.current.addEmissionLog(activity));
    act(() => result.current.addEmissionLog(activity));
    expect(result.current.streakDays).toBe(1);

    vi.setSystemTime(new Date('2026-11-27T10:00:00.000Z'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    act(() => result.current.addEmissionLog(activity));
    expect(result.current.streakDays).toBe(2);

    vi.setSystemTime(new Date('2026-11-29T10:00:00.000Z'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    act(() => result.current.addEmissionLog(activity));
    expect(result.current.streakDays).toBe(1);
    expect(result.current.badges.find((badge) => badge.id === 'badge-streak-7')?.progress).toBe(1);
    expect(result.current.badges.find((badge) => badge.id === 'badge-metro-first')).toMatchObject({
      progress: 3,
      unlocked: true,
    });

    act(() =>
      result.current.addEmissionLog({
        ...activity,
        type: 'induction_lpg',
        title: 'Clean cooking',
        titleHi: 'स्वच्छ खाना पकाना',
      }),
    );
    expect(result.current.badges.find((badge) => badge.id === 'badge-zero-smoke')?.progress).toBe(
      1,
    );
    expect(result.current.emissionLogs[0].recordedAt).toBe('2026-11-29T10:01:00.000Z');
  });

  it('expires a streak after a missed day while the app remains open', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-26T10:00:00.000Z'));
    localStorage.setItem('saans_streak', JSON.stringify({ days: 3, lastLogDate: '2026-11-26' }));
    const { result } = renderHook(() => useApp(), { wrapper: providerWrapper });
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.streakDays).toBe(3);

    vi.setSystemTime(new Date('2026-11-28T10:00:00.000Z'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    expect(result.current.streakDays).toBe(0);
  });
});
