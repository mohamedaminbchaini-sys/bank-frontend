import { HttpErrorResponse } from '@angular/common/http';

export function getApiMessage(error: unknown): string | undefined {
  if (!(error instanceof HttpErrorResponse) || typeof error.error !== 'object' || error.error === null) {
    return undefined;
  }

  const message = (error.error as { message?: unknown }).message;
  if (typeof message === 'string') {
    return message;
  }
  if (typeof message === 'object' && message !== null && !Array.isArray(message)) {
    const fieldMessages = Object.values(message).filter((value): value is string => typeof value === 'string');
    return fieldMessages.length > 0 ? fieldMessages.join(' ') : undefined;
  }
  return undefined;
}
