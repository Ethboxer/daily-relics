import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getCurrentUTCDay, GAME_CONFIG } from "@/lib/constants";
import { getDailyQuests, validateQuestProgress } from "@/lib/quests";
import { calculateCurrentEnergy } from "@/lib/energy";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

// GET: Get today's quests with user progress
export async function GET() {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`quest:${session.address}`, RATE_LIMITS.quest);
    if (rl) return rl;

    const today = getCurrentUTCDay();
    const quests = getDailyQuests(today);

    const user = await prisma.user.findUnique({
      where: { address: session.address },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get quest progress for today
    const progressRecords = await prisma.questProgress.findMany({
      where: { userId: user.id, day: today },
    });

    const progressMap = new Map(progressRecords.map((p) => [p.questId, p]));

    const questsWithProgress = quests.map((q) => {
      const prog = progressMap.get(q.id);
      return {
        ...q,
        progress: prog?.progress ?? 0,
        completed: prog?.completed ?? false,
        completedAt: prog?.completedAt ?? null,
      };
    });

    // Calculate current energy
    const { energy } = calculateCurrentEnergy(
      user.energy,
      user.lastEnergyUpdate,
      user.maxEnergy
    );

    return NextResponse.json({
      day: today,
      quests: questsWithProgress,
      energy,
      maxEnergy: user.maxEnergy,
    });
  } catch (error) {
    console.error("Quests GET error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST: Update quest progress
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`quest:${session.address}`, RATE_LIMITS.quest);
    if (rl) return rl;

    const { questId, progress: claimedProgress, startTimestamp } = await req.json();

    if (!questId || claimedProgress === undefined) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const today = getCurrentUTCDay();
    const quests = getDailyQuests(today);
    const quest = quests.find((q) => q.id === questId);

    if (!quest) {
      return NextResponse.json({ error: "Quest not available today" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { address: session.address },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check energy
    const { energy } = calculateCurrentEnergy(
      user.energy,
      user.lastEnergyUpdate,
      user.maxEnergy
    );

    // Get current progress
    let questProgress = await prisma.questProgress.findUnique({
      where: { userId_questId_day: { userId: user.id, questId, day: today } },
    });

    const currentProgress = questProgress?.progress ?? 0;

    // First interaction with quest costs energy
    if (!questProgress && energy < quest.energyCost) {
      return NextResponse.json({ error: "Not enough energy" }, { status: 400 });
    }

    // Validate progress
    const serverNow = Date.now();
    const validProgress = validateQuestProgress(
      quest,
      currentProgress,
      claimedProgress,
      serverNow,
      startTimestamp || serverNow - 1000
    );

    if (validProgress === 0 && currentProgress < quest.target) {
      return NextResponse.json({ error: "Invalid progress" }, { status: 400 });
    }

    const newProgress = Math.min(currentProgress + validProgress, quest.target);
    const justCompleted = newProgress >= quest.target && currentProgress < quest.target;

    // Update or create quest progress
    questProgress = await prisma.questProgress.upsert({
      where: { userId_questId_day: { userId: user.id, questId, day: today } },
      update: {
        progress: newProgress,
        completed: newProgress >= quest.target,
        completedAt: justCompleted ? new Date() : undefined,
      },
      create: {
        userId: user.id,
        questId,
        day: today,
        progress: newProgress,
        target: quest.target,
        completed: newProgress >= quest.target,
        completedAt: justCompleted ? new Date() : undefined,
        reward: `${quest.reward.itemType}:${quest.reward.quantity}`,
      },
    });

    // Deduct energy on first interaction
    if (currentProgress === 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          energy: Math.max(0, energy - quest.energyCost),
          lastEnergyUpdate: new Date(),
        },
      });
    }

    // Grant rewards on completion
    if (justCompleted) {
      await prisma.inventoryItem.upsert({
        where: {
          userId_itemType: {
            userId: user.id,
            itemType: quest.reward.itemType,
          },
        },
        update: { quantity: { increment: quest.reward.quantity } },
        create: {
          userId: user.id,
          itemType: quest.reward.itemType,
          quantity: quest.reward.quantity,
          rarity: quest.reward.itemType === "essence" ? "rare" : "common",
        },
      });

      // Award quest points to leaderboard
      await prisma.leaderboardEntry.upsert({
        where: { address: session.address },
        update: {
          questPoints: { increment: GAME_CONFIG.QUEST_COMPLETION_POINTS },
          totalPoints: { increment: GAME_CONFIG.QUEST_COMPLETION_POINTS },
        },
        create: {
          address: session.address,
          questPoints: GAME_CONFIG.QUEST_COMPLETION_POINTS,
          totalPoints: GAME_CONFIG.QUEST_COMPLETION_POINTS,
        },
      });
    }

    return NextResponse.json({
      questId,
      progress: newProgress,
      target: quest.target,
      completed: newProgress >= quest.target,
      justCompleted,
      reward: justCompleted ? quest.reward : null,
    });
  } catch (error) {
    console.error("Quests POST error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
