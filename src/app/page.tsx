"use client";

import { useState } from "react";
import { ConnectButton } from "@/components/ConnectButton";
import { EnergyBar } from "@/components/EnergyBar";
import { StatsDisplay } from "@/components/StatsDisplay";
import { CheckInModal } from "@/components/CheckInModal";
import { useAuth } from "@/hooks/useAuth";
import { usePlayerStats } from "@/hooks/usePlayerStats";
import { useEnergy } from "@/hooks/useEnergy";

export default function HomePage() {
  const { isLoggedIn, isLoading: authLoading, walletAddress, login, isConnected } = useAuth();
  const { stats, isLoading: statsLoading, refetch } = usePlayerStats(walletAddress);
  const { energy, maxEnergy, nextRegenMs } = useEnergy(isLoggedIn);
  const [showCheckIn, setShowCheckIn] = useState(false);

  return (
    <div className="px-4 pt-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gradient">Daily Relics</h1>
          <p className="text-xs text-dark-300 mt-0.5">Idle RPG on Base</p>
        </div>
        <ConnectButton />
      </div>

      {/* Not connected state */}
      {!isConnected && (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🏰</div>
          <h2 className="text-xl font-bold text-dark-50 mb-2">
            Welcome, Adventurer
          </h2>
          <p className="text-dark-200 text-sm mb-6 max-w-xs mx-auto">
            Connect your wallet to start your journey. Check in daily, complete quests, and craft powerful relics.
          </p>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>
      )}

      {/* Connected but not signed in */}
      {isConnected && !isLoggedIn && !authLoading && (
        <div className="card text-center py-8">
          <div className="text-4xl mb-3">🔐</div>
          <h2 className="text-lg font-bold text-dark-50 mb-2">Sign In</h2>
          <p className="text-dark-200 text-sm mb-4">
            Sign a message to verify your wallet and start playing.
          </p>
          <button onClick={login} className="btn-primary">
            Sign Message
          </button>
        </div>
      )}

      {/* Loading */}
      {(authLoading || statsLoading) && isConnected && (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-16 bg-dark-600 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Signed in - game UI */}
      {isLoggedIn && stats && (
        <>
          {/* Energy */}
          <div className="card">
            <EnergyBar
              energy={energy}
              maxEnergy={maxEnergy}
              nextRegenMs={nextRegenMs}
            />
          </div>

          {/* Check-in button */}
          <button
            onClick={() => setShowCheckIn(true)}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-all active:animate-tap ${
              stats.checkedInToday
                ? "bg-dark-600 text-dark-300 border border-dark-400"
                : "bg-gradient-to-r from-accent-500 to-accent-600 text-white shadow-lg shadow-accent-900/30 animate-glow"
            }`}
          >
            {stats.checkedInToday ? "✅ Checked In Today" : "🔮 Daily Check-In"}
          </button>

          {/* Stats */}
          <StatsDisplay
            seasonPoints={stats.seasonPoints}
            streak={stats.streak}
            totalCheckIns={stats.totalCheckIns}
            upgrades={stats.upgrades}
          />

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <a href="/quests" className="card-interactive text-center py-4">
              <div className="text-2xl mb-1">📜</div>
              <p className="text-sm font-medium text-dark-50">Quests</p>
              <p className="text-xs text-dark-300">3 daily quests</p>
            </a>
            <a href="/crafting" className="card-interactive text-center py-4">
              <div className="text-2xl mb-1">🔨</div>
              <p className="text-sm font-medium text-dark-50">Crafting</p>
              <p className="text-xs text-dark-300">Forge relics</p>
            </a>
          </div>

          {/* Check-in modal */}
          <CheckInModal
            isOpen={showCheckIn}
            onClose={() => setShowCheckIn(false)}
            checkedInToday={stats.checkedInToday}
            streak={stats.streak}
            seasonPoints={stats.seasonPoints}
            onSuccess={() => {
              refetch();
              setShowCheckIn(false);
            }}
          />
        </>
      )}
    </div>
  );
}
