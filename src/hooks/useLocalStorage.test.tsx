import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logWarning } from '../utils/logger';
import { useLocalStorage } from './useLocalStorage';

vi.mock('../utils/logger', () => ({ logWarning: vi.fn() }));

describe('useLocalStorage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('uses the typed initial value and logs malformed saved JSON', () => {
    localStorage.setItem('test-value', '{bad json');

    const { result } = renderHook(() => useLocalStorage('test-value', { count: 3 }));

    expect(result.current[0]).toEqual({ count: 3 });
    expect(logWarning).toHaveBeenCalledWith('useLocalStorage(test-value)', expect.any(SyntaxError));
  });

  it('falls back when reading storage fails and still updates in-memory state', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const { result } = renderHook(() => useLocalStorage('test-value', 'fallback'));

    expect(result.current[0]).toBe('fallback');
    act(() => result.current[1]('updated'));
    expect(result.current[0]).toBe('updated');
    expect(logWarning).toHaveBeenCalledWith('useLocalStorage(test-value)', expect.any(Error));
  });

  it('keeps state usable when persistence fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });

    const { result } = renderHook(() => useLocalStorage('test-value', 'initial'));

    act(() => result.current[1]('updated'));

    expect(result.current[0]).toBe('updated');
    expect(logWarning).toHaveBeenCalledWith('useLocalStorage(test-value)', expect.any(Error));
  });
});
