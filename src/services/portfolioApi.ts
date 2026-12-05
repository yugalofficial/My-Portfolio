import type { InquiryFormInput, SubmissionKind } from '../types/portfolio';

export interface SubmissionApiSuccess {
  ok: true;
  id: string;
  kind: SubmissionKind;
  createdAt: string;
  duplicate?: boolean;
  syncStatus: 'local_only' | 'synced_to_sheets' | 'sheets_sync_failed';
  message: string;
}

export interface SubmissionApiFailure {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
  retryable: boolean;
}

export type SubmissionApiResult = SubmissionApiSuccess | SubmissionApiFailure;

export interface NewsletterApiResult {
  ok: boolean;
  id?: string;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface BackendHealthStatus {
  ok: boolean;
  storage: 'local_json';
  appsScriptConfigured: boolean;
  appsScriptReachable?: boolean;
  timestamp: string;
}

const DEFAULT_TIMEOUT_MS = 15_000;

export function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `req_${crypto.randomUUID()}`;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

async function postJsonWithTimeout<T>(
  url: string,
  payload: unknown,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<{ status: number; data: T | null; networkError?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as T | null;
    return { status: response.status, data };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      status: 0,
      data: null,
      networkError: isAbort
        ? 'The request timed out before the server confirmed storage. Your form data has been preserved—please retry.'
        : 'Could not reach the backend server. Your form data has been preserved—please retry or email directly.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Submits a validated inquiry to the backend server, which persists locally
 * and securely relays to Google Apps Script (when configured) without using no-cors.
 */
export async function submitInquiry(
  payload: InquiryFormInput,
  requestId: string = generateRequestId()
): Promise<SubmissionApiResult> {
  const body = { ...payload, requestId };
  const result = await postJsonWithTimeout<
    Partial<SubmissionApiSuccess> & { error?: string; fieldErrors?: Record<string, string> }
  >('/api/inquiries', body);

  if (result.networkError) {
    return {
      ok: false,
      error: result.networkError,
      retryable: true,
    };
  }

  if (result.status < 200 || result.status >= 300 || !result.data?.id) {
    return {
      ok: false,
      error:
        result.data?.error ||
        'The backend could not process your inquiry right now. Please review your details and try again.',
      fieldErrors: result.data?.fieldErrors,
      retryable: result.status >= 500 || result.status === 429,
    };
  }

  return {
    ok: true,
    id: result.data.id,
    kind: (result.data.kind as SubmissionKind) ?? 'contact',
    createdAt: result.data.createdAt ?? new Date().toISOString(),
    duplicate: Boolean(result.data.duplicate),
    syncStatus: result.data.syncStatus ?? 'local_only',
    message:
      result.data.message ??
      'Your inquiry has been received and stored securely. Yugal will review it shortly.',
  };
}

export async function subscribeToNewsletter(payload: {
  name: string;
  email: string;
  consent: boolean;
  website?: string;
}): Promise<NewsletterApiResult> {
  const result = await postJsonWithTimeout<NewsletterApiResult>(
    '/api/newsletter/subscribe',
    payload
  );

  if (result.networkError) {
    return { ok: false, error: result.networkError };
  }

  if (result.status < 200 || result.status >= 300 || !result.data?.ok) {
    return {
      ok: false,
      error: result.data?.error || 'Could not process subscription right now.',
      fieldErrors: result.data?.fieldErrors,
    };
  }

  return result.data;
}

export async function checkBackendHealth(): Promise<BackendHealthStatus | null> {
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as BackendHealthStatus;
  } catch {
    return null;
  }
}
