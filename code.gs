/**
 * ============================================================================
 * YUGAL PORTFOLIO — COMPLETE GOOGLE APPS SCRIPT BACKEND (code.gs)
 * ============================================================================
 *
 * ZERO-SERVER BACKEND FOR GITHUB PAGES + GOOGLE SHEETS + GMAIL AUTO-REPLIES
 *
 * ONE-TIME SETUP (2 MINUTES):
 * 1. Open https://script.google.com -> Click "New project".
 * 2. Delete the starter code, paste this ENTIRE file into Code.gs, and Save.
 * 3. Select `setup` in the toolbar dropdown and click "Run" (authorize Google Sheets & Mail).
 *    -> Automatically creates your Google Spreadsheet ("Yugal Portfolio — Backend Database")
 *       with INQUIRIES, ADMIN_CONFIG, and SYSTEM_LOGS sheets and logs the Sheet URL.
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *    -> Execute as: Me
 *    -> Who has access: Anyone
 *    -> Click Deploy and copy the generated `https://script.google.com/macros/s/.../exec` URL.
 * 5. Paste that URL into `src/config/backendConfig.ts` (`APPS_SCRIPT_DEPLOYED_URL`)
 *    or set `VITE_APPS_SCRIPT_URL` before running `npm run build` for GitHub Pages.
 * 6. Open your portfolio -> Footer -> Admin -> Claim your Admin Password on first run!
 *
 * SECURITY SAFEGUARDS INCLUDED:
 * - Zero hardcoded passwords or credentials (salted SHA-256 hash stored in ScriptProperties).
 * - Short-lived server-verified session tokens (CacheService, 6-hour TTL) on all admin actions.
 * - Brute-force login rate limiting (5 attempts / 15 min) & public submission throttling.
 * - Honeypot spam blocking & requestId idempotency deduplication.
 * - Google Sheets formula injection protection on every written cell.
 * - Full HTML escaping & header CRLF stripping on all automated and admin reply emails.
 * ============================================================================
 */

var DEFAULT_CONFIG = {
  OWNER_NAME: 'Yugal',
  OWNER_EMAIL: 'yugalna28@gmail.com',
  LINKEDIN_URL: 'https://linkedin.com/in/yugalofficial',
  GITHUB_URL: 'https://github.com/YugalOfficial',
  BOOKING_URL:
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Discovery+Call+with+Yugal+%28AI+Engineering+%2F+Product+Build%29&add=yugalna28%40gmail.com',
  PORTFOLIO_URL: 'https://yugalofficial.github.io',
};

var ALLOWED_INQUIRY_TYPES = [
  'Start a Project',
  'AI / Automation Consultation',
  'Startup Collaboration',
  'Freelance Development',
  'Full-Time Opportunities',
  'Internship Opportunities',
  'Remote Work',
];

var ALLOWED_STATUSES = [
  'NEW',
  'REVIEWING',
  'CONTACTED',
  'IN_DISCUSSION',
  'ACCEPTED',
  'DECLINED',
  'COMPLETED',
  'ARCHIVED',
];

var INQUIRY_HEADERS = [
  'ID',
  'RequestID',
  'Timestamp',
  'Kind',
  'InquiryType',
  'Name',
  'Email',
  'Company',
  'RoleOrBudget',
  'Timeline',
  'Message',
  'Status',
  'AdminNotes',
  'AutoReplySent',
  'UpdatedAt',
];

var SESSION_TTL_SECONDS = 21600; // 6 hours

/* ============================================================================
 * 1. ONE-CLICK AUTOMATIC SETUP FUNCTION
 * ============================================================================ */

