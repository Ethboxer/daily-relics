import { NextResponse } from "next/server";
import { verifyMessage } from "viem";
import { prisma } from "@/lib/prisma";
import { getSession, createSignMessage } from "@/lib/session";
import { rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const { address, signature } = await req.json();

    if (!address || !signature) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const addr = address.toLowerCase();
    const rl = rateLimitResponse(`auth:${addr}`, RATE_LIMITS.auth);
    if (rl) return rl;

    // Get user and verify nonce
    const user = await prisma.user.findUnique({ where: { address: addr } });
    if (!user) {
      return NextResponse.json({ error: "User not found. Request nonce first." }, { status: 400 });
    }

    const message = createSignMessage(address, user.nonce);

    // Verify signature
    const valid = await verifyMessage({
      address: address as `0x${string}`,
      message,
      signature: signature as `0x${string}`,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Rotate nonce
    const crypto = await import("crypto");
    const newNonce = crypto.randomBytes(16).toString("hex");
    await prisma.user.update({
      where: { address: addr },
      data: { nonce: newNonce },
    });

    // Set session
    const session = await getSession();
    session.address = addr;
    session.isLoggedIn = true;
    await session.save();

    return NextResponse.json({ success: true, address: addr });
  } catch (error) {
    console.error("Verify error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
