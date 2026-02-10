"use client";

import { useState, useEffect, useCallback } from "react";
import { ConnectButton } from "@/components/ConnectButton";
import { CraftingPanel } from "@/components/CraftingPanel";
import { UpgradePanel } from "@/components/UpgradePanel";
import { useAuth } from "@/hooks/useAuth";
import { usePlayerStats } from "@/hooks/usePlayerStats";

type Tab = "crafting" | "upgrades";

export default function CraftingPage() {
  const { isLoggedIn, isLoading: authLoading, walletAddress } = useAuth();
  const { stats, refetch: refetchStats } = usePlayerStats(walletAddress);
  const [tab, setTab] = useState<Tab>("crafting");
  const [recipes, setRecipes] = useState<any[]>([]);
  const [materials, setMaterials] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchCrafting = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch("/api/crafting");
      if (!res.ok) return;
      const data = await res.json();
      setRecipes(data.recipes);
      setMaterials(data.materials);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchCrafting();
  }, [fetchCrafting]);

  const handleCraft = async (recipeName: string) => {
    const res = await fetch("/api/crafting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipe: recipeName }),
    });
    const data = await res.json();
    if (data.success) {
      fetchCrafting(); // Refresh materials
    }
    return data;
  };

  if (!isLoggedIn && !authLoading) {
    return (
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-dark-50">Crafting</h1>
          <ConnectButton />
        </div>
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">🔨</div>
          <p className="text-dark-200">Connect wallet to craft relics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-dark-50">Forge</h1>
        <ConnectButton />
      </div>

      {/* Tabs */}
      <div className="flex bg-dark-700 rounded-xl p-1">
        {(["crafting", "upgrades"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t
                ? "bg-dark-500 text-dark-50"
                : "text-dark-300 hover:text-dark-100"
            }`}
          >
            {t === "crafting" ? "🔨 Crafting" : "⬆️ Upgrades"}
          </button>
        ))}
      </div>

      {tab === "crafting" && (
        isLoading ? (
          <div className="card animate-pulse">
            <div className="h-40 bg-dark-600 rounded" />
          </div>
        ) : (
          <CraftingPanel
            recipes={recipes}
            materials={materials}
            onCraft={handleCraft}
          />
        )
      )}

      {tab === "upgrades" && stats && (
        <UpgradePanel
          upgrades={stats.upgrades}
          seasonPoints={stats.seasonPoints}
          onSuccess={refetchStats}
        />
      )}
    </div>
  );
}
