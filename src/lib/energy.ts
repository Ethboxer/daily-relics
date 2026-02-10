import { GAME_CONFIG } from "./constants";

/**
 * Calculate current energy based on last update timestamp.
 * Energy regenerates at 1 per 10 minutes, capped at maxEnergy.
 */
export function calculateCurrentEnergy(
  storedEnergy: number,
  lastUpdate: Date,
  maxEnergy: number = GAME_CONFIG.MAX_ENERGY
): { energy: number; regenSinceLastUpdate: number } {
  const now = Date.now();
  const elapsedMs = now - lastUpdate.getTime();
  const regenIntervals = Math.floor(
    elapsedMs / GAME_CONFIG.ENERGY_REGEN_INTERVAL_MS
  );
  const regenAmount = regenIntervals * GAME_CONFIG.ENERGY_REGEN_AMOUNT;
  const currentEnergy = Math.min(storedEnergy + regenAmount, maxEnergy);

  return {
    energy: currentEnergy,
    regenSinceLastUpdate: regenAmount,
  };
}

/**
 * Time until next energy point regeneration.
 */
export function timeUntilNextRegen(lastUpdate: Date): number {
  const now = Date.now();
  const elapsed = now - lastUpdate.getTime();
  const remainder = elapsed % GAME_CONFIG.ENERGY_REGEN_INTERVAL_MS;
  return GAME_CONFIG.ENERGY_REGEN_INTERVAL_MS - remainder;
}