/**
 * Run this function ONCE from the Google Apps Script editor.
 * Automatically creates the Google Spreadsheet, styles all 3 tabs, saves the
 * Spreadsheet ID in ScriptProperties, and prints the Sheet URL in the Execution Log.
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var ss = getOrCreateSpreadsheet_(props);

  ensureSheet_(ss, 'INQUIRIES', INQUIRY_HEADERS, [
    150, 180, 175, 110, 210, 170, 220, 170, 150, 130, 380, 125, 260, 120, 175,
  ]);

  var configSheet = ensureSheet_(ss, 'ADMIN_CONFIG', ['Key', 'Value'], [220, 460]);
  seedConfigIfEmpty_(configSheet);

  ensureSheet_(ss, 'SYSTEM_LOGS', ['Timestamp', 'Event', 'ReferenceID', 'Status', 'Detail'], [
    185, 190, 160, 110, 420,
  ]);

  // Remove default empty "Sheet1" if still present and unused
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }

  logEvent_(ss, 'SETUP_COMPLETE', ss.getId(), 'OK', 'Database initialized cleanly.');

  Logger.log('==============================================================');
  Logger.log('YUGAL PORTFOLIO BACKEND SETUP COMPLETE!');
  Logger.log('Google Sheet URL: ' + ss.getUrl());
  Logger.log('Spreadsheet ID saved automatically in ScriptProperties.');
  Logger.log('Next Step: Deploy -> New deployment -> Web app -> Execute as: Me -> Access: Anyone');
  Logger.log('==============================================================');

  return {
    ok: true,
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
  };
}

/**
 * Adds a quick Admin Menu when viewing the auto-created Google Sheet.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Yugal Portfolio Backend')
      .addItem('Run / Verify Setup', 'setup')
      .addItem('View Inquiry Count', 'showQuickStats_')
      .addToUi();
  } catch (err) {
    // Safe when run standalone
  }
}

function showQuickStats_() {
  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  var total = sheet ? Math.max(0, sheet.getLastRow() - 1) : 0;
  SpreadsheetApp.getUi().alert('Total recorded inquiries: ' + total);
}

/* ============================================================================
 * 2. PUBLIC HTTP ENTRYPOINTS (CORS-SAFE FOR GITHUB PAGES)
 * ============================================================================ */

