import { cookies } from "next/headers";
import { RowDataPacket } from "mysql2/promise";

import { ensureDatabase, getDbPool, isDatabaseConfigured, toDbDate } from "@/lib/mysql";
import { createSessionToken, hashSecret, sha256Hex, verifySecret } from "@/lib/security";

export const ADMIN_COOKIE_NAME = "admin_session";

interface AdminUserRow extends RowDataPacket {
  id: string;
  email: string;
  password_hash: string;
  is_active: number;
}

interface AdminSessionRow extends RowDataPacket {
  id: string;
}

export async function verifyAdminPassword(password: string): Promise<AdminUserRow | null> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database not configured for authentication.");
  }

  await ensureDatabase();
  const user = await ensureDefaultAdminUser();

  const isValid = await verifySecret(password, user.password_hash);
  return isValid ? user : null;
}

export async function createAdminSession(userId: string): Promise<void> {
  await ensureDatabase();
  const db = getDbPool();

  const token = createSessionToken();
  const tokenHash = sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await db.execute(
    `
      INSERT INTO admin_sessions (id, user_id, token_hash, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    [toId("sess"), userId, tokenHash, toDbDate(expiresAt), toDbDate(now)],
  );

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearAdminSession(): Promise<void> {
  if (!isDatabaseConfigured()) {
    const cookieStore = await cookies();
    cookieStore.delete(ADMIN_COOKIE_NAME);
    return;
  }

  await ensureDatabase();

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (token) {
    const db = getDbPool();
    await db.execute("DELETE FROM admin_sessions WHERE token_hash = ?", [sha256Hex(token)]);
  }

  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false;
  }

  await ensureDatabase();
  const db = getDbPool();

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  await db.execute("DELETE FROM admin_sessions WHERE expires_at <= ?", [toDbDate(new Date())]);

  const [rows] = await db.execute<AdminSessionRow[]>(
    `
      SELECT s.id
      FROM admin_sessions s
      JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ?
        AND s.expires_at > ?
        AND u.is_active = 1
      LIMIT 1
    `,
    [sha256Hex(token), toDbDate(new Date())],
  );

  return rows.length > 0;
}

async function ensureDefaultAdminUser(): Promise<AdminUserRow> {
  const db = getDbPool();
  const email = (process.env.ADMIN_EMAIL || "admin@portfolio.local").trim().toLowerCase();

  const [existing] = await db.execute<AdminUserRow[]>(
    "SELECT id, email, password_hash, is_active FROM admin_users WHERE email = ? LIMIT 1",
    [email],
  );

  if (existing.length > 0) {
    return existing[0];
  }

  const now = new Date();
  const fallbackPassword = process.env.ADMIN_PASSWORD || "admin@portfolio2024";
  const passwordHash = await hashSecret(fallbackPassword);
  const id = toId("admin");

  await db.execute(
    `
      INSERT INTO admin_users (id, email, password_hash, is_active, created_at, updated_at)
      VALUES (?, ?, ?, 1, ?, ?)
    `,
    [id, email, passwordHash, toDbDate(now), toDbDate(now)],
  );

  return {
    id,
    email,
    password_hash: passwordHash,
    is_active: 1,
  } as AdminUserRow;
}

function toId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
