import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { config } from "../config";

// Tests use a separate schema through "?schema=test". pg doesn't understand the
// schema and pgbouncer params, so they are removed from the connection string.
const url = new URL(config.databaseUrl);
const schema = url.searchParams.get("schema") ?? "public";
url.searchParams.delete("schema");
url.searchParams.delete("pgbouncer");

// The schema name goes straight into raw SQL (see task-order.ts), so only allow a plain name.
if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) {
  throw new Error(`Invalid database schema name: "${schema}"`);
}

export const dbSchema = schema;

const adapter = new PrismaPg({ connectionString: url.toString() }, { schema });

export const prisma = new PrismaClient({ adapter });

export type TransactionClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
