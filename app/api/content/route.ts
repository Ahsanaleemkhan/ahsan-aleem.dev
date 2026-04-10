import { NextRequest, NextResponse } from "next/server";
import { readFileSync, renameSync, statSync, writeFileSync } from "fs";
import { join } from "path";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const DATA_PATH = join(process.cwd(), "data", "content.json");

interface ContentWithMeta {
  [key: string]: unknown;
}

function getContentVersion(): string {
  return String(Math.floor(statSync(DATA_PATH).mtimeMs));
}

function readContent() {
  const raw = readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as ContentWithMeta;
}

function writeContentAtomic(content: ContentWithMeta) {
  const tempPath = `${DATA_PATH}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tempPath, JSON.stringify(content, null, 2), "utf-8");
  renameSync(tempPath, DATA_PATH);
}

// GET — anyone can read (portfolio needs it)
export async function GET() {
  try {
    const content = readContent();
    return NextResponse.json({
      ...content,
      _meta: {
        version: getContentVersion(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to read content" }, { status: 500 });
  }
}

// PUT — protected, full update
export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { expectedVersion, ...body } = (await req.json()) as {
      expectedVersion?: string;
      [key: string]: unknown;
    };

    const currentVersion = getContentVersion();
    if (expectedVersion && expectedVersion !== currentVersion) {
      return NextResponse.json(
        {
          error: "Content has been updated elsewhere. Reload and try again.",
          latestVersion: currentVersion,
          latestContent: readContent(),
        },
        { status: 409 },
      );
    }

    writeContentAtomic(body);
    return NextResponse.json({ success: true, version: getContentVersion() });
  } catch {
    return NextResponse.json({ error: "Failed to save content" }, { status: 500 });
  }
}

// PATCH — protected, partial update (single section)
export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { section, data, expectedVersion } = (await req.json()) as {
      section?: string;
      data?: unknown;
      expectedVersion?: string;
    };

    const currentVersion = getContentVersion();
    if (expectedVersion && expectedVersion !== currentVersion) {
      return NextResponse.json(
        {
          error: "Content has been updated elsewhere. Reload and try again.",
          latestVersion: currentVersion,
          latestContent: readContent(),
        },
        { status: 409 },
      );
    }

    const content = readContent();

    if (!section || !(section in content)) {
      return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }

    content[section] = data;
    writeContentAtomic(content);
    return NextResponse.json({ success: true, updated: section, version: getContentVersion() });
  } catch {
    return NextResponse.json({ error: "Failed to update section" }, { status: 500 });
  }
}
