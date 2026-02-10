import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { calculateCurrentEnergy, timeUntilNextRegen } from "@/lib/energy";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function GET() {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`energy:${session.address}`, RATE_LIMITS.general);
    if (rl) return rl;

    const user = await prisma.user.findUnique({
      where: { address: session.address },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { energy } = calculateCurrentEnergy(
      user.energy,
      user.lastEnergyUpdate,
      user.maxEnergy
    );

    const nextRegenMs = energy < user.maxEnergy
      ? timeUntilNextRegen(user.lastEnergyUpdate)
      : null;

    // Persist updated energy
    if (energy !== user.energy) {
      await prisma.user.update({
        where: { id: user.id },
        data: { energy, lastEnergyUpdate: new Date() },
      });
    }

    return NextResponse.json({
      energy,
      maxEnergy: user.maxEnergy,
      nextRegenMs,
    });
  } catch (error) {
    console.error("Energy error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
