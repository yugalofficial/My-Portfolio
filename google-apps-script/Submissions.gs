/**
 * YUGAL / ATELIER — Validated Public Submission Handlers
 * Enforces schema validation, formula injection protection, idempotency keys,
 * LockService concurrency safety, and database-first persistence before email dispatch.
 */

function generateRecordId(prefix) {
  var raw = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  return prefix + '_' + raw;
}

function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.trim().length <= 160;
}

function sanitizeCell(value, maxLength) {
  if (value === null || value === undefined) return '';
  var limit = maxLength || 2000;
  var str = String(value).replace(/\u0000/g, '').trim().slice(0, limit);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function sanitizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  var trimmed = rawUrl.trim().slice(0, 500);
  if (/^https?:\/\//i.test(trimmed)) {
    return sanitizeCell(trimmed, 500);
  }
  return '';
}

function checkHoneypot(payload) {
  return payload && typeof payload.website === 'string' && payload.website.trim().length > 0;
}

function checkIdempotency(requestId) {
  if (!requestId || typeof requestId !== 'string') return null;
  var cache = CacheService.getScriptCache();
  var cached = cache.get('idemp_' + requestId.slice(0, 80));
  if (!cached) return null;
  try {
    return JSON.parse(cached);
  } catch (e) {
    return null;
  }
}

function storeIdempotency(requestId, result) {
  if (!requestId || typeof requestId !== 'string') return;
  try {
    CacheService.getScriptCache().put('idemp_' + requestId.slice(0, 80), JSON.stringify(result), 21600);
  } catch (e) {
    // Cache optional
  }
}

function enforceRateLimit(email) {
  var key = 'rl_' + Utilities.base64EncodeWebSafe(String(email || 'anon').toLowerCase()).slice(0, 60);
  var cache = CacheService.getScriptCache();
  var current = Number(cache.get(key) || '0');
  if (current >= 6) {
    return false;
  }
  cache.put(key, String(current + 1), 600);
  return true;
}

function validateBaseContact(payload) {
  if (checkHoneypot(payload)) {
    return { ok: false, status: 400, error: 'Submission rejected by spam protection.' };
  }
  var name = String(payload.name || '').trim();
  var email = String(payload.email || '').trim().toLowerCase();
  var description = String(payload.description || payload.problemStatement || payload.proposal || '').trim();

  if (name.length < 2 || name.length > 100) {
    return { ok: false, status: 400, error: 'Please provide a valid name (2–100 characters).' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Please provide a valid email address.' };
  }
  if (description.length < 20 || description.length > 2500) {
    return { ok: false, status: 400, error: 'Please provide at least 20 characters of detail.' };
  }
  if (!enforceRateLimit(email)) {
    return { ok: false, status: 429, error: 'Rate limit exceeded. Please wait before submitting again.' };
  }
  return { ok: true, name: name, email: email, description: description };
}

function submitContactInquiry(payload) {
  var existing = checkIdempotency(payload.requestId);
  if (existing) return Object.assign({}, existing, { duplicate: true });

  var check = validateBaseContact(payload);
  if (!check.ok) return check;

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('CONTACT_INQUIRIES');
    if (!sheet) throw new Error('CONTACT_INQUIRIES sheet missing. Run initializePortfolioDatabase() first.');

    var id = generateRecordId('inq');
    var now = new Date().toISOString();
    var record = {
      id: id,
      createdAt: now,
      name: check.name,
      email: check.email,
      company: String(payload.company || '').trim().slice(0, 120),
      inquiryType: String(payload.inquiryType || 'General Contact').trim().slice(0, 80),
      subject: String(payload.subject || '').trim().slice(0, 160),
      description: check.description,
      budget: String(payload.budget || '').trim().slice(0, 80),
      timeline: String(payload.timeline || '').trim().slice(0, 80),
      preferredContact: String(payload.preferredContact || 'Email').trim().slice(0, 60),
      sourcePage: String(payload.sourcePage || 'Portfolio').trim().slice(0, 100)
    };

    sheet.appendRow([
      id,
      now,
      sanitizeCell(record.name, 100),
      sanitizeCell(record.email, 160),
      sanitizeCell(record.company, 120),
      sanitizeCell(record.inquiryType, 80),
      sanitizeCell(record.subject, 160),
      sanitizeCell(record.description, 2500),
      sanitizeCell(record.budget, 80),
      sanitizeCell(record.timeline, 80),
      sanitizeCell(record.preferredContact, 60),
      sanitizeCell(record.sourcePage, 100),
      'NEW',
      'NORMAL',
      '',
      'PENDING',
      now
    ]);

    var ownerMail = sendOwnerNotification('contact', record);
    var userMail = sendUserConfirmation('contact', record);
    var emailStatus = ownerMail.sent && userMail.sent ? 'SENT' : 'PARTIAL_OR_FAILED';
    sheet.getRange(sheet.getLastRow(), 16).setValue(emailStatus);

    logSystemEvent('CONTACT_SUBMITTED', id, 'SUCCESS', 'Email status: ' + emailStatus);

    var response = {
      ok: true,
      id: id,
      kind: 'contact',
      createdAt: now,
      emailStatus: emailStatus,
      message: 'Your message has been received and stored. Reference ID: ' + id
    };
    storeIdempotency(payload.requestId, response);
    return response;
  } finally {
    lock.releaseLock();
  }
}

