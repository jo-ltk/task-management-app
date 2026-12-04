import { getTestDatabaseUrls } from "./testDatabase";

// Runs before each test file is loaded, so src/config.ts reads these values.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = getTestDatabaseUrls().url;
process.env.BCRYPT_ROUNDS = "4";
process.env.JWT_SECRET ??= "test-secret-that-is-long-enough-for-hs256-signing";
