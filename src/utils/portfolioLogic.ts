import type {
  InquiryFormInput,
  InquiryStatus,
  InquiryType,
  LabCategory,
  LabIdea,
  RetrievedChunk,
  SubmissionKind,
} from '../types/portfolio';

export const ALLOWED_INQUIRY_TYPES: readonly InquiryType[] = [
  'Start a Project',
  'AI / Automation Consultation',
  'Startup Collaboration',
  'Freelance Development',
  'Full-Time Opportunities',
  'Internship Opportunities',
  'Remote Work',
] as const;

export const ALLOWED_INQUIRY_STATUSES: readonly InquiryStatus[] = [
  'NEW',
  'REVIEWING',
  'CONTACTED',
  'IN_DISCUSSION',
  'ACCEPTED',
  'DECLINED',
  'COMPLETED',
  'ARCHIVED',
] as const;

export const ALLOWED_SUBMISSION_KINDS: readonly SubmissionKind[] = [
  'contact',
  'project',
  'hiring',
  'collaboration',
  'meeting',
] as const;

export const ALLOWED_LAB_CATEGORIES: readonly Exclude<LabCategory, 'All'>[] = [
  'AI Products',
  'Automation',
  'SaaS Concepts',
  'Developer Tools',
  'Healthcare',
  'Business Solutions',
] as const;

export interface ValidationResult {
  valid: boolean;
  isSpam: boolean;
  errors: Partial<
    Record<
      | 'name'
      | 'email'
      | 'inquiryType'
      | 'description'
      | 'jobTitle'
      | 'meetingPurpose'
      | 'preferredDate'
      | 'form',
      string
    >
  >;
  sanitized?: {
    requestId: string;
    kind: SubmissionKind;
    name: string;
    email: string;
    company: string;
    inquiryType: InquiryType;
    subject: string;
    budget: string;
    timeline: string;
    description: string;
    metadata: Record<string, string>;
  };
}

export interface NewsletterValidationResult {
  valid: boolean;
  isSpam: boolean;
  errors: Partial<Record<'name' | 'email' | 'consent' | 'form', string>>;
  sanitized?: {
    name: string;
    email: string;
    consent: true;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Prevents spreadsheet formula injection (CSV/Google Sheets) by prefixing
 * leading formula trigger characters with a single quote.
 */
export function sanitizeSpreadsheetCell(value: unknown, maxLength = 2000): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value)
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLength);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Escapes HTML special characters to prevent HTML/XSS injection in email templates.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeExternalUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function inferSubmissionKind(inquiryType: string, explicitKind?: string): SubmissionKind {
  if (explicitKind && ALLOWED_SUBMISSION_KINDS.includes(explicitKind as SubmissionKind)) {
    return explicitKind as SubmissionKind;
  }
  if (
    inquiryType === 'Full-Time Opportunities' ||
    inquiryType === 'Internship Opportunities' ||
    inquiryType === 'Remote Work'
  ) {
    return 'hiring';
  }
  if (inquiryType === 'Startup Collaboration') {
    return 'collaboration';
  }
  if (
    inquiryType === 'Start a Project' ||
    inquiryType === 'AI / Automation Consultation' ||
    inquiryType === 'Freelance Development'
  ) {
    return 'project';
  }
  return 'contact';
}