function doGet() {
  return jsonOut_({
    ok: true,
    service: 'Yugal Portfolio Apps Script Backend',
    version: '2.0',
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  try {
    var raw = '';
    if (e && e.postData && e.postData.contents) {
      raw = e.postData.contents;
    } else if (e && e.parameter && e.parameter.payload) {
      raw = e.parameter.payload;
    }

    if (!raw || raw.length > 30000) {
      return jsonOut_({ ok: false, error: 'Invalid or oversized request payload.' });
    }

    var body = JSON.parse(raw);
    var action = String(body.action || '').trim().toLowerCase();

    switch (action) {
      case 'health':
        return jsonOut_({
          ok: true,
          service: 'Yugal Portfolio Apps Script Backend',
          timestamp: new Date().toISOString(),
        });

      case 'submit_inquiry':
        return jsonOut_(handleSubmitInquiry_(body));

      case 'admin_status':
        return jsonOut_(handleAdminStatus_());

      case 'admin_setup':
        return jsonOut_(handleAdminSetup_(body));

      case 'admin_login':
        return jsonOut_(handleAdminLogin_(body));

      case 'admin_logout':
        return jsonOut_(handleAdminLogout_(body));

      case 'admin_list_inquiries':
        return jsonOut_(handleAdminListInquiries_(body));

      case 'admin_update_inquiry':
        return jsonOut_(handleAdminUpdateInquiry_(body));

      case 'admin_send_reply':
        return jsonOut_(handleAdminSendReply_(body));

      case 'admin_delete_inquiry':
        return jsonOut_(handleAdminDeleteInquiry_(body));

      default:
        return jsonOut_({ ok: false, error: 'Unsupported action.' });
    }
  } catch (err) {
    try {
      var ss = getDatabaseSpreadsheet_();
      logEvent_(ss, 'DOPOST_ERROR', '', 'ERROR', String(err && err.message ? err.message : err));
    } catch (_) {}
    return jsonOut_({
      ok: false,
      error: 'Unable to process request right now. Please try again.',
    });
  }
}

/* ============================================================================
 * 3. PUBLIC INQUIRY SUBMISSION + CUSTOM HR & USER AUTO-REPLIES
 * ============================================================================ */

function handleSubmitInquiry_(body) {
  // 1. Honeypot spam check
  if (body.website && String(body.website).trim().length > 0) {
    return { ok: false, error: 'Submission rejected by spam protection.' };
  }

  var name = cleanText_(body.name, 100);
  var email = cleanText_(body.email, 160).toLowerCase();
  var company = cleanText_(body.company, 120);
  var inquiryType = cleanText_(body.inquiryType, 80);
  var roleOrBudget = cleanText_(body.roleOrBudget || body.budget || body.jobTitle || '', 120);
  var timeline = cleanText_(body.timeline || '', 80);
  var description = cleanText_(body.description, 2500);
  var requestId = cleanText_(body.requestId || '', 80);

  if (name.length < 2) {
    return { ok: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (ALLOWED_INQUIRY_TYPES.indexOf(inquiryType) === -1) {
    return { ok: false, error: 'Please select a valid enquiry type.' };
  }
  if (description.length < 20) {
    return { ok: false, error: 'Please share a bit more detail (at least 20 characters).' };
  }

  // 2. Per-email rate limiting (max 3 submissions per 15 minutes)
  var cache = CacheService.getScriptCache();
  var rateKey = 'submit_rate_' + hashSha256_(email);
  var currentCount = Number(cache.get(rateKey) || '0');
  if (currentCount >= 3) {
    return {
      ok: false,
      error: 'Too many submissions in a short window. Please wait a few minutes or email directly.',
    };
  }

  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  if (!sheet) {
    setup();
    sheet = ss.getSheetByName('INQUIRIES');
  }

  // 3. Idempotency check by requestId
  if (requestId) {
    var existing = findRowByColumn_(sheet, 2, requestId);
    if (existing) {
      return {
        ok: true,
        id: String(existing.values[0]),
        kind: String(existing.values[3]),
        createdAt: String(existing.values[2]),
        duplicate: true,
        syncStatus: 'synced_to_sheets',
        message: 'Your inquiry was already received and logged.',
      };
    }
  }

  var kind = inferKind_(inquiryType);
  var nowIso = new Date().toISOString();
  var id = buildRecordId_(kind);

  var config = readConfigMap_(ss);
  var autoReplySent = false;

  // 4. Send professional custom auto-reply to User / HR + instant alert to Yugal
  try {
    sendCustomAutoReply_(config, {
      id: id,
      kind: kind,
      inquiryType: inquiryType,
      name: name,
      email: email,
      company: company,
      description: description,
    });
    autoReplySent = true;
  } catch (mailErr) {
    logEvent_(ss, 'AUTO_REPLY_FAILED', id, 'WARN', String(mailErr.message || mailErr));
  }

  try {
    sendOwnerAlertEmail_(config, ss.getUrl(), {
      id: id,
      kind: kind,
      inquiryType: inquiryType,
      name: name,
      email: email,
      company: company,
      roleOrBudget: roleOrBudget,
      timeline: timeline,
      description: description,
    });
  } catch (ownerMailErr) {
    logEvent_(ss, 'OWNER_ALERT_FAILED', id, 'WARN', String(ownerMailErr.message || ownerMailErr));
  }

  // 5. Append sanitized row to Google Sheet (protected against formula injection)
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet.appendRow([
      sanitizeCell_(id, 60),
      sanitizeCell_(requestId, 80),
      nowIso,
      sanitizeCell_(kind, 30),
      sanitizeCell_(inquiryType, 80),
      sanitizeCell_(name, 100),
      sanitizeCell_(email, 160),
      sanitizeCell_(company, 120),
      sanitizeCell_(roleOrBudget, 120),
      sanitizeCell_(timeline, 80),
      sanitizeCell_(description, 2500),
      'NEW',
      '',
      autoReplySent ? 'YES' : 'NO',
      nowIso,
    ]);
  } finally {
    lock.releaseLock();
  }

  cache.put(rateKey, String(currentCount + 1), 900);
  logEvent_(ss, 'INQUIRY_CREATED', id, 'OK', kind + ' · ' + inquiryType + ' · reply=' + autoReplySent);

  return {
    ok: true,
    id: id,
    kind: kind,
    createdAt: nowIso,
    syncStatus: 'synced_to_sheets',
    autoReplySent: autoReplySent,
    message: autoReplySent
      ? 'Received and saved to Google Sheets. A confirmation email from Yugal has been sent to your inbox.'
      : 'Received and saved securely. Yugal will follow up shortly.',
  };
}

/* ============================================================================
 * 4. PROTECTED ADMIN AUTHENTICATION & INBOX MANAGEMENT
 * ============================================================================ */

function handleAdminStatus_() {
  var props = PropertiesService.getScriptProperties();
  var hasEnvPass = Boolean(props.getProperty('ADMIN_PASSCODE'));
  var hasHash = Boolean(props.getProperty('ADMIN_PASSCODE_HASH'));
  return {
    ok: true,
    needsBootstrap: !hasEnvPass && !hasHash,
    backend: 'google_apps_script',
  };
}

function handleAdminSetup_(body) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ADMIN_PASSCODE') || props.getProperty('ADMIN_PASSCODE_HASH')) {
    return { ok: false, error: 'Admin password is already configured. Please sign in.' };
  }

  var passcode = String(body.passcode || '');
  if (passcode.length < 8 || passcode.length > 128) {
    return { ok: false, error: 'Choose a strong password between 8 and 128 characters.' };
  }

  var salt = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var hash = hashSha256_(salt + ':' + passcode);

  props.setProperty('ADMIN_PASSCODE_SALT', salt);
  props.setProperty('ADMIN_PASSCODE_HASH', hash);

  var token = issueAdminSessionToken_();
  var ss = getDatabaseSpreadsheet_();
  logEvent_(ss, 'ADMIN_SETUP', '', 'OK', 'Initial admin password hash saved.');

  return { ok: true, token: token };
}

function handleAdminLogin_(body) {
  var cache = CacheService.getScriptCache();
  var failKey = 'admin_login_failures';
  var failures = Number(cache.get(failKey) || '0');
  if (failures >= 5) {
    return {
      ok: false,
      error: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
    };
  }

  var passcode = String(body.passcode || '');
  var props = PropertiesService.getScriptProperties();
  var overridePass = props.getProperty('ADMIN_PASSCODE');
  var storedSalt = props.getProperty('ADMIN_PASSCODE_SALT');
  var storedHash = props.getProperty('ADMIN_PASSCODE_HASH');

  var valid = false;
  if (overridePass) {
    valid = timingSafeEqual_(hashSha256_(passcode), hashSha256_(overridePass));
  } else if (storedSalt && storedHash) {
    valid = timingSafeEqual_(hashSha256_(storedSalt + ':' + passcode), storedHash);
  } else {
    return { ok: false, error: 'Admin password is not configured yet. Refresh to claim setup.' };
  }

  if (!valid) {
    cache.put(failKey, String(failures + 1), 900);
    return { ok: false, error: 'Invalid admin password.' };
  }

  cache.remove(failKey);
  var token = issueAdminSessionToken_();
  var ss = getDatabaseSpreadsheet_();
  logEvent_(ss, 'ADMIN_LOGIN', '', 'OK', 'Admin session issued.');

  return { ok: true, token: token };
}

function handleAdminLogout_(body) {
  var token = String(body.token || '').trim();
  if (token) {
    CacheService.getScriptCache().remove('admin_sess_' + hashSha256_(token));
  }
  return { ok: true };
}

function handleAdminListInquiries_(body) {
  if (!verifyAdminToken_(body.token)) {
    return { ok: false, unauthorized: true, error: 'Session expired. Please sign in again.' };
  }

  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      ok: true,
      spreadsheetUrl: ss.getUrl(),
      inquiries: [],
    };
  }

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, INQUIRY_HEADERS.length).getValues();
  var inquiries = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    if (!r[0]) continue;
    inquiries.push({
      id: String(r[0]),
      requestId: String(r[1] || ''),
      createdAt: String(r[2] || ''),
      kind: String(r[3] || 'contact'),
      inquiryType: String(r[4] || 'Start a Project'),
      name: unprefixCell_(r[5]),
      email: unprefixCell_(r[6]),
      company: unprefixCell_(r[7]),
      budget: unprefixCell_(r[8]),
      timeline: unprefixCell_(r[9]),
      description: unprefixCell_(r[10]),
      status: String(r[11] || 'NEW'),
      adminNotes: unprefixCell_(r[12]),
      autoReplySent: String(r[13] || '') === 'YES',
      updatedAt: String(r[14] || r[2] || ''),
      syncStatus: 'synced_to_sheets',
    });
  }

  return {
    ok: true,
    spreadsheetUrl: ss.getUrl(),
    inquiries: inquiries,
  };
}

