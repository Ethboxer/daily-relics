import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateNonce, createSignMessage, getSession } from "@/lib/session";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const { address } = await req.json();

    if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }

    const rl = rateLimitResponse(`auth:${address}`, RATE_LIMITS.auth);
    if (rl) return rl;

    const nonce = generateNonce();

    // Upsert user with new nonce
    await prisma.user.upsert({
      where: { address: address.toLowerCase() },
      update: { nonce },
      create: { address: address.toLowerCase(), nonce },
    });

    // Store nonce in session for verification
    const session = await getSession();
    session.nonce = nonce;
    session.address = address.toLowerCase();
    await session.save();

    const message = createSignMessage(address, nonce);

    return NextResponse.json({ nonce, message });
  } catch (error) {
    console.error("Nonce error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
