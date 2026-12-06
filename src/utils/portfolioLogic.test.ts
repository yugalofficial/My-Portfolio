import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarBookingUrl,
  chunkDocumentText,
  escapeHtml,
  filterLabIdeas,
  filterProjectsByFocus,
  getGlobalTimeZones,
  retrieveTopChunks,
  sanitizeExternalUrl,
  sanitizeSpreadsheetCell,
  validateInquiryPayload,
  validateNewsletterPayload,
} from './portfolioLogic';
import type { LabIdea } from '../types/portfolio';

test('validateInquiryPayload rejects missing required fields with clear errors', () => {
  const result = validateInquiryPayload({
    name: 'A',
    email: 'not-an-email',
    inquiryType: 'Invalid Type',
    description: 'Too short',
  });

  assert.equal(result.valid, false);
  assert.equal(result.isSpam, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.inquiryType);
  assert.ok(result.errors.description);
});

test('validateInquiryPayload blocks honeypot spam submissions', () => {
  const result = validateInquiryPayload({
    name: 'Alex Founder',
    email: 'alex@startup.io',
    inquiryType: 'Start a Project',
    description: 'We want to build a document assistant for our operations team.',
    website: 'https://spam-bot.example',
  });

  assert.equal(result.valid, false);
  assert.equal(result.isSpam, true);
});

test('validateInquiryPayload accepts and sanitizes valid project and hiring inquiries', () => {
  const projectRes = validateInquiryPayload({
    requestId: 'req_12345678',
    kind: 'project',
    name: '  Priya Sharma ',
    email: ' PRIYA@Acme.CO ',
    company: 'Acme Health',
    inquiryType: 'AI / Automation Consultation',
    projectCategory: 'RAG Document Assistant',
    budget: '$2k – $5k',
    timeline: '4–6 weeks',
    referenceUrl: 'https://acme.example/brief',
    description: 'Looking to automate triage of incoming clinical PDFs using RAG with citations.',
  });

  assert.equal(projectRes.valid, true);
  assert.equal(projectRes.sanitized?.kind, 'project');
  assert.equal(projectRes.sanitized?.name, 'Priya Sharma');
  assert.equal(projectRes.sanitized?.email, 'priya@acme.co');
  assert.equal(projectRes.sanitized?.metadata.projectCategory, 'RAG Document Assistant');

  const hiringRes = validateInquiryPayload({
    kind: 'hiring',
    name: 'Jordan Lee',
    email: 'jordan@ukstartup.co.uk',
    company: 'UK AI Labs',
    inquiryType: 'Remote Work',
    jobTitle: 'Junior AI Engineer',
    employmentType: 'Full-time',
    workMode: 'Remote (UK / EU Overlap)',
    applicationUrl: 'javascript:alert(1)',
    description: 'We loved your MediChat RAG pipeline and would like to schedule a technical chat.',
  });

  assert.equal(hiringRes.valid, true);
  assert.equal(hiringRes.sanitized?.kind, 'hiring');
  assert.equal(hiringRes.sanitized?.metadata.jobTitle, 'Junior AI Engineer');
  assert.equal(hiringRes.sanitized?.metadata.applicationUrl, undefined);
});

test('sanitizeSpreadsheetCell neutralizes formula injection prefixes', () => {
  assert.equal(sanitizeSpreadsheetCell('=HYPERLINK("http://evil","click")'), `'=HYPERLINK("http://evil","click")`);
  assert.equal(sanitizeSpreadsheetCell('+1+2'), `'+1+2`);
  assert.equal(sanitizeSpreadsheetCell('-cmd'), `'-cmd`);
  assert.equal(sanitizeSpreadsheetCell('@SUM(A1:A2)'), `'@SUM(A1:A2)`);
  assert.equal(sanitizeSpreadsheetCell('Normal company name'), 'Normal company name');
});

test('escapeHtml neutralizes HTML tags and quotes for safe email templates', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;'
  );
});

test('validateNewsletterPayload requires explicit consent and valid email', () => {
  const noConsent = validateNewsletterPayload({
    name: 'Sam',
    email: 'sam@founder.io',
    consent: false,
  });
  assert.equal(noConsent.valid, false);
  assert.ok(noConsent.errors.consent);

  const validSub = validateNewsletterPayload({
    name: 'Sam',
    email: 'SAM@Founder.io ',
    consent: true,
  });
  assert.equal(validSub.valid, true);
  assert.equal(validSub.sanitized?.email, 'sam@founder.io');
});

test('sanitizeExternalUrl blocks javascript and data protocols while allowing https', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<h1>x</h1>'), null);
  assert.equal(
    sanitizeExternalUrl('https://github.com/YugalOfficial'),
    'https://github.com/YugalOfficial'
  );
});

