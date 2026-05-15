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
  //print full stacktrace to server console (for developer)
  console.error('[ERROR]', err);

  //translate: real error -> generic error
  //send generic error message to client, without leaking internal details
  if (err instanceof SyntaxError && 'body' in err) {
    // Malformed JSON in request body
    // 400 = bad request
    res.status(400).json({ message: 'Invalid JSON in request body' });
    return;
  }

  // any other error (db crash, null reference, etc) is a 500 Internal Server Error
  // Never leak internal error details to the client
  res.status(500).json({ message: 'Internal server error' });
}
