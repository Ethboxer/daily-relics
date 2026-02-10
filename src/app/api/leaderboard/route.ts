import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 100);
    const page = Math.max(parseInt(url.searchParams.get("page") || "1"), 1);
    const offset = (page - 1) * limit;

    const ip = req.headers.get("x-forwarded-for") || "anonymous";
    const rl = rateLimitResponse(`lb:${ip}`, RATE_LIMITS.leaderboard);
    if (rl) return rl;

    const [entries, total] = await Promise.all([
      prisma.leaderboardEntry.findMany({
        orderBy: { totalPoints: "desc" },
        take: limit,
        skip: offset,
        select: {
          address: true,
          seasonPoints: true,
          questPoints: true,
          totalPoints: true,
          streak: true,
        },
      }),
      prisma.leaderboardEntry.count(),
    ]);

    const leaderboard = entries.map((entry, idx) => ({
      rank: offset + idx + 1,
      address: entry.address,
      seasonPoints: entry.seasonPoints,
      questPoints: entry.questPoints,
      totalPoints: entry.totalPoints,
      streak: entry.streak,
    }));

    return NextResponse.json({
      leaderboard,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
