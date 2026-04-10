import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";

import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendSmtpEmail } from "@/lib/email";
import { ensureDatabase, fromDbDate, getDbPool, toDbDate } from "@/lib/mysql";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateStrongPassword, hashSecret, verifySecret } from "@/lib/security";

const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || "ahsanaleemofficial@gmail.com";
const ADMIN_NOTIFY_EMAILS = process.env.ADMIN_NOTIFY_EMAILS || ADMIN_NOTIFY_EMAIL;
const DEMO_PORTAL_EMAIL = process.env.DEMO_PORTAL_EMAIL || "client@example.com";
const DEMO_PORTAL_CODE = normalizeCode(process.env.DEMO_PORTAL_CODE || "DEMO-001");
const DEMO_PORTAL_PASSWORD = process.env.DEMO_PORTAL_PASSWORD || "Demo@12345";
const ALLOW_LEGACY_EMAIL_AUTH = process.env.ALLOW_LEGACY_PORTAL_EMAIL_AUTH === "true";
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const ALLOW_PUBLIC_DEMO_INFO =
  process.env.ALLOW_PUBLIC_DEMO_INFO === "true" ||
  (!IS_PRODUCTION && process.env.ALLOW_PUBLIC_DEMO_INFO !== "false");
const ALLOW_PUBLIC_DEMO_PASSWORD = process.env.ALLOW_PUBLIC_DEMO_PASSWORD === "true" && !IS_PRODUCTION;
const ALLOW_ADMIN_DEMO_PASSWORD_VIEW = process.env.ALLOW_ADMIN_DEMO_PASSWORD_VIEW === "true";

type TaskPriority = "low" | "medium" | "high";
type TaskStatus = "pending" | "in-progress" | "done";

interface ClientPortal {
  id: string;
  clientName: string;
  company?: string;
  email: string;
  portalCode: string;
  isDemo?: boolean;
  active: boolean;
  createdAt: string;
}

interface PortalTask {
  id: string;
  portalId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface PortalNotification {
  id: string;
  type: "task" | "portal" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  portalId?: string;
  taskId?: string;
}

interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  status: "queued" | "sent" | "failed";
  createdAt: string;
  portalId?: string;
  taskId?: string;
}

interface PortalSummary {
  totalPortals: number;
  totalTasks: number;
  pendingTasks: number;
  unreadNotifications: number;
  emailsQueued: number;
}

interface PortalRow extends RowDataPacket {
  id: string;
  client_name: string;
  company: string | null;
  email: string;
  portal_code: string;
  password_hash: string;
  is_demo: number;
  active: number;
  created_at: string;
}

interface TaskRow extends RowDataPacket {
  id: string;
  portal_id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface NotificationRow extends RowDataPacket {
  id: string;
  type: "task" | "portal" | "system";
  title: string;
  message: string;
  read_flag: number;
  created_at: string;
  portal_id: string | null;
  task_id: string | null;
}

interface EmailLogRow extends RowDataPacket {
  id: string;
  email_to: string;
  subject: string;
  body: string;
  status: "queued" | "sent" | "failed";
  created_at: string;
  portal_id: string | null;
  task_id: string | null;
}

interface PortalCredentialRow extends RowDataPacket {
  id: string;
  client_name: string;
  email: string;
  portal_code: string;
}

function toId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function mapPortal(row: PortalRow): ClientPortal {
  return {
    id: row.id,
    clientName: row.client_name,
    company: row.company || undefined,
    email: row.email,
    portalCode: row.portal_code,
    isDemo: row.is_demo === 1,
    active: row.active === 1,
    createdAt: fromDbDate(row.created_at),
  };
}

function mapTask(row: TaskRow): PortalTask {
  return {
    id: row.id,
    portalId: row.portal_id,
    title: row.title,
    description: row.description || "",
    priority: row.priority,
    status: row.status,
    dueDate: row.due_date || undefined,
    createdAt: fromDbDate(row.created_at),
    updatedAt: fromDbDate(row.updated_at),
  };
}

function mapNotification(row: NotificationRow): PortalNotification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    message: row.message,
    read: row.read_flag === 1,
    createdAt: fromDbDate(row.created_at),
    portalId: row.portal_id || undefined,
    taskId: row.task_id || undefined,
  };
}

function mapEmailLog(row: EmailLogRow): EmailLog {
  return {
    id: row.id,
    to: row.email_to,
    subject: row.subject,
    body: row.body,
    status: row.status,
    createdAt: fromDbDate(row.created_at),
    portalId: row.portal_id || undefined,
    taskId: row.task_id || undefined,
  };
}