function handleAdminUpdateInquiry_(body) {
  if (!verifyAdminToken_(body.token)) {
    return { ok: false, unauthorized: true, error: 'Session expired. Please sign in again.' };
  }

  var id = cleanText_(body.id, 60);
  if (!id) {
    return { ok: false, error: 'Missing inquiry ID.' };
  }

  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  var found = findRowByColumn_(sheet, 1, id);
  if (!found) {
    return { ok: false, error: 'Inquiry not found.' };
  }

  var nowIso = new Date().toISOString();
  if (typeof body.status === 'string') {
    var nextStatus = body.status.trim().toUpperCase();
    if (ALLOWED_STATUSES.indexOf(nextStatus) === -1) {
      return { ok: false, error: 'Invalid status value.' };
    }
    sheet.getRange(found.rowIndex, 12).setValue(nextStatus);
  }

  if (typeof body.adminNotes === 'string') {
    sheet.getRange(found.rowIndex, 13).setValue(sanitizeCell_(body.adminNotes, 1000));
  }

  sheet.getRange(found.rowIndex, 15).setValue(nowIso);
  logEvent_(ss, 'INQUIRY_UPDATED', id, 'OK', 'Updated from Admin Panel.');

  return { ok: true, id: id, updatedAt: nowIso };
}