function submitProjectInquiry(payload) {
  var existing = checkIdempotency(payload.requestId);
  if (existing) return Object.assign({}, existing, { duplicate: true });

  var check = validateBaseContact(payload);
  if (!check.ok) return check;

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('PROJECT_INQUIRIES');
    if (!sheet) throw new Error('PROJECT_INQUIRIES sheet missing. Run initializePortfolioDatabase() first.');

    var id = generateRecordId('prj');
    var now = new Date().toISOString();
    var record = {
      id: id,
      createdAt: now,
      name: check.name,
      email: check.email,
      company: String(payload.company || '').trim().slice(0, 120),
      inquiryType: String(payload.inquiryType || 'Start a Project').trim().slice(0, 80),
      projectCategory: String(payload.projectCategory || payload.inquiryType || 'AI / Full-Stack Build').trim().slice(0, 120),
      problemStatement: check.description,
      proposedSolution: String(payload.proposedSolution || '').trim().slice(0, 1200),
      requiredFeatures: String(payload.requiredFeatures || '').trim().slice(0, 1200),
      budget: String(payload.budget || '').trim().slice(0, 80),
      timeline: String(payload.timeline || '').trim().slice(0, 80),
      referenceUrl: sanitizeUrl(payload.referenceUrl),
      attachmentUrl: sanitizeUrl(payload.attachmentUrl)
    };

    sheet.appendRow([
      id,
      now,
      sanitizeCell(record.name, 100),
      sanitizeCell(record.email, 160),
      sanitizeCell(record.company, 120),
      sanitizeCell(record.projectCategory, 120),
      sanitizeCell(record.problemStatement, 2500),
      sanitizeCell(record.proposedSolution, 1200),
      sanitizeCell(record.requiredFeatures, 1200),
      sanitizeCell(record.budget, 80),
      sanitizeCell(record.timeline, 80),
      record.referenceUrl,
      record.attachmentUrl,
      'NEW',
      '',
      'PENDING'
    ]);

    var ownerMail = sendOwnerNotification('project', record);
    var userMail = sendUserConfirmation('project', record);
    var emailStatus = ownerMail.sent && userMail.sent ? 'SENT' : 'PARTIAL_OR_FAILED';
    sheet.getRange(sheet.getLastRow(), 16).setValue(emailStatus);

    logSystemEvent('PROJECT_SUBMITTED', id, 'SUCCESS', 'Email status: ' + emailStatus);

    var response = {
      ok: true,
      id: id,
      kind: 'project',
      createdAt: now,
      emailStatus: emailStatus,
      message: 'Your project inquiry has been received. Reference ID: ' + id
    };
    storeIdempotency(payload.requestId, response);
    return response;
  } finally {
    lock.releaseLock();
  }
}

