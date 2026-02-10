"use client";

import { getExplorerUrl } from "@/lib/constants";

interface TransactionStatusProps {
  hash?: string;
  isConfirming: boolean;
  isSuccess: boolean;
  error?: string;
}

export function TransactionStatus({
  hash,
  isConfirming,
  isSuccess,
  error,
}: TransactionStatusProps) {
  if (!hash && !error) return null;

  return (
    <div
      className={`rounded-xl p-3 text-sm border ${
        isSuccess
          ? "bg-green-900/20 border-green-800/30 text-green-400"
          : isConfirming
          ? "bg-primary-900/20 border-primary-800/30 text-primary-300"
          : error
          ? "bg-red-900/20 border-red-800/30 text-red-400"
          : "bg-dark-600 border-dark-400 text-dark-100"
      }`}
    >
      <div className="flex items-center gap-2">
        {isConfirming && (
          <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
        )}
        {isSuccess && <span>✅</span>}
        {error && <span>❌</span>}
        <span>
          {isSuccess
            ? "Transaction confirmed!"
            : isConfirming
            ? "Confirming transaction..."
            : error
            ? "Transaction failed"
            : "Transaction sent"}
        </span>
      </div>
      {hash && (
        <a
          href={getExplorerUrl(hash)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs underline opacity-75 hover:opacity-100 mt-1 block"
        >
          View on BaseScan
        </a>
      )}
    </div>
  );
}
