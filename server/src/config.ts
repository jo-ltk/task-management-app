import dotenv from "dotenv";

dotenv.config({ quiet: true });

function readPort(value: string | undefined): number {
  const port = Number(value ?? 5000);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Invalid PORT value: "${value}"`);
  }
  return port;
}

function readRequired(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function readJwtSecret(): string {
  const secret = readRequired("JWT_SECRET");
  if (secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long");
  }
  return secret;
}

function readBcryptRounds(value: string | undefined): number {
  const rounds = Number(value ?? 12);
  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 15) {
    throw new Error(`Invalid BCRYPT_ROUNDS value: "${value}"`);
  }
  return rounds;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

export const config = {
  port: readPort(process.env.PORT),
  nodeEnv,
  isProduction: nodeEnv === "production",
  // Comma separated list, e.g. "http://localhost:5173,https://app.example.com"
  clientUrls: (process.env.CLIENT_URL ?? "http://localhost:5173")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
  databaseUrl: readRequired("DATABASE_URL"),
  jwtSecret: readJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  bcryptRounds: readBcryptRounds(process.env.BCRYPT_ROUNDS),
};
