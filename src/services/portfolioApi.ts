import { getConfiguredAppsScriptUrl } from '../config/backendConfig';
import type {
  InquiryFormInput,
  InquiryRecord,
  InquiryStatus,
  SubmissionKind,
} from '../types/portfolio';

export interface SubmissionApiSuccess {
  ok: true;
  id: string;
  kind: SubmissionKind;
  createdAt: string;
  duplicate?: boolean;
  autoReplySent?: boolean;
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

export interface AdminStatusResult {
  ok: boolean;
  needsBootstrap: boolean;
  mode: 'google_apps_script' | 'local_express' | 'unconfigured';
  error?: string;
}

export interface AdminAuthResult {
  ok: boolean;
  token?: string;
  error?: string;
}

export interface AdminInquiriesResult {
  ok: boolean;
  unauthorized?: boolean;
  inquiries: InquiryRecord[];
  spreadsheetUrl?: string;
  mode: 'google_apps_script' | 'local_express';
  error?: string;
}

export interface AdminMutationResult {
  ok: boolean;
  unauthorized?: boolean;
  sentViaAppsScript?: boolean;
  error?: string;
}

const DEFAULT_TIMEOUT_MS = 18_000;

export function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `req_${crypto.randomUUID()}`;
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Posts JSON directly to a validated Google Apps Script Web App URL using
 * `text/plain;charset=utf-8` (CORS simple request — zero OPTIONS preflight,
 * follows Apps Script 302 redirect cleanly and returns readable JSON on GitHub Pages).
 */
async function postToAppsScript<T>(
  scriptUrl: string,
  payload: Record<string, unknown>,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<{ ok: boolean; data: T | null; networkError?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as T | null;
    if (!response.ok || !data) {
      return {
        ok: false,
        data,
        networkError: 'Google Apps Script returned an unexpected response. Please retry.',
      };
    }
    return { ok: true, data };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      data: null,
      networkError: isAbort
        ? 'The backend request timed out. Your message is still in the form—please retry.'
        : 'Could not reach the deployed Google Apps Script backend. Please retry or email directly.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchLocalJson<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<{ status: number; data: T | null; networkError?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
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
        ? 'The request timed out. Please retry.'
        : 'Backend is unavailable in static preview until your Google Apps Script URL is configured.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

/* ============================================================================
 * PUBLIC INQUIRY SUBMISSION
 * ============================================================================ */

export async function submitInquiry(
  payload: InquiryFormInput,
  requestId: string = generateRequestId()
): Promise<SubmissionApiResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();

  if (scriptUrl) {
    const res = await postToAppsScript<
      Partial<SubmissionApiSuccess> & { ok?: boolean; error?: string }
    >(scriptUrl, {
      action: 'submit_inquiry',
      requestId,
      name: payload.name,
      email: payload.email,
      company: payload.company ?? '',
      inquiryType: payload.inquiryType,
      budget: payload.budget ?? '',
      jobTitle: payload.jobTitle ?? '',
      timeline: payload.timeline ?? '',
      description: payload.description,
      website: payload.website ?? '',
    });

    if (res.networkError) {
      return { ok: false, error: res.networkError, retryable: true };
    }
    if (!res.data?.ok || !res.data.id) {
      return {
        ok: false,
        error: res.data?.error || 'Could not process your brief right now. Please try again.',
        retryable: false,
      };
    }

    return {
      ok: true,
      id: res.data.id,
      kind: (res.data.kind as SubmissionKind) ?? 'project',
      createdAt: res.data.createdAt ?? new Date().toISOString(),
      duplicate: Boolean(res.data.duplicate),
      autoReplySent: Boolean(res.data.autoReplySent),
      syncStatus: 'synced_to_sheets',
      message:
        res.data.message ??
        'Received and saved to Google Sheets. A confirmation email from Yugal has been sent.',
    };
  }

  // Fallback for local Express development server when Apps Script URL is not yet pasted
  const result = await fetchLocalJson<
    Partial<SubmissionApiSuccess> & { error?: string; fieldErrors?: Record<string, string> }
  >('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify({ ...payload, requestId }),
  });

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
        'Could not process your brief right now. Please review your details or email directly.',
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
      'Your brief has been received and stored securely. Yugal will review it shortly.',
  };
}

/* ============================================================================
 * PROTECTED ADMIN PANEL API (GOOGLE APPS SCRIPT PRIMARY, LOCAL EXPRESS FALLBACK)
 * ============================================================================ */

export async function getAdminStatus(): Promise<AdminStatusResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{
      ok?: boolean;
      needsBootstrap?: boolean;
      error?: string;
    }>(scriptUrl, { action: 'admin_status' });

    if (res.networkError || !res.data?.ok) {
      return {
        ok: false,
        needsBootstrap: false,
        mode: 'google_apps_script',
        error: res.data?.error || res.networkError || 'Could not reach Apps Script backend.',
      };
    }

    return {
      ok: true,
      needsBootstrap: Boolean(res.data.needsBootstrap),
      mode: 'google_apps_script',
    };
  }

  const localRes = await fetchLocalJson<{ needsBootstrap?: boolean }>('/api/admin/status');
  if (localRes.status >= 200 && localRes.status < 300 && localRes.data) {
    return {
      ok: true,
      needsBootstrap: Boolean(localRes.data.needsBootstrap),
      mode: 'local_express',
    };
  }

  return {
    ok: false,
    needsBootstrap: false,
    mode: 'unconfigured',
    error:
      'Deploy code.gs as a Google Apps Script Web App and paste the URL into src/config/backendConfig.ts (or VITE_APPS_SCRIPT_URL) to enable the live Admin Panel on GitHub Pages.',
  };
}

