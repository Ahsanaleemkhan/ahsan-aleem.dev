import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import mysql from "mysql2/promise";

const scryptAsync = promisify(scryptCallback);
const SCRYPT_KEY_LENGTH = 64;

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  const fileContents = readFileSync(filePath, "utf8");
  for (const line of fileContents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function createPoolFromEnv() {
  const databaseUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;

  if (databaseUrl) {
    return mysql.createPool({
      uri: databaseUrl,
      connectionLimit: 5,
      waitForConnections: true,
      queueLimit: 0,
      timezone: "Z",
      dateStrings: true,
    });
  }

  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;

  if (!host || !user || !database) {
    throw new Error(
      "Database is not configured. Set DATABASE_URL (or MYSQL_URL), or DB_HOST/DB_USER/DB_NAME.",
    );
  }

  return mysql.createPool({
    host,
    port: Number(process.env.DB_PORT || 3306),
    user,
    password: process.env.DB_PASSWORD || "",
    database,
    connectionLimit: 5,
    waitForConnections: true,
    queueLimit: 0,
    timezone: "Z",
    dateStrings: true,
  });
}

function toDbDate(date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function parseDate(value) {
  const parsed = value ? new Date(value) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }

  return parsed;
}

function normalizeCode(value) {
  return String(value || "").trim().toUpperCase();
}

function normalizeStatus(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "in-progress" || normalized === "done") return normalized;
  return "pending";
}

function normalizePriority(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "low" || normalized === "high") return normalized;
  return "medium";
}

function normalizeEmailStatus(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "sent" || normalized === "failed") return normalized;
  return "queued";
}

async function hashSecret(secret) {
  const normalized = String(secret || "").normalize("NFKC");
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(normalized, salt, SCRYPT_KEY_LENGTH);
  return `${salt}:${Buffer.from(derivedKey).toString("hex")}`;
}

