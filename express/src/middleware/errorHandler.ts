import type { Request, Response, NextFunction } from 'express';

/**
 * Global Express error-handling middleware.
 * Must have 4 parameters so Express recognises it as an error handler.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error('[ERROR]', err);

  if (err instanceof SyntaxError && 'body' in err) {
    // Malformed JSON in request body
    res.status(400).json({ messages: ['Invalid JSON in request body.'] });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'Internal server error';

  res.status(500).json({ messages: [message] });
}