export function validateInquiryPayload(input: InquiryFormInput): ValidationResult {
  const honeypot = typeof input.website === 'string' ? input.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      valid: false,
      isSpam: true,
      errors: { form: 'Submission rejected by spam protection.' },
    };
  }

  const errors: ValidationResult['errors'] = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const company = typeof input.company === 'string' ? input.company.trim().slice(0, 120) : '';
  const inquiryType = typeof input.inquiryType === 'string' ? input.inquiryType.trim() : '';
  const kind = inferSubmissionKind(inquiryType, input.kind);
  const subject = typeof input.subject === 'string' ? input.subject.trim().slice(0, 160) : '';
  const budget = typeof input.budget === 'string' ? input.budget.trim().slice(0, 80) : '';
  const timeline = typeof input.timeline === 'string' ? input.timeline.trim().slice(0, 80) : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const requestId =
    typeof input.requestId === 'string' && input.requestId.trim().length >= 8
      ? input.requestId.trim().slice(0, 80)
      : '';

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!email || !EMAIL_PATTERN.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!ALLOWED_INQUIRY_TYPES.includes(inquiryType as InquiryType)) {
    errors.inquiryType = 'Please select a valid inquiry category.';
  }

  if (kind === 'hiring') {
    const jobTitle = typeof input.jobTitle === 'string' ? input.jobTitle.trim() : '';
    if (jobTitle.length > 0 && jobTitle.length < 2) {
      errors.jobTitle = 'Please provide a valid role title.';
    }
  }

  if (kind === 'meeting') {
    const purpose = typeof input.meetingPurpose === 'string' ? input.meetingPurpose.trim() : '';
    if (purpose.length < 4 && description.length < 20) {
      errors.meetingPurpose = 'Please describe the meeting purpose (at least 4 characters).';
    }
  }

  if (description.length < 20) {
    errors.description = 'Please share a bit more detail (at least 20 characters).';
  } else if (description.length > 2500) {
    errors.description = 'Description must be 2,500 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, isSpam: false, errors };
  }

  const metadata: Record<string, string> = {};
  const optionalPairs: [string, string | undefined][] = [
    ['preferredContact', input.preferredContact],
    ['projectCategory', input.projectCategory],
    ['proposedSolution', input.proposedSolution],
    ['requiredFeatures', input.requiredFeatures],
    ['referenceUrl', sanitizeExternalUrl(input.referenceUrl) ?? undefined],
    ['jobTitle', input.jobTitle],
    ['employmentType', input.employmentType],
    ['workMode', input.workMode],
    ['applicationUrl', sanitizeExternalUrl(input.applicationUrl) ?? undefined],
    ['collaborationType', input.collaborationType],
    ['expectedContribution', input.expectedContribution],
    ['meetingPurpose', input.meetingPurpose],
    ['preferredDate', input.preferredDate],
    ['preferredTime', input.preferredTime],
    ['timeZone', input.timeZone],
  ];

  for (const [k, raw] of optionalPairs) {
    if (typeof raw === 'string' && raw.trim()) {
      metadata[k] = raw.trim().slice(0, 600);
    }
  }

  return {
    valid: true,
    isSpam: false,
    errors: {},
    sanitized: {
      requestId,
      kind,
      name,
      email,
      company,
      inquiryType: inquiryType as InquiryType,
      subject,
      budget,
      timeline,
      description,
      metadata,
    },
  };
}

export function validateNewsletterPayload(input: {
  name?: string;
  email?: string;
  consent?: boolean;
  website?: string;
}): NewsletterValidationResult {
  const honeypot = typeof input.website === 'string' ? input.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      valid: false,
      isSpam: true,
      errors: { form: 'Subscription rejected by spam protection.' },
    };
  }

  const errors: NewsletterValidationResult['errors'] = {};
  const name = typeof input.name === 'string' ? input.name.trim().slice(0, 100) : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const consent = Boolean(input.consent);

  if (!email || !EMAIL_PATTERN.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!consent) {
    errors.consent = 'Please confirm explicit consent to receive engineering updates.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, isSpam: false, errors };
  }

  return {
    valid: true,
    isSpam: false,
    errors: {},
    sanitized: {
      name: name || 'Subscriber',
      email,
      consent: true,
    },
  };
}

export function filterLabIdeas(
  ideas: readonly LabIdea[],
  category: LabCategory,
  includeUnpublished = false
): LabIdea[] {
  return ideas.filter((idea) => {
    if (!includeUnpublished && !idea.published) {
      return false;
    }
    if (category === 'All') {
      return true;
    }
    return idea.category === category;
  });
}

export interface DocumentChunk {
  id: string;
  page: number;
  heading: string;
  text: string;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'what', 'when', 'where', 'which', 'who',
  'how', 'can', 'does', 'into', 'about', 'their', 'they', 'them', 'then',
  'than', 'your', 'our', 'will', 'would', 'should', 'could', 'also', 'more',
  'most', 'some', 'such', 'only', 'over', 'after', 'before', 'between', 'under',
]);

export function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

