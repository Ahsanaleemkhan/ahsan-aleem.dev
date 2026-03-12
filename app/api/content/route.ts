import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const ADMIN_SECRET = process.env.ADMIN_SECRET || "ahsan_portfolio_secret_key_2024";
const COOKIE_NAME = "admin_session";
const DATA_PATH = join(process.cwd(), "data", "content.json");

async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value === ADMIN_SECRET;
}

function readContent() {
  const raw = readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

// GET — anyone can read (portfolio needs it)
export async function GET() {
  try {
    const content = readContent();
    return NextResponse.json(content);
  } catch {
    return NextResponse.json({ error: "Failed to read content" }, { status: 500 });
  }
}

// PUT — protected, full update
export async function PUT(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    writeFileSync(DATA_PATH, JSON.stringify(body, null, 2), "utf-8");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to save content" }, { status: 500 });
  }
}

// PATCH — protected, partial update (single section)
export async function PATCH(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { section, data } = await req.json();
    const content = readContent();

    if (!section || !(section in content)) {
      return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }

    content[section] = data;
    writeFileSync(DATA_PATH, JSON.stringify(content, null, 2), "utf-8");
    return NextResponse.json({ success: true, updated: section });
  } catch {
    return NextResponse.json({ error: "Failed to update section" }, { status: 500 });
  }
}