function handleAdminSendReply_(body) {
  if (!verifyAdminToken_(body.token)) {
    return { ok: false, unauthorized: true, error: 'Session expired. Please sign in again.' };
  }

  var id = cleanText_(body.id, 60);
  var replySubject = sanitizeHeader_(cleanText_(body.subject, 160));
  var replyMessage = cleanText_(body.message, 4000);

  if (!id || !replySubject || replyMessage.length < 5) {
    return { ok: false, error: 'Subject and reply message are required.' };
  }

  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  var found = findRowByColumn_(sheet, 1, id);
  if (!found) {
    return { ok: false, error: 'Inquiry not found.' };
  }

  var recipientName = unprefixCell_(found.values[5]);
  var recipientEmail = unprefixCell_(found.values[6]);
  var config = readConfigMap_(ss);

  var htmlBody = buildBrandedEmailShell_({
    eyebrow: 'DIRECT REPLY · REF ' + id,
    heading: 'Hi ' + escapeHtml_(recipientName) + ',',
    bodyHtml:
      '<p style="margin:0 0 18px;font-size:15px;line-height:1.75;color:#E8E3DC;white-space:pre-line;">' +
      escapeHtml_(replyMessage) +
      '</p>',
    config: config,
  });

  MailApp.sendEmail({
    to: sanitizeHeader_(recipientEmail),
    subject: replySubject,
    replyTo: sanitizeHeader_(config.OWNER_EMAIL),
    name: config.OWNER_NAME + ' — AI Software Engineer',
    body: 'Hi ' + recipientName + ',\n\n' + replyMessage + '\n\nBest regards,\n' + config.OWNER_NAME + '\n' + config.OWNER_EMAIL,
    htmlBody: htmlBody,
  });

  var nowIso = new Date().toISOString();
  var prevNotes = unprefixCell_(found.values[12]);
  var appendedNote =
    (prevNotes ? prevNotes + ' | ' : '') + 'Replied ' + nowIso.slice(0, 10) + ': ' + replySubject;

  sheet.getRange(found.rowIndex, 12).setValue('CONTACTED');
  sheet.getRange(found.rowIndex, 13).setValue(sanitizeCell_(appendedNote, 1000));
  sheet.getRange(found.rowIndex, 15).setValue(nowIso);

  logEvent_(ss, 'ADMIN_CUSTOM_REPLY_SENT', id, 'OK', 'Sent to ' + recipientEmail);
  return { ok: true, id: id, sentTo: recipientEmail, updatedAt: nowIso };
}

function handleAdminDeleteInquiry_(body) {
  if (!verifyAdminToken_(body.token)) {
    return { ok: false, unauthorized: true, error: 'Session expired. Please sign in again.' };
  }

  var id = cleanText_(body.id, 60);
  var ss = getDatabaseSpreadsheet_();
  var sheet = ss.getSheetByName('INQUIRIES');
  var found = findRowByColumn_(sheet, 1, id);
  if (!found) {
    return { ok: false, error: 'Inquiry not found.' };
  }

  sheet.deleteRow(found.rowIndex);
  logEvent_(ss, 'INQUIRY_DELETED', id, 'OK', 'Deleted from Admin Panel.');
  return { ok: true, id: id };
}

/* ============================================================================
 * 5. TAILORED PROFESSIONAL EMAIL TEMPLATES (HR / RECRUITERS vs FOUNDERS / USERS)
 * ============================================================================ */

