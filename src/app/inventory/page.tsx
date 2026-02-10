"use client";

import { ConnectButton } from "@/components/ConnectButton";
import { useAuth } from "@/hooks/useAuth";
import { useInventory } from "@/hooks/useInventory";

const ITEM_CONFIG: Record<string, { icon: string; name: string; category: string }> = {
  // Materials
  wood: { icon: "🪵", name: "Wood", category: "Material" },
  stone: { icon: "🪨", name: "Stone", category: "Material" },
  iron: { icon: "⚙️", name: "Iron", category: "Material" },
  crystal: { icon: "💎", name: "Crystal", category: "Material" },
  essence: { icon: "✨", name: "Essence", category: "Material" },
  // Crafted items
  enchanted_sword: { icon: "⚔️", name: "Enchanted Sword", category: "Weapon" },
  magic_shield: { icon: "🛡️", name: "Magic Shield", category: "Armor" },
  crystal_amulet: { icon: "📿", name: "Crystal Amulet", category: "Accessory" },
  iron_armor: { icon: "🦺", name: "Iron Armor", category: "Armor" },
  relic_staff: { icon: "🪄", name: "Relic Staff", category: "Weapon" },
};

const RARITY_STYLES: Record<string, string> = {
  common: "badge-common",
  uncommon: "badge-uncommon",
  rare: "badge-rare",
};

export default function InventoryPage() {
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const { items, isLoading, fetchInventory } = useInventory(isLoggedIn);

  if (!isLoggedIn && !authLoading) {
    return (
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-dark-50">Inventory</h1>
          <ConnectButton />
        </div>
        <div className="card text-center py-12">
          <div className="text-4xl mb-3">🎒</div>
          <p className="text-dark-200">Connect wallet to view inventory</p>
        </div>
      </div>
    );
  }

  const materials = items.filter((i) => {
    const config = ITEM_CONFIG[i.itemType];
    return config?.category === "Material";
  });

  const craftedItems = items.filter((i) => {
    const config = ITEM_CONFIG[i.itemType];
    return config && config.category !== "Material";
  });

  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-dark-50">Inventory</h1>
        <button
          onClick={fetchInventory}
          className="text-xs text-primary-400 hover:text-primary-300"
        >
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="card animate-pulse">
          <div className="h-32 bg-dark-600 rounded" />
        </div>
      ) : (
        <>
          {/* Materials */}
          <div>
            <h2 className="text-sm font-medium text-dark-200 mb-2">Materials</h2>
            {materials.length === 0 ? (
              <div className="card text-center py-6">
                <p className="text-dark-300 text-sm">
                  No materials yet. Complete quests to gather!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {materials.map((item) => {
                  const config = ITEM_CONFIG[item.itemType];
                  return (
                    <div key={item.itemType} className="card text-center py-3">
                      <div className="text-2xl mb-1">{config?.icon || "📦"}</div>
                      <p className="text-xs font-medium text-dark-50">
                        {config?.name || item.itemType}
                      </p>
                      <p className="text-lg font-bold text-dark-50 mt-1">
                        {item.quantity}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Crafted Items */}
          <div>
            <h2 className="text-sm font-medium text-dark-200 mb-2">
              Crafted Items
            </h2>
            {craftedItems.length === 0 ? (
              <div className="card text-center py-6">
                <p className="text-dark-300 text-sm">
                  No crafted items yet. Visit the Forge!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {craftedItems.map((item) => {
                  const config = ITEM_CONFIG[item.itemType];
                  return (
                    <div key={item.itemType} className="card flex items-center gap-3">
                      <div className="text-3xl">{config?.icon || "📦"}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-dark-50 text-sm">
                            {config?.name || item.itemType}
                          </h3>
                          <span className={RARITY_STYLES[item.rarity] || "badge-common"}>
                            {item.rarity}
                          </span>
                        </div>
                        <p className="text-xs text-dark-300">{config?.category}</p>
                      </div>
                      <div className="text-lg font-bold text-dark-100">
                        x{item.quantity}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
