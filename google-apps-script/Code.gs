/**
 * YUGAL / ATELIER — Main Google Apps Script Entrypoint & Owner Admin Workflows
 *
 * SECURITY BOUNDARY:
 * - doGet() and doPost() ONLY expose non-sensitive health checks, unsubscribe links,
 *   and strictly validated public submission endpoints.
 * - getAdminInquirySummary(), updateInquiryStatus(), initializePortfolioDatabase(),
 *   and createDailyMaintenanceTrigger() are NEVER exposed through public HTTP requests.
 *   Execute them strictly as the authenticated spreadsheet owner inside Apps Script / Sheets Menu.
 */

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Adds a clean Administrator Menu inside the Google Spreadsheet UI.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Yugal Portfolio Admin')
      .addItem('Initialize / Verify All 9 Sheets', 'initializePortfolioDatabase')
      .addItem('Show System Health Summary', 'showSystemHealthAlert')
      .addItem('Install Daily Maintenance Trigger', 'createDailyMaintenanceTrigger')
      .addToUi();
  } catch (e) {
    // Runs safely even when executed as standalone script without Spreadsheet UI
  }
}

/**
 * Public HTTP GET:
 * - Default: non-sensitive health check (never exposes spreadsheet IDs or records)
 * - ?action=unsubscribe&token=... : one-click newsletter unsubscribe
 */
function doGet(e) {
  var params = (e && e.parameter) || {};
  if (params.action === 'unsubscribe' && params.token) {
    var result = unsubscribeNewsletter(params.token);
    var html =
      '<!doctype html><html><body style="font-family:sans-serif;background:#090A0D;color:#F3F2F0;padding:48px;text-align:center;">' +
      '<h2>' +
      escapeHtml(result.ok ? 'Unsubscribed' : 'Unable to Unsubscribe') +
      '</h2><p style="color:#9296A3;">' +
      escapeHtml(result.message || result.error) +
      '</p></body></html>';
    return HtmlService.createHtmlOutput(html).setTitle('Yugal — Subscription Preferences');
  }

  return jsonResponse({
    ok: true,
    service: 'Yugal Portfolio Apps Script Backend',
    timestamp: new Date().toISOString()
  });
}

/**
 * Public HTTP POST:
 * Accepts JSON (or form-encoded `payload`) strictly for approved public actions.
 */
function doPost(e) {
  try {
    var rawBody = '';
    if (e && e.postData && e.postData.contents) {
      rawBody = e.postData.contents;
    } else if (e && e.parameter && e.parameter.payload) {
      rawBody = e.parameter.payload;
    }

    if (!rawBody) {
      return jsonResponse({ ok: false, error: 'Empty request payload.' });
    }

    var body = JSON.parse(rawBody);
    var action = String(body.action || body.kind || '').trim().toLowerCase();

    switch (action) {
      case 'contact':
        return jsonResponse(submitContactInquiry(body));
      case 'project':
        return jsonResponse(submitProjectInquiry(body));
      case 'hiring':
        return jsonResponse(submitHiringInquiry(body));
      case 'collaboration':
        return jsonResponse(submitCollaborationInquiry(body));
      case 'meeting':
        return jsonResponse(submitMeetingRequest(body));
      case 'newsletter_subscribe':
        return jsonResponse(subscribeNewsletter(body));
      case 'newsletter_unsubscribe':
        return jsonResponse(unsubscribeNewsletter(body.token));
      default:
        return jsonResponse({
          ok: false,
          error: 'Unsupported public action.'
        });
    }
  } catch (err) {
    logSystemEvent('DOPOST_ERROR', '', 'FAILED', err.message);
    return jsonResponse({
      ok: false,
      error: 'Backend request failed: ' + err.message
    });
  }
}

/* ============================================================================
 * OWNER-ONLY ADMINISTRATIVE FUNCTIONS (Never exposed via doGet / doPost)
 * ============================================================================ */

