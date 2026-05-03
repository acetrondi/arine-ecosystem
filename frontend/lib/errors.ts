export class ArineError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500
  ) {
    super(message)
    this.name = 'ArineError'
  }
}

export const Errors = {
  UNAUTHORIZED: new ArineError('UNAUTHORIZED', 'Not authenticated', 401),
  FORBIDDEN: new ArineError('FORBIDDEN', 'Insufficient permissions', 403),
  SESSION_NOT_FOUND: new ArineError('SESSION_NOT_FOUND', 'Research session not found', 404),
  FOLDER_NOT_FOUND: new ArineError('FOLDER_NOT_FOUND', 'Folder not found', 404),
  RATE_LIMITED: new ArineError('RATE_LIMITED', 'Daily session limit reached', 429),
  JOB_FAILED: new ArineError('JOB_FAILED', 'Research job failed', 500),
  EXTERNAL_API_FAILED: new ArineError('EXTERNAL_API_FAILED', 'External data source failed', 502),
  INVALID_INPUT: new ArineError('INVALID_INPUT', 'Invalid input provided', 400),
}
