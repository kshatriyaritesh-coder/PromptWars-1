/** Logs an application warning without interrupting the user. */
export function logWarning(context: string, error: unknown): void {
  console.warn(`[${context}]`, error);
}

/** Logs an application error without interrupting the user. */
export function logError(context: string, error: unknown): void {
  console.error(`[${context}]`, error);
}
