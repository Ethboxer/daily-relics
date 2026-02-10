import { getCurrentUTCDay, GAME_CONFIG } from "./constants";

export type QuestType = "tap" | "time" | "social";

export interface QuestDefinition {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  target: number;
  reward: { itemType: string; quantity: number };
  energyCost: number;
}

// Quest pool
const QUEST_POOL: QuestDefinition[] = [
  // Tap quests
  { id: "tap_crystals", type: "tap", title: "Mine Crystals", description: "Tap to mine crystal shards", target: 20, reward: { itemType: "crystal", quantity: 2 }, energyCost: 10 },
  { id: "tap_wood", type: "tap", title: "Chop Wood", description: "Tap to chop ancient trees", target: 15, reward: { itemType: "wood", quantity: 3 }, energyCost: 8 },
  { id: "tap_stone", type: "tap", title: "Quarry Stone", description: "Tap to break stone blocks", target: 25, reward: { itemType: "stone", quantity: 4 }, energyCost: 12 },
  { id: "tap_iron", type: "tap", title: "Smelt Iron", description: "Tap to forge iron bars", target: 18, reward: { itemType: "iron", quantity: 2 }, energyCost: 10 },

  // Time quests
  { id: "time_meditate", type: "time", title: "Meditate", description: "Stay on page for 2 minutes to channel essence", target: 120, reward: { itemType: "essence", quantity: 1 }, energyCost: 15 },
  { id: "time_guard", type: "time", title: "Guard Duty", description: "Remain vigilant for 3 minutes", target: 180, reward: { itemType: "iron", quantity: 3 }, energyCost: 12 },
  { id: "time_study", type: "time", title: "Study Runes", description: "Spend 90 seconds studying ancient runes", target: 90, reward: { itemType: "crystal", quantity: 1 }, energyCost: 10 },

  // Social quests
  { id: "social_share", type: "social", title: "Spread the Word", description: "Share your progress with the realm", target: 1, reward: { itemType: "essence", quantity: 1 }, energyCost: 5 },
  { id: "social_invite", type: "social", title: "Recruit Heroes", description: "Invite a fellow adventurer", target: 1, reward: { itemType: "crystal", quantity: 1 }, energyCost: 5 },
];

/**
 * Deterministic daily quest rotation based on UTC day seed.
 * Returns exactly 3 quests: 1 tap, 1 time, 1 social.
 */
export function getDailyQuests(day?: number): QuestDefinition[] {
  const today = day ?? getCurrentUTCDay();
  const seed = today * 2654435761; // Knuth multiplicative hash

  const tapQuests = QUEST_POOL.filter((q) => q.type === "tap");
  const timeQuests = QUEST_POOL.filter((q) => q.type === "time");
  const socialQuests = QUEST_POOL.filter((q) => q.type === "social");

  const pick = (arr: QuestDefinition[], s: number) =>
    arr[Math.abs(s) % arr.length];

  return [
    pick(tapQuests, seed),
    pick(timeQuests, seed >> 8),
    pick(socialQuests, seed >> 16),
  ];
}

/**
 * Validate quest progress update on the server side.
 * Returns how much progress to add (0 if invalid).
 */
export function validateQuestProgress(
  quest: QuestDefinition,
  currentProgress: number,
  claimedProgress: number,
  serverTimestampMs: number,
  startTimestampMs: number
): number {
  if (currentProgress >= quest.target) return 0;
  if (claimedProgress <= 0) return 0;

  switch (quest.type) {
    case "tap":
      // Max 5 taps per second sanity check
      const elapsed = (serverTimestampMs - startTimestampMs) / 1000;
      const maxTaps = Math.ceil(elapsed * 5) + 1;
      const validTaps = Math.min(claimedProgress, maxTaps);
      return Math.min(validTaps, quest.target - currentProgress);

    case "time":
      // Progress = seconds elapsed on server
      const secondsElapsed = Math.floor(
        (serverTimestampMs - startTimestampMs) / 1000
      );
      const validTime = Math.min(secondsElapsed, claimedProgress);
      return Math.min(validTime, quest.target - currentProgress);

    case "social":
      // Binary: either shared or not
      return currentProgress === 0 ? 1 : 0;

    default:
      return 0;
  }
}
