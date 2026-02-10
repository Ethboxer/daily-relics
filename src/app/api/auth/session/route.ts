import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (session.isLoggedIn && session.address) {
      return NextResponse.json({
        isLoggedIn: true,
        address: session.address,
      });
    }
    return NextResponse.json({ isLoggedIn: false });
  } catch {
    return NextResponse.json({ isLoggedIn: false });
  }
}

export async function DELETE() {
  try {
    const session = await getSession();
    session.destroy();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to logout" }, { status: 500 });
  }
}