function getAdminInquirySummary() {
  var ss = getDatabaseSpreadsheet();
  var trackedSheets = [
    'CONTACT_INQUIRIES',
    'PROJECT_INQUIRIES',
    'HIRING_INQUIRIES',
    'COLLABORATIONS',
    'MEETING_REQUESTS',
    'NEWSLETTER_SUBSCRIBERS'
  ];

  var summary = {
    spreadsheetUrl: ss.getUrl(),
    generatedAt: new Date().toISOString(),
    totals: {}
  };

  trackedSheets.forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    summary.totals[name] = sheet ? Math.max(sheet.getLastRow() - 1, 0) : 0;
  });

  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

function updateInquiryStatus(type, id, status) {
  var sheetMap = {
    contact: { name: 'CONTACT_INQUIRIES', statusCol: 13 },
    project: { name: 'PROJECT_INQUIRIES', statusCol: 14 },
    hiring: { name: 'HIRING_INQUIRIES', statusCol: 12 },
    collaboration: { name: 'COLLABORATIONS', statusCol: 10 },
    meeting: { name: 'MEETING_REQUESTS', statusCol: 11 }
  };

  var target = sheetMap[String(type || '').toLowerCase()];
  if (!target) {
    throw new Error('Invalid inquiry type: ' + type);
  }
  if (WORKFLOW_STATUSES.indexOf(status) === -1) {
    throw new Error('Invalid status: ' + status);
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName(target.name);
    if (!sheet || sheet.getLastRow() < 2) {
      throw new Error('No records found in ' + target.name);
    }

    var ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim() === String(id).trim()) {
        var rowIndex = i + 2;
        var previousStatus = String(sheet.getRange(rowIndex, target.statusCol).getValue() || 'NEW');
        sheet.getRange(rowIndex, target.statusCol).setValue(status);
        if (target.name === 'CONTACT_INQUIRIES') {
          sheet.getRange(rowIndex, 17).setValue(new Date().toISOString());
        }

        var config = getRuntimeConfig();
        if (config.adminNotificationEnabled && isValidEmail(config.ownerEmail)) {
          sendTemplatedEmail('ADMIN_STATUS_UPDATE', config.ownerEmail, {
            id: id,
            recordType: target.name,
            previousStatus: previousStatus,
            newStatus: status
          });
        }

        logSystemEvent('STATUS_UPDATED', id, 'SUCCESS', previousStatus + ' -> ' + status);
        return { ok: true, id: id, previousStatus: previousStatus, newStatus: status };
      }
    }
    throw new Error('Record ID not found: ' + id);
  } finally {
    lock.releaseLock();
  }
}

function getSystemHealth() {
  var ss = getDatabaseSpreadsheet();
  var required = Object.keys(SHEET_SCHEMAS);
  var present = required.filter(function (name) {
    return Boolean(ss.getSheetByName(name));
  });

  var health = {
    ok: present.length === required.length,
    spreadsheetUrl: ss.getUrl(),
    sheetsReady: present.length + '/' + required.length,
    remainingDailyEmailQuota: MailApp.getRemainingDailyQuota(),
    checkedAt: new Date().toISOString()
  };

  Logger.log(JSON.stringify(health, null, 2));
  return health;
}

function showSystemHealthAlert() {
  var health = getSystemHealth();
  SpreadsheetApp.getUi().alert(
    'Yugal Portfolio Health\n\n' +
      'Sheets Ready: ' +
      health.sheetsReady +
      '\nRemaining Daily Email Quota: ' +
      health.remainingDailyEmailQuota +
      '\nChecked At: ' +
      health.checkedAt
  );
}

function createDailyMaintenanceTrigger() {
  var existing = ScriptApp.getProjectTriggers();
  existing.forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'runDailyMaintenance') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  ScriptApp.newTrigger('runDailyMaintenance').timeBased().everyDays(1).atHour(3).create();
  logSystemEvent('TRIGGER_CREATED', 'runDailyMaintenance', 'SUCCESS', 'Scheduled daily at 03:00 IST.');
  return { ok: true, schedule: 'Daily at 03:00 IST' };
}

function runDailyMaintenance() {
  var health = getSystemHealth();
  logSystemEvent(
    'DAILY_MAINTENANCE',
    '',
    health.ok ? 'SUCCESS' : 'WARNING',
    'Sheets: ' + health.sheetsReady + ', Email quota: ' + health.remainingDailyEmailQuota
  );
}
