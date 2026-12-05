import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Lock, LogOut, Plus, Trash2 } from 'lucide-react';
import { ALLOWED_INQUIRY_STATUSES, ALLOWED_LAB_CATEGORIES } from '../utils/portfolioLogic';
import type {
  AvailabilitySettings,
  IdeaStage,
  InquiryRecord,
  InquiryStatus,
  LabIdea,
  NewsletterSubscriber,
  SubmissionKind,
} from '../types/portfolio';

interface AdminConsoleProps {
  onBack: () => void;
  onPortfolioStateChanged: () => void;
}

interface AdminDashboardData {
  availability: AvailabilitySettings;
  ideas: LabIdea[];
  inquiries: InquiryRecord[];
  subscribers?: NewsletterSubscriber[];
}

export function AdminConsole({ onBack, onPortfolioStateChanged }: AdminConsoleProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<'all' | SubmissionKind>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<'inquiries' | 'ideas' | 'availability'>('inquiries');
  const [actionMessage, setActionMessage] = useState('');

  // New Idea Form state
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaCategory, setIdeaCategory] = useState<string>(ALLOWED_LAB_CATEGORIES[0]);
  const [ideaStage, setIdeaStage] = useState<IdeaStage>('Concept Blueprint');
  const [ideaProblem, setIdeaProblem] = useState('');
  const [ideaSolution, setIdeaSolution] = useState('');
  const [ideaUsers, setIdeaUsers] = useState('');
  const [ideaApproach, setIdeaApproach] = useState('');
  const [ideaFeatures, setIdeaFeatures] = useState('');
  const [ideaUrl, setIdeaUrl] = useState('');

  // Availability form state
  const [availHeadline, setAvailHeadline] = useState('');
  const [availLocation, setAvailLocation] = useState('');
  const [availAccepting, setAvailAccepting] = useState(true);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        setNeedsBootstrap(Boolean(data.needsBootstrap));
      })
      .catch(() => {
        setAuthError('Could not connect to admin server status.');
      })
      .finally(() => setStatusLoading(false));
  }, []);

  async function loadDashboard(bearerToken: string) {
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (!res.ok) {
      setToken(null);
      setAuthError('Session expired. Please sign in again.');
      return;
    }
    const data = (await res.json()) as AdminDashboardData;
    setDashboard(data);
    setAvailHeadline(data.availability.headline);
    setAvailLocation(data.availability.locationNote);
    setAvailAccepting(data.availability.acceptingProjects);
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
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not save admin password.');
        return;
      }
      setToken(data.token);
      setNeedsBootstrap(false);
      setPasscode('');
      setConfirmPasscode('');
      await loadDashboard(data.token);
    } catch {
      setAuthError('Network error while setting up admin access.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials.');
        return;
      }
      setToken(data.token);
      setPasscode('');
      await loadDashboard(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setDashboard(null);
  }

  async function handleUpdateInquiryStatus(id: string, status: InquiryStatus) {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadDashboard(token);
      setActionMessage(`Updated inquiry ${id} to ${status}.`);
    }
  }

  async function handleSaveInquiryNote(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ adminNotes: noteDrafts[id] ?? '' }),
    });
    if (res.ok) {
      await loadDashboard(token);
      setActionMessage(`Saved internal notes for ${id}.`);
    }
  }

  async function handleDeleteInquiry(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadDashboard(token);
      setActionMessage(`Removed inquiry ${id}.`);
    }
  }

  async function handleCreateIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setActionMessage('');
    const keyFeatures = ideaFeatures
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const res = await fetch('/api/admin/ideas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: ideaTitle,
        category: ideaCategory,
        stage: ideaStage,
        problem: ideaProblem,
        solution: ideaSolution,
        intendedUsers: ideaUsers,
        engineeringApproach: ideaApproach,
        keyFeatures,
        prototypeUrl: ideaUrl,
        published: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMessage(data.error || 'Could not add experiment.');
      return;
    }

    setIdeaTitle('');
    setIdeaProblem('');
    setIdeaSolution('');
    setIdeaUsers('');
    setIdeaApproach('');
    setIdeaFeatures('');
    setIdeaUrl('');
    await loadDashboard(token);
    onPortfolioStateChanged();
    setActionMessage('Added new experiment to Yugal’s Lab.');
  }

  async function handleToggleIdeaPublish(idea: LabIdea) {
    if (!token) return;
    const res = await fetch(`/api/admin/ideas/${encodeURIComponent(idea.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ published: !idea.published }),
    });
    if (res.ok) {
      await loadDashboard(token);
      onPortfolioStateChanged();
    }
  }

  async function handleDeleteIdea(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/ideas/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadDashboard(token);
      onPortfolioStateChanged();
    }
  }

  async function handleSaveAvailability(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/admin/availability', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        headline: availHeadline,
        locationNote: availLocation,
        acceptingProjects: availAccepting,
      }),
    });
    if (res.ok) {
      await loadDashboard(token);
      onPortfolioStateChanged();
      setActionMessage('Availability status updated live on the portfolio.');
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 lg:py-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#A1A1B5] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Return to Portfolio</span>
      </button>

      {statusLoading ? (
        <div className="mt-12 flex items-center gap-3 text-sm text-[#A1A1B5]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Checking admin status...</span>
        </div>
      ) : !token ? (
        <div className="mx-auto mt-10 max-w-md rounded-2xl border border-white/[0.08] bg-[#0D0D15] p-7">
          <div className="flex items-center gap-2.5 text-[#B9A7FF]">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs">
              {needsBootstrap ? 'First-Run Admin Setup' : 'Protected Admin Console'}
            </span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-semibold text-white">
            {needsBootstrap ? 'Claim Admin Password' : 'Sign in to Admin Console'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#9898AE]">
            {needsBootstrap
              ? 'No admin passcode is set yet. Choose a strong password (minimum 8 characters) to hash and lock access on the server.'
              : 'Enter your server-verified admin passcode to manage inquiries, Ideas Lab entries, and availability.'}
          </p>

          <form
            onSubmit={needsBootstrap ? handleBootstrap : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-[#D6D6E4]">
                {needsBootstrap ? 'New Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={needsBootstrap ? 8 : 1}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
              />
            </div>

            {needsBootstrap && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-medium text-[#D6D6E4]"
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
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-sm text-white focus:border-[#7C5CFF] focus:outline-none"
                />
              </div>
            )}

            {authError && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#7C5CFF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6A48F5] disabled:opacity-60"
            >
              {authSubmitting
                ? 'Verifying...'
                : needsBootstrap
                  ? 'Save Password & Open Console'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <h1 className="font-display text-3xl font-semibold text-white">
                Portfolio Admin Console
              </h1>
              <p className="mt-1 text-xs text-[#9898AE]">
                Manage inquiries, Ideas Lab experiments, and public availability.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-[#E4E4EE] hover:border-white/30"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {actionMessage && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200"
            >
              {actionMessage}
            </p>
          )}

          {/* Admin Section Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'inquiries'
                  ? 'bg-[#7C5CFF] text-white'
                  : 'border border-white/10 text-[#A1A1B5] hover:text-white'
              }`}
            >
              Inquiries ({dashboard?.inquiries.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ideas')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'ideas'
                  ? 'bg-[#7C5CFF] text-white'
                  : 'border border-white/10 text-[#A1A1B5] hover:text-white'
              }`}
            >
              Ideas Lab ({dashboard?.ideas.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('availability')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'availability'
                  ? 'bg-[#7C5CFF] text-white'
                  : 'border border-white/10 text-[#A1A1B5] hover:text-white'
              }`}
            >
              Availability Settings
            </button>
          </div>

          {/* Tab 1: Inquiries */}
          {activeTab === 'inquiries' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter inquiries by type">
                  {(['all', 'project', 'hiring', 'collaboration', 'meeting', 'contact'] as const).map(
                    (kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setKindFilter(kind)}
                        className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                          kindFilter === kind
                            ? 'border-[#9B7BFF] bg-[#9B7BFF]/15 text-white'
                            : 'border-white/10 bg-[#111319] text-[#9296A3] hover:text-white'
                        }`}
                      >
                        {kind}
                      </button>
                    )
                  )}
                </div>
                <p className="font-mono text-xs text-[#9296A3] tabular-nums">
                  Subscribers: {dashboard?.subscribers?.length ?? 0}
                </p>
              </div>

              {!dashboard ||
              dashboard.inquiries.filter((i) => kindFilter === 'all' || i.kind === kindFilter)
                .length === 0 ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#111319] p-8 text-center text-sm text-[#9296A3]">
                  No inquiries matching this filter yet.
                </div>
              ) : (
                dashboard.inquiries
                  .filter((i) => kindFilter === 'all' || i.kind === kindFilter)
                  .map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-white/[0.08] bg-[#111319] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs text-[#9296A3] tabular-nums">
                            {inq.id} · {inq.kind.toUpperCase()} · {inq.inquiryType} · {inq.status} ·{' '}
                            {inq.syncStatus} · {new Date(inq.createdAt).toLocaleString()}
                          </p>
                          <h2 className="mt-1 font-display text-lg font-semibold text-white">
                            {inq.name}{' '}
                            <span className="font-sans text-xs font-normal text-[#9296A3]">
                              ({inq.email}
                              {inq.company ? ` · ${inq.company}` : ''})
                            </span>
                          </h2>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${inq.name}`}
                            value={inq.status}
                            onChange={(e) =>
                              handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                            }
                            className="rounded-lg border border-white/15 bg-[#090A0D] px-2.5 py-1.5 text-xs text-white"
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
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#9296A3] hover:border-rose-500/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#D0D0E0]">
                        {inq.description}
                      </p>

                      {(inq.budget || inq.timeline || (inq.metadata && Object.keys(inq.metadata).length > 0)) && (
                        <p className="mt-3 font-mono text-xs text-[#9296A3]">
                          {[
                            inq.budget ? `Budget: ${inq.budget}` : '',
                            inq.timeline ? `Timeline: ${inq.timeline}` : '',
                            ...Object.entries(inq.metadata ?? {}).map(([k, v]) => `${k}: ${v}`),
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.06] pt-3 sm:flex-row">
                        <input
                          type="text"
                          aria-label={`Internal admin notes for ${inq.id}`}
                          value={noteDrafts[inq.id] ?? inq.adminNotes ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                          }
                          placeholder="Add internal review notes..."
                          className="flex-1 rounded-lg border border-white/10 bg-[#090A0D] px-3 py-1.5 text-xs text-white placeholder-[#686D7C]"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveInquiryNote(inq.id)}
                          className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#E4E4EE] hover:border-[#9B7BFF] hover:text-white"
                        >
                          Save Note
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}

          {/* Tab 2: Manage Ideas Lab */}
          {activeTab === 'ideas' && (
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleCreateIdea}
                className="space-y-3 rounded-xl border border-white/[0.08] bg-[#0D0D15] p-5 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-semibold text-white">
                  Add New Experiment
                </h2>
                <input
                  type="text"
                  required
                  value={ideaTitle}
                  onChange={(e) => setIdeaTitle(e.target.value)}
                  placeholder="Experiment title"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={ideaCategory}
                    onChange={(e) => setIdeaCategory(e.target.value)}
                    className="rounded-lg border border-white/12 bg-[#08080C] px-2.5 py-2 text-xs text-white"
                  >
                    {ALLOWED_LAB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ideaStage}
                    onChange={(e) => setIdeaStage(e.target.value as IdeaStage)}
                    className="rounded-lg border border-white/12 bg-[#08080C] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="Concept Blueprint">Concept Blueprint</option>
                    <option value="Early Prototype">Early Prototype</option>
                    <option value="Technical Exploration">Technical Exploration</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={ideaProblem}
                  onChange={(e) => setIdeaProblem(e.target.value)}
                  placeholder="Problem being addressed"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  required
                  value={ideaSolution}
                  onChange={(e) => setIdeaSolution(e.target.value)}
                  placeholder="Proposed solution"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={ideaUsers}
                  onChange={(e) => setIdeaUsers(e.target.value)}
                  placeholder="Intended users"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={ideaApproach}
                  onChange={(e) => setIdeaApproach(e.target.value)}
                  placeholder="AI or engineering approach"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={ideaFeatures}
                  onChange={(e) => setIdeaFeatures(e.target.value)}
                  placeholder="Key features (one per line)"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  value={ideaUrl}
                  onChange={(e) => setIdeaUrl(e.target.value)}
                  placeholder="Optional prototype URL (https://...)"
                  className="w-full rounded-lg border border-white/12 bg-[#08080C] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#7C5CFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6A48F5]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Experiment</span>
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {dashboard?.ideas.map((idea) => (
                  <div
                    key={idea.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0D0D15] p-4"
                  >
                    <div>
                      <p className="font-mono text-[11px] text-[#9898AE]">
                        {idea.category} · {idea.stage} · {idea.published ? 'Published' : 'Draft'}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">{idea.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleIdeaPublish(idea)}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#D6D6E4] hover:text-white"
                      >
                        {idea.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete experiment ${idea.title}`}
                        onClick={() => handleDeleteIdea(idea.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#9898AE] hover:border-rose-500/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Availability Settings */}
          {activeTab === 'availability' && (
            <form
              onSubmit={handleSaveAvailability}
              className="mt-6 max-w-xl space-y-4 rounded-xl border border-white/[0.08] bg-[#0D0D15] p-6"
            >
              <h2 className="font-display text-lg font-semibold text-white">
                Public Availability Banner
              </h2>
              <div>
                <label
                  htmlFor="avail-headline"
                  className="block text-xs font-medium text-[#D6D6E4]"
                >
                  Availability Statement
                </label>
                <input
                  id="avail-headline"
                  type="text"
                  required
                  value={availHeadline}
                  onChange={(e) => setAvailHeadline(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="avail-location"
                  className="block text-xs font-medium text-[#D6D6E4]"
                >
                  Location &amp; Remote Scope
                </label>
                <input
                  id="avail-location"
                  type="text"
                  value={availLocation}
                  onChange={(e) => setAvailLocation(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#08080C] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <label className="flex items-center gap-2.5 text-sm text-[#D6D6E4]">
                <input
                  type="checkbox"
                  checked={availAccepting}
                  onChange={(e) => setAvailAccepting(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#7C5CFF]"
                />
                <span>Currently accepting new projects, remote roles, or consultations</span>
              </label>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#7C5CFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6A48F5]"
              >
                Save Availability
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
