import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { ALLOWED_INQUIRY_STATUSES } from '../utils/portfolioLogic';
import {
  deleteAdminInquiry,
  fetchAdminInquiries,
  getAdminStatus,
  loginAdmin,
  logoutAdmin,
  sendAdminCustomReply,
  setupAdminPassword,
  updateAdminInquiry,
} from '../services/portfolioApi';
import type { InquiryRecord, InquiryStatus, SubmissionKind } from '../types/portfolio';

interface AdminConsoleProps {
  onBack: () => void;
}

export function AdminConsole({ onBack }: AdminConsoleProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [backendMode, setBackendMode] = useState<
    'google_apps_script' | 'local_express' | 'unconfigured'
  >('local_express');
  const [needsBootstrap, setNeedsBootstrap] = useState(false);

  // Session token stays strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [spreadsheetUrl, setSpreadsheetUrl] = useState<string | undefined>(undefined);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [kindFilter, setKindFilter] = useState<'all' | SubmissionKind>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [actionMessage, setActionMessage] = useState('');

  // Custom email reply drawer state
  const [replyTarget, setReplyTarget] = useState<InquiryRecord | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    getAdminStatus()
      .then((res) => {
        setBackendMode(res.mode);
        setNeedsBootstrap(res.needsBootstrap);
        if (!res.ok && res.error) {
          setAuthError(res.error);
        }
      })
      .finally(() => setStatusLoading(false));
  }, []);

  async function loadInbox(bearerToken: string) {
    setLoadingInbox(true);
    const res = await fetchAdminInquiries(bearerToken);
    setLoadingInbox(false);

    if (!res.ok) {
      if (res.unauthorized) {
        setToken(null);
      }
      setAuthError(res.error || 'Could not load inquiries.');
      return;
    }

    setInquiries(res.inquiries);
    setSpreadsheetUrl(res.spreadsheetUrl);
    setBackendMode(res.mode);
  }

  async function handleBootstrap(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (passcode.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    const res = await setupAdminPassword(passcode);
    setAuthSubmitting(false);

    if (!res.ok || !res.token) {
      setAuthError(res.error || 'Could not save admin password.');
      return;
    }

    setToken(res.token);
    setNeedsBootstrap(false);
    setPasscode('');
    setConfirmPasscode('');
    await loadInbox(res.token);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    const res = await loginAdmin(passcode);
    setAuthSubmitting(false);

    if (!res.ok || !res.token) {
      setAuthError(res.error || 'Invalid credentials.');
      return;
    }

    setToken(res.token);
    setPasscode('');
    await loadInbox(res.token);
  }

  async function handleLogout() {
    if (token) {
      await logoutAdmin(token);
    }
    setToken(null);
    setInquiries([]);
    setReplyTarget(null);
    setActionMessage('');
  }

  async function handleUpdateStatus(id: string, status: InquiryStatus) {
    if (!token) return;
    const res = await updateAdminInquiry(token, id, { status });
    if (res.ok) {
      await loadInbox(token);
      setActionMessage(`Updated ${id} to ${status}.`);
    } else if (res.unauthorized) {
      setToken(null);
      setAuthError('Session expired. Please sign in again.');
    }
  }

  async function handleSaveNote(id: string) {
    if (!token) return;
    const res = await updateAdminInquiry(token, id, { adminNotes: noteDrafts[id] ?? '' });
    if (res.ok) {
      await loadInbox(token);
      setActionMessage(`Saved note for ${id}.`);
    }
  }

  async function handleDelete(id: string) {
    if (!token) return;
    const res = await deleteAdminInquiry(token, id);
    if (res.ok) {
      await loadInbox(token);
      setActionMessage(`Deleted inquiry ${id}.`);
    }
  }

  function openReplyComposer(inq: InquiryRecord) {
    setReplyTarget(inq);
    const defaultSubject =
      inq.kind === 'hiring'
        ? `Re: ${inq.inquiryType} — Yugal (AI Software Engineer)`
        : `Re: ${inq.inquiryType} — Next Steps | Yugal`;
    const defaultMessage =
      inq.kind === 'hiring'
        ? `Thank you for reaching out${inq.company ? ` from ${inq.company}` : ''}. I reviewed the role details and would be glad to connect for an introductory technical conversation.\n\nPlease let me know a convenient time slot (I have full overlap with IST, UK/EU, and US East mornings).`
        : `Thank you for sharing your brief${inq.company ? ` for ${inq.company}` : ''}. I reviewed your requirements and have a clear path to prototype this cleanly.\n\nLet me know when works best for a quick 20-minute scoping call.`;
    setReplySubject(defaultSubject);
    setReplyBody(defaultMessage);
  }

  async function handleSendCustomReply(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !replyTarget) return;
    setSendingReply(true);
    const res = await sendAdminCustomReply(token, {
      id: replyTarget.id,
      subject: replySubject,
      message: replyBody,
    });
    setSendingReply(false);

    if (!res.ok) {
      setActionMessage(res.error || 'Could not send reply right now.');
      return;
    }

    if (res.sentViaAppsScript) {
      setActionMessage(
        `Custom reply emailed to ${replyTarget.email} via Google Apps Script and marked CONTACTED.`
      );
    } else {
      setActionMessage(
        `Marked ${replyTarget.id} as CONTACTED locally. Connect your deployed code.gs URL to send emails directly from the Admin Panel.`
      );
    }

    setReplyTarget(null);
    await loadInbox(token);
  }

  const filteredInquiries = inquiries.filter((inq) => {
    if (kindFilter !== 'all' && inq.kind !== kindFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        inq.company.toLowerCase().includes(q) ||
        inq.inquiryType.toLowerCase().includes(q) ||
        inq.description.toLowerCase().includes(q) ||
        inq.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const hiringCount = inquiries.filter((i) => i.kind === 'hiring').length;
  const projectCount = inquiries.filter((i) => i.kind === 'project' || i.kind === 'collaboration').length;
  const newCount = inquiries.filter((i) => i.status === 'NEW').length;

  return (
    <section className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[hsl(30,4%,58%)] transition-colors hover:text-[hsl(8,92%,62%)]"
      >
        <ArrowLeft className="h-4 w-4 text-[hsl(8,92%,62%)]" aria-hidden="true" />
        <span>Return to Portfolio</span>
      </button>

      {statusLoading ? (
        <div className="mt-12 flex items-center gap-3 text-sm text-[hsl(30,4%,58%)]">
          <Loader2 className="h-4 w-4 animate-spin text-[hsl(8,92%,62%)]" aria-hidden="true" />
          <span>Connecting to backend...</span>
        </div>
      ) : backendMode === 'unconfigured' ? (
        <div className="mx-auto mt-10 max-w-xl border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-7 sm:p-9">
          <p className="editorial-label">Google Apps Script Setup Required</p>
          <h1 className="mt-3 font-display text-2xl font-bold text-[hsl(30,12%,94%)] sm:text-3xl">
            Connect Your Deployed Web App URL
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[hsl(30,4%,58%)]">
            This portfolio is ready for zero-server GitHub Pages hosting using Google Sheets +
            Google Apps Script. To activate live email auto-replies and this Admin Panel:
          </p>
          <ol className="mt-5 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[hsl(30,12%,94%)]/85">
            <li>
              Open <span className="font-mono text-xs text-[hsl(8,92%,62%)]">script.google.com</span>{' '}
              and paste <span className="font-mono text-xs">code.gs</span>.
            </li>
            <li>
              Run the <span className="font-mono text-xs text-[hsl(8,92%,62%)]">setup</span>{' '}
              function once to auto-create your Google Sheet database.
            </li>
            <li>
              Deploy as a <strong>Web app</strong> (Execute as: Me · Access: Anyone) and paste the{' '}
              <span className="font-mono text-xs">https://script.google.com/macros/s/.../exec</span>{' '}
              URL into <span className="font-mono text-xs">src/config/backendConfig.ts</span>.
            </li>
          </ol>
        </div>
      ) : !token ? (
        <div className="mx-auto mt-10 max-w-md border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-7 sm:p-9">
          <div className="flex items-center gap-2 text-[hsl(8,92%,62%)]">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span className="editorial-label">
              {needsBootstrap ? 'First-Run Admin Setup' : 'Protected Admin Inbox'}
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-[hsl(30,12%,94%)] sm:text-3xl">
            {needsBootstrap ? 'Claim Admin Password' : 'Sign in to Admin'}
          </h1>
          <p className="mt-2.5 text-sm font-light leading-relaxed text-[hsl(30,4%,58%)]">
            {needsBootstrap
              ? 'Choose a strong password (minimum 8 characters). It is salted and hashed on the backend and never stored in frontend code.'
              : 'Enter your backend-verified admin password to review HR & project inquiries and send direct custom replies.'}
          </p>

          <form
            onSubmit={needsBootstrap ? handleBootstrap : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,4%,58%)]"
              >
                {needsBootstrap ? 'New Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={needsBootstrap ? 8 : 1}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mt-2 w-full border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] focus:border-[hsl(8,92%,62%)] focus:outline-none"
              />
            </div>

            {needsBootstrap && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,4%,58%)]"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="mt-2 w-full border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="border border-[hsl(8,92%,62%)]/40 bg-[hsl(8,92%,62%)]/10 px-3.5 py-2.5 text-xs text-[hsl(8,92%,62%)]"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[hsl(8,92%,62%)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(0,0%,6%)] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {authSubmitting
                ? 'Verifying...'
                : needsBootstrap
                  ? 'Save Password & Open Inbox'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-8">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[hsl(0,0%,16%)] pb-6">
            <div>
              <p className="editorial-label">
                {backendMode === 'google_apps_script'
                  ? 'Google Sheets · Apps Script Backend'
                  : 'Local Preview Backend'}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[hsl(30,12%,94%)] sm:text-4xl">
                Inquiries &amp; HR Inbox
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {spreadsheetUrl && (
                <a
                  href={spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[hsl(0,0%,16%)] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,12%,94%)] transition-colors hover:border-[hsl(8,92%,62%)]"
                >
                  <span>Open Sheet</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[hsl(8,92%,62%)]" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => loadInbox(token)}
                disabled={loadingInbox}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[hsl(0,0%,16%)] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,12%,94%)] transition-colors hover:border-[hsl(8,92%,62%)]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingInbox ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[hsl(0,0%,16%)] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,4%,58%)] transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(30,12%,94%)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Summary Row */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Inquiries', value: inquiries.length },
              { label: 'Unread / New', value: newCount },
              { label: 'HR & Hiring', value: hiringCount },
              { label: 'Projects & Builds', value: projectCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-5 py-4"
              >
                <p className="font-display text-3xl font-extrabold text-[hsl(8,92%,62%)] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-light text-[hsl(30,4%,58%)]">{stat.label}</p>
              </div>
            ))}
          </div>

          {actionMessage && (
            <p
              role="status"
              className="mt-5 border border-[hsl(8,92%,62%)]/40 bg-[hsl(0,0%,9%)] px-4 py-3 text-xs text-[hsl(30,12%,94%)]"
            >
              {actionMessage}
            </p>
          )}

          {/* Filter + Search Bar */}
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter inquiries">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'hiring', label: 'HR & Hiring' },
                  { id: 'project', label: 'Projects' },
                  { id: 'collaboration', label: 'Collaboration' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKindFilter(tab.id)}
                  className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    kindFilter === tab.id
                      ? 'bg-[hsl(8,92%,62%)] text-[hsl(0,0%,6%)]'
                      : 'border border-[hsl(0,0%,16%)] text-[hsl(30,4%,58%)] hover:text-[hsl(30,12%,94%)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[hsl(30,4%,58%)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, company, email..."
                aria-label="Search inquiries"
                className="w-full border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] py-2 pr-3 pl-9 text-xs text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
              />
            </div>
          </div>

          {/* Custom Reply Modal / Drawer */}
          {replyTarget && (
            <div className="mt-6 border border-[hsl(8,92%,62%)] bg-[hsl(0,0%,9%)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="editorial-label">Send Professional Custom Reply</p>
                  <p className="mt-1 text-sm text-[hsl(30,12%,94%)]">
                    To: <strong>{replyTarget.name}</strong> ({replyTarget.email})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="text-xs uppercase tracking-[0.16em] text-[hsl(30,4%,58%)] hover:text-[hsl(30,12%,94%)]"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSendCustomReply} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  placeholder="Email subject"
                  aria-label="Reply subject"
                  className="w-full border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
                <textarea
                  rows={5}
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Write your personalized reply..."
                  aria-label="Reply message"
                  className="w-full border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[hsl(8,92%,62%)] px-6 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[hsl(0,0%,6%)] transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{sendingReply ? 'Sending...' : 'Send Reply & Mark Contacted'}</span>
                  </button>
                  <a
                    href={`mailto:${replyTarget.email}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyBody)}`}
                    className="text-xs uppercase tracking-[0.16em] text-[hsl(30,4%,58%)] underline underline-offset-4 hover:text-[hsl(30,12%,94%)]"
                  >
                    Or open in Mail client
                  </a>
                </div>
              </form>
            </div>
          )}

          {/* Inquiries List */}
          <div className="mt-6 space-y-4">
            {filteredInquiries.length === 0 ? (
              <div className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-10 text-center text-sm font-light text-[hsl(30,4%,58%)]">
                No inquiries recorded yet. Submissions from the portfolio contact form will appear
                here automatically.
              </div>
            ) : (
              filteredInquiries.map((inq) => (
                <article
                  key={inq.id}
                  className="border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[hsl(8,92%,62%)] tabular-nums">
                        {inq.id} · {inq.kind} · {inq.inquiryType} ·{' '}
                        {new Date(inq.createdAt).toLocaleString()}
                      </p>
                      <h2 className="mt-1.5 font-display text-xl font-semibold text-[hsl(30,12%,94%)]">
                        {inq.name}{' '}
                        <span className="font-sans text-xs font-light text-[hsl(30,4%,58%)]">
                          ({inq.email}
                          {inq.company ? ` · ${inq.company}` : ''})
                        </span>
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openReplyComposer(inq)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[hsl(8,92%,62%)] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[hsl(0,0%,6%)] transition-opacity hover:opacity-90"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reply</span>
                      </button>

                      <select
                        aria-label={`Update status for ${inq.name}`}
                        value={inq.status}
                        onChange={(e) =>
                          handleUpdateStatus(inq.id, e.target.value as InquiryStatus)
                        }
                        className="min-h-[36px] border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3 py-1.5 text-xs text-[hsl(30,12%,94%)]"
                      >
                        {ALLOWED_INQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        aria-label={`Delete inquiry from ${inq.name}`}
                        onClick={() => handleDelete(inq.id)}
                        className="inline-flex h-9 w-9 items-center justify-center border border-[hsl(0,0%,16%)] text-[hsl(30,4%,58%)] transition-colors hover:border-[hsl(8,92%,62%)] hover:text-[hsl(8,92%,62%)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-light leading-[1.75] text-[hsl(30,12%,94%)]/90 whitespace-pre-line">
                    {inq.description}
                  </p>

                  <div className="mt-5 flex flex-col gap-2 border-t border-[hsl(0,0%,16%)] pt-4 sm:flex-row">
                    <input
                      type="text"
                      aria-label={`Internal admin notes for ${inq.id}`}
                      value={noteDrafts[inq.id] ?? inq.adminNotes ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                      }
                      placeholder="Add internal review notes..."
                      className="flex-1 border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] px-3 py-2 text-xs text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNote(inq.id)}
                      className="min-h-[36px] border border-[hsl(0,0%,16%)] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[hsl(30,12%,94%)] transition-colors hover:border-[hsl(8,92%,62%)]"
                    >
                      Save Note
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
