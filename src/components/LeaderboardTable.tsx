"use client";

interface LeaderboardEntry {
  rank: number;
  address: string;
  seasonPoints: number;
  questPoints: number;
  totalPoints: number;
  streak: number;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentAddress?: string;
  isLoading: boolean;
}

export function LeaderboardTable({
  entries,
  currentAddress,
  isLoading,
}: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-10 bg-dark-600 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="card text-center py-8">
        <div className="text-4xl mb-2">🏜️</div>
        <p className="text-dark-200">No adventurers yet. Be the first!</p>
      </div>
    );
  }

  const getMedal = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <div className="space-y-2">
      {entries.map((entry) => {
        const isMe = currentAddress?.toLowerCase() === entry.address.toLowerCase();
        const short = `${entry.address.slice(0, 6)}...${entry.address.slice(-4)}`;
        return (
          <div
            key={entry.address}
            className={`card flex items-center gap-3 ${
              isMe ? "glow-border" : ""
            }`}
          >
            <div className="w-10 text-center font-bold text-lg">
              {getMedal(entry.rank)}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-medium text-sm truncate ${isMe ? "text-primary-400" : "text-dark-50"}`}>
                {short} {isMe && "(You)"}
              </p>
              <div className="flex gap-3 text-xs text-dark-300 mt-0.5">
                <span>⭐ {entry.seasonPoints}</span>
                <span>📜 {entry.questPoints}</span>
                <span>🔥 {entry.streak}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-accent-400">{entry.totalPoints}</p>
              <p className="text-[10px] text-dark-300">Total</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
