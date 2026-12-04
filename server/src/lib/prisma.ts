import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { config } from "../config";

/**
 * Reads the optional `schema` query parameter (used by tests to run in an
 * isolated schema) and strips Prisma-only parameters that `pg` does not know.
 */
function parseDatabaseUrl(rawUrl: string) {
  const url = new URL(rawUrl);
  const schema = url.searchParams.get("schema") ?? "public";
  // The schema name is used as an SQL identifier in raw queries.
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid database schema name: "${schema}"`);
  }
  url.searchParams.delete("schema");
  url.searchParams.delete("pgbouncer");
  return { connectionString: url.toString(), schema };
}

const { connectionString, schema } = parseDatabaseUrl(config.databaseUrl);

/** Database schema name, needed to qualify table names in raw SQL. */
export const dbSchema = schema;

const adapter = new PrismaPg({ connectionString }, { schema });

export const prisma = new PrismaClient({ adapter });

export type TransactionClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