test('filterLabIdeas respects category and published status', () => {
  const sampleIdeas: LabIdea[] = [
    {
      id: '1',
      title: 'Lead Brief Generator',
      category: 'Automation',
      stage: 'Early Prototype',
      problem: 'Manual pre-call research',
      solution: 'Automated account briefs',
      intendedUsers: 'Founders',
      keyFeatures: ['Briefing'],
      engineeringApproach: 'Gemini + FastAPI',
      published: true,
      updatedAt: '2026-01-01',
    },
    {
      id: '2',
      title: 'Draft Health Tool',
      category: 'Healthcare',
      stage: 'Concept Blueprint',
      problem: 'Intake friction',
      solution: 'Structured intake',
      intendedUsers: 'Clinics',
      keyFeatures: ['Forms'],
      engineeringApproach: 'React',
      published: false,
      updatedAt: '2026-01-02',
    },
  ];

  assert.equal(filterLabIdeas(sampleIdeas, 'All').length, 1);
  assert.equal(filterLabIdeas(sampleIdeas, 'Automation').length, 1);
  assert.equal(filterLabIdeas(sampleIdeas, 'Healthcare').length, 0);
  assert.equal(filterLabIdeas(sampleIdeas, 'Healthcare', true).length, 1);
});

test('chunkDocumentText and retrieveTopChunks rank relevant chunks first', () => {
  const sampleDoc = `
Overview of Hypertension Monitoring
Blood pressure thresholds above 140/90 mmHg require structured physician review and ambulatory readings across multiple days.

FAISS Vector Indexing in RAG
Semantic chunking splits source PDFs into overlapping windows before HuggingFace embeddings map each window into a FAISS vector index for fast cosine retrieval.

Delhi NCR Air Quality Station Metrics
PM2.5 and PM10 particulate spikes correlate with winter atmospheric inversion and regional biomass burning episodes.
`;

  const chunks = chunkDocumentText(sampleDoc, 300);
  assert.ok(chunks.length >= 3);

  const ragHits = retrieveTopChunks('How does FAISS vector indexing work with semantic chunking?', chunks, 2);
  assert.equal(ragHits[0].heading, 'FAISS Vector Indexing in RAG');
  assert.ok(ragHits[0].score > ragHits[1].score);
});

test('buildCalendarBookingUrl uses configured URL when valid and falls back to Google Calendar template', () => {
  assert.equal(
    buildCalendarBookingUrl('https://cal.com/yugal/intro'),
    'https://cal.com/yugal/intro'
  );
  const fallback = buildCalendarBookingUrl('');
  assert.ok(fallback.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(fallback.includes('yugalna28%40gmail.com'));
});

test('filterProjectsByFocus filters case studies cleanly by AI & LLMs vs Full-Stack & Civic', () => {
  const sampleProjects = [
    { slug: 'env', problemCategory: 'Environmental AI & Civic Analytics' },
    { slug: 'medichat', problemCategory: 'Generative AI & Document Intelligence (RAG)' },
    { slug: 'campus', problemCategory: 'Full-Stack Web Platform & EdTech' },
    { slug: 'hospital', problemCategory: 'Civic Healthcare & Geospatial Web App' },
  ];

  assert.equal(filterProjectsByFocus(sampleProjects, 'All').length, 4);
  assert.deepEqual(
    filterProjectsByFocus(sampleProjects, 'AI & LLMs').map((p) => p.slug),
    ['env', 'medichat']
  );
  assert.deepEqual(
    filterProjectsByFocus(sampleProjects, 'Full-Stack & Civic').map((p) => p.slug),
    ['env', 'campus', 'hospital']
  );
});

test('getGlobalTimeZones formats deterministic IST, UK, and US East overlap slots', () => {
  const fixedUtc = new Date('2026-12-04T12:00:00Z');
  const slots = getGlobalTimeZones(fixedUtc);

  assert.equal(slots.length, 3);
  assert.equal(slots[0].zoneLabel, 'IST');
  assert.equal(slots[0].formattedTime, '5:30 PM');
  assert.equal(slots[1].zoneLabel, 'GMT/BST');
  assert.equal(slots[1].formattedTime, '12:00 PM');
  assert.equal(slots[2].zoneLabel, 'ET');
  assert.equal(slots[2].formattedTime, '7:00 AM');
});

test('isValidAppsScriptUrl strictly accepts HTTPS Google Apps Script Web App exec URLs only', async () => {
  const { isValidAppsScriptUrl } = await import('../config/backendConfig');
  assert.equal(
    isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycbx1234567890abcdefghij/exec'),
    true
  );
  assert.equal(
    isValidAppsScriptUrl('http://script.google.com/macros/s/AKfycbx1234567890abcdefghij/exec'),
    false
  );
  assert.equal(isValidAppsScriptUrl('https://evil.example.com/macros/s/AKfycbx1234567890abcdefghij/exec'), false);
  assert.equal(isValidAppsScriptUrl('http://127.0.0.1:3000/api/inquiries'), false);
  assert.equal(isValidAppsScriptUrl('javascript:alert(1)'), false);
  assert.equal(isValidAppsScriptUrl(''), false);
});

test('resolvePublicAsset generates GitHub Pages-safe relative asset paths', async () => {
  const { resolvePublicAsset } = await import('../config/backendConfig');
  assert.equal(
    resolvePublicAsset('/assets/aistudio/Yugal_Ai_Resume_ec81b4a5.pdf'),
    './assets/aistudio/Yugal_Ai_Resume_ec81b4a5.pdf'
  );
  assert.equal(
    resolvePublicAsset('assets/aistudio/file_00000000d7408211bc95b74ef9cd710e_185787fd.png'),
    './assets/aistudio/file_00000000d7408211bc95b74ef9cd710e_185787fd.png'
  );
});

