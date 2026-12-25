import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  ALLOWED_INQUIRY_STATUSES,
  ALLOWED_LAB_CATEGORIES,
  chunkDocumentText,
  retrieveTopChunks,
  sanitizeExternalUrl,
  sanitizeSpreadsheetCell,
  validateInquiryPayload,
  validateNewsletterPayload,
} from './src/utils/portfolioLogic.ts';
import type {
  AvailabilitySettings,
  IdeaStage,
  InquiryRecord,
  InquiryStatus,
  LabIdea,
  NewsletterSubscriber,
  SubmissionKind,
} from './src/types/portfolio.ts';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const ADMIN_PATH = path.resolve(DATA_DIR, 'admin.json');

const ALLOWED_STAGES: readonly IdeaStage[] = [
  'Concept Blueprint',
  'Early Prototype',
  'Technical Exploration',
];

const KIND_PREFIX: Record<SubmissionKind, string> = {
  contact: 'inq',
  project: 'prj',
  hiring: 'hir',
  collaboration: 'col',
  meeting: 'mtg',
};

interface PersistedStore {
  availability: AvailabilitySettings;
  ideas: LabIdea[];
  inquiries: InquiryRecord[];
  subscribers: NewsletterSubscriber[];
}

interface AdminCredentialStore {
  salt: string;
  hash: string;
  createdAt: string;
}

const DEFAULT_IDEAS: LabIdea[] = [
  {
    id: 'idea-gtm-brief',
    title: 'AI Account Research & Pre-Call Brief Engine',
    category: 'Automation',
    stage: 'Early Prototype',
    problem:
      'Founders and GTM teams spend hours manually reading company websites, LinkedIn updates, and product docs before every discovery call.',
    solution:
      'A lightweight workflow that ingests public company notes, structures pain points, and outputs a concise 1-page discovery brief with tailored technical questions.',
    intendedUsers: 'Early-stage SaaS founders, GTM engineers, and technical consultants',
    keyFeatures: [
      'Structured brief generation with clear source attribution',
      'CRM-ready JSON payload export for HubSpot or Notion',
      'Repeatable prompt templates per customer persona',
    ],
    engineeringApproach:
      'Python FastAPI pipeline with schema-enforced LLM extraction and structured JSON outputs.',
    published: true,
    updatedAt: '2026-09-14T10:00:00.000Z',
  },
  {
    id: 'idea-sop-rag',
    title: 'OpsDocs — Citation-First SOP Copilot for Small Teams',
    category: 'AI Products',
    stage: 'Early Prototype',
    problem:
      'Growing teams bury onboarding checklists, client playbooks, and support policies across dozens of PDFs and Google Docs.',
    solution:
      'A compact RAG workspace built on semantic chunking and vector search that answers staff questions strictly from approved internal documents with page citations.',
    intendedUsers: 'Operations leads, startups under 50 people, and remote support teams',
    keyFeatures: [
      'Document ingestion with overlap-aware semantic chunking',
      'Strict fallback when source documents lack an answer',
      'Audit trail of retrieved passages per response',
    ],
    engineeringApproach:
      'LangChain / FAISS retrieval patterns inspired by MediChat, paired with a React + FastAPI web interface.',
    published: true,
    updatedAt: '2026-09-20T10:00:00.000Z',
  },
  {
    id: 'idea-clinic-triage',
    title: 'ClinicIntake — Structured Patient Document Summarizer',
    category: 'Healthcare',
    stage: 'Concept Blueprint',
    problem:
      'Patients often arrive with disorganized multi-page lab reports and discharge summaries that take doctors valuable appointment minutes to scan.',
    solution:
      'An assistive document parser that organizes historical lab PDFs into a chronological timeline for clinician review, explicitly non-diagnostic.',
    intendedUsers: 'Outpatient clinics and digital health platforms',
    keyFeatures: [
      'Chronological extraction of dates, lab panels, and source pages',
      'Explicit clinical disclaimer and human-in-the-loop verification view',
      'Zero permanent retention mode for sensitive uploads',
    ],
    engineeringApproach:
      'PDF text extraction, structured JSON schema validation, and source-page linking.',
    published: true,
    updatedAt: '2026-10-02T10:00:00.000Z',
  },
  {
    id: 'idea-sheet-api',
    title: 'Zero-Ops SheetBridge — Spreadsheet-to-API Micro-Backend',
    category: 'Developer Tools',
    stage: 'Technical Exploration',
    problem:
      'Local businesses and community organizations maintain live directories in spreadsheets but lack engineering budgets for custom databases.',
    solution:
      'A clean schema-validated REST wrapper over Google Apps Script and Sheets with caching, rate limiting, and instant JSON endpoints for web apps.',
    intendedUsers: 'Indie builders, civic initiatives, and budget-conscious small businesses',
    keyFeatures: [
      'Declarative column-to-JSON schema mapping',
      'Read caching and write validation guards',
      'Zero monthly server cost for small-scale civic tools',
    ],
    engineeringApproach:
      'Evolved from patterns built for Smart Hospital Bed Tracker using Google Apps Script and REST APIs.',
    published: true,
    updatedAt: '2026-10-12T10:00:00.000Z',
  },
  {
    id: 'idea-campus-pulse',
    title: 'SocietyOS — Multi-Club Event & Sponsor Hub',
    category: 'SaaS Concepts',
    stage: 'Concept Blueprint',
    problem:
      'University tech societies juggle spreadsheets, Google Forms, WhatsApp blasts, and manual attendance certificates for every workshop or hackathon.',
    solution:
      'A multi-tenant workspace for student societies covering event microsites, QR check-in, team formation, and automated post-event reports.',
    intendedUsers: 'University technical societies, hackathon organizers, and campus ambassadors',
    keyFeatures: [
      'Role-based dashboards for society secretaries and volunteers',
      'Automated attendance tracking and exportable LaTeX/PDF reports',
      'Real-time announcements backed by Firestore',
    ],
    engineeringApproach:
      'Built on lessons from leading WEBSTERS CS Society and engineering Campus Connect with React, TypeScript, and Firebase.',
    published: true,
    updatedAt: '2026-10-25T10:00:00.000Z',
  },
  {
    id: 'idea-invoice-flow',
    title: 'FounderFlow — Repetitive Back-Office Automation Kit',
    category: 'Business Solutions',
    stage: 'Technical Exploration',
    problem:
      'Small agencies and Indian SMBs lose hours every week copying lead forms, WhatsApp inquiries, and invoice statuses between sheets and email.',
    solution:
      'Modular webhook and LLM classification connectors that route incoming inquiries, draft first-response summaries, and log structured records automatically.',
    intendedUsers: 'Boutique agencies, independent founders, and SMB operations teams',
    keyFeatures: [
      'Lead intent classification and urgency tagging',
      'Automated CRM / Google Sheets synchronization',
      'Human-approved email draft generation',
    ],
    engineeringApproach:
      'Lightweight Node/Python webhook handlers with Gemini structured output classification.',
    published: true,
    updatedAt: '2026-11-04T10:00:00.000Z',
  },
];

