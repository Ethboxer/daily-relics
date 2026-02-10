import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function GET() {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`inv:${session.address}`, RATE_LIMITS.general);
    if (rl) return rl;

    const user = await prisma.user.findUnique({
      where: { address: session.address },
      include: { inventory: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      items: user.inventory.map((item) => ({
        itemType: item.itemType,
        quantity: item.quantity,
        rarity: item.rarity,
      })),
    });
  } catch (error) {
    console.error("Inventory error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
