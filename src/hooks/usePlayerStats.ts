"use client";

import { useReadContract } from "wagmi";
import { getContractConfig } from "@/lib/contracts";

export function usePlayerStats(address?: string) {
  const contract = getContractConfig();

  const { data, isLoading, refetch } = useReadContract({
    ...contract,
    functionName: "getPlayerStats",
    args: address ? [address as `0x${string}`] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 30000,
    },
  });

  const stats = data
    ? {
        seasonPoints: Number(data[0]),
        streak: Number(data[1]),
        lastDay: Number(data[2]),
        totalCheckIns: Number(data[3]),
        checkedInToday: data[4],
        upgrades: [Number(data[5][0]), Number(data[5][1]), Number(data[5][2])],
      }
    : null;

  return { stats, isLoading, refetch };
}
