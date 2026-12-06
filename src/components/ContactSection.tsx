import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { PROFILE } from '../content/portfolioData';
import {
  ALLOWED_INQUIRY_TYPES,
  buildCalendarBookingUrl,
  validateInquiryPayload,
} from '../utils/portfolioLogic';
import { generateRequestId, submitInquiry } from '../services/portfolioApi';

interface ContactSectionProps {
  presetInquiryType?: string;
}

/**
 * Section 11 — Electric coral full-bleed booking & contact section with near-black typography.
 * Primary CTA opens mailto:yugalna28@gmail.com directly per design spec, with an optional
 * expandable structured brief form wired to the backend /api/inquiries endpoint.
 */
export function ContactSection({ presetInquiryType }: ContactSectionProps) {
  const [showBriefForm, setShowBriefForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [inquiryType, setInquiryType] = useState<string>(
    presetInquiryType &&
      ALLOWED_INQUIRY_TYPES.includes(presetInquiryType as (typeof ALLOWED_INQUIRY_TYPES)[number])
      ? presetInquiryType
      : 'Start a Project'
  );
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [requestId, setRequestId] = useState(() => generateRequestId());

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<{ id: string; message: string } | null>(null);

  const bookingUrl = buildCalendarBookingUrl(
    import.meta.env.VITE_BOOKING_URL as string | undefined
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setReceipt(null);

    const validation = validateInquiryPayload({
      requestId,
      name,
      email,
      company,
      inquiryType,
      description,
      website,
    });

    if (!validation.valid) {
      const firstErr =
        validation.errors.name ||
        validation.errors.email ||
        validation.errors.description ||
        validation.errors.form ||
        'Please complete the required fields.';
      setErrorMsg(firstErr);
      return;
    }

    setSubmitting(true);
    const result = await submitInquiry(
      {
        requestId,
        name,
        email,
        company,
        inquiryType,
        description,
        website,
      },
      requestId
    );
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    setReceipt({ id: result.id, message: result.message });
    setRequestId(generateRequestId());
    setName('');
    setEmail('');
    setCompany('');
    setDescription('');
    setWebsite('');
  }

  return (
    <section
      id="contact"
      className="bg-[hsl(8,92%,62%)] py-24 text-[hsl(0,0%,6%)] md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[hsl(0,0%,6%)]/75">
          Enquiries · Remote Worldwide &amp; Delhi NCR
        </p>

        <h2 className="mt-5 max-w-3xl font-display text-[clamp(34px,5.2vw,72px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-[hsl(0,0%,6%)]">
          Let&apos;s talk about what you&apos;re building.
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-5 text-base font-normal leading-[1.7] text-[hsl(0,0%,6%)]/90 sm:text-[18px] md:col-span-7">
            <p>
              Tell me the problem you want to solve, the team or timeline, and what is currently
              slowing things down manually. Whether it is a RAG assistant, a startup MVP, or a
              remote AI engineering role or internship, concrete context is the fastest way to
              start.
            </p>
            <p className="text-[hsl(0,0%,6%)]/80">
              Available for remote full-time roles, internships, and lean freelance builds across
              the US, UK, Europe, and India (IST core hours with live UK/EU and US East overlap).
            </p>
          </div>

          <div className="flex flex-col items-start justify-end gap-4 md:col-span-5 md:items-end">
            <a
              href={`mailto:${PROFILE.email}?subject=Project%20or%20Role%20Enquiry%20—%20Yugal`}
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[hsl(0,0%,6%)] px-8 py-3.5 text-sm font-medium tracking-[0.04em] text-[hsl(30,12%,94%)] whitespace-nowrap transition-opacity hover:opacity-90 sm:w-auto"
            >
              <span>{PROFILE.email}</span>
              <ArrowUpRight className="h-4 w-4 text-[hsl(8,92%,62%)]" aria-hidden="true" />
            </a>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.18em] text-[hsl(0,0%,6%)]">
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 underline decoration-[hsl(0,0%,6%)]/40 underline-offset-4 hover:decoration-[hsl(0,0%,6%)]"
              >
                <span>Schedule a Call</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                aria-expanded={showBriefForm}
                onClick={() => setShowBriefForm((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1 underline decoration-[hsl(0,0%,6%)]/40 underline-offset-4 hover:decoration-[hsl(0,0%,6%)]"
              >
                <span>Send brief here</span>
                {showBriefForm ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Optional Collapsible Structured Brief Panel (Preserves Live /api/inquiries Backend) */}
        {showBriefForm && (
          <div className="mt-12 border-t border-[hsl(0,0%,6%)]/20 pt-10">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 gap-4 rounded-2xl bg-[hsl(0,0%,6%)] p-6 text-[hsl(30,12%,94%)] sm:p-8 md:grid-cols-2"
            >
              <div className="hidden" aria-hidden="true">
                <label htmlFor="coral-website">Leave blank</label>
                <input
                  id="coral-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="coral-name" className="block text-xs font-medium text-[hsl(30,4%,58%)]">
                  Name *
                </label>
                <input
                  id="coral-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-lg border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="coral-email" className="block text-xs font-medium text-[hsl(30,4%,58%)]">
                  Email *
                </label>
                <input
                  id="coral-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-1.5 w-full rounded-lg border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="coral-company" className="block text-xs font-medium text-[hsl(30,4%,58%)]">
                  Company / Team (optional)
                </label>
                <input
                  id="coral-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Startup or organization"
                  className="mt-1.5 w-full rounded-lg border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="coral-type" className="block text-xs font-medium text-[hsl(30,4%,58%)]">
                  Enquiry Type
                </label>
                <select
                  id="coral-type"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] focus:border-[hsl(8,92%,62%)] focus:outline-none"
                >
                  {ALLOWED_INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="coral-description"
                  className="block text-xs font-medium text-[hsl(30,4%,58%)]"
                >
                  Project, Role, or Automation Details *
                </label>
                <textarea
                  id="coral-description"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share your goal, role details, or timeline (at least 20 characters)..."
                  className="mt-1.5 w-full rounded-lg border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] px-3.5 py-2.5 text-sm text-[hsl(30,12%,94%)] placeholder-[hsl(30,4%,58%)]/60 focus:border-[hsl(8,92%,62%)] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs text-[hsl(8,92%,62%)] md:col-span-2">
                  {errorMsg}
                </p>
              )}

              {receipt && (
                <p role="status" className="text-xs text-emerald-300 md:col-span-2">
                  Received · Reference {receipt.id} — {receipt.message}
                </p>
              )}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[hsl(8,92%,62%)] px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(0,0%,6%)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Submit Brief</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
