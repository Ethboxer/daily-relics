"use client";

import { useEffect, useState } from "react";

interface EnergyBarProps {
  energy: number;
  maxEnergy: number;
  nextRegenMs?: number | null;
}

export function EnergyBar({ energy, maxEnergy, nextRegenMs }: EnergyBarProps) {
  const [regenTimer, setRegenTimer] = useState<string>("");
  const pct = Math.min((energy / maxEnergy) * 100, 100);

  useEffect(() => {
    if (!nextRegenMs || energy >= maxEnergy) {
      setRegenTimer("");
      return;
    }

    let remaining = nextRegenMs;
    const interval = setInterval(() => {
      remaining -= 1000;
      if (remaining <= 0) {
        clearInterval(interval);
        setRegenTimer("Regenerating...");
        return;
      }
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setRegenTimer(`${mins}:${secs.toString().padStart(2, "0")}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [nextRegenMs, energy, maxEnergy]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-dark-100 flex items-center gap-1">
          <span>⚡</span> Energy
        </span>
        <span className="text-xs text-dark-200">
          {energy}/{maxEnergy}
          {regenTimer && (
            <span className="text-dark-300 ml-1">({regenTimer})</span>
          )}
        </span>
      </div>
      <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            background:
              pct > 60
                ? "linear-gradient(90deg, #51cf66, #40c057)"
                : pct > 30
                ? "linear-gradient(90deg, #fcc419, #fab005)"
                : "linear-gradient(90deg, #ff6b6b, #fa5252)",
          }}
        />
      </div>
    </div>
  );
}