function sendCustomAutoReply_(config, data) {
  var isHiring = data.kind === 'hiring';
  var subject = sanitizeHeader_(
    isHiring
      ? 'Thank you for reaching out — Yugal | AI Software Engineer (Ref: ' + data.id + ')'
      : 'Received your brief — Yugal | AI Engineer & Product Builder (Ref: ' + data.id + ')'
  );

  var bodyHtml = '';
  var plainText = '';

  if (isHiring) {
    bodyHtml =
      '<p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:#E8E3DC;">Thank you for reaching out regarding <strong>' +
      escapeHtml_(data.inquiryType) +
      '</strong>' +
      (data.company ? ' at <strong>' + escapeHtml_(data.company) + '</strong>' : '') +
      '. I have received your message and will respond personally within 24 hours.</p>' +
      '<div style="margin:20px 0;padding:18px 20px;background:#171717;border-left:3px solid #F75F46;border-radius:6px;">' +
      '<p style="margin:0 0 8px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#F75F46;font-weight:600;">Quick Candidate Snapshot</p>' +
      '<p style="margin:0;font-size:14px;line-height:1.7;color:#D6D0C8;">' +
      '• <strong>Education:</strong> B.Sc. Computer Science, University of Delhi (CGPA 7.284/10)<br/>' +
      '• <strong>Core Stack:</strong> Python, RAG, LangChain, FAISS, Google Gemini, FastAPI, React, TypeScript, Firebase<br/>' +
      '• <strong>Highlights:</strong> Smart India Hackathon Grand Finalist · MediChat Citation-Grounded RAG · 200+ hrs C-DAC Cybersecurity Labs<br/>' +
      '• <strong>Availability:</strong> Open to remote global roles (UK/EU &amp; US East live overlap) and Delhi NCR opportunities' +
      '</p></div>' +
      '<p style="margin:0;font-size:14px;line-height:1.7;color:#B5AFA7;">You can reply directly to this email with a role link or interview slots, or book a quick intro call below.</p>';

    plainText =
      'Hi ' +
      data.name +
      ',\n\nThank you for reaching out regarding ' +
      data.inquiryType +
      (data.company ? ' at ' + data.company : '') +
      '. I have received your message (Ref: ' +
      data.id +
      ') and will reply personally within 24 hours.\n\nQuick Snapshot:\n- B.Sc. Computer Science, University of Delhi (CGPA 7.284/10)\n- Python, RAG, LangChain, FAISS, Google Gemini, FastAPI, React, TypeScript, Firebase\n- Smart India Hackathon Grand Finalist | C-DAC Cybersecurity Intern (200+ hrs)\n\nLinkedIn: ' +
      config.LINKEDIN_URL +
      '\nGitHub: ' +
      config.GITHUB_URL +
      '\nSchedule a Call: ' +
      config.BOOKING_URL +
      '\n\nBest regards,\nYugal\n' +
      config.OWNER_EMAIL;
  } else {
    bodyHtml =
      '<p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:#E8E3DC;">Thank you for sharing your brief on <strong>' +
      escapeHtml_(data.inquiryType) +
      '</strong>' +
      (data.company ? ' for <strong>' + escapeHtml_(data.company) + '</strong>' : '') +
      '. I have logged your details and will review your architecture and goals within 24 hours.</p>' +
      '<div style="margin:20px 0;padding:18px 20px;background:#171717;border-left:3px solid #F75F46;border-radius:6px;">' +
      '<p style="margin:0 0 8px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#F75F46;font-weight:600;">What Happens Next</p>' +
      '<p style="margin:0;font-size:14px;line-height:1.7;color:#D6D0C8;">' +
      '1. I review your workflow bottleneck, product scope, and technical constraints.<br/>' +
      '2. You receive a clear, honest response outlining the leanest architecture and timeline.<br/>' +
      '3. If helpful, we hop on a 20-minute discovery call to finalize deliverables.' +
      '</p></div>' +
      '<p style="margin:0;font-size:14px;line-height:1.7;color:#B5AFA7;">Feel free to reply directly to this email with any docs, links, or mockups.</p>';

    plainText =
      'Hi ' +
      data.name +
      ',\n\nThank you for sending your brief (' +
      data.inquiryType +
      ', Ref: ' +
      data.id +
      '). I will review your details and reply personally within 24 hours with clear next steps.\n\nSchedule a Call: ' +
      config.BOOKING_URL +
      '\nGitHub: ' +
      config.GITHUB_URL +
      '\nLinkedIn: ' +
      config.LINKEDIN_URL +
      '\n\nBest regards,\nYugal\n' +
      config.OWNER_EMAIL;
  }

  var htmlBody = buildBrandedEmailShell_({
    eyebrow: (isHiring ? 'HIRING & TALENT ENQUIRY' : 'PROJECT & AI BUILD BRIEF') + ' · REF ' + data.id,
    heading: 'Hi ' + escapeHtml_(data.name) + ',',
    bodyHtml: bodyHtml,
    config: config,
  });

  MailApp.sendEmail({
    to: sanitizeHeader_(data.email),
    subject: subject,
    replyTo: sanitizeHeader_(config.OWNER_EMAIL),
    name: config.OWNER_NAME + ' — AI Software Engineer',
    body: plainText,
    htmlBody: htmlBody,
  });
}

