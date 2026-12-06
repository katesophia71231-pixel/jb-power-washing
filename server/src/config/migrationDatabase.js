import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

export const migrationPool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.MIGRATION_DB_USER,
  password: env.MIGRATION_DB_PASSWORD,
  max: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  application_name: "jb-power-washing-migrator",
});

migrationPool.on("error", (error) => {
  console.error("Unexpected migration database pool error:", error.message);
});
