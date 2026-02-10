import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { GAME_CONFIG } from "@/lib/constants";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

// GET: list available recipes + user's materials
export async function GET() {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`craft:${session.address}`, RATE_LIMITS.general);
    if (rl) return rl;

    const user = await prisma.user.findUnique({
      where: { address: session.address },
      include: { inventory: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const materialMap = new Map(
      user.inventory.map((i) => [i.itemType, i.quantity])
    );

    const recipes = Object.entries(GAME_CONFIG.RECIPES).map(
      ([name, materials]) => {
        const canCraft = Object.entries(materials).every(
          ([mat, qty]) => (materialMap.get(mat) ?? 0) >= qty
        );
        return { name, materials, canCraft };
      }
    );

    return NextResponse.json({
      recipes,
      materials: Object.fromEntries(materialMap),
    });
  } catch (error) {
    console.error("Crafting GET error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST: craft an item
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session.isLoggedIn || !session.address) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = rateLimitResponse(`craft:${session.address}`, RATE_LIMITS.general);
    if (rl) return rl;

    const { recipe: recipeName } = await req.json();

    if (!recipeName || !GAME_CONFIG.RECIPES[recipeName]) {
      return NextResponse.json({ error: "Invalid recipe" }, { status: 400 });
    }

    const materials = GAME_CONFIG.RECIPES[recipeName];

    const user = await prisma.user.findUnique({
      where: { address: session.address },
      include: { inventory: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const materialMap = new Map(
      user.inventory.map((i) => [i.itemType, { quantity: i.quantity, id: i.id }])
    );

    // Check all materials
    for (const [mat, qty] of Object.entries(materials)) {
      const have = materialMap.get(mat)?.quantity ?? 0;
      if (have < qty) {
        return NextResponse.json(
          { error: `Not enough ${mat}: need ${qty}, have ${have}` },
          { status: 400 }
        );
      }
    }

    // Deduct materials
    for (const [mat, qty] of Object.entries(materials)) {
      const item = materialMap.get(mat)!;
      await prisma.inventoryItem.update({
        where: { id: item.id },
        data: { quantity: item.quantity - qty },
      });
    }

    // Determine rarity
    const isRare = ["crystal_amulet", "relic_staff"].includes(recipeName);

    // Add crafted item
    await prisma.inventoryItem.upsert({
      where: { userId_itemType: { userId: user.id, itemType: recipeName } },
      update: { quantity: { increment: 1 } },
      create: {
        userId: user.id,
        itemType: recipeName,
        quantity: 1,
        rarity: isRare ? "rare" : "uncommon",
      },
    });

    return NextResponse.json({
      success: true,
      crafted: recipeName,
      isRare,
    });
  } catch (error) {
    console.error("Crafting POST error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
