"use client";

import { useState, useEffect, useCallback } from "react";

interface LeaderboardEntry {
  rank: number;
  address: string;
  seasonPoints: number;
  questPoints: number;
  totalPoints: number;
  streak: number;
}

interface LeaderboardState {
  entries: LeaderboardEntry[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
}

export function useLeaderboard() {
  const [state, setState] = useState<LeaderboardState>({
    entries: [],
    total: 0,
    page: 1,
    totalPages: 1,
    isLoading: true,
  });

  const fetchLeaderboard = useCallback(async (page = 1) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      const res = await fetch(`/api/leaderboard?page=${page}&limit=20`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setState({
        entries: data.leaderboard,
        total: data.total,
        page: data.page,
        totalPages: data.totalPages,
        isLoading: false,
      });
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  return { ...state, fetchLeaderboard };
}
