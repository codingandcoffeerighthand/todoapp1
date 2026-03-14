import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const connectionString =
  process.env.DATABASE_URL ?? "postgres://todoapp:todoapp_secret@localhost:5432/todoapp";

async function main() {
  const client = postgres(connectionString, { max: 1 });
  const db = drizzle(client);
  await migrate(db, {
    migrationsFolder: path.join(__dirname, "../../../drizzle"),
  });
  await client.end();
  console.log("Migrations done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