function submitHiringInquiry(payload) {
  var existing = checkIdempotency(payload.requestId);
  if (existing) return Object.assign({}, existing, { duplicate: true });

  var check = validateBaseContact(payload);
  if (!check.ok) return check;

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('HIRING_INQUIRIES');
    if (!sheet) throw new Error('HIRING_INQUIRIES sheet missing. Run initializePortfolioDatabase() first.');

    var id = generateRecordId('hir');
    var now = new Date().toISOString();
    var record = {
      id: id,
      createdAt: now,
      name: check.name,
      company: String(payload.company || '').trim().slice(0, 120),
      email: check.email,
      inquiryType: String(payload.inquiryType || 'Remote Work').trim().slice(0, 80),
      jobTitle: String(payload.jobTitle || payload.inquiryType || 'AI / Full-Stack Engineer').trim().slice(0, 140),
      employmentType: String(payload.employmentType || '').trim().slice(0, 80),
      workMode: String(payload.workMode || 'Remote').trim().slice(0, 80),
      applicationUrl: sanitizeUrl(payload.applicationUrl),
      description: check.description
    };

    sheet.appendRow([
      id,
      now,
      sanitizeCell(record.name, 100),
      sanitizeCell(record.company, 120),
      sanitizeCell(record.email, 160),
      sanitizeCell(record.jobTitle, 140),
      sanitizeCell(record.employmentType, 80),
      sanitizeCell(record.workMode, 80),
      sanitizeCell(record.description, 2500),
      record.applicationUrl,
      sanitizeCell(payload.message || '', 1000),
      'NEW',
      ''
    ]);

    var ownerMail = sendOwnerNotification('hiring', record);
    var userMail = sendUserConfirmation('hiring', record);
    logSystemEvent('HIRING_SUBMITTED', id, 'SUCCESS', 'Owner mail: ' + ownerMail.status + ', User mail: ' + userMail.status);

    var response = {
      ok: true,
      id: id,
      kind: 'hiring',
      createdAt: now,
      message: 'Your hiring opportunity has been recorded. Reference ID: ' + id
    };
    storeIdempotency(payload.requestId, response);
    return response;
  } finally {
    lock.releaseLock();
  }
}

function submitCollaborationInquiry(payload) {
  var existing = checkIdempotency(payload.requestId);
  if (existing) return Object.assign({}, existing, { duplicate: true });

  var check = validateBaseContact(payload);
  if (!check.ok) return check;

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('COLLABORATIONS');
    if (!sheet) throw new Error('COLLABORATIONS sheet missing. Run initializePortfolioDatabase() first.');

    var id = generateRecordId('col');
    var now = new Date().toISOString();
    var record = {
      id: id,
      createdAt: now,
      name: check.name,
      email: check.email,
      company: String(payload.company || payload.organization || '').trim().slice(0, 120),
      collaborationType: String(payload.collaborationType || 'Startup Collaboration').trim().slice(0, 100),
      description: check.description,
      expectedContribution: String(payload.expectedContribution || '').trim().slice(0, 800),
      timeline: String(payload.timeline || '').trim().slice(0, 80)
    };

    sheet.appendRow([
      id,
      now,
      sanitizeCell(record.name, 100),
      sanitizeCell(record.email, 160),
      sanitizeCell(record.company, 120),
      sanitizeCell(record.collaborationType, 100),
      sanitizeCell(record.description, 2500),
      sanitizeCell(record.expectedContribution, 800),
      sanitizeCell(record.timeline, 80),
      'NEW',
      ''
    ]);

    sendOwnerNotification('collaboration', record);
    sendUserConfirmation('collaboration', record);
    logSystemEvent('COLLABORATION_SUBMITTED', id, 'SUCCESS', 'Stored in COLLABORATIONS.');

    var response = {
      ok: true,
      id: id,
      kind: 'collaboration',
      createdAt: now,
      message: 'Your collaboration proposal has been logged. Reference ID: ' + id
    };
    storeIdempotency(payload.requestId, response);
    return response;
  } finally {
    lock.releaseLock();
  }
}

