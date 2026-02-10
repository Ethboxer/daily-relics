"use client";

import { useState, useEffect, useCallback } from "react";

interface EnergyState {
  energy: number;
  maxEnergy: number;
  nextRegenMs: number | null;
  isLoading: boolean;
}

export function useEnergy(isLoggedIn: boolean) {
  const [state, setState] = useState<EnergyState>({
    energy: 0,
    maxEnergy: 100,
    nextRegenMs: null,
    isLoading: true,
  });

  const fetchEnergy = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch("/api/energy");
      if (!res.ok) return;
      const data = await res.json();
      setState({
        energy: data.energy,
        maxEnergy: data.maxEnergy,
        nextRegenMs: data.nextRegenMs,
        isLoading: false,
      });
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchEnergy();
    const interval = setInterval(fetchEnergy, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [fetchEnergy]);

  return { ...state, fetchEnergy };
}
