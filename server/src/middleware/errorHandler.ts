import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client";
import { config } from "../config";
import { HttpError } from "../utils/httpError";

export { HttpError };

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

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
  }

  // Malformed JSON body (thrown by express.json()).
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    return new HttpError(400, "Invalid JSON body");
  }

  // Body too large and other http-errors style errors from body-parser.
  if (err instanceof Error && "status" in err && "expose" in err && err.expose) {
    const status = Number(err.status);
    if (status >= 400 && status < 500) return new HttpError(status, err.message);
  }

  return null;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const httpError = toHttpError(err);

  if (!httpError) {
    console.error(err);
    res.status(500).json({
      error: "Internal server error",
      ...(config.nodeEnv === "development" && err instanceof Error && { details: err.message }),
    });
    return;
  }

  res.status(httpError.statusCode).json({
    error: httpError.message,
    ...(httpError.details !== undefined && { details: httpError.details }),
  });
};