function sendOwnerAlertEmail_(config, sheetUrl, data) {
  var subject = sanitizeHeader_(
    '[Portfolio ' + data.kind.toUpperCase() + '] ' + data.name + ' — ' + data.inquiryType + ' (' + data.id + ')'
  );

  var htmlBody = buildBrandedEmailShell_({
    eyebrow: 'NEW PORTFOLIO SUBMISSION · ' + data.kind.toUpperCase(),
    heading: escapeHtml_(data.name) + (data.company ? ' · ' + escapeHtml_(data.company) : ''),
    bodyHtml:
      '<p style="margin:0 0 12px;font-size:14px;color:#B5AFA7;">' +
      '<strong>Ref:</strong> ' + escapeHtml_(data.id) + '<br/>' +
      '<strong>Type:</strong> ' + escapeHtml_(data.inquiryType) + '<br/>' +
      '<strong>Email:</strong> ' + escapeHtml_(data.email) +
      (data.roleOrBudget ? '<br/><strong>Role / Budget:</strong> ' + escapeHtml_(data.roleOrBudget) : '') +
      (data.timeline ? '<br/><strong>Timeline:</strong> ' + escapeHtml_(data.timeline) : '') +
      '</p>' +
      '<div style="margin:16px 0;padding:16px;background:#171717;border:1px solid #292929;border-radius:6px;font-size:14px;line-height:1.7;color:#F2EFEA;white-space:pre-line;">' +
      escapeHtml_(data.description) +
      '</div>' +
      '<p style="margin:12px 0 0;font-size:13px;color:#B5AFA7;">Hit <strong>Reply</strong> directly in Gmail to respond to ' +
      escapeHtml_(data.name) +
      ', or open <a href="' +
      escapeHtml_(sheetUrl) +
      '" style="color:#F75F46;">Google Sheets Database</a>.</p>',
    config: config,
  });

  MailApp.sendEmail({
    to: sanitizeHeader_(config.OWNER_EMAIL),
    subject: subject,
    replyTo: sanitizeHeader_(data.email),
    name: 'Yugal Portfolio Backend',
    body:
      'New ' +
      data.kind.toUpperCase() +
      ' submission (' +
      data.id +
      ')\nName: ' +
      data.name +
      '\nEmail: ' +
      data.email +
      '\nCompany: ' +
      data.company +
      '\nType: ' +
      data.inquiryType +
      '\n\nMessage:\n' +
      data.description +
      '\n\nSheet: ' +
      sheetUrl,
    htmlBody: htmlBody,
  });
}

function buildBrandedEmailShell_(opts) {
  var cfg = opts.config;
  return (
    '<!doctype html><html><body style="margin:0;padding:24px;background:#0A0A0A;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Inter,Arial,sans-serif;color:#F2EFEA;">' +
    '<div style="max-width:600px;margin:0 auto;background:#0F0F0F;border:1px solid #262626;border-radius:12px;overflow:hidden;">' +
    '<div style="padding:28px 32px;border-bottom:1px solid #262626;">' +
    '<p style="margin:0;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#F75F46;font-weight:600;">' +
    escapeHtml_(opts.eyebrow) +
    '</p>' +
    '<h1 style="margin:10px 0 0;font-size:24px;font-weight:700;color:#F2EFEA;letter-spacing:-0.02em;">' +
    opts.heading +
    '</h1></div>' +
    '<div style="padding:28px 32px;">' +
    opts.bodyHtml +
    '<div style="margin-top:26px;padding-top:20px;border-top:1px solid #262626;">' +
    '<a href="' +
    escapeHtml_(cfg.BOOKING_URL) +
    '" style="display:inline-block;background:#F75F46;color:#0F0F0F;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;padding:12px 22px;border-radius:999px;">Schedule a Call</a>' +
    '<span style="display:inline-block;margin-left:16px;font-size:12px;color:#99948E;">' +
    '<a href="' + escapeHtml_(cfg.LINKEDIN_URL) + '" style="color:#F2EFEA;text-decoration:underline;">LinkedIn</a> &nbsp;·&nbsp; ' +
    '<a href="' + escapeHtml_(cfg.GITHUB_URL) + '" style="color:#F2EFEA;text-decoration:underline;">GitHub</a>' +
    '</span></div></div>' +
    '<div style="padding:16px 32px;background:#0B0B0B;border-top:1px solid #262626;font-size:12px;color:#8D8882;">' +
    'Yugal · AI Software Engineer &amp; Product Builder · New Delhi, India (Remote Worldwide)' +
    '</div></div></body></html>'
  );
}

/* ============================================================================
 * 6. DATABASE, CRYPTO & SANITIZATION HELPERS
 * ============================================================================ */

