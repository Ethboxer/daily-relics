"use client";

import { useState, useRef, useEffect } from "react";

interface Quest {
  id: string;
  type: "tap" | "time" | "social";
  title: string;
  description: string;
  target: number;
  reward: { itemType: string; quantity: number };
  energyCost: number;
  progress: number;
  completed: boolean;
}

interface QuestCardProps {
  quest: Quest;
  onProgress: (questId: string, progress: number, startTimestamp: number) => Promise<void>;
}

const TYPE_ICONS: Record<string, string> = {
  tap: "👆",
  time: "⏳",
  social: "📢",
};

const MATERIAL_ICONS: Record<string, string> = {
  wood: "🪵",
  stone: "🪨",
  iron: "⚙️",
  crystal: "💎",
  essence: "✨",
};

export function QuestCard({ quest, onProgress }: QuestCardProps) {
  const [localProgress, setLocalProgress] = useState(quest.progress);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const startRef = useRef<number>(Date.now());
  const timerRef = useRef<NodeJS.Timeout>();
  const tapsRef = useRef(0);

  const pct = Math.min((localProgress / quest.target) * 100, 100);
  const isComplete = localProgress >= quest.target;

  useEffect(() => {
    setLocalProgress(quest.progress);
  }, [quest.progress]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleTap = async () => {
    if (isComplete || loading) return;

    if (!isActive) {
      setIsActive(true);
      startRef.current = Date.now();
      tapsRef.current = 0;
    }

    tapsRef.current++;
    setLocalProgress((p) => Math.min(p + 1, quest.target));

    // Batch send every 5 taps or on completion
    if (tapsRef.current % 5 === 0 || localProgress + 1 >= quest.target) {
      setLoading(true);
      await onProgress(quest.id, tapsRef.current, startRef.current);
      tapsRef.current = 0;
      startRef.current = Date.now();
      setLoading(false);
    }
  };

  const handleTimeStart = () => {
    if (isComplete || isActive) return;
    setIsActive(true);
    startRef.current = Date.now();

    timerRef.current = setInterval(async () => {
      const elapsed = Math.floor((Date.now() - startRef.current) / 1000);
      setLocalProgress((prev) => {
        const newProg = quest.progress + elapsed;
        return Math.min(newProg, quest.target);
      });

      // Send progress every 10 seconds
      if (elapsed % 10 === 0 && elapsed > 0) {
        await onProgress(quest.id, elapsed, startRef.current);
      }

      // Check completion
      if (quest.progress + elapsed >= quest.target) {
        clearInterval(timerRef.current);
        await onProgress(quest.id, elapsed, startRef.current);
        setIsActive(false);
      }
    }, 1000);
  };

  const handleSocial = async () => {
    if (isComplete || loading) return;
    setLoading(true);

    // Open share dialog
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Daily Relics",
          text: "I'm playing Daily Relics on Base! Join me!",
          url: window.location.origin,
        });
      } catch {
        // User cancelled, still count it
      }
    }

    await onProgress(quest.id, 1, Date.now());
    setLocalProgress(1);
    setLoading(false);
  };

  const handleAction = () => {
    switch (quest.type) {
      case "tap":
        return handleTap();
      case "time":
        return handleTimeStart();
      case "social":
        return handleSocial();
    }
  };

  const getActionLabel = () => {
    if (isComplete) return "Completed!";
    if (loading) return "...";
    switch (quest.type) {
      case "tap":
        return "Tap!";
      case "time":
        return isActive ? `${localProgress}s / ${quest.target}s` : "Start Timer";
      case "social":
        return "Share";
    }
  };

  return (
    <div
      className={`card transition-all duration-200 ${
        isComplete ? "opacity-60 border-green-800/30" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="text-3xl">{TYPE_ICONS[quest.type]}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-dark-50 truncate">{quest.title}</h3>
            <span className="text-xs text-dark-300 whitespace-nowrap">
              ⚡{quest.energyCost}
            </span>
          </div>
          <p className="text-xs text-dark-200 mt-0.5">{quest.description}</p>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-dark-300 mb-1">
              <span>{localProgress} / {quest.target}</span>
              <span className="flex items-center gap-1">
                {MATERIAL_ICONS[quest.reward.itemType] || "📦"} x{quest.reward.quantity}
              </span>
            </div>
            <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300 ease-out bg-gradient-to-r from-primary-500 to-primary-400"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Action button */}
          <button
            onClick={handleAction}
            disabled={isComplete || (quest.type === "time" && isActive)}
            className={`mt-3 w-full py-2 rounded-xl text-sm font-medium transition-all active:animate-tap ${
              isComplete
                ? "bg-green-900/30 text-green-400 border border-green-800/30"
                : "bg-primary-600/20 text-primary-400 border border-primary-600/30 hover:bg-primary-600/30"
            }`}
          >
            {getActionLabel()}
          </button>
        </div>
      </div>
    </div>
  );
}
