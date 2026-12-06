import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { migrationPool } from "../config/migrationDatabase.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const migrationsDirectory = path.resolve(currentDirectory, "../../migrations");

const migrationTable = `
  CREATE TABLE IF NOT EXISTS public.schema_migrations (
    version VARCHAR(100) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    checksum CHAR(64) NOT NULL,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;

function checksum(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

async function getMigrationFiles() {
  const entries = await fs.readdir(migrationsDirectory);
  const versions = new Map();

  for (const entry of entries) {
    const match = entry.match(/^(\d+)_(.+)\.(up|down)\.sql$/);

    if (!match) continue;

    const [, version, name, direction] = match;

    if (!versions.has(version)) {
      versions.set(version, { version, name });
    }

    const migration = versions.get(version);

    if (migration.name !== name) {
      throw new Error(`Inconsistent migration name for version ${version}.`);
    }

    migration[direction] = entry;
  }

  return [...versions.values()].sort((a, b) =>
    a.version.localeCompare(b.version, undefined, { numeric: true }),
  );
}

async function getAppliedMigrations(client) {
  const result = await client.query(
    "SELECT version, name, checksum FROM public.schema_migrations ORDER BY version",
  );

  return result.rows;
}

async function acquireLock(client) {
  await client.query("SELECT pg_advisory_lock(73190421)");
}

async function releaseLock(client) {
  await client.query("SELECT pg_advisory_unlock(73190421)");
}

export async function migrateUp() {
  const client = await migrationPool.connect();

  try {
    await acquireLock(client);
    await client.query(migrationTable);

    const files = await getMigrationFiles();
    const applied = await getAppliedMigrations(client);
    const appliedMap = new Map(applied.map((item) => [item.version, item]));

    for (const migration of files) {
      if (!migration.up || !migration.down) {
        throw new Error(
          `Migration ${migration.version} must have both .up.sql and .down.sql files.`,
        );
      }

      const filePath = path.join(migrationsDirectory, migration.up);
      const sql = await fs.readFile(filePath, "utf8");
      const fileChecksum = checksum(sql);
      const existing = appliedMap.get(migration.version);

      if (existing) {
        if (
          existing.checksum !== fileChecksum ||
          existing.name !== migration.name
        ) {
          throw new Error(
            `Applied migration ${migration.version} was modified. Create a new migration instead.`,
          );
        }

        continue;
      }

      await client.query("BEGIN");

      try {
        await client.query(sql);

        await client.query(
          `INSERT INTO public.schema_migrations (version, name, checksum)
           VALUES ($1, $2, $3)`,
          [migration.version, migration.name, fileChecksum],
        );

        await client.query("COMMIT");

        console.log(`Applied migration ${migration.version}_${migration.name}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw new Error(
          `Migration ${migration.version} failed: ${error.message}`,
          { cause: error },
        );
      }
    }

    console.log("Database migrations are up to date.");
  } finally {
    try {
      await releaseLock(client);
    } finally {
      client.release();
    }
  }
}

export async function migrateDown() {
  const client = await migrationPool.connect();

  try {
    await acquireLock(client);
    await client.query(migrationTable);

    const applied = await getAppliedMigrations(client);

    if (applied.length === 0) {
      console.log("No migrations are currently applied.");
      return;
    }

    const latest = applied[applied.length - 1];
    const files = await getMigrationFiles();
    const migration = files.find((item) => item.version === latest.version);

    if (!migration?.down) {
      throw new Error(
        `Rollback file for migration ${latest.version} was not found.`,
      );
    }

    const downSql = await fs.readFile(
      path.join(migrationsDirectory, migration.down),
      "utf8",
    );

    await client.query("BEGIN");

    try {
      await client.query(downSql);

      await client.query(
        "DELETE FROM public.schema_migrations WHERE version = $1",
        [latest.version],
      );

      await client.query("COMMIT");

      console.log(`Rolled back migration ${latest.version}_${latest.name}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(`Rollback ${latest.version} failed: ${error.message}`, {
        cause: error,
      });
    }
  } finally {
    try {
      await releaseLock(client);
    } finally {
      client.release();
    }
  }
}
