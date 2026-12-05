import dotenv from "dotenv";

dotenv.config({ quiet: true });

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${process.env.PORT}"`);
}

const jwtSecret = required("JWT_SECRET");
if (jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long");
}

const bcryptRounds = Number(process.env.BCRYPT_ROUNDS ?? 12);
if (!Number.isInteger(bcryptRounds) || bcryptRounds < 4 || bcryptRounds > 15) {
  throw new Error(`Invalid BCRYPT_ROUNDS value: "${process.env.BCRYPT_ROUNDS}"`);
}

const nodeEnv = process.env.NODE_ENV ?? "development";

// CLIENT_URL can be a comma separated list, e.g. "http://localhost:5173,https://app.example.com"
const clientUrls = (process.env.CLIENT_URL ?? "http://localhost:5173")
  .split(",")
  .map((url) => url.trim())
  .filter((url) => url !== "");

export const config = {
  port,
  nodeEnv,
  isProduction: nodeEnv === "production",
  clientUrls,
  databaseUrl: required("DATABASE_URL"),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  bcryptRounds,
};
