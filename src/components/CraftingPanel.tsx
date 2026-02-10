"use client";

import { useState } from "react";

interface Recipe {
  name: string;
  materials: Record<string, number>;
  canCraft: boolean;
}

interface CraftingPanelProps {
  recipes: Recipe[];
  materials: Record<string, number>;
  onCraft: (recipeName: string) => Promise<{ success: boolean; isRare?: boolean }>;
}

const MATERIAL_ICONS: Record<string, string> = {
  wood: "🪵",
  stone: "🪨",
  iron: "⚙️",
  crystal: "💎",
  essence: "✨",
};

const ITEM_ICONS: Record<string, string> = {
  enchanted_sword: "⚔️",
  magic_shield: "🛡️",
  crystal_amulet: "📿",
  iron_armor: "🦺",
  relic_staff: "🪄",
};

const ITEM_NAMES: Record<string, string> = {
  enchanted_sword: "Enchanted Sword",
  magic_shield: "Magic Shield",
  crystal_amulet: "Crystal Amulet",
  iron_armor: "Iron Armor",
  relic_staff: "Relic Staff",
};

export function CraftingPanel({ recipes, materials, onCraft }: CraftingPanelProps) {
  const [crafting, setCrafting] = useState<string | null>(null);
  const [result, setResult] = useState<{ name: string; isRare: boolean } | null>(null);

  const handleCraft = async (recipeName: string) => {
    setCrafting(recipeName);
    setResult(null);
    try {
      const res = await onCraft(recipeName);
      if (res.success) {
        setResult({ name: recipeName, isRare: res.isRare || false });
      }
    } finally {
      setCrafting(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Materials bar */}
      <div className="card">
        <h3 className="text-sm font-medium text-dark-100 mb-2">Your Materials</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(materials).map(([mat, qty]) => (
            <div
              key={mat}
              className="flex items-center gap-1 bg-dark-600 rounded-lg px-2 py-1"
            >
              <span>{MATERIAL_ICONS[mat] || "📦"}</span>
              <span className="text-xs text-dark-100">{qty}</span>
            </div>
          ))}
          {Object.keys(materials).length === 0 && (
            <p className="text-xs text-dark-300">No materials yet. Complete quests to gather!</p>
          )}
        </div>
      </div>

      {/* Craft result animation */}
      {result && (
        <div className="card glow-border text-center py-4 animate-bounce-sm">
          <div className="text-4xl mb-2">{ITEM_ICONS[result.name] || "📦"}</div>
          <p className="font-bold text-dark-50">
            {ITEM_NAMES[result.name] || result.name}
          </p>
          {result.isRare && (
            <span className="badge-rare mt-2">Rare Item!</span>
          )}
        </div>
      )}

      {/* Recipes */}
      <div className="space-y-2">
        {recipes.map((recipe) => (
          <div key={recipe.name} className="card">
            <div className="flex items-center gap-3">
              <div className="text-3xl">
                {ITEM_ICONS[recipe.name] || "📦"}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-dark-50 text-sm">
                  {ITEM_NAMES[recipe.name] || recipe.name}
                </h3>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Object.entries(recipe.materials).map(([mat, qty]) => {
                    const have = materials[mat] || 0;
                    const enough = have >= qty;
                    return (
                      <span
                        key={mat}
                        className={`text-xs px-1.5 py-0.5 rounded ${
                          enough
                            ? "bg-green-900/30 text-green-400"
                            : "bg-red-900/30 text-red-400"
                        }`}
                      >
                        {MATERIAL_ICONS[mat]} {have}/{qty}
                      </span>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => handleCraft(recipe.name)}
                disabled={!recipe.canCraft || crafting !== null}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all active:animate-tap ${
                  recipe.canCraft
                    ? "bg-accent-600 text-white hover:bg-accent-700"
                    : "bg-dark-600 text-dark-300"
                }`}
              >
                {crafting === recipe.name ? "..." : "Craft"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
