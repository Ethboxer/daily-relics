"use client";

interface StatsDisplayProps {
  seasonPoints: number;
  streak: number;
  totalCheckIns: number;
  upgrades: number[];
}

export function StatsDisplay({
  seasonPoints,
  streak,
  totalCheckIns,
  upgrades,
}: StatsDisplayProps) {
  const stats = [
    { label: "Season Points", value: seasonPoints, icon: "⭐" },
    { label: "Streak", value: `${streak} days`, icon: "🔥" },
    { label: "Total Check-ins", value: totalCheckIns, icon: "📅" },
  ];

  const upgradeNames = ["Drop Rate", "Energy Cap", "Quest Slots"];
  const upgradeIcons = ["🎯", "⚡", "📜"];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-dark-700 rounded-xl p-3 text-center">
            <div className="text-xl mb-1">{stat.icon}</div>
            <p className="text-lg font-bold text-dark-50">{stat.value}</p>
            <p className="text-[10px] text-dark-300">{stat.label}</p>
          </div>
        ))}
      </div>

      {upgrades.some((u) => u > 0) && (
        <div className="flex gap-2">
          {upgrades.map((level, idx) => (
            level > 0 && (
              <div
                key={idx}
                className="flex items-center gap-1 bg-dark-600 rounded-lg px-2 py-1"
              >
                <span className="text-sm">{upgradeIcons[idx]}</span>
                <span className="text-xs text-dark-100">
                  {upgradeNames[idx]} Lv.{level}
                </span>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
}
