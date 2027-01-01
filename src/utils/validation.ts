export function extractErrorMessage(
  error: unknown,
  fallback = "Can't reach the server right now. Please check your internet connection and try again.",
): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const raw = (error as { message?: unknown }).message;
    if (typeof raw === 'string' && raw.trim().length > 0) {
      if (/^(network error|request failed with status code)/i.test(raw.trim())) {
        return fallback;
      }
      return raw;
    }
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    if (/^(network error|request failed with status code)/i.test(error.trim())) {
      return fallback;
    }
    return error;
  }
  return fallback;
}
