import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useReactions } from '../hooks/useReactions';

const STORAGE_KEY = 'metacritic-tracker-reactions';

describe('useReactions', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with empty reactions', () => {
    const { result } = renderHook(() => useReactions());
    expect(Object.keys(result.current.reactions)).toHaveLength(0);
  });

  it('sets a reaction', () => {
    const { result } = renderHook(() => useReactions());

    act(() => {
      result.current.setReaction(1, 'interested');
    });

    expect(result.current.getReaction(1)?.status).toBe('interested');
    // Check persistence
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored['1'].status).toBe('interested');
  });

  it('clears a reaction with null status', () => {
    const { result } = renderHook(() => useReactions());

    act(() => {
      result.current.setReaction(1, 'watched');
    });
    expect(result.current.getReaction(1)?.status).toBe('watched');

    act(() => {
      result.current.setReaction(1, null);
    });
    expect(result.current.getReaction(1)).toBeUndefined();
  });

  it('clears a reaction with clearReaction', () => {
    const { result } = renderHook(() => useReactions());

    act(() => {
      result.current.setReaction(2, 'not_interested');
    });
    expect(result.current.getReaction(2)?.status).toBe('not_interested');

    act(() => {
      result.current.clearReaction(2);
    });
    expect(result.current.getReaction(2)).toBeUndefined();
  });

  it('counts reactions correctly', () => {
    const { result } = renderHook(() => useReactions());

    act(() => {
      result.current.setReaction(1, 'interested');
      result.current.setReaction(2, 'watched');
      result.current.setReaction(3, 'interested');
      result.current.setReaction(4, 'not_interested');
    });

    const counts = result.current.getReactionCounts();
    expect(counts.interested).toBe(2);
    expect(counts.watched).toBe(1);
    expect(counts.not_interested).toBe(1);
  });
});
