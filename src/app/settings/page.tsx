"use client";

import { useAccount, useDisconnect, useSwitchChain } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { ConnectButton } from "@/components/ConnectButton";
import { useAuth } from "@/hooks/useAuth";
import { getChain } from "@/lib/constants";

export default function SettingsPage() {
  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const { isLoggedIn, logout } = useAuth();
  const currentChain = getChain();

  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-dark-50">Settings</h1>
        <ConnectButton />
      </div>

      {/* Wallet Info */}
      <div className="card space-y-3">
        <h2 className="text-sm font-medium text-dark-200">Wallet</h2>
        {address ? (
          <>
            <div className="bg-dark-600 rounded-xl p-3">
              <p className="text-xs text-dark-300 mb-1">Connected Address</p>
              <p className="text-sm text-dark-50 font-mono break-all">{address}</p>
            </div>
            <div className="bg-dark-600 rounded-xl p-3">
              <p className="text-xs text-dark-300 mb-1">Network</p>
              <p className="text-sm text-dark-50">{currentChain.name}</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-dark-300">No wallet connected</p>
        )}
      </div>

      {/* Network Switching */}
      <div className="card space-y-3">
        <h2 className="text-sm font-medium text-dark-200">Network</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => switchChain({ chainId: base.id })}
            className={`py-3 rounded-xl text-sm font-medium transition-all ${
              currentChain.id === base.id
                ? "bg-primary-600/20 text-primary-400 border border-primary-600/30"
                : "bg-dark-600 text-dark-200 hover:bg-dark-500"
            }`}
          >
            Base Mainnet
          </button>
          <button
            onClick={() => switchChain({ chainId: baseSepolia.id })}
            className={`py-3 rounded-xl text-sm font-medium transition-all ${
              currentChain.id === baseSepolia.id
                ? "bg-primary-600/20 text-primary-400 border border-primary-600/30"
                : "bg-dark-600 text-dark-200 hover:bg-dark-500"
            }`}
          >
            Base Sepolia
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card space-y-2">
        <h2 className="text-sm font-medium text-dark-200">About</h2>
        <p className="text-xs text-dark-300">
          Daily Relics is an onchain idle RPG mini-game built on Base.
          Check in daily, complete quests, craft relics, and climb the leaderboard.
        </p>
        <p className="text-xs text-dark-300">Version 0.1.0</p>
      </div>

      {/* Actions */}
      {address && (
        <div className="space-y-2">
          {isLoggedIn && (
            <button
              onClick={logout}
              className="w-full btn-secondary text-sm"
            >
              Sign Out
            </button>
          )}
          <button
            onClick={() => disconnect()}
            className="w-full py-2.5 rounded-xl text-sm font-medium text-red-400 bg-red-900/20 border border-red-800/30 hover:bg-red-900/30 transition-all"
          >
            Disconnect Wallet
          </button>
        </div>
      )}
    </div>
  );
}
