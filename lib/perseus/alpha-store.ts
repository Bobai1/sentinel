import Database from "better-sqlite3";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { sentinelDataDir } from "@/lib/sentinel/database";

/**
 * Perseus Code alpha-signup list. A separate SQLite file from Sentinel's own database (same data
 * directory, same pattern as lib/sentinel/database.ts) — this is a marketing/business list, not
 * product telemetry, so it's kept apart from Sentinel's tables.
 */

type DbGlobal = typeof globalThis & { perseusAlphaDatabase?: Database.Database };
const dbGlobal = globalThis as DbGlobal;

export type AlphaSignup = {
  id: number;
  email: string;
  name: string;
  company: string;
  source: string;
  unsubscribe_token: string;
  unsubscribed_at: string | null;
  welcome_sent_at: string | null;
  conversion_sent_at: string | null;
  created_at: string;
};

function createDatabase() {
  if (process.env.HELLOPANDA_BUILD === "1" || process.env.NEXT_PHASE === "phase-production-build") {
    return new Database(":memory:");
  }
  const databasePath = path.join(sentinelDataDir(), "alpha.sqlite");
  mkdirSync(path.dirname(databasePath), { recursive: true });
  const instance = new Database(databasePath);
  instance.pragma("journal_mode = WAL");
  instance.pragma("busy_timeout = 5000");
  return instance;
}

function initialize() {
  const instance = createDatabase();
  instance.exec(`
    CREATE TABLE IF NOT EXISTS alpha_signups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      unsubscribe_token TEXT NOT NULL UNIQUE,
      unsubscribed_at TEXT,
      welcome_sent_at TEXT,
      conversion_sent_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_alpha_signups_created
      ON alpha_signups(created_at DESC);
  `);
  return instance;
}

function database() {
  if (!dbGlobal.perseusAlphaDatabase) dbGlobal.perseusAlphaDatabase = initialize();
  return dbGlobal.perseusAlphaDatabase;
}

/** Inserts a new signup, or returns the existing row unchanged if the email already signed up. */
export function recordSignup(input: { email: string; name: string; company: string; source: string }): AlphaSignup {
  const db = database();
  const existing = db.prepare("SELECT * FROM alpha_signups WHERE email = ?").get(input.email) as AlphaSignup | undefined;
  if (existing) return existing;

  const token = randomBytes(24).toString("base64url");
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO alpha_signups (email, name, company, source, unsubscribe_token, created_at)
     VALUES (@email, @name, @company, @source, @token, @createdAt)`,
  ).run({ ...input, token, createdAt });

  return db.prepare("SELECT * FROM alpha_signups WHERE email = ?").get(input.email) as AlphaSignup;
}

export function markWelcomeSent(email: string) {
  database()
    .prepare("UPDATE alpha_signups SET welcome_sent_at = ? WHERE email = ? AND welcome_sent_at IS NULL")
    .run(new Date().toISOString(), email);
}

export function unsubscribeByToken(token: string): boolean {
  const result = database()
    .prepare("UPDATE alpha_signups SET unsubscribed_at = ? WHERE unsubscribe_token = ? AND unsubscribed_at IS NULL")
    .run(new Date().toISOString(), token);
  return result.changes > 0;
}

/** Signups that haven't unsubscribed and haven't yet received the paid-conversion email. */
export function pendingConversionTargets(): AlphaSignup[] {
  return database()
    .prepare(
      "SELECT * FROM alpha_signups WHERE unsubscribed_at IS NULL AND conversion_sent_at IS NULL ORDER BY created_at ASC",
    )
    .all() as AlphaSignup[];
}

export function markConversionSent(email: string) {
  database()
    .prepare("UPDATE alpha_signups SET conversion_sent_at = ? WHERE email = ?")
    .run(new Date().toISOString(), email);
}