export async function setupAdminPassword(passcode: string): Promise<AdminAuthResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{ ok?: boolean; token?: string; error?: string }>(
      scriptUrl,
      { action: 'admin_setup', passcode }
    );
    if (!res.data?.ok || !res.data.token) {
      return { ok: false, error: res.data?.error || res.networkError || 'Setup failed.' };
    }
    return { ok: true, token: res.data.token };
  }

  const localRes = await fetchLocalJson<{ token?: string; error?: string }>('/api/admin/bootstrap', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  if (localRes.status < 200 || localRes.status >= 300 || !localRes.data?.token) {
    return { ok: false, error: localRes.data?.error || localRes.networkError || 'Setup failed.' };
  }
  return { ok: true, token: localRes.data.token };
}

export async function loginAdmin(passcode: string): Promise<AdminAuthResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{ ok?: boolean; token?: string; error?: string }>(
      scriptUrl,
      { action: 'admin_login', passcode }
    );
    if (!res.data?.ok || !res.data.token) {
      return { ok: false, error: res.data?.error || res.networkError || 'Invalid credentials.' };
    }
    return { ok: true, token: res.data.token };
  }

  const localRes = await fetchLocalJson<{ token?: string; error?: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  if (localRes.status < 200 || localRes.status >= 300 || !localRes.data?.token) {
    return {
      ok: false,
      error: localRes.data?.error || localRes.networkError || 'Invalid credentials.',
    };
  }
  return { ok: true, token: localRes.data.token };
}

export async function logoutAdmin(token: string): Promise<void> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    await postToAppsScript(scriptUrl, { action: 'admin_logout', token }).catch(() => {});
    return;
  }
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminInquiries(token: string): Promise<AdminInquiriesResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{
      ok?: boolean;
      unauthorized?: boolean;
      inquiries?: InquiryRecord[];
      spreadsheetUrl?: string;
      error?: string;
    }>(scriptUrl, { action: 'admin_list_inquiries', token });

    if (!res.data?.ok) {
      return {
        ok: false,
        unauthorized: Boolean(res.data?.unauthorized),
        inquiries: [],
        mode: 'google_apps_script',
        error: res.data?.error || res.networkError || 'Failed to load inquiries.',
      };
    }

    return {
      ok: true,
      inquiries: res.data.inquiries ?? [],
      spreadsheetUrl: res.data.spreadsheetUrl,
      mode: 'google_apps_script',
    };
  }

  const localRes = await fetchLocalJson<{ inquiries?: InquiryRecord[]; error?: string }>(
    '/api/admin/dashboard',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (localRes.status === 401 || localRes.status === 403) {
    return {
      ok: false,
      unauthorized: true,
      inquiries: [],
      mode: 'local_express',
      error: 'Session expired. Please sign in again.',
    };
  }
  if (localRes.status < 200 || localRes.status >= 300 || !localRes.data) {
    return {
      ok: false,
      inquiries: [],
      mode: 'local_express',
      error: localRes.data?.error || localRes.networkError || 'Failed to load inquiries.',
    };
  }

  return {
    ok: true,
    inquiries: localRes.data.inquiries ?? [],
    mode: 'local_express',
  };
}

export async function updateAdminInquiry(
  token: string,
  id: string,
  patch: { status?: InquiryStatus; adminNotes?: string }
): Promise<AdminMutationResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{ ok?: boolean; unauthorized?: boolean; error?: string }>(
      scriptUrl,
      { action: 'admin_update_inquiry', token, id, ...patch }
    );
    return {
      ok: Boolean(res.data?.ok),
      unauthorized: Boolean(res.data?.unauthorized),
      error: res.data?.error || res.networkError,
    };
  }

  const localRes = await fetchLocalJson<{ error?: string }>(
    `/api/admin/inquiries/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    }
  );
  return {
    ok: localRes.status >= 200 && localRes.status < 300,
    unauthorized: localRes.status === 401 || localRes.status === 403,
    error: localRes.data?.error || localRes.networkError,
  };
}

export async function sendAdminCustomReply(
  token: string,
  payload: { id: string; subject: string; message: string }
): Promise<AdminMutationResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{ ok?: boolean; unauthorized?: boolean; error?: string }>(
      scriptUrl,
      { action: 'admin_send_reply', token, ...payload }
    );
    return {
      ok: Boolean(res.data?.ok),
      unauthorized: Boolean(res.data?.unauthorized),
      sentViaAppsScript: Boolean(res.data?.ok),
      error: res.data?.error || res.networkError,
    };
  }

  // Local dev fallback: record note & mark CONTACTED on server
  const localRes = await updateAdminInquiry(token, payload.id, {
    status: 'CONTACTED',
    adminNotes: `Replied (${new Date().toISOString().slice(0, 10)}): ${payload.subject}`,
  });
  return {
    ...localRes,
    sentViaAppsScript: false,
  };
}

export async function deleteAdminInquiry(
  token: string,
  id: string
): Promise<AdminMutationResult> {
  const scriptUrl = getConfiguredAppsScriptUrl();
  if (scriptUrl) {
    const res = await postToAppsScript<{ ok?: boolean; unauthorized?: boolean; error?: string }>(
      scriptUrl,
      { action: 'admin_delete_inquiry', token, id }
    );
    return {
      ok: Boolean(res.data?.ok),
      unauthorized: Boolean(res.data?.unauthorized),
      error: res.data?.error || res.networkError,
    };
  }

  const localRes = await fetchLocalJson<{ error?: string }>(
    `/api/admin/inquiries/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return {
    ok: localRes.status >= 200 && localRes.status < 300,
    unauthorized: localRes.status === 401 || localRes.status === 403,
    error: localRes.data?.error || localRes.networkError,
  };
}
