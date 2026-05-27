import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const migrationsDir = path.join(process.cwd(), "sql");
const files = (await readdir(migrationsDir))
  .filter((file) => file.endsWith(".sql"))
  .sort();

for (const file of files) {
  const fullPath = path.join(migrationsDir, file);
  console.log(`Running migration ${file}`);
  await runPsql(fullPath);
}

console.log("Migrations complete.");

function runPsql(filePath) {
  return new Promise((resolve, reject) => {
    const child = spawn("psql", [databaseUrl, "-v", "ON_ERROR_STOP=1", "-f", filePath], {
      stdio: "inherit"
    });

    child.on("error", (error) => {
      if (error.code === "ENOENT") {
        reject(new Error("psql is not installed or not on PATH."));
        return;
      }

      reject(error);
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`psql exited with code ${code}`));
      }
    });
  });
}
