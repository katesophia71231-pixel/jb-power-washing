import { migrateUp, migrateDown } from "./services/migrationRunner.js";
import { migrationPool } from "./config/migrationDatabase.js";

const command = process.argv[2];

try {
  if (command === "up") {
    await migrateUp();
  } else if (command === "down") {
    if (process.argv[3] !== "--confirm") {
      throw new Error(
        "Rollback requires explicit confirmation: npm run migrate:down -- --confirm",
      );
    }

    await migrateDown();
  } else {
    throw new Error("Use 'up' or 'down --confirm'.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await migrationPool.end();
}
