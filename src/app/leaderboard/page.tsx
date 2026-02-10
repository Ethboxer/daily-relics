"use client";

import { ConnectButton } from "@/components/ConnectButton";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { useAuth } from "@/hooks/useAuth";
import { useLeaderboard } from "@/hooks/useLeaderboard";

export default function LeaderboardPage() {
  const { walletAddress } = useAuth();
  const { entries, page, totalPages, isLoading, fetchLeaderboard } =
    useLeaderboard();

  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-dark-50">Leaderboard</h1>
          <p className="text-xs text-dark-300">Season Rankings</p>
        </div>
        <ConnectButton />
      </div>

      <LeaderboardTable
        entries={entries}
        currentAddress={walletAddress}
        isLoading={isLoading}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => fetchLeaderboard(page - 1)}
            disabled={page <= 1}
            className="btn-secondary text-sm px-3 py-1"
          >
            Prev
          </button>
          <span className="text-sm text-dark-300 flex items-center">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => fetchLeaderboard(page + 1)}
            disabled={page >= totalPages}
            className="btn-secondary text-sm px-3 py-1"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
