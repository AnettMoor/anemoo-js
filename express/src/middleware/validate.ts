import type { Request, Response, NextFunction } from 'express';

// UUID v4 regex
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns true when the string looks like a valid UUID v4. */
export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

/**
 * Middleware: reject request if :id param is not a valid UUID.
 */
export function validateIdParam(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const id = req.params.id;
  if (!id || typeof id !== 'string' || !isUuid(id)) {
    res.status(400).json({ messages: ['Invalid or missing id parameter – must be a valid UUID.'] });
    return;
  }
  next();
}

/**
 * Generic body-field validator factory.
 *
 * @param rules Array of { field, required?, type?, message? }
 * @returns Express middleware that validates req.body
 */
export interface FieldRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean';
  message?: string;
}

export function validateBody(rules: FieldRule[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];
    const body = req.body as Record<string, unknown> | undefined;

    if (!body || typeof body !== 'object') {
      res.status(400).json({ messages: ['Request body must be a JSON object.'] });
      return;
    }

    for (const rule of rules) {
      const value = body[rule.field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(rule.message ?? `Field '${rule.field}' is required.`);
        continue;
      }

      // If the field is present, check type
      if (value !== undefined && value !== null && rule.type) {
        if (rule.type === 'string' && typeof value !== 'string') {
          errors.push(rule.message ?? `Field '${rule.field}' must be a string.`);
        } else if (rule.type === 'number' && typeof value !== 'number') {
          errors.push(rule.message ?? `Field '${rule.field}' must be a number.`);
        } else if (rule.type === 'boolean' && typeof value !== 'boolean') {
          errors.push(rule.message ?? `Field '${rule.field}' must be a boolean.`);
        }
      }
    }

    if (errors.length > 0) {
      res.status(400).json({ messages: errors });
      return;
    }

    next();
  };
}
