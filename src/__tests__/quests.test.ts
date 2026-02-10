import { describe, it, expect } from "vitest";
import { getDailyQuests, validateQuestProgress } from "@/lib/quests";

describe("getDailyQuests", () => {
  it("returns exactly 3 quests", () => {
    const quests = getDailyQuests(1000);
    expect(quests).toHaveLength(3);
  });

  it("returns one of each type", () => {
    const quests = getDailyQuests(1000);
    const types = quests.map((q) => q.type);
    expect(types).toContain("tap");
    expect(types).toContain("time");
    expect(types).toContain("social");
  });

  it("returns same quests for same day", () => {
    const quests1 = getDailyQuests(1000);
    const quests2 = getDailyQuests(1000);
    expect(quests1.map((q) => q.id)).toEqual(quests2.map((q) => q.id));
  });

  it("returns different quests for different days (usually)", () => {
    // Test several days — at least some should differ
    const days = [1000, 1001, 1002, 1003, 1004];
    const ids = days.map((d) => getDailyQuests(d).map((q) => q.id).join(","));
    const unique = new Set(ids);
    // With 5 different days, we should have at least 2 different combos
    expect(unique.size).toBeGreaterThanOrEqual(2);
  });

  it("all quests have required fields", () => {
    const quests = getDailyQuests(1000);
    for (const q of quests) {
      expect(q.id).toBeDefined();
      expect(q.type).toBeDefined();
      expect(q.title).toBeDefined();
      expect(q.description).toBeDefined();
      expect(q.target).toBeGreaterThan(0);
      expect(q.reward).toBeDefined();
      expect(q.reward.itemType).toBeDefined();
      expect(q.reward.quantity).toBeGreaterThan(0);
      expect(q.energyCost).toBeGreaterThan(0);
    }
  });
});

describe("validateQuestProgress", () => {
  const tapQuest = {
    id: "tap_crystals",
    type: "tap" as const,
    title: "Mine Crystals",
    description: "Tap",
    target: 20,
    reward: { itemType: "crystal", quantity: 2 },
    energyCost: 10,
  };

  const timeQuest = {
    id: "time_meditate",
    type: "time" as const,
    title: "Meditate",
    description: "Stay",
    target: 120,
    reward: { itemType: "essence", quantity: 1 },
    energyCost: 15,
  };

  const socialQuest = {
    id: "social_share",
    type: "social" as const,
    title: "Share",
    description: "Share",
    target: 1,
    reward: { itemType: "essence", quantity: 1 },
    energyCost: 5,
  };

  describe("tap quests", () => {
    it("accepts valid taps", () => {
      const now = Date.now();
      const result = validateQuestProgress(tapQuest, 0, 5, now, now - 5000);
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(5);
    });

    it("rejects impossibly fast taps", () => {
      const now = Date.now();
      // 100 taps in 1 second is impossible (max 5/sec)
      const result = validateQuestProgress(tapQuest, 0, 100, now, now - 1000);
      expect(result).toBeLessThanOrEqual(6); // max 5/sec * 1s + 1
    });

    it("caps at target", () => {
      const now = Date.now();
      const result = validateQuestProgress(tapQuest, 18, 10, now, now - 10000);
      expect(result).toBeLessThanOrEqual(2); // target - currentProgress
    });

    it("returns 0 if already complete", () => {
      const now = Date.now();
      const result = validateQuestProgress(tapQuest, 20, 5, now, now - 5000);
      expect(result).toBe(0);
    });

    it("rejects negative progress", () => {
      const now = Date.now();
      const result = validateQuestProgress(tapQuest, 0, -5, now, now - 5000);
      expect(result).toBe(0);
    });
  });

  describe("time quests", () => {
    it("validates time-based progress", () => {
      const now = Date.now();
      const result = validateQuestProgress(timeQuest, 0, 30, now, now - 30000);
      expect(result).toBe(30);
    });

    it("rejects progress exceeding elapsed time", () => {
      const now = Date.now();
      // Claiming 60 seconds but only 10 seconds elapsed
      const result = validateQuestProgress(timeQuest, 0, 60, now, now - 10000);
      expect(result).toBeLessThanOrEqual(10);
    });

    it("caps at target", () => {
      const now = Date.now();
      const result = validateQuestProgress(timeQuest, 100, 50, now, now - 50000);
      expect(result).toBeLessThanOrEqual(20); // 120 - 100
    });
  });

  describe("social quests", () => {
    it("allows share once", () => {
      const now = Date.now();
      const result = validateQuestProgress(socialQuest, 0, 1, now, now);
      expect(result).toBe(1);
    });

    it("prevents double share", () => {
      const now = Date.now();
      const result = validateQuestProgress(socialQuest, 1, 1, now, now);
      expect(result).toBe(0);
    });
  });
});
