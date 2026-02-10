"use client";

import { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractConfig } from "@/lib/contracts";
import { TransactionStatus } from "./TransactionStatus";

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkedInToday: boolean;
  streak: number;
  seasonPoints: number;
  onSuccess: () => void;
}

export function CheckInModal({
  isOpen,
  onClose,
  checkedInToday,
  streak,
  seasonPoints,
  onSuccess,
}: CheckInModalProps) {
  const contract = getContractConfig();
  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const [notified, setNotified] = useState(false);

  useEffect(() => {
    if (isSuccess && !notified) {
      setNotified(true);
      // Notify server about successful check-in
      fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          txHash,
          points: 10 + (streak + 1) * 5,
          streak: streak + 1,
        }),
      }).then(() => onSuccess());
    }
  }, [isSuccess, notified, txHash, streak, onSuccess]);

  const handleCheckIn = () => {
    setNotified(false);
    reset();
    writeContract({
      ...contract,
      functionName: "checkIn",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card max-w-sm w-full animate-bounce-sm">
        <div className="text-center mb-6">
          <div className="text-6xl mb-3">
            {checkedInToday ? "✅" : "🔮"}
          </div>
          <h2 className="text-xl font-bold text-dark-50">Daily Check-In</h2>
          <p className="text-dark-200 text-sm mt-1">
            {checkedInToday
              ? "You've already checked in today!"
              : "Claim your Daily Sigil onchain"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-dark-600 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-primary-400">{streak}</p>
            <p className="text-xs text-dark-200">Day Streak</p>
          </div>
          <div className="bg-dark-600 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-accent-400">{seasonPoints}</p>
            <p className="text-xs text-dark-200">Season Points</p>
          </div>
        </div>

        {!checkedInToday && (
          <div className="bg-dark-600/50 rounded-xl p-3 mb-4 text-sm text-dark-100">
            <p>Reward: <span className="text-primary-400 font-medium">+{10 + (streak + 1) * 5} points</span></p>
            <p className="text-dark-300 text-xs mt-1">Streak bonus: +{(streak + 1) * 5}</p>
          </div>
        )}

        {txHash && (
          <div className="mb-4">
            <TransactionStatus
              hash={txHash}
              isConfirming={isConfirming}
              isSuccess={isSuccess}
            />
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-900/20 border border-red-800/30 rounded-xl text-red-400 text-sm">
            {error.message.includes("Already checked in")
              ? "Already checked in today!"
              : "Transaction failed. Please try again."}
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">
            Close
          </button>
          {!checkedInToday && (
            <button
              onClick={handleCheckIn}
              disabled={isPending || isConfirming}
              className="btn-accent flex-1"
            >
              {isPending
                ? "Confirm in Wallet..."
                : isConfirming
                ? "Confirming..."
                : "Check In"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
