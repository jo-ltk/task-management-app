import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client";
import { config } from "../config";
import { HttpError } from "../utils/httpError";

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Turns known errors into an HttpError. Returns null for unexpected errors (500).
function toHttpError(err: unknown): HttpError | null {
  if (err instanceof HttpError) return err;

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
    return new HttpError(400, "Validation failed", details);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return new HttpError(409, "A record with these values already exists");
    if (err.code === "P2025") return new HttpError(404, "Resource not found");
    if (err.code === "P2003") return new HttpError(400, "Related record does not exist");
    return null;
  }

  // Errors from express.json(): bad JSON, body too large, etc.
  if (err instanceof Error && "status" in err) {
    const status = Number(err.status);
    if (err instanceof SyntaxError && status === 400) return new HttpError(400, "Invalid JSON body");
    if ("expose" in err && err.expose && status >= 400 && status < 500) return new HttpError(status, err.message);
  }

  return null;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const httpError = toHttpError(err);

  if (httpError) {
    const body: { error: string; details?: unknown } = { error: httpError.message };
    if (httpError.details !== undefined) body.details = httpError.details;
    res.status(httpError.statusCode).json(body);
    return;
  }

  console.error(err);
  const body: { error: string; details?: string } = { error: "Internal server error" };
  if (config.nodeEnv === "development" && err instanceof Error) body.details = err.message;
  res.status(500).json(body);
};
