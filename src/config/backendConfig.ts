/**
 * Central Google Apps Script Backend Configuration & Safe Asset Path Resolver
 *
 * HOW TO CONNECT YOUR LIVE GOOGLE APPS SCRIPT BACKEND (FOR GITHUB PAGES):
 * 1. Open https://script.google.com and create a new Apps Script project.
 * 2. Paste the entire contents of `/code.gs` into Code.gs and save.
 * 3. Run the `setup` function once from the Apps Script editor (auto-creates your Google Sheet & tables).
 * 4. Click Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone -> Deploy.
 * 5. Paste the generated `https://script.google.com/macros/s/.../exec` URL below
 *    (or set `VITE_APPS_SCRIPT_URL` in your GitHub Actions / build environment variables).
 */

export const APPS_SCRIPT_DEPLOYED_URL = 'https://script.google.com/macros/s/AKfycbyDrqm8-b6bDIZ32Iw84SY3JWDnIUSF4KAimJzcLpVXFKaM2FzWDIVOQY4q6S23yXCXtQ/exec';

const STRICT_APPS_SCRIPT_PATTERN =
  /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;

/**
 * Strictly validates that a configured backend endpoint is a genuine HTTPS
 * Google Apps Script Web App deployment URL (blocks arbitrary URLs or javascript: schemes).
 */
export function isValidAppsScriptUrl(rawUrl: string | undefined | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return false;
  }
  const trimmed = rawUrl.trim();
  if (!STRICT_APPS_SCRIPT_PATTERN.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname === 'script.google.com';
  } catch {
    return false;
  }
}

/**
 * Returns the validated Google Apps Script Web App URL if configured via
 * `VITE_APPS_SCRIPT_URL` or `APPS_SCRIPT_DEPLOYED_URL`, otherwise null.
 */
export function getConfiguredAppsScriptUrl(): string | null {
  const fromEnv =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_APPS_SCRIPT_URL === 'string'
      ? import.meta.env.VITE_APPS_SCRIPT_URL.trim()
      : '';

  const candidate = fromEnv || APPS_SCRIPT_DEPLOYED_URL.trim();
  return isValidAppsScriptUrl(candidate) ? candidate : null;
}

/**
 * Resolves static files in `/public` relative to Vite's BASE_URL so assets
 * (resume PDF, hero portrait) work identically on localhost and GitHub Pages subpaths.
 */
export function resolvePublicAsset(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : './';

  if (base === './' || base === '.') {
    return `./${cleanPath}`;
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
