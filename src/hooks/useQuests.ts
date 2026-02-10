"use client";

import { useState, useEffect, useCallback } from "react";

interface Quest {
  id: string;
  type: "tap" | "time" | "social";
  title: string;
  description: string;
  target: number;
  reward: { itemType: string; quantity: number };
  energyCost: number;
  progress: number;
  completed: boolean;
}

interface QuestsState {
  quests: Quest[];
  energy: number;
  maxEnergy: number;
  isLoading: boolean;
}

export function useQuests(isLoggedIn: boolean) {
  const [state, setState] = useState<QuestsState>({
    quests: [],
    energy: 0,
    maxEnergy: 100,
    isLoading: true,
  });

  const fetchQuests = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch("/api/quests");
      if (!res.ok) throw new Error("Failed to fetch quests");
      const data = await res.json();
      setState({
        quests: data.quests,
        energy: data.energy,
        maxEnergy: data.maxEnergy,
        isLoading: false,
      });
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchQuests();
  }, [fetchQuests]);

  const updateProgress = useCallback(
    async (questId: string, progress: number, startTimestamp: number) => {
      const res = await fetch("/api/quests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questId, progress, startTimestamp }),
      });
      const data = await res.json();

      if (data.progress !== undefined) {
        setState((prev) => ({
          ...prev,
          quests: prev.quests.map((q) =>
            q.id === questId
              ? { ...q, progress: data.progress, completed: data.completed }
              : q
          ),
        }));
      }

      return data;
    },
    []
  );

  return { ...state, fetchQuests, updateProgress };
}
