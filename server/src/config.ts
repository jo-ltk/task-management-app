import dotenv from "dotenv";

dotenv.config({ quiet: true });

function readPort(value: string | undefined): number {
  const port = Number(value ?? 5000);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Invalid PORT value: "${value}"`);
  }
  return port;
}

export const config = {
  port: readPort(process.env.PORT),
  nodeEnv: process.env.NODE_ENV ?? "development",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
};