function submitMeetingRequest(payload) {
  var existing = checkIdempotency(payload.requestId);
  if (existing) return Object.assign({}, existing, { duplicate: true });

  var check = validateBaseContact(payload);
  if (!check.ok) return check;

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('MEETING_REQUESTS');
    if (!sheet) throw new Error('MEETING_REQUESTS sheet missing. Run initializePortfolioDatabase() first.');

    var id = generateRecordId('mtg');
    var now = new Date().toISOString();
    var record = {
      id: id,
      createdAt: now,
      name: check.name,
      email: check.email,
      company: String(payload.company || '').trim().slice(0, 120),
      meetingPurpose: String(payload.meetingPurpose || 'Discovery Call').trim().slice(0, 200),
      preferredDate: String(payload.preferredDate || 'Flexible').trim().slice(0, 40),
      preferredTime: String(payload.preferredTime || 'Flexible').trim().slice(0, 40),
      timeZone: String(payload.timeZone || 'IST / UTC+5:30').trim().slice(0, 60),
      description: check.description
    };

    sheet.appendRow([
      id,
      now,
      sanitizeCell(record.name, 100),
      sanitizeCell(record.email, 160),
      sanitizeCell(record.company, 120),
      sanitizeCell(record.meetingPurpose, 200),
      sanitizeCell(record.preferredDate, 40),
      sanitizeCell(record.preferredTime, 40),
      sanitizeCell(record.timeZone, 60),
      '',
      'NEW',
      'PENDING_CONFIRMATION'
    ]);

    sendOwnerNotification('meeting', record);
    var userMail = sendUserConfirmation('meeting', record);
    sheet.getRange(sheet.getLastRow(), 12).setValue(userMail.sent ? 'RECEIPT_SENT' : 'RECEIPT_FAILED');
    logSystemEvent('MEETING_REQUESTED', id, 'SUCCESS', 'Stored in MEETING_REQUESTS.');

    var response = {
      ok: true,
      id: id,
      kind: 'meeting',
      createdAt: now,
      message:
        'Your meeting request (' +
        id +
        ') was received. Yugal will confirm availability and send a calendar invite.'
    };
    storeIdempotency(payload.requestId, response);
    return response;
  } finally {
    lock.releaseLock();
  }
}

function subscribeNewsletter(payload) {
  if (checkHoneypot(payload)) {
    return { ok: false, status: 400, error: 'Subscription rejected by spam protection.' };
  }
  var email = String(payload.email || '').trim().toLowerCase();
  var name = String(payload.name || 'Subscriber').trim().slice(0, 100);
  var consent = Boolean(payload.consent);

  if (!isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Please enter a valid email address.' };
  }
  if (!consent) {
    return { ok: false, status: 400, error: 'Explicit opt-in consent is required.' };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('NEWSLETTER_SUBSCRIBERS');
    if (!sheet) throw new Error('NEWSLETTER_SUBSCRIBERS sheet missing.');

    // Deduplicate active email
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][3] || '').toLowerCase() === email && String(rows[i][5]) === 'SUBSCRIBED') {
          return {
            ok: true,
            id: String(rows[i][0]),
            message: 'You are already subscribed to engineering updates.'
          };
        }
      }
    }

    var id = generateRecordId('sub');
    var token = Utilities.getUuid().replace(/-/g, '');
    var now = new Date().toISOString();

    sheet.appendRow([
      id,
      now,
      sanitizeCell(name, 100),
      sanitizeCell(email, 160),
      'TRUE',
      'SUBSCRIBED',
      token,
      ''
    ]);

    var webAppUrl = ScriptApp.getService().getUrl() || getRuntimeConfig().siteUrl;
    var unsubUrl = webAppUrl + '?action=unsubscribe&token=' + encodeURIComponent(token);

    sendTemplatedEmail('NEWSLETTER_WELCOME', email, {
      id: id,
      name: name,
      unsubscribeUrl: unsubUrl
    });

    logSystemEvent('NEWSLETTER_SUBSCRIBED', id, 'SUCCESS', 'Explicit opt-in recorded.');
    return {
      ok: true,
      id: id,
      message: 'Subscribed! A welcome confirmation with an unsubscribe link has been sent.'
    };
  } finally {
    lock.releaseLock();
  }
}

function unsubscribeNewsletter(token) {
  if (!token || typeof token !== 'string' || token.trim().length < 16) {
    return { ok: false, error: 'Invalid unsubscribe token.' };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('NEWSLETTER_SUBSCRIBERS');
    if (!sheet || sheet.getLastRow() < 2) {
      return { ok: false, error: 'Subscription not found.' };
    }
    var range = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8);
    var values = range.getValues();
    for (var i = 0; i < values.length; i++) {
      if (String(values[i][6]).trim() === token.trim()) {
        var rowIndex = i + 2;
        sheet.getRange(rowIndex, 6).setValue('UNSUBSCRIBED');
        sheet.getRange(rowIndex, 8).setValue(new Date().toISOString());
        logSystemEvent('NEWSLETTER_UNSUBSCRIBED', String(values[i][0]), 'SUCCESS', 'User unsubscribed.');
        return { ok: true, message: 'You have been unsubscribed from engineering updates.' };
      }
    }
    return { ok: false, error: 'Subscription token not found.' };
  } finally {
    lock.releaseLock();
  }
}
