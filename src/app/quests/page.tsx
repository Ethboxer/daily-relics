"use client";

import { ConnectButton } from "@/components/ConnectButton";
import { EnergyBar } from "@/components/EnergyBar";
import { QuestCard } from "@/components/QuestCard";
import { useAuth } from "@/hooks/useAuth";
import { useQuests } from "@/hooks/useQuests";

export default function QuestsPage() {
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const { quests, energy, maxEnergy, isLoading, updateProgress, fetchQuests } =
    useQuests(isLoggedIn);

  const handleProgress = async (
    questId: string,
    progress: number,
    startTimestamp: number
  ) => {
    await updateProgress(questId, progress, startTimestamp);
  };

  if (!isLoggedIn && !authLoading) {
    return (
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-dark-50">Quests</h1>
          <ConnectButton />
        </div>
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">📜</div>
          <p className="text-dark-200">Connect wallet to view quests</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-dark-50">Daily Quests</h1>
          <p className="text-xs text-dark-300">Rotates every UTC day</p>
        </div>
        <button
          onClick={fetchQuests}
          className="text-xs text-primary-400 hover:text-primary-300"
        >
          Refresh
        </button>
      </div>

      <div className="card">
        <EnergyBar energy={energy} maxEnergy={maxEnergy} />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-24 bg-dark-600 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {quests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onProgress={handleProgress}
            />
          ))}
        </div>
      )}

      {!isLoading && quests.length === 0 && (
        <div className="card text-center py-8">
          <div className="text-4xl mb-2">🌙</div>
          <p className="text-dark-200">No quests available. Check back tomorrow!</p>
        </div>
      )}
    </div>
  );
}
