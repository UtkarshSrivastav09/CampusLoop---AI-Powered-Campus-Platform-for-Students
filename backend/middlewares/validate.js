import { z } from "zod";

/**
 * Validate req.body against a Zod schema, replacing it with the parsed
 * (coerced/trimmed) value. On failure returns a consistent 400 shape:
 * { message: "Validation failed", errors: [{ field, message }] }
 */
export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      })),
    });
  }
  req.body = parsed.data;
  return next();
};

export { z };
