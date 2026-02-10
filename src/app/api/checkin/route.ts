import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getCurrentUTCDay, GAME_CONFIG } from "@/lib/constants";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

// GET: Check if user has checked in today + current status
export async function GET() {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`checkin:${session.address}`, RATE_LIMITS.checkin);
    if (rl) return rl;

    const today = getCurrentUTCDay();

    // Get leaderboard entry for this user
    const entry = await prisma.leaderboardEntry.findUnique({
      where: { address: session.address },
    });

    return NextResponse.json({
      address: session.address,
      day: today,
      seasonPoints: entry?.seasonPoints ?? 0,
      streak: entry?.streak ?? 0,
      totalPoints: entry?.totalPoints ?? 0,
    });
  } catch (error) {
    console.error("Checkin GET error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST: Record a successful onchain check-in to update leaderboard
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`checkin:${session.address}`, RATE_LIMITS.checkin);
    if (rl) return rl;

    const { txHash, points, streak } = await req.json();

    if (!txHash) {
      return NextResponse.json({ error: "Missing txHash" }, { status: 400 });
    }

    // Update leaderboard with onchain check-in data
    await prisma.leaderboardEntry.upsert({
      where: { address: session.address },
      update: {
        seasonPoints: { increment: points || GAME_CONFIG.POINTS_PER_CHECKIN },
        totalPoints: { increment: points || GAME_CONFIG.POINTS_PER_CHECKIN },
        streak: streak || 1,
      },
      create: {
        address: session.address,
        seasonPoints: points || GAME_CONFIG.POINTS_PER_CHECKIN,
        totalPoints: points || GAME_CONFIG.POINTS_PER_CHECKIN,
        streak: streak || 1,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Checkin POST error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
