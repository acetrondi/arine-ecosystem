/**
 * Custom error classes for backend
 */

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export class ApifyError extends ApiError {
  constructor(message: string) {
    super(message, 502, 'APIFY_ERROR')
    this.name = 'ApifyError'
  }
}

export class OpenRouterError extends ApiError {
  constructor(message: string) {
    super(message, 502, 'OPENROUTER_ERROR')
    this.name = 'OpenRouterError'
  }
}

export class SubTaskError extends Error {
  constructor(
    message: string,
    public taskType: string,
    public sessionId: string
  ) {
    super(message)
    this.name = 'SubTaskError'
  }
}
