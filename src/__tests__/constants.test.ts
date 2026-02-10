import { describe, it, expect } from "vitest";
import { getCurrentUTCDay, GAME_CONFIG } from "@/lib/constants";

describe("getCurrentUTCDay", () => {
  it("returns a positive integer", () => {
    const day = getCurrentUTCDay();
    expect(day).toBeGreaterThan(0);
    expect(Number.isInteger(day)).toBe(true);
  });

  it("matches expected calculation", () => {
    const expected = Math.floor(Date.now() / 86400000);
    const day = getCurrentUTCDay();
    expect(day).toBe(expected);
  });
});

describe("GAME_CONFIG", () => {
  it("has valid energy config", () => {
    expect(GAME_CONFIG.MAX_ENERGY).toBeGreaterThan(0);
    expect(GAME_CONFIG.ENERGY_REGEN_INTERVAL_MS).toBeGreaterThan(0);
    expect(GAME_CONFIG.ENERGY_REGEN_AMOUNT).toBeGreaterThan(0);
  });

  it("has valid quest config", () => {
    expect(GAME_CONFIG.QUESTS_PER_DAY).toBe(3);
  });

  it("has valid recipes", () => {
    const recipes = Object.entries(GAME_CONFIG.RECIPES);
    expect(recipes.length).toBeGreaterThan(0);

    for (const [name, materials] of recipes) {
      expect(name).toBeTruthy();
      expect(Object.keys(materials).length).toBeGreaterThan(0);
      for (const qty of Object.values(materials)) {
        expect(qty).toBeGreaterThan(0);
      }
    }
  });

  it("has valid upgrade types", () => {
    expect(Object.keys(GAME_CONFIG.UPGRADE_TYPES)).toHaveLength(3);
  });
});
