"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/quests", label: "Quests", icon: "📜" },
  { href: "/crafting", label: "Craft", icon: "🔨" },
  { href: "/inventory", label: "Items", icon: "🎒" },
  { href: "/leaderboard", label: "Ranks", icon: "🏆" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-dark-800/95 backdrop-blur-lg border-t border-dark-400">
      <div className="mx-auto max-w-md flex justify-around items-center py-2 px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-150 active:animate-tap ${
                isActive
                  ? "text-primary-400"
                  : "text-dark-200 hover:text-dark-50"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