async function ensureSchema(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS client_portals (
      id VARCHAR(64) PRIMARY KEY,
      client_name VARCHAR(255) NOT NULL,
      company VARCHAR(255) NULL,
      email VARCHAR(255) NOT NULL,
      portal_code VARCHAR(64) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      is_demo TINYINT(1) NOT NULL DEFAULT 0,
      active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL,
      INDEX idx_client_portals_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS portal_tasks (
      id VARCHAR(64) PRIMARY KEY,
      portal_id VARCHAR(64) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NULL,
      priority VARCHAR(16) NOT NULL,
      status VARCHAR(16) NOT NULL,
      due_date DATE NULL,
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL,
      INDEX idx_portal_tasks_portal_id (portal_id),
      INDEX idx_portal_tasks_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS portal_notifications (
      id VARCHAR(64) PRIMARY KEY,
      type VARCHAR(32) NOT NULL,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      read_flag TINYINT(1) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL,
      portal_id VARCHAR(64) NULL,
      task_id VARCHAR(64) NULL,
      INDEX idx_portal_notifications_read_flag (read_flag)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS portal_email_logs (
      id VARCHAR(64) PRIMARY KEY,
      email_to VARCHAR(255) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      status VARCHAR(16) NOT NULL,
      created_at DATETIME NOT NULL,
      portal_id VARCHAR(64) NULL,
      task_id VARCHAR(64) NULL,
      INDEX idx_portal_email_logs_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
}

async function main() {
  loadEnvFile(path.resolve(process.cwd(), ".env.local"));
  loadEnvFile(path.resolve(process.cwd(), ".env"));

  const dataFilePath = path.resolve(process.cwd(), "data", "client-portals.json");
  if (!existsSync(dataFilePath)) {
    throw new Error(`Legacy data file not found: ${dataFilePath}`);
  }

  const raw = readFileSync(dataFilePath, "utf8");
  const parsed = JSON.parse(raw);

  const portals = Array.isArray(parsed.portals) ? parsed.portals : [];
  const tasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
  const notifications = Array.isArray(parsed.notifications) ? parsed.notifications : [];
  const emailLogs = Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [];

  const defaultPassword = process.env.MIGRATION_DEFAULT_PORTAL_PASSWORD || "Migrated@1234";
  const demoPassword = process.env.DEMO_PORTAL_PASSWORD || "Demo@12345";

  const db = createPoolFromEnv();
  await ensureSchema(db);

  const knownPortalIds = new Set();
  let migratedPortals = 0;
  let migratedTasks = 0;
  let migratedNotifications = 0;
  let migratedEmailLogs = 0;
  let skippedRows = 0;
  let nonDemoPortals = 0;

  for (const portal of portals) {
    const id = String(portal?.id || "").trim();
    const portalCode = normalizeCode(portal?.portalCode);
    const clientName = String(portal?.clientName || "").trim();
    const email = String(portal?.email || "").trim();

    if (!id || !portalCode || !clientName || !email) {
      skippedRows += 1;
      continue;
    }

    const isDemo = Boolean(portal?.isDemo);
    const plainPassword = isDemo ? demoPassword : defaultPassword;
    const passwordHash = await hashSecret(plainPassword);

    await db.execute(
      `
        INSERT INTO client_portals (
          id, client_name, company, email, portal_code, password_hash, is_demo, active, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          client_name = VALUES(client_name),
          company = VALUES(company),
          email = VALUES(email),
          portal_code = VALUES(portal_code),
          password_hash = VALUES(password_hash),
          is_demo = VALUES(is_demo),
          active = VALUES(active)
      `,
      [
        id,
        clientName,
        portal?.company ? String(portal.company) : null,
        email,
        portalCode,
        passwordHash,
        isDemo ? 1 : 0,
        portal?.active === false ? 0 : 1,
        toDbDate(parseDate(portal?.createdAt)),
      ],
    );

    knownPortalIds.add(id);
    migratedPortals += 1;
    if (!isDemo) nonDemoPortals += 1;
  }

  for (const task of tasks) {
    const id = String(task?.id || "").trim();
    const portalId = String(task?.portalId || "").trim();
    const title = String(task?.title || "").trim();

    if (!id || !portalId || !title || !knownPortalIds.has(portalId)) {
      skippedRows += 1;
      continue;
    }

    const dueDate = String(task?.dueDate || "").trim();

    await db.execute(
      `
        INSERT INTO portal_tasks (
          id, portal_id, title, description, priority, status, due_date, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          portal_id = VALUES(portal_id),
          title = VALUES(title),
          description = VALUES(description),
          priority = VALUES(priority),
          status = VALUES(status),
          due_date = VALUES(due_date),
          updated_at = VALUES(updated_at)
      `,
      [
        id,
        portalId,
        title,
        String(task?.description || ""),
        normalizePriority(task?.priority),
        normalizeStatus(task?.status),
        dueDate || null,
        toDbDate(parseDate(task?.createdAt)),
        toDbDate(parseDate(task?.updatedAt || task?.createdAt)),
      ],
    );

    migratedTasks += 1;
  }

  for (const note of notifications) {
    const id = String(note?.id || "").trim();
    const title = String(note?.title || "").trim();
    const message = String(note?.message || "").trim();

    if (!id || !title || !message) {
      skippedRows += 1;
      continue;
    }

    await db.execute(
      `
        INSERT INTO portal_notifications (
          id, type, title, message, read_flag, created_at, portal_id, task_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          type = VALUES(type),
          title = VALUES(title),
          message = VALUES(message),
          read_flag = VALUES(read_flag),
          portal_id = VALUES(portal_id),
          task_id = VALUES(task_id)
      `,
      [
        id,
        String(note?.type || "task"),
        title,
        message,
        note?.read ? 1 : 0,
        toDbDate(parseDate(note?.createdAt)),
        note?.portalId ? String(note.portalId) : null,
        note?.taskId ? String(note.taskId) : null,
      ],
    );

    migratedNotifications += 1;
  }

  for (const log of emailLogs) {
    const id = String(log?.id || "").trim();
    const to = String(log?.to || "").trim();
    const subject = String(log?.subject || "").trim();

    if (!id || !to || !subject) {
      skippedRows += 1;
      continue;
    }

    await db.execute(
      `
        INSERT INTO portal_email_logs (
          id, email_to, subject, body, status, created_at, portal_id, task_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          email_to = VALUES(email_to),
          subject = VALUES(subject),
          body = VALUES(body),
          status = VALUES(status),
          portal_id = VALUES(portal_id),
          task_id = VALUES(task_id)
      `,
      [
        id,
        to,
        subject,
        String(log?.body || ""),
        normalizeEmailStatus(log?.status),
        toDbDate(parseDate(log?.createdAt)),
        log?.portalId ? String(log.portalId) : null,
        log?.taskId ? String(log.taskId) : null,
      ],
    );

    migratedEmailLogs += 1;
  }

  await db.end();

  console.log("Legacy portal migration complete.");
  console.log(`Portals migrated: ${migratedPortals}`);
  console.log(`Tasks migrated: ${migratedTasks}`);
  console.log(`Notifications migrated: ${migratedNotifications}`);
  console.log(`Email logs migrated: ${migratedEmailLogs}`);
  console.log(`Skipped rows: ${skippedRows}`);

  if (nonDemoPortals > 0) {
    console.log(
      `Non-demo portals were assigned MIGRATION_DEFAULT_PORTAL_PASSWORD (${defaultPassword}) during import. Reset these from the admin portal manager after migration.`,
    );
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Migration failed: ${message}`);
  process.exit(1);
});
