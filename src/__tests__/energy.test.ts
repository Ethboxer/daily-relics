import { describe, it, expect } from "vitest";
import { calculateCurrentEnergy, timeUntilNextRegen } from "@/lib/energy";

describe("calculateCurrentEnergy", () => {
  it("returns stored energy if no time has passed", () => {
    const now = new Date();
    const result = calculateCurrentEnergy(50, now, 100);
    expect(result.energy).toBe(50);
    expect(result.regenSinceLastUpdate).toBe(0);
  });

  it("regenerates energy over time", () => {
    // 30 minutes ago = 3 regen intervals
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    const result = calculateCurrentEnergy(50, thirtyMinsAgo, 100);
    expect(result.energy).toBe(53);
    expect(result.regenSinceLastUpdate).toBe(3);
  });

  it("caps at max energy", () => {
    // 24 hours ago = 144 intervals, but capped at max
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = calculateCurrentEnergy(90, dayAgo, 100);
    expect(result.energy).toBe(100);
  });

  it("handles zero stored energy", () => {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const result = calculateCurrentEnergy(0, hourAgo, 100);
    expect(result.energy).toBe(6); // 6 regen intervals in 1 hour
  });

  it("respects custom max energy", () => {
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = calculateCurrentEnergy(50, dayAgo, 150);
    expect(result.energy).toBe(150);
  });
});

describe("timeUntilNextRegen", () => {
  it("returns positive ms", () => {
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const result = timeUntilNextRegen(fiveMinsAgo);
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThanOrEqual(10 * 60 * 1000);
  });

  it("returns ~10 minutes if just regenerated", () => {
    const justNow = new Date();
    const result = timeUntilNextRegen(justNow);
    // Should be close to 10 minutes (allow some ms drift)
    expect(result).toBeGreaterThan(9 * 60 * 1000);
    expect(result).toBeLessThanOrEqual(10 * 60 * 1000);
  });
});
