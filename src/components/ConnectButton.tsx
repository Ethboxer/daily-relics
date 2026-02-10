"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { useState } from "react";

export function ConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const [showMenu, setShowMenu] = useState(false);

  if (isConnected && address) {
    const short = `${address.slice(0, 6)}...${address.slice(-4)}`;
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="btn-secondary text-sm flex items-center gap-2"
        >
          <span className="w-2 h-2 bg-green-400 rounded-full" />
          {short}
        </button>
        {showMenu && (
          <div className="absolute right-0 top-12 bg-dark-600 border border-dark-400 rounded-xl p-2 shadow-xl z-50 min-w-[160px]">
            <button
              onClick={() => {
                disconnect();
                setShowMenu(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-dark-500 text-sm text-red-400"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => connect({ connector: connectors[0] })}
      disabled={isPending}
      className="btn-primary text-sm"
    >
      {isPending ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