function getOrCreateSpreadsheet_(props) {
  var existingId = props.getProperty('SPREADSHEET_ID');
  if (existingId) {
    try {
      return SpreadsheetApp.openById(existingId);
    } catch (e) {
      // Fall through to create fresh sheet if deleted
    }
  }
  var ss = SpreadsheetApp.create('Yugal Portfolio — Backend Database');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function getDatabaseSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  if (!id) {
    return getOrCreateSpreadsheet_(props);
  }
  return SpreadsheetApp.openById(id);
}

function ensureSheet_(ss, name, headers, widths) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setBackground('#141414')
      .setFontColor('#F2EFEA')
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
    if (widths && widths.length === headers.length) {
      for (var i = 0; i < widths.length; i++) {
        sheet.setColumnWidth(i + 1, widths[i]);
      }
    }
  }
  return sheet;
}

function seedConfigIfEmpty_(configSheet) {
  if (configSheet.getLastRow() > 1) return;
  var rows = Object.keys(DEFAULT_CONFIG).map(function (k) {
    return [k, DEFAULT_CONFIG[k]];
  });
  configSheet.getRange(2, 1, rows.length, 2).setValues(rows);
}

function readConfigMap_(ss) {
  var out = {};
  for (var k in DEFAULT_CONFIG) {
    out[k] = DEFAULT_CONFIG[k];
  }
  var sheet = ss.getSheetByName('ADMIN_CONFIG');
  if (!sheet || sheet.getLastRow() <= 1) return out;
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  for (var i = 0; i < vals.length; i++) {
    var key = String(vals[i][0] || '').trim();
    var val = String(vals[i][1] || '').trim();
    if (key && val) out[key] = val;
  }
  return out;
}

function findRowByColumn_(sheet, colIndex, matchValue) {
  if (!sheet || sheet.getLastRow() <= 1) return null;
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][colIndex - 1]) === String(matchValue)) {
      return { rowIndex: i + 2, values: values[i] };
    }
  }
  return null;
}

function logEvent_(ss, eventName, refId, status, detail) {
  try {
    var sheet = ss.getSheetByName('SYSTEM_LOGS');
    if (!sheet) return;
    sheet.appendRow([
      new Date().toISOString(),
      sanitizeCell_(eventName, 80),
      sanitizeCell_(refId, 80),
      sanitizeCell_(status, 30),
      sanitizeCell_(detail, 400),
    ]);
  } catch (_) {}
}

function issueAdminSessionToken_() {
  var token =
    Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put(
    'admin_sess_' + hashSha256_(token),
    new Date().toISOString(),
    SESSION_TTL_SECONDS
  );
  return token;
}

function verifyAdminToken_(rawToken) {
  var token = String(rawToken || '').trim();
  if (!token || token.length < 32) return false;
  var val = CacheService.getScriptCache().get('admin_sess_' + hashSha256_(token));
  return Boolean(val);
}

function hashSha256_(input) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(input),
    Utilities.Charset.UTF_8
  );
  return digest
    .map(function (b) {
      var v = b < 0 ? b + 256 : b;
      return ('0' + v.toString(16)).slice(-2);
    })
    .join('');
}

function timingSafeEqual_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function inferKind_(inquiryType) {
  if (
    inquiryType === 'Full-Time Opportunities' ||
    inquiryType === 'Internship Opportunities' ||
    inquiryType === 'Remote Work'
  ) {
    return 'hiring';
  }
  if (inquiryType === 'Startup Collaboration') return 'collaboration';
  return 'project';
}

function buildRecordId_(kind) {
  var prefix = kind === 'hiring' ? 'HR' : kind === 'collaboration' ? 'COL' : 'PRJ';
  var stamp = Utilities.formatDate(new Date(), 'UTC', 'yyMMdd');
  var rand = Utilities.getUuid().slice(0, 6).toUpperCase();
  return prefix + '-' + stamp + '-' + rand;
}

function cleanText_(val, maxLen) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\u0000/g, '').trim().slice(0, maxLen);
}

function sanitizeCell_(val, maxLen) {
  var str = cleanText_(val, maxLen || 2000);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function unprefixCell_(val) {
  var str = String(val === null || val === undefined ? '' : val);
  if (str.length > 1 && str.charAt(0) === "'" && /^[=+\-@\t\r]/.test(str.charAt(1))) {
    return str.slice(1);
  }
  return str;
}

function sanitizeHeader_(val) {
  return String(val || '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml_(val) {
  return String(val === null || val === undefined ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
