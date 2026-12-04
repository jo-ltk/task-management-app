import { execSync } from "node:child_process";
import { getTestDatabaseUrls } from "./testDatabase";

// Applies all migrations to the test schema once before the test run.
export default function setup() {
  const { directUrl } = getTestDatabaseUrls();
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DIRECT_URL: directUrl, DATABASE_URL: directUrl },
  });
}
