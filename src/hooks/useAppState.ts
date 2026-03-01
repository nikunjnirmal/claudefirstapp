import { useCallback, useEffect, useState } from 'react';
import type { AppState, Chore, ChoreCompletion, TeamMember } from '../types';
import { loadState, saveState } from '../utils/storage';

export function useAppState() {
  const [state, setState] = useState<AppState>(loadState);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // ── Team Members ──────────────────────────────────────────────────────────

  const MEMBER_COLORS = [
    'bg-blue-400',
    'bg-green-400',
    'bg-purple-400',
    'bg-orange-400',
    'bg-pink-400',
    'bg-teal-400',
    'bg-red-400',
    'bg-yellow-400',
  ];

  const addMember = useCallback((name: string) => {
    setState((prev) => {
      const color = MEMBER_COLORS[prev.teamMembers.length % MEMBER_COLORS.length];
      const member: TeamMember = {
        id: crypto.randomUUID(),
        name: name.trim(),
        color,
      };
      return { ...prev, teamMembers: [...prev.teamMembers, member] };
    });
  }, []);

  const removeMember = useCallback((memberId: string) => {
    setState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((m) => m.id !== memberId),
      // Remove them from any chore rotation
      chores: prev.chores.map((c) => ({
        ...c,
        assignedMemberIds: c.assignedMemberIds.filter((id) => id !== memberId),
      })),
    }));
  }, []);

  // ── Chores ────────────────────────────────────────────────────────────────

  const addChore = useCallback((chore: Omit<Chore, 'id'>) => {
    setState((prev) => ({
      ...prev,
      chores: [
        ...prev.chores,
        { ...chore, id: crypto.randomUUID() },
      ],
    }));
  }, []);

  const updateChore = useCallback((id: string, updates: Partial<Omit<Chore, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      chores: prev.chores.map((c) =>
        c.id === id ? { ...c, ...updates } : c,
      ),
    }));
  }, []);

  const removeChore = useCallback((choreId: string) => {
    setState((prev) => ({
      ...prev,
      chores: prev.chores.filter((c) => c.id !== choreId),
      completions: prev.completions.filter((c) => c.choreId !== choreId),
    }));
  }, []);

  // ── Completions ───────────────────────────────────────────────────────────

  const toggleComplete = useCallback(
    (choreId: string, date: string, completedByName?: string) => {
      setState((prev) => {
        const existing = prev.completions.find(
          (c) => c.choreId === choreId && c.date === date,
        );

        if (existing) {
          // Un-complete
          return {
            ...prev,
            completions: prev.completions.filter((c) => c.id !== existing.id),
          };
        } else {
          // Mark complete
          const completion: ChoreCompletion = {
            id: crypto.randomUUID(),
            choreId,
            date,
            completedAt: new Date().toISOString(),
            completedByName,
          };
          return { ...prev, completions: [...prev.completions, completion] };
        }
      });
    },
    [],
  );

  return {
    state,
    addMember,
    removeMember,
    addChore,
    updateChore,
    removeChore,
    toggleComplete,
  };
}
