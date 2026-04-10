import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminSession,
  createAdminSession,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { isDatabaseConfigured } from "@/lib/mysql";
import { consumeRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Add MySQL env vars before login." },
        { status: 500 },
      );
    }

    const { password, action } = await req.json();

    if (action === "logout") {
      await clearAdminSession();
      return NextResponse.json({ success: true });
    }

    const requesterIp = getClientIp(req);
    const rateLimitKey = `admin-login:${requesterIp}`;
    const rateLimit = consumeRateLimit(rateLimitKey, {
      windowMs: 15 * 60 * 1000,
      max: 20,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSec) },
        },
      );
    }

    if (typeof password !== "string" || !password.trim()) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    const user = await verifyAdminPassword(password);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    await createAdminSession(user.id);
    resetRateLimit(rateLimitKey);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Authentication failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ authenticated: false, error: "Database is not configured." });
  }

  try {
    const authenticated = await isAdminAuthenticated();
    return NextResponse.json({ authenticated });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