export function chunkDocumentText(rawText: string, maxChars = 340): DocumentChunk[] {
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: DocumentChunk[] = [];
  let page = 1;
  let index = 1;

  for (const para of paragraphs) {
    const lines = para.split('\n').map((l) => l.trim()).filter(Boolean);
    const heading =
      lines.length > 1 && lines[0].length <= 68
        ? lines[0].replace(/^#+\s*/, '')
        : `Section ${index}`;
    const body = lines.length > 1 && lines[0].length <= 68 ? lines.slice(1).join(' ') : para;

    if (body.length <= maxChars) {
      chunks.push({
        id: `Chunk ${index}`,
        page,
        heading,
        text: body,
      });
      index += 1;
      if (index % 2 === 1) page += 1;
    } else {
      const sentences = body.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [body];
      let buffer = '';
      for (const sentence of sentences) {
        if ((buffer + ' ' + sentence).trim().length > maxChars && buffer.length > 0) {
          chunks.push({
            id: `Chunk ${index}`,
            page,
            heading,
            text: buffer.trim(),
          });
          index += 1;
          if (index % 2 === 1) page += 1;
          buffer = sentence.trim();
        } else {
          buffer = (buffer + ' ' + sentence).trim();
        }
      }
      if (buffer.trim()) {
        chunks.push({
          id: `Chunk ${index}`,
          page,
          heading,
          text: buffer.trim(),
        });
        index += 1;
      }
    }
  }

  return chunks;
}

export function retrieveTopChunks(
  query: string,
  chunks: readonly DocumentChunk[],
  topK = 3
): RetrievedChunk[] {
  const queryTokens = tokenizeText(query);
  if (queryTokens.length === 0 || chunks.length === 0) {
    return chunks.slice(0, topK).map((c) => ({ ...c, score: 0 }));
  }

  const uniqueQueryTokens = Array.from(new Set(queryTokens));
  const queryBigrams = new Set<string>();
  for (let i = 0; i < queryTokens.length - 1; i += 1) {
    queryBigrams.add(`${queryTokens[i]} ${queryTokens[i + 1]}`);
  }

  const docFreq = new Map<string, number>();
  const tokenizedChunks = chunks.map((chunk) => {
    const tokens = tokenizeText(`${chunk.heading} ${chunk.text}`);
    const unique = new Set(tokens);
    for (const token of unique) {
      docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
    }
    return { chunk, tokens };
  });

  const N = chunks.length;

  const scored: RetrievedChunk[] = tokenizedChunks.map(({ chunk, tokens }) => {
    if (tokens.length === 0) {
      return { ...chunk, score: 0 };
    }
    const tf = new Map<string, number>();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) ?? 0) + 1);
    }

    let rawScore = 0;
    let matchedTerms = 0;
    for (const qToken of uniqueQueryTokens) {
      const count = tf.get(qToken) ?? 0;
      if (count > 0) {
        matchedTerms += 1;
        const idf = Math.log((N + 1) / ((docFreq.get(qToken) ?? 0) + 1)) + 1;
        rawScore += (1 + Math.log(count)) * idf;
      } else {
        for (const [docToken, docCount] of tf.entries()) {
          if (
            qToken.length >= 4 &&
            (docToken.startsWith(qToken.slice(0, 4)) || qToken.startsWith(docToken.slice(0, 4)))
          ) {
            rawScore += 0.45 * (1 + Math.log(docCount));
            break;
          }
        }
      }
    }

    let bigramMatches = 0;
    for (let i = 0; i < tokens.length - 1; i += 1) {
      if (queryBigrams.has(`${tokens[i]} ${tokens[i + 1]}`)) {
        bigramMatches += 1;
      }
    }

    const coverage = matchedTerms / uniqueQueryTokens.length;
    const normalized = Math.min(
      0.99,
      Number(
        (rawScore / (uniqueQueryTokens.length * 2.1) + coverage * 0.35 + bigramMatches * 0.12).toFixed(2)
      )
    );

    return {
      ...chunk,
      score: Math.max(0, normalized),
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}

export function buildCalendarBookingUrl(configuredUrl?: string): string {
  const safeConfigured = sanitizeExternalUrl(configuredUrl);
  if (safeConfigured) {
    return safeConfigured;
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Discovery Call with Yugal (AI Engineering / Product Build)',
    details:
      'Discuss your AI product idea, automation workflow, startup MVP, or engineering role with Yugal (https://linkedin.com/in/yugalofficial).',
    add: 'yugalna28@gmail.com',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export type ProjectFocusFilter = 'All' | 'AI & LLMs' | 'Full-Stack & Civic';

export function filterProjectsByFocus<T extends { problemCategory: string }>(
  projects: readonly T[],
  filter: ProjectFocusFilter
): T[] {
  if (filter === 'All') {
    return [...projects];
  }
  if (filter === 'AI & LLMs') {
    return projects.filter((p) => /AI|RAG|LLM/i.test(p.problemCategory));
  }
  return projects.filter((p) => !/RAG/i.test(p.problemCategory));
}

export interface GlobalClockSlot {
  region: string;
  zoneLabel: string;
  formattedTime: string;
  overlapWindow: string;
}

export function getGlobalTimeZones(referenceDate: Date = new Date()): GlobalClockSlot[] {
  const format = (timeZone: string) =>
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone,
    }).format(referenceDate);

  return [
    {
      region: 'New Delhi (Base)',
      zoneLabel: 'IST',
      formattedTime: format('Asia/Kolkata'),
      overlapWindow: 'Core hours 10:00 AM – 10:00 PM IST',
    },
    {
      region: 'London / UK & EU',
      zoneLabel: 'GMT/BST',
      formattedTime: format('Europe/London'),
      overlapWindow: 'Full-day live overlap',
    },
    {
      region: 'New York / US East',
      zoneLabel: 'ET',
      formattedTime: format('America/New_York'),
      overlapWindow: 'Morning & midday live overlap',
    },
  ];
}