function buildDemoAccessPayload(portal: ClientPortal, includePassword: boolean) {
  return {
    clientName: portal.clientName,
    portalCode: portal.portalCode,
    email: portal.email,
    ...(includePassword ? { password: DEMO_PORTAL_PASSWORD } : {}),
  };
}

function generatePortalCodeBase(clientName: string): string {
  const base = clientName
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 4);

  return base || "CLNT";
}

function isTaskPriority(value: string): value is TaskPriority {
  return value === "low" || value === "medium" || value === "high";
}

function isTaskStatus(value: string): value is TaskStatus {
  return value === "pending" || value === "in-progress" || value === "done";
}

async function generateUniquePortalCode(clientName: string): Promise<string> {
  const db = getDbPool();
  const base = generatePortalCodeBase(clientName);

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = normalizeCode(`${base}-${Math.floor(100 + Math.random() * 900)}`);
    const [rows] = await db.execute<RowDataPacket[]>(
      "SELECT id FROM client_portals WHERE portal_code = ? LIMIT 1",
      [candidate],
    );
    if (rows.length === 0) {
      return candidate;
    }
  }

  return normalizeCode(`${base}-${Date.now().toString().slice(-6)}`);
}

async function ensureDemoPortal(): Promise<ClientPortal> {
  const db = getDbPool();
  const [existing] = await db.execute<PortalRow[]>(
    "SELECT * FROM client_portals WHERE is_demo = 1 AND active = 1 LIMIT 1",
  );

  if (existing.length > 0) {
    return mapPortal(existing[0]);
  }

  const now = new Date();
  const portalId = "portal-demo-001";
  const taskId = toId("task");
  const noteId = toId("note");
  const emailId = toId("email");
  const passwordHash = await hashSecret(DEMO_PORTAL_PASSWORD);

  await db.execute(
    `
      INSERT INTO client_portals (
        id, client_name, company, email, portal_code, password_hash, is_demo, active, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
    `,
    [portalId, "Demo Client", "Demo Company", DEMO_PORTAL_EMAIL, DEMO_PORTAL_CODE, passwordHash, toDbDate(now)],
  );

  await db.execute(
    `
      INSERT INTO portal_tasks (
        id, portal_id, title, description, priority, status, due_date, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      taskId,
      portalId,
      "Welcome task: share your daily update",
      "Use this demo portal to submit daily progress updates and priorities.",
      "medium",
      "pending",
      now.toISOString().slice(0, 10),
      toDbDate(now),
      toDbDate(now),
    ],
  );

  await db.execute(
    `
      INSERT INTO portal_notifications (
        id, type, title, message, read_flag, created_at, portal_id, task_id
      )
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
    `,
    [
      noteId,
      "portal",
      "Demo portal is ready",
      `Demo Client (${DEMO_PORTAL_CODE}) is available for quick access.`,
      toDbDate(now),
      portalId,
      taskId,
    ],
  );

  await db.execute(
    `
      INSERT INTO portal_email_logs (
        id, email_to, subject, body, status, created_at, portal_id, task_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      emailId,
      ADMIN_NOTIFY_EMAIL,
      "[Client Portal] New task assigned",
      "Demo Client created task: Welcome task: share your daily update",
      "queued",
      toDbDate(now),
      portalId,
      taskId,
    ],
  );

  const [rows] = await db.execute<PortalRow[]>("SELECT * FROM client_portals WHERE id = ? LIMIT 1", [portalId]);
  return mapPortal(rows[0]);
}

async function findPortalByCredentials(
  portalCode: string,
  password: string,
  email: string,
): Promise<ClientPortal | null> {
  const db = getDbPool();
  const [rows] = await db.execute<PortalRow[]>(
    "SELECT * FROM client_portals WHERE portal_code = ? AND active = 1 LIMIT 1",
    [normalizeCode(portalCode)],
  );

  if (rows.length === 0) return null;

  const row = rows[0];
  if (password) {
    const validPassword = await verifySecret(password, row.password_hash);
    if (validPassword) return mapPortal(row);
  }

  if (!password && ALLOW_LEGACY_EMAIL_AUTH && email) {
    if (row.email.trim().toLowerCase() === email.trim().toLowerCase()) {
      return mapPortal(row);
    }
  }

  return null;
}

