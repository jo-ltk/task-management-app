import dotenv from "dotenv";

dotenv.config({ quiet: true });

/**
 * Returns the test database URLs and refuses to run against the default
 * schema, because the tests delete all rows before each test.
 */
export function getTestDatabaseUrls() {
  const url = process.env.TEST_DATABASE_URL;
  const directUrl = process.env.TEST_DIRECT_URL ?? url;
  if (!url || !directUrl) {
    throw new Error("TEST_DATABASE_URL is not set. See server/.env.example.");
  }
  for (const value of [url, directUrl]) {
    const schema = new URL(value).searchParams.get("schema");
    if (!schema || schema === "public") {
      throw new Error("Test database URLs must use a separate schema, e.g. ?schema=test");
    }
  }
  return { url, directUrl };
}
