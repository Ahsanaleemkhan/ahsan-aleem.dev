import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scryptCallback);
const SCRYPT_KEY_LENGTH = 64;

export async function hashSecret(secret: string): Promise<string> {
  const normalized = secret.normalize("NFKC");
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(normalized, salt, SCRYPT_KEY_LENGTH)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

export async function verifySecret(secret: string, storedHash: string): Promise<boolean> {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;

  const normalized = secret.normalize("NFKC");
  const derivedKey = (await scryptAsync(normalized, salt, SCRYPT_KEY_LENGTH)) as Buffer;
  const expected = Buffer.from(keyHex, "hex");

  if (expected.length !== derivedKey.length) return false;
  return timingSafeEqual(expected, derivedKey);
}

export function createSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateStrongPassword(length = 14): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*";
  const allChars = upper + lower + digits + symbols;

  const required = [
    upper[randomIndex(upper.length)],
    lower[randomIndex(lower.length)],
    digits[randomIndex(digits.length)],
    symbols[randomIndex(symbols.length)],
  ];

  const targetLength = Math.max(length, required.length);
  while (required.length < targetLength) {
    required.push(allChars[randomIndex(allChars.length)]);
  }

  // Fisher-Yates shuffle for a non-predictable order.
  for (let i = required.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [required[i], required[j]] = [required[j], required[i]];
  }

  return required.join("");
}

function randomIndex(maxExclusive: number): number {
  const bytes = randomBytes(4);
  const value = bytes.readUInt32BE(0);
  return value % maxExclusive;
}
