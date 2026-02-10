import { base, baseSepolia } from "viem/chains";

export const GAME_CONFIG = {
  // Energy
  MAX_ENERGY: 100,
  ENERGY_REGEN_INTERVAL_MS: 10 * 60 * 1000, // 10 minutes
  ENERGY_REGEN_AMOUNT: 1,
  QUEST_ENERGY_COST: 10,

  // Quests
  QUESTS_PER_DAY: 3,

  // Crafting materials
  MATERIALS: ["wood", "stone", "iron", "crystal", "essence"] as const,

  // Crafting recipes
  RECIPES: {
    enchanted_sword: { wood: 5, iron: 3 },
    magic_shield: { wood: 3, stone: 5 },
    crystal_amulet: { crystal: 2, essence: 1 },
    iron_armor: { iron: 8, stone: 4 },
    relic_staff: { wood: 4, crystal: 3, essence: 2 },
  } as Record<string, Record<string, number>>,

  // Upgrade types matching contract
  UPGRADE_TYPES: {
    0: { name: "Drop Rate", description: "Increases material drop rate", icon: "🎯" },
    1: { name: "Energy Cap", description: "Increases maximum energy", icon: "⚡" },
    2: { name: "Quest Slots", description: "Unlocks bonus quest rewards", icon: "📜" },
  } as Record<number, { name: string; description: string; icon: string }>,

  UPGRADE_BASE_COST: 50,

  // Points
  POINTS_PER_CHECKIN: 10,
  STREAK_BONUS: 5,
  QUEST_COMPLETION_POINTS: 5,
} as const;

export function getChain() {
  const chainEnv = process.env.NEXT_PUBLIC_CHAIN || "base-sepolia";
  return chainEnv === "base" ? base : baseSepolia;
}

export function getContractAddress(): `0x${string}` {
  return (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000") as `0x${string}`;
}

export function getExplorerUrl(txHash: string): string {
  const chain = getChain();
  const baseUrl = chain.id === base.id
    ? "https://basescan.org"
    : "https://sepolia.basescan.org";
  return `${baseUrl}/tx/${txHash}`;
}

export function getCurrentUTCDay(): number {
  return Math.floor(Date.now() / 86400000);
}
