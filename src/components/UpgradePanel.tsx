"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractConfig } from "@/lib/contracts";
import { GAME_CONFIG } from "@/lib/constants";
import { TransactionStatus } from "./TransactionStatus";

interface UpgradePanelProps {
  upgrades: number[];
  seasonPoints: number;
  onSuccess: () => void;
}

export function UpgradePanel({ upgrades, seasonPoints, onSuccess }: UpgradePanelProps) {
  const contract = getContractConfig();
  const [selectedType, setSelectedType] = useState<number | null>(null);
  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Call onSuccess when tx confirms
  if (isSuccess && selectedType !== null) {
    setTimeout(() => {
      onSuccess();
      setSelectedType(null);
      reset();
    }, 1500);
  }

  const handleUpgrade = (typeId: number) => {
    setSelectedType(typeId);
    reset();
    writeContract({
      ...contract,
      functionName: "upgrade",
      args: [typeId],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold text-dark-50">Upgrades</h2>
        <span className="text-sm text-accent-400">⭐ {seasonPoints} pts</span>
      </div>

      {Object.entries(GAME_CONFIG.UPGRADE_TYPES).map(([id, info]) => {
        const typeId = Number(id);
        const level = upgrades[typeId] || 0;
        const cost = GAME_CONFIG.UPGRADE_BASE_COST * (level + 1);
        const canAfford = seasonPoints >= cost;

        return (
          <div key={typeId} className="card">
            <div className="flex items-center gap-3">
              <div className="text-3xl">{info.icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-dark-50 text-sm">
                    {info.name}
                  </h3>
                  <span className="badge bg-primary-900/50 text-primary-300 border border-primary-700/30">
                    Lv.{level}
                  </span>
                </div>
                <p className="text-xs text-dark-300 mt-0.5">{info.description}</p>
                <p className="text-xs text-dark-200 mt-1">
                  Cost: <span className={canAfford ? "text-green-400" : "text-red-400"}>{cost} pts</span>
                </p>
              </div>
              <button
                onClick={() => handleUpgrade(typeId)}
                disabled={!canAfford || isPending || isConfirming}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all active:animate-tap ${
                  canAfford
                    ? "bg-primary-600 text-white hover:bg-primary-700"
                    : "bg-dark-600 text-dark-300"
                }`}
              >
                {isPending && selectedType === typeId
                  ? "..."
                  : isConfirming && selectedType === typeId
                  ? "⏳"
                  : "Upgrade"}
              </button>
            </div>
          </div>
        );
      })}

      {txHash && (
        <TransactionStatus
          hash={txHash}
          isConfirming={isConfirming}
          isSuccess={isSuccess}
          error={error ? (error as Error).message : undefined}
        />
      )}

      {error && !txHash && (
        <div className="p-3 bg-red-900/20 border border-red-800/30 rounded-xl text-red-400 text-sm">
          {(error as Error).message?.includes("Not enough points")
            ? "Not enough season points for this upgrade."
            : "Upgrade failed. Please try again."}
        </div>
      )}
    </div>
  );
}
