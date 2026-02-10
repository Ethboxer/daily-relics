import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo users
  const users = [
    "0x1234567890abcdef1234567890abcdef12345678",
    "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    "0x9876543210fedcba9876543210fedcba98765432",
  ];

  for (const address of users) {
    const user = await prisma.user.upsert({
      where: { address },
      update: {},
      create: {
        address,
        nonce: crypto.randomBytes(16).toString("hex"),
        energy: 80 + Math.floor(Math.random() * 20),
      },
    });

    // Add some inventory items
    const items = ["wood", "stone", "iron", "crystal"];
    for (const itemType of items) {
      await prisma.inventoryItem.upsert({
        where: { userId_itemType: { userId: user.id, itemType } },
        update: {},
        create: {
          userId: user.id,
          itemType,
          quantity: Math.floor(Math.random() * 20) + 1,
          rarity: itemType === "crystal" ? "rare" : "common",
        },
      });
    }

    // Add leaderboard entry
    const seasonPts = Math.floor(Math.random() * 500) + 50;
    const questPts = Math.floor(Math.random() * 200) + 20;
    await prisma.leaderboardEntry.upsert({
      where: { address },
      update: {},
      create: {
        address,
        seasonPoints: seasonPts,
        questPoints: questPts,
        totalPoints: seasonPts + questPts,
        streak: Math.floor(Math.random() * 14) + 1,
      },
    });
  }

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