async function getSummary(): Promise<PortalSummary> {
  const db = getDbPool();

  const [portalCountRows] = await db.execute<RowDataPacket[]>("SELECT COUNT(*) AS total FROM client_portals");
  const [taskCountRows] = await db.execute<RowDataPacket[]>("SELECT COUNT(*) AS total FROM portal_tasks");
  const [pendingCountRows] = await db.execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM portal_tasks WHERE status <> 'done'",
  );
  const [unreadCountRows] = await db.execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM portal_notifications WHERE read_flag = 0",
  );
  const [queuedEmailRows] = await db.execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM portal_email_logs WHERE status = 'queued'",
  );

  return {
    totalPortals: toCount(portalCountRows[0]?.total),
    totalTasks: toCount(taskCountRows[0]?.total),
    pendingTasks: toCount(pendingCountRows[0]?.total),
    unreadNotifications: toCount(unreadCountRows[0]?.total),
    emailsQueued: toCount(queuedEmailRows[0]?.total),
  };
}

function toCount(value: unknown): number {
  const count = Number(value);
  return Number.isFinite(count) ? count : 0;
}

export async function GET(req: NextRequest) {
  try {
    await ensureDatabase();
    const db = getDbPool();
    const demoPortal = await ensureDemoPortal();

    const url = new URL(req.url);
    const view = url.searchParams.get("view");

    if (view === "demo") {
      const authenticated = await isAdminAuthenticated().catch(() => false);
      if (!authenticated && !ALLOW_PUBLIC_DEMO_INFO) {
        return NextResponse.json({ error: "Demo access is restricted." }, { status: 401 });
      }

      const includePassword =
        (authenticated && ALLOW_ADMIN_DEMO_PASSWORD_VIEW) || ALLOW_PUBLIC_DEMO_PASSWORD;

      return NextResponse.json({
        success: true,
        demo: buildDemoAccessPayload(demoPortal, includePassword),
      });
    }

    if (view === "public") {
      return NextResponse.json(
        { error: "Public portal login now requires POST /api/portal with action=portalLogin." },
        {
          status: 405,
          headers: { Allow: "POST" },
        },
      );
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const summary = await getSummary();

    if (view === "summary") {
      return NextResponse.json({
        success: true,
        summary,
      });
    }

    const [portalRows] = await db.execute<PortalRow[]>("SELECT * FROM client_portals ORDER BY created_at DESC");
    const [taskRows] = await db.execute<TaskRow[]>("SELECT * FROM portal_tasks ORDER BY created_at DESC");
    const [notificationRows] = await db.execute<NotificationRow[]>(
      "SELECT * FROM portal_notifications ORDER BY created_at DESC",
    );
    const [emailRows] = await db.execute<EmailLogRow[]>("SELECT * FROM portal_email_logs ORDER BY created_at DESC");

    return NextResponse.json({
      success: true,
      portals: portalRows.map(mapPortal),
      tasks: taskRows.map(mapTask),
      notifications: notificationRows.map(mapNotification),
      emailLogs: emailRows.map(mapEmailLog),
      summary,
      demo: buildDemoAccessPayload(demoPortal, ALLOW_ADMIN_DEMO_PASSWORD_VIEW),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to read portal data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDatabase();
    await ensureDemoPortal();

    const db = getDbPool();
    const body = await req.json();
    const action = body?.action as string | undefined;

    if (!action) {
      return NextResponse.json({ error: "Action is required" }, { status: 400 });
    }

    if (action === "portalLogin") {
      const portalCode = String(body.portalCode || "").trim();
      const password = String(body.password || "").trim();
      const email = String(body.email || "").trim();
      const requesterIp = getClientIp(req);

      const rateLimit = consumeRateLimit(`portal-login:${requesterIp}`, {
        windowMs: 15 * 60 * 1000,
        max: 40,
      });

      if (!rateLimit.allowed) {
        return NextResponse.json(
          { error: "Too many portal login attempts. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(rateLimit.retryAfterSec) },
          },
        );
      }

      if (!portalCode || (!password && !(ALLOW_LEGACY_EMAIL_AUTH && email))) {
        return NextResponse.json(
          {
            error: ALLOW_LEGACY_EMAIL_AUTH
              ? "portalCode and password are required (or email when legacy auth is enabled)"
              : "portalCode and password are required",
          },
          { status: 400 },
        );
      }

      const portal = await findPortalByCredentials(portalCode, password, email);
      if (!portal) {
        return NextResponse.json({ error: "Invalid portal credentials" }, { status: 401 });
      }

      const [taskRows] = await db.execute<TaskRow[]>(
        "SELECT * FROM portal_tasks WHERE portal_id = ? ORDER BY created_at DESC",
        [portal.id],
      );

      return NextResponse.json({ success: true, portal, tasks: taskRows.map(mapTask) });
    }

    if (action === "createTask") {
      const portalCode = String(body.portalCode || "");
      const password = String(body.password || "");
      const email = String(body.email || "");
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      const priorityValue = String(body.priority || "medium").trim().toLowerCase();
      const priority: TaskPriority = isTaskPriority(priorityValue) ? priorityValue : "medium";
      const dueDate = String(body.dueDate || "").trim();

      const requesterIp = getClientIp(req);
      const rateLimit = consumeRateLimit(
        `portal-task:${requesterIp}:${normalizeCode(portalCode)}`,
        {
          windowMs: 15 * 60 * 1000,
          max: 20,
        },
      );

      if (!rateLimit.allowed) {
        return NextResponse.json(
          { error: "Too many task submissions. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(rateLimit.retryAfterSec) },
          },
        );
      }

      if (!portalCode || !title || (!password && !(ALLOW_LEGACY_EMAIL_AUTH && email))) {
        return NextResponse.json(
          {
            error: ALLOW_LEGACY_EMAIL_AUTH
              ? "portalCode, title, and password are required (or email when legacy auth is enabled)"
              : "portalCode, title, and password are required",
          },
          { status: 400 },
        );
      }

      if (title.length < 3 || title.length > 140) {
        return NextResponse.json(
          { error: "Task title must be between 3 and 140 characters." },
          { status: 400 },
        );
      }

      if (description.length > 2000) {
        return NextResponse.json(
          { error: "Task description cannot exceed 2000 characters." },
          { status: 400 },
        );
      }

      if (dueDate && Number.isNaN(new Date(dueDate).getTime())) {
        return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
      }

      const portal = await findPortalByCredentials(portalCode, password, email);
      if (!portal) {
        return NextResponse.json({ error: "Invalid portal credentials" }, { status: 401 });
      }

      const now = new Date();
      const task: PortalTask = {
        id: toId("task"),
        portalId: portal.id,
        title,
        description,
        priority,
        status: "pending",
        dueDate: dueDate || undefined,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      await db.execute(
        `
          INSERT INTO portal_tasks (
            id, portal_id, title, description, priority, status, due_date, created_at, updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          task.id,
          task.portalId,
          task.title,
          task.description,
          task.priority,
          task.status,
          task.dueDate || null,
          toDbDate(now),
          toDbDate(now),
        ],
      );

      await db.execute(
        `
          INSERT INTO portal_notifications (
            id, type, title, message, read_flag, created_at, portal_id, task_id
          )
          VALUES (?, ?, ?, ?, 0, ?, ?, ?)
        `,
        [
          toId("note"),
          "task",
          `New task from ${portal.clientName}`,
          task.title,
          toDbDate(now),
          portal.id,
          task.id,
        ],
      );

      const emailSubject = "[Client Portal] New task assigned";
      const emailBody = `${portal.clientName} (${portal.email}) created a task: ${task.title}`;
      const emailResult = await sendSmtpEmail({
        to: ADMIN_NOTIFY_EMAILS,
        subject: emailSubject,
        text: emailBody,
      });

      const emailLogBody = emailResult.error
        ? `${emailBody}\n\n[delivery-error] ${emailResult.error}`
        : emailBody;

      await db.execute(
        `
          INSERT INTO portal_email_logs (
            id, email_to, subject, body, status, created_at, portal_id, task_id
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          toId("email"),
          ADMIN_NOTIFY_EMAILS,
          emailSubject,
          emailLogBody,
          emailResult.status,
          toDbDate(now),
          portal.id,
          task.id,
        ],
      );

      return NextResponse.json({ success: true, task });
    }

    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (action === "createPortal") {
      const clientName = String(body.clientName || "").trim();
      const email = String(body.email || "").trim();
      const company = String(body.company || "").trim();
      const requestedPassword = String(body.portalPassword || "").trim();

      if (!clientName || !email) {
        return NextResponse.json({ error: "clientName and email are required" }, { status: 400 });
      }

      const portalCode = await generateUniquePortalCode(clientName);
      const plainPassword = requestedPassword || generateStrongPassword(12);
      const passwordHash = await hashSecret(plainPassword);
      const now = new Date();

      const portal: ClientPortal = {
        id: toId("portal"),
        clientName,
        company: company || undefined,
        email,
        portalCode,
        active: true,
        createdAt: now.toISOString(),
      };

      await db.execute(
        `
          INSERT INTO client_portals (
            id, client_name, company, email, portal_code, password_hash, is_demo, active, created_at
          )
          VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?)
        `,
        [
          portal.id,
          portal.clientName,
          portal.company || null,
          portal.email,
          portal.portalCode,
          passwordHash,
          toDbDate(now),
        ],
      );

      await db.execute(
        `
          INSERT INTO portal_notifications (
            id, type, title, message, read_flag, created_at, portal_id
          )
          VALUES (?, ?, ?, ?, 0, ?, ?)
        `,
        [
          toId("note"),
          "portal",
          "New client portal created",
          `${clientName} (${email})`,
          toDbDate(now),
          portal.id,
        ],
      );

      return NextResponse.json({
        success: true,
        portal,
        access: {
          portalCode: portal.portalCode,
          password: plainPassword,
        },
      });
    }
    if (action === "resetPortalPassword") {
      const portalId = String(body.portalId || "").trim();
      const portalCode = normalizeCode(String(body.portalCode || "").trim());
      const requestedPassword = String(body.portalPassword || "").trim();

      if (!portalId && !portalCode) {
        return NextResponse.json(
          { error: "portalId or portalCode is required" },
          { status: 400 },
        );
      }

      const plainPassword = requestedPassword || generateStrongPassword(12);
      const passwordHash = await hashSecret(plainPassword);

      let updateResult: ResultSetHeader;
      if (portalId) {
        [updateResult] = await db.execute<ResultSetHeader>(
          "UPDATE client_portals SET password_hash = ? WHERE id = ?",
          [passwordHash, portalId],
        );
      } else {
        [updateResult] = await db.execute<ResultSetHeader>(
          "UPDATE client_portals SET password_hash = ? WHERE portal_code = ?",
          [passwordHash, portalCode],
        );
      }

      if (updateResult.affectedRows === 0) {
        return NextResponse.json({ error: "Portal not found" }, { status: 404 });
      }

      const [rows] = portalId
        ? await db.execute<PortalCredentialRow[]>(
            "SELECT id, client_name, email, portal_code FROM client_portals WHERE id = ? LIMIT 1",
            [portalId],
          )
        : await db.execute<PortalCredentialRow[]>(
            "SELECT id, client_name, email, portal_code FROM client_portals WHERE portal_code = ? LIMIT 1",
            [portalCode],
          );

      const portal = rows[0];
      if (!portal) {
        return NextResponse.json({ error: "Portal not found" }, { status: 404 });
      }

      await db.execute(
        `
          INSERT INTO portal_notifications (
            id, type, title, message, read_flag, created_at, portal_id
          )
          VALUES (?, ?, ?, ?, 0, ?, ?)
        `,
        [
          toId("note"),
          "system",
          "Portal password reset",
          `${portal.client_name} (${portal.email}) portal password was reset by admin.`,
          toDbDate(new Date()),
          portal.id,
        ],
      );

      return NextResponse.json({
        success: true,
        access: {
          clientName: portal.client_name,
          portalCode: portal.portal_code,
          email: portal.email,
          password: plainPassword,
        },
      });
    }

    if (action === "updateTaskStatus") {
      const taskId = String(body.taskId || "").trim();
      const statusValue = String(body.status || "").trim();

      if (!taskId || !isTaskStatus(statusValue)) {
        return NextResponse.json({ error: "Valid taskId and status are required" }, { status: 400 });
      }

      const [updateResult] = await db.execute<ResultSetHeader>(
        "UPDATE portal_tasks SET status = ?, updated_at = ? WHERE id = ?",
        [statusValue, toDbDate(new Date()), taskId],
      );

      if (updateResult.affectedRows === 0) {
        return NextResponse.json({ error: "Task not found" }, { status: 404 });
      }

      const [rows] = await db.execute<TaskRow[]>("SELECT * FROM portal_tasks WHERE id = ? LIMIT 1", [taskId]);
      return NextResponse.json({ success: true, task: rows.length ? mapTask(rows[0]) : null });
    }

    if (action === "markNotificationRead") {
      const notificationId = String(body.notificationId || "").trim();
      const markAll = Boolean(body.markAll);

      if (markAll) {
        await db.execute("UPDATE portal_notifications SET read_flag = 1 WHERE read_flag = 0");
        return NextResponse.json({ success: true });
      }

      const [updateResult] = await db.execute<ResultSetHeader>(
        "UPDATE portal_notifications SET read_flag = 1 WHERE id = ?",
        [notificationId],
      );

      if (updateResult.affectedRows === 0) {
        return NextResponse.json({ error: "Notification not found" }, { status: 404 });
      }

      const [rows] = await db.execute<NotificationRow[]>(
        "SELECT * FROM portal_notifications WHERE id = ? LIMIT 1",
        [notificationId],
      );

      return NextResponse.json({
        success: true,
        notification: rows.length ? mapNotification(rows[0]) : null,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to process request";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