const DEFAULT_STORE: PersistedStore = {
  availability: {
    headline: 'Open to Remote Roles, Freelance Projects & Startup Collaborations',
    acceptingProjects: true,
    locationNote: 'New Delhi, India · Worldwide Remote',
    updatedAt: '2026-11-15T10:00:00.000Z',
  },
  ideas: DEFAULT_IDEAS,
  inquiries: [],
  subscribers: [],
};

const CURATED_RAG_DOCUMENTS: Record<string, { title: string; source: string; content: string }> = {
  medichat_clinical: {
    title: 'Clinical Document Grounding & Triage Reference Brief',
    source: 'MediChat RAG Architecture Demo Corpus (Informational Only)',
    content: `Source-Grounded Retrieval Architecture
MediChat processes uploaded medical PDF documents through deterministic text extraction followed by semantic chunking with sliding overlap windows. Each chunk is embedded using HuggingFace sentence embeddings and stored inside a local FAISS vector index to support low-latency similarity search without sending the entire document in every prompt.

Hallucination Mitigation and Citation Rules
When a user submits a clinical documentation query, only the top-ranked chunks are injected into the prompt context for Groq Llama 3.1 or Gemini synthesis. System prompts enforce strict citation formatting referencing the exact retrieved chunk and page number, and instruct the model to explicitly state when the uploaded document does not contain enough evidence to answer.

Clinical Safety Boundary
MediChat is strictly a document knowledge assistant designed to help students, researchers, and readers navigate dense medical PDFs faster. It does not diagnose medical conditions, prescribe treatments, or replace qualified healthcare professionals.

Session Management and Modular Engineering
The application separates document ingestion, FAISS indexing, prompt templates, and Streamlit session chat history into independent Python modules. Structured exception handling guards against malformed PDFs, empty OCR pages, and upstream API rate limits.`,
  },
  env_policy: {
    title: 'Delhi-NCR Environmental Intelligence & Source Attribution Brief',
    source: 'SIH Grand Finalist Architecture Reference Corpus',
    content: `Multi-Station Monitoring Analytics
The Environmental Intelligence Platform aggregates particulate matter readings (PM2.5, PM10, NO2, SO2, and CO) across Delhi-NCR monitoring stations to surface regional hotspots and seasonal spikes through interactive Chart.js dashboards.

Pollution Source Attribution Workflow
FastAPI REST endpoints ingest station-level telemetry and contextual indicators such as wind dispersion patterns, vehicular corridor density, industrial clusters, and seasonal agricultural residue burning. Google Gemini API synthesizes structured JSON responses attributing likely contributing factors alongside confidence notes.

Actionable Policy Recommendation Engine
Rather than returning unstructured paragraphs, the backend validates Gemini output into categorized recommendations segmented by short-term emergency mitigation (such as dust suppression and traffic advisories) and medium-term municipal planning actions.

Hackathon Scope vs Production Roadmap
Implemented hackathon functionality includes the FastAPI REST backend, Gemini structured analysis endpoints, responsive Bootstrap and Chart.js dashboards, and Render deployment configuration. Proposed future enhancements include continuous automated ingestion from live government CPCB telemetry feeds and historical multi-year forecasting validation.`,
  },
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function normalizeStatus(raw: unknown): InquiryStatus {
  const upper = String(raw || 'NEW').toUpperCase();
  if (upper === 'REVIEWED') return 'REVIEWING';
  if (ALLOWED_INQUIRY_STATUSES.includes(upper as InquiryStatus)) {
    return upper as InquiryStatus;
  }
  return 'NEW';
}

function readStore(): PersistedStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf-8');
    return structuredClone(DEFAULT_STORE);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const migratedInquiries: InquiryRecord[] = Array.isArray(parsed.inquiries)
      ? parsed.inquiries.map((item) => ({
          ...item,
          kind: item.kind ?? 'contact',
          status: normalizeStatus(item.status),
          syncStatus: item.syncStatus ?? 'local_only',
          updatedAt: item.updatedAt ?? item.createdAt ?? new Date().toISOString(),
        }))
      : [];
    return {
      availability: parsed.availability ?? DEFAULT_STORE.availability,
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : DEFAULT_STORE.ideas,
      inquiries: migratedInquiries,
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

/**
 * Validates that APPS_SCRIPT_URL points strictly to Google Apps Script HTTPS hosts
 * to prevent SSRF or accidental relay to untrusted hosts.
 */
function getAllowedAppsScriptUrl(): string | null {
  const raw = process.env.APPS_SCRIPT_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' ||
        parsed.hostname === 'script.googleusercontent.com')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

async function relayToAppsScript(
  action: string,
  payload: Record<string, unknown>
): Promise<{ attempted: boolean; ok: boolean; remoteId?: string }> {
  const endpoint = getAllowedAppsScriptUrl();
  if (!endpoint) {
    return { attempted: false, ok: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal,
    });
    if (!response.ok) {
      return { attempted: true, ok: false };
    }
    const json = (await response.json().catch(() => null)) as { ok?: boolean; id?: string } | null;
    return {
      attempted: true,
      ok: Boolean(json?.ok),
      remoteId: typeof json?.id === 'string' ? json.id : undefined,
    };
  } catch {
    return { attempted: true, ok: false };
  } finally {
    clearTimeout(timeout);
  }
}

function writeStore(store: PersistedStore) {
  ensureDataDir();
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

function readAdminCreds(): AdminCredentialStore | null {
  ensureDataDir();
  if (!fs.existsSync(ADMIN_PATH)) {
    return null;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(ADMIN_PATH, 'utf-8')) as AdminCredentialStore;
    if (parsed.salt && parsed.hash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeAdminCreds(creds: AdminCredentialStore) {
  ensureDataDir();
  const tempPath = `${ADMIN_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(creds, null, 2), 'utf-8');
  fs.renameSync(tempPath, ADMIN_PATH);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// In-memory admin session store (Bearer tokens, 12-hour TTL)
const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSession(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  const expiresAt = activeSessions.get(token);
  if (!expiresAt) {
    return false;
  }
  if (Date.now() > expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  if (!isValidSession(req)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the admin console.' });
    return;
  }
  next();
}

// Simple in-memory per-IP sliding window rate limiter
const rateBuckets = new Map<string, number[]>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const recent = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
      return;
    }
    recent.push(now);
    rateBuckets.set(key, recent);
    next();
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY' || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'yugal-portfolio',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '200kb' }));

  // Public state endpoint (availability + published lab ideas only; never inquiries)
  app.get('/api/portfolio/state', (_req, res) => {
    const store = readStore();
    res.json({
      availability: store.availability,
      ideas: store.ideas.filter((idea) => idea.published),
    });
  });

  // Non-sensitive backend health endpoint (never exposes secrets or spreadsheet IDs)
  app.get('/api/health', async (_req, res) => {
    const endpoint = getAllowedAppsScriptUrl();
    let appsScriptReachable = false;
    if (endpoint) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const probe = await fetch(endpoint, { redirect: 'follow', signal: controller.signal });
        appsScriptReachable = probe.ok;
      } catch {
        appsScriptReachable = false;
      } finally {
        clearTimeout(timeout);
      }
    }
    res.json({
      ok: true,
      storage: 'local_json',
      appsScriptConfigured: Boolean(endpoint),
      appsScriptReachable,
      timestamp: new Date().toISOString(),
    });
  });

  // Contact / Project / Hiring / Collaboration / Meeting Submission
  // Validated, honeypot-protected, idempotent, rate-limited, locally persisted + optional Apps Script relay
  app.post('/api/inquiries', createRateLimiter(12, 10 * 60 * 1000), async (req, res) => {
    const body = req.body ?? {};
    const validation = validateInquiryPayload({
      requestId: body.requestId,
      kind: body.kind,
      name: body.name,
      email: body.email,
      company: body.company,
      inquiryType: body.inquiryType,
      subject: body.subject,
      budget: body.budget,
      timeline: body.timeline,
      description: body.description,
      preferredContact: body.preferredContact,
      projectCategory: body.projectCategory,
      proposedSolution: body.proposedSolution,
      requiredFeatures: body.requiredFeatures,
      referenceUrl: body.referenceUrl,
      jobTitle: body.jobTitle,
      employmentType: body.employmentType,
      workMode: body.workMode,
      applicationUrl: body.applicationUrl,
      collaborationType: body.collaborationType,
      expectedContribution: body.expectedContribution,
      meetingPurpose: body.meetingPurpose,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      timeZone: body.timeZone,
      website: body.website,
    });

    if (validation.isSpam) {
      res.status(400).json({ error: 'Submission could not be processed.' });
      return;
    }

    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        error: 'Please review the highlighted fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const store = readStore();
    const { requestId, kind, metadata, ...core } = validation.sanitized;

    // Idempotency check prevents duplicate submissions on retry
    if (requestId) {
      const existing = store.inquiries.find((item) => item.requestId === requestId);
      if (existing) {
        res.status(200).json({
          id: existing.id,
          kind: existing.kind,
          createdAt: existing.createdAt,
          duplicate: true,
          syncStatus: existing.syncStatus,
          message: `Your inquiry (${existing.id}) was already received and saved.`,
        });
        return;
      }
    }

    const now = new Date().toISOString();
    const prefix = KIND_PREFIX[kind] ?? 'inq';
    const record: InquiryRecord = {
      id: `${prefix}_${crypto.randomBytes(6).toString('hex')}`,
      requestId: requestId || undefined,
      kind,
      name: sanitizeSpreadsheetCell(core.name, 100),
      email: core.email,
      company: sanitizeSpreadsheetCell(core.company, 120),
      inquiryType: core.inquiryType,
      subject: sanitizeSpreadsheetCell(core.subject, 160),
      budget: sanitizeSpreadsheetCell(core.budget, 80),
      timeline: sanitizeSpreadsheetCell(core.timeline, 80),
      description: sanitizeSpreadsheetCell(core.description, 2500),
      metadata,
      status: 'NEW',
      adminNotes: '',
      syncStatus: 'local_only',
      createdAt: now,
      updatedAt: now,
    };

    // Relay to Google Apps Script when configured (keeps local record regardless of relay outcome)
    const relay = await relayToAppsScript(kind, {
      requestId: record.requestId || record.id,
      name: core.name,
      email: core.email,
      company: core.company,
      inquiryType: core.inquiryType,
      subject: core.subject,
      budget: core.budget,
      timeline: core.timeline,
      description: core.description,
      ...metadata,
    });

    if (relay.attempted) {
      record.syncStatus = relay.ok ? 'synced_to_sheets' : 'sheets_sync_failed';
    }

    store.inquiries.unshift(record);
    writeStore(store);

    const confirmationNote =
      kind === 'meeting'
        ? `Your meeting request (${record.id}) has been received. Yugal will confirm availability and send a calendar invite.`
        : `Your inquiry (${record.id}) has been received and saved. Yugal will review your details and follow up via email.`;

    res.status(201).json({
      id: record.id,
      kind: record.kind,
      createdAt: record.createdAt,
      syncStatus: record.syncStatus,
      message: confirmationNote,
    });
  });

  // Explicit-Consent Newsletter Subscription
  app.post('/api/newsletter/subscribe', createRateLimiter(8, 10 * 60 * 1000), async (req, res) => {
    const body = req.body ?? {};
    const validation = validateNewsletterPayload({
      name: body.name,
      email: body.email,
      consent: body.consent,
      website: body.website,
    });

    if (validation.isSpam) {
      res.status(400).json({ ok: false, error: 'Subscription could not be processed.' });
      return;
    }

    if (!validation.valid || !validation.sanitized) {
      res.status(400).json({
        ok: false,
        error: 'Please check your email and consent checkbox.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const store = readStore();
    const existing = store.subscribers.find(
      (s) => s.email === validation.sanitized!.email && s.status === 'SUBSCRIBED'
    );
    if (existing) {
      res.status(200).json({
        ok: true,
        id: existing.id,
        message: 'You are already subscribed to engineering updates.',
      });
      return;
    }

    const subscriber: NewsletterSubscriber = {
      id: `sub_${crypto.randomBytes(5).toString('hex')}`,
      name: sanitizeSpreadsheetCell(validation.sanitized.name, 100),
      email: validation.sanitized.email,
      consent: true,
      status: 'SUBSCRIBED',
      unsubscribeToken: crypto.randomBytes(16).toString('hex'),
      createdAt: new Date().toISOString(),
    };

    await relayToAppsScript('newsletter_subscribe', {
      name: validation.sanitized.name,
      email: validation.sanitized.email,
      consent: true,
    });

    store.subscribers.unshift(subscriber);
    writeStore(store);

    res.status(201).json({
      ok: true,
      id: subscriber.id,
      message: 'Subscribed! You will receive occasional engineering & product updates.',
    });
  });

  // Yugal's Lab — Live AI Idea-to-MVP Architect (Server-Side Gemini API)
  app.post('/api/lab/architect', createRateLimiter(12, 10 * 60 * 1000), async (req, res) => {
    const idea = typeof req.body?.idea === 'string' ? req.body.idea.trim() : '';
    const audience = typeof req.body?.audience === 'string' ? req.body.audience.trim().slice(0, 120) : 'Startups & SMBs';
    const constraint = typeof req.body?.constraint === 'string' ? req.body.constraint.trim().slice(0, 120) : 'Cost-conscious MVP';

    if (idea.length < 15 || idea.length > 1000) {
      res.status(400).json({
        error: 'Please describe your product or workflow idea in 15 to 1,000 characters.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live AI generation is currently unavailable because the server Gemini API key is not configured.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Design a practical, grounded MVP engineering blueprint for the following product idea.
Product Idea: ${idea}
Target Audience: ${audience}
Constraint / Priority: ${constraint}`,
        config: {
          systemInstruction:
            'You are Yugal, a pragmatic AI software engineer and product builder. Produce honest, realistic, cost-conscious MVP architecture blueprints. Avoid buzzwords, hype, or unrealistic claims. Keep every item crisp and directly actionable for a startup founder or technical recruiter.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projectTitle: { type: Type.STRING },
              problemFraming: { type: Type.STRING },
              recommendedStack: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              phaseOneMvp: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              phaseTwoScale: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              aiArchitecture: { type: Type.STRING },
              keyEngineeringRisks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              estimatedPrototypeScope: { type: Type.STRING },
            },
            required: [
              'projectTitle',
              'problemFraming',
              'recommendedStack',
              'phaseOneMvp',
              'phaseTwoScale',
              'aiArchitecture',
              'keyEngineeringRisks',
              'estimatedPrototypeScope',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const blueprint = JSON.parse(rawText);
      res.json({ blueprint });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream AI service failed.';
      res.status(502).json({
        error: `Could not generate blueprint right now: ${message}`,
      });
    }
  });

  // Yugal's Lab — Document RAG Pipeline Explorer (Transparent Retrieval + Gemini Grounded Synthesis)
  app.post('/api/lab/rag-query', createRateLimiter(15, 10 * 60 * 1000), async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const corpusId = typeof req.body?.corpusId === 'string' ? req.body.corpusId : 'medichat_clinical';
    const customText = typeof req.body?.customText === 'string' ? req.body.customText.trim().slice(0, 4000) : '';

    if (question.length < 5 || question.length > 400) {
      res.status(400).json({ error: 'Please enter a question between 5 and 400 characters.' });
      return;
    }

    const sourceDoc =
      corpusId === 'custom' && customText.length >= 40
        ? {
            title: 'Custom Document Excerpt',
            source: 'User-supplied excerpt',
            content: customText,
          }
        : CURATED_RAG_DOCUMENTS[corpusId] ?? CURATED_RAG_DOCUMENTS.medichat_clinical;

    const chunks = chunkDocumentText(sourceDoc.content, 360);
    const topChunks = retrieveTopChunks(question, chunks, 3);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live RAG synthesis requires the server Gemini API key. Retrieved source chunks are shown below.',
        chunks: topChunks,
      });
      return;
    }

    const contextBlock = topChunks
      .map(
        (c) =>
          `[${c.id} | Page ${c.page} | ${c.heading} | Relevance ${Math.round(c.score * 100)}%]\n${c.text}`
      )
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Retrieved Document Passages:\n${contextBlock}\n\nUser Question: ${question}`,
        config: {
          systemInstruction:
            'You are a strict source-grounded RAG knowledge assistant built by Yugal. Answer ONLY using the provided Retrieved Document Passages. Cite sources inline using [Chunk N] format. If the passages do not contain the answer, state clearly that the source document does not provide that information. Keep the answer concise (2-4 sentences).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              citationsUsed: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['answer', 'citationsUsed'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        answer?: string;
        citationsUsed?: string[];
      };

      res.json({
        answer: parsed.answer ?? 'No grounded answer could be extracted.',
        citationsUsed: Array.isArray(parsed.citationsUsed) ? parsed.citationsUsed : [],
        chunks: topChunks,
        disclaimer:
          corpusId === 'medichat_clinical'
            ? 'Document knowledge demonstration only — not clinical advice or a substitute for a qualified medical professional.'
            : 'Source-grounded response restricted strictly to the retrieved passages above.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream AI error';
      res.status(502).json({
        error: `Synthesis failed: ${message}`,
        chunks: topChunks,
      });
    }
  });

  // Admin status & first-run bootstrap flow
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const storedCreds = readAdminCreds();
    const configured = Boolean(envPasscode || storedCreds);
    res.json({
      configured,
      needsBootstrap: !configured,
      mode: envPasscode ? 'env' : storedCreds ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/bootstrap', createRateLimiter(5, 15 * 60 * 1000), (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const existingCreds = readAdminCreds();
    if (envPasscode || existingCreds) {
      res.status(409).json({ error: 'Admin access is already configured. Please sign in.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({ error: 'Please choose an admin password of at least 8 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(passcode, salt);
    writeAdminCreds({
      salt,
      hash,
      createdAt: new Date().toISOString(),
    });

    const token = issueSessionToken();
    res.status(201).json({
      token,
      message: 'Admin password saved securely on the server.',
    });
  });

  app.post('/api/admin/login', createRateLimiter(10, 15 * 60 * 1000), (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    if (envPasscode) {
      if (!safeEqualStrings(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }
      const token = issueSessionToken();
      res.json({ token });
      return;
    }

    const creds = readAdminCreds();
    if (!creds) {
      res.status(400).json({ error: 'Admin setup required first.' });
      return;
    }

    const candidateHash = hashPassword(passcode, creds.salt);
    if (!safeEqualStrings(candidateHash, creds.hash)) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const token = issueSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      activeSessions.delete(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // Protected Admin Data Endpoints
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store);
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const status = req.body?.status;
    const adminNotes =
      typeof req.body?.adminNotes === 'string'
        ? req.body.adminNotes.trim().slice(0, 1000)
        : undefined;

    if (status !== undefined && !ALLOWED_INQUIRY_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const store = readStore();
    const target = store.inquiries.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    if (status !== undefined) {
      target.status = status;
    }
    if (adminNotes !== undefined) {
      target.adminNotes = adminNotes;
    }
    target.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ inquiry: target });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const before = store.inquiries.length;
    store.inquiries = store.inquiries.filter((item) => item.id !== req.params.id);
    if (store.inquiries.length === before) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/ideas', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const stage = typeof body.stage === 'string' ? body.stage.trim() : '';
    const problem = typeof body.problem === 'string' ? body.problem.trim() : '';
    const solution = typeof body.solution === 'string' ? body.solution.trim() : '';
    const intendedUsers = typeof body.intendedUsers === 'string' ? body.intendedUsers.trim() : '';
    const engineeringApproach =
      typeof body.engineeringApproach === 'string' ? body.engineeringApproach.trim() : '';
    const rawFeatures = Array.isArray(body.keyFeatures) ? body.keyFeatures : [];
    const keyFeatures = rawFeatures
      .filter((f: unknown): f is string => typeof f === 'string' && f.trim().length > 0)
      .map((f: string) => f.trim().slice(0, 140))
      .slice(0, 6);
    const prototypeUrl = sanitizeExternalUrl(body.prototypeUrl) ?? undefined;

    if (
      title.length < 3 ||
      !ALLOWED_LAB_CATEGORIES.includes(category as (typeof ALLOWED_LAB_CATEGORIES)[number]) ||
      !ALLOWED_STAGES.includes(stage as IdeaStage) ||
      problem.length < 10 ||
      solution.length < 10
    ) {
      res.status(400).json({ error: 'Please complete all required idea fields.' });
      return;
    }

    const store = readStore();
    const newIdea: LabIdea = {
      id: `idea_${crypto.randomBytes(5).toString('hex')}`,
      title: title.slice(0, 120),
      category: category as LabIdea['category'],
      stage: stage as IdeaStage,
      problem: problem.slice(0, 500),
      solution: solution.slice(0, 500),
      intendedUsers: intendedUsers.slice(0, 180) || 'Startups & product teams',
      keyFeatures: keyFeatures.length > 0 ? keyFeatures : ['Core workflow validation'],
      engineeringApproach: engineeringApproach.slice(0, 300) || 'Full-stack AI prototype',
      prototypeUrl,
      published: Boolean(body.published ?? true),
      updatedAt: new Date().toISOString(),
    };

    store.ideas.unshift(newIdea);
    writeStore(store);
    res.status(201).json({ idea: newIdea });
  });

  app.patch('/api/admin/ideas/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const target = store.ideas.find((item) => item.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Idea not found.' });
      return;
    }
    if (typeof req.body?.published === 'boolean') {
      target.published = req.body.published;
    }
    target.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ idea: target });
  });

  app.delete('/api/admin/ideas/:id', requireAdmin, (req, res) => {
    const store = readStore();
    const before = store.ideas.length;
    store.ideas = store.ideas.filter((item) => item.id !== req.params.id);
    if (store.ideas.length === before) {
      res.status(404).json({ error: 'Idea not found.' });
      return;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/availability', requireAdmin, (req, res) => {
    const headline = typeof req.body?.headline === 'string' ? req.body.headline.trim().slice(0, 140) : '';
    const locationNote =
      typeof req.body?.locationNote === 'string' ? req.body.locationNote.trim().slice(0, 100) : '';
    const acceptingProjects = Boolean(req.body?.acceptingProjects);

    if (headline.length < 5) {
      res.status(400).json({ error: 'Availability headline must be at least 5 characters.' });
      return;
    }

    const store = readStore();
    store.availability = {
      headline,
      acceptingProjects,
      locationNote: locationNote || store.availability.locationNote,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    res.json({ availability: store.availability });
  });

  // Frontend Vite Dev Middleware or Static Production Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yugal portfolio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
