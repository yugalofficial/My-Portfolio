/**
 * YUGAL / ATELIER — Google Sheets Database Initialization & Schema Management
 * Safe to run multiple times: never creates duplicate spreadsheets or deletes existing rows.
 */

var WORKFLOW_STATUSES = [
  'NEW',
  'REVIEWING',
  'CONTACTED',
  'IN_DISCUSSION',
  'ACCEPTED',
  'DECLINED',
  'COMPLETED',
  'ARCHIVED'
];

var SHEET_SCHEMAS = {
  CONTACT_INQUIRIES: {
    headers: [
      'Inquiry_ID',
      'Created_At',
      'Name',
      'Email',
      'Company',
      'Inquiry_Type',
      'Subject',
      'Project_Description',
      'Budget_Range',
      'Timeline',
      'Preferred_Contact',
      'Source_Page',
      'Status',
      'Priority',
      'Admin_Notes',
      'Email_Status',
      'Last_Updated'
    ],
    widths: [150, 175, 160, 210, 160, 175, 190, 340, 160, 145, 145, 130, 135, 110, 240, 150, 175],
    statusColumn: 13
  },
  PROJECT_INQUIRIES: {
    headers: [
      'Project_ID',
      'Created_At',
      'Name',
      'Email',
      'Company',
      'Project_Category',
      'Problem_Statement',
      'Proposed_Solution',
      'Required_Features',
      'Budget_Range',
      'Expected_Timeline',
      'Reference_URL',
      'Attachment_URL',
      'Status',
      'Admin_Notes',
      'Notification_Status'
    ],
    widths: [150, 175, 160, 210, 160, 180, 320, 280, 260, 160, 150, 200, 200, 135, 240, 155],
    statusColumn: 14
  },
  HIRING_INQUIRIES: {
    headers: [
      'Hiring_ID',
      'Created_At',
      'Recruiter_Name',
      'Company',
      'Email',
      'Job_Title',
      'Employment_Type',
      'Work_Mode',
      'Job_Description',
      'Application_URL',
      'Message',
      'Status',
      'Follow_Up_Date'
    ],
    widths: [150, 175, 170, 170, 210, 190, 150, 150, 320, 220, 280, 135, 155],
    statusColumn: 12
  },
  COLLABORATIONS: {
    headers: [
      'Collaboration_ID',
      'Created_At',
      'Name',
      'Email',
      'Organization',
      'Collaboration_Type',
      'Proposal',
      'Expected_Contribution',
      'Timeline',
      'Status',
      'Notes'
    ],
    widths: [160, 175, 160, 210, 180, 180, 320, 260, 150, 135, 240],
    statusColumn: 10
  },
  MEETING_REQUESTS: {
    headers: [
      'Meeting_ID',
      'Created_At',
      'Name',
      'Email',
      'Company',
      'Meeting_Purpose',
      'Preferred_Date',
      'Preferred_Time',
      'Time_Zone',
      'Meeting_Link',
      'Status',
      'Confirmation_Status'
    ],
    widths: [150, 175, 160, 210, 160, 240, 140, 140, 145, 210, 135, 165],
    statusColumn: 11
  },
  NEWSLETTER_SUBSCRIBERS: {
    headers: [
      'Subscriber_ID',
      'Created_At',
      'Name',
      'Email',
      'Consent',
      'Subscription_Status',
      'Unsubscribe_Token',
      'Unsubscribed_At'
    ],
    widths: [155, 175, 160, 220, 100, 155, 230, 175],
    statusColumn: 0
  },
  PORTFOLIO_CONFIG: {
    headers: ['Setting_Key', 'Setting_Value', 'Description', 'Updated_At'],
    widths: [200, 320, 340, 175],
    statusColumn: 0
  },
  EMAIL_LOGS: {
    headers: [
      'Email_ID',
      'Created_At',
      'Recipient',
      'Email_Type',
      'Subject',
      'Related_Record_ID',
      'Status',
      'Error_Message'
    ],
    widths: [150, 175, 220, 180, 260, 160, 120, 280],
    statusColumn: 0
  },
  SYSTEM_LOGS: {
    headers: ['Log_ID', 'Created_At', 'Event_Type', 'Related_ID', 'Execution_Status', 'Details'],
    widths: [150, 175, 190, 160, 140, 360],
    statusColumn: 0
  }
};

/**
 * Returns non-secret runtime configuration from Script Properties with safe defaults.
 */
function getRuntimeConfig() {
  var props = PropertiesService.getScriptProperties();
  return {
    spreadsheetId: (props.getProperty('SPREADSHEET_ID') || '').trim(),
    ownerEmail: (props.getProperty('OWNER_EMAIL') || 'yugalna28@gmail.com').trim(),
    siteName: (props.getProperty('SITE_NAME') || 'Yugal — AI Engineer & Product Builder').trim(),
    siteUrl: (props.getProperty('SITE_URL') || 'https://yugal.dev').trim(),
    adminNotificationEnabled: (props.getProperty('ADMIN_NOTIFICATION_ENABLED') || 'true').toLowerCase() !== 'false',
    emailSenderName: (props.getProperty('EMAIL_SENDER_NAME') || 'Yugal').trim()
  };
}

/**
 * Opens the configured Google Spreadsheet, or creates it cleanly if missing.
 */
function getDatabaseSpreadsheet() {
  var props = PropertiesService.getScriptProperties();
  var existingId = (props.getProperty('SPREADSHEET_ID') || '').trim();

  if (existingId) {
    try {
      return SpreadsheetApp.openById(existingId);
    } catch (err) {
      throw new Error(
        'Configured SPREADSHEET_ID (' +
          existingId +
          ') could not be opened. Verify access or clear SPREADSHEET_ID before re-initializing. Details: ' +
          err.message
      );
    }
  }

  var ss = SpreadsheetApp.create('Yugal Portfolio — Inquiry & Operations Database');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

/**
 * Ensures a worksheet exists with exact headers, styling, frozen header row,
 * column widths, date formatting, and workflow status dropdowns without deleting data.
 */
function ensureSheetExists(sheetName, headers) {
  var ss = getDatabaseSpreadsheet();
  var schema = SHEET_SCHEMAS[sheetName] || { headers: headers, widths: [], statusColumn: 0 };
  var targetHeaders = headers || schema.headers;

  var sheet = ss.getSheetByName(sheetName);
  var created = false;
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    created = true;
  }

  var lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, targetHeaders.length).setValues([targetHeaders]);
  } else {
    var existingHeaders = sheet.getRange(1, 1, 1, targetHeaders.length).getValues()[0];
    var headerRowEmpty = existingHeaders.every(function (cell) {
      return String(cell || '').trim() === '';
    });
    if (headerRowEmpty) {
      sheet.getRange(1, 1, 1, targetHeaders.length).setValues([targetHeaders]);
    }
  }

  // Style & freeze header row
  var headerRange = sheet.getRange(1, 1, 1, targetHeaders.length);
  headerRange
    .setBackground('#111319')
    .setFontColor('#F3F2F0')
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);

  // Set column widths
  if (schema.widths && schema.widths.length) {
    for (var i = 0; i < Math.min(schema.widths.length, targetHeaders.length); i++) {
      sheet.setColumnWidth(i + 1, schema.widths[i]);
    }
  }

  // Apply ISO timestamp formatting to Created_At column (col 2)
  if (targetHeaders[1] === 'Created_At') {
    sheet.getRange(2, 2, Math.max(sheet.getMaxRows() - 1, 50), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  // Apply workflow dropdown validation where applicable
  if (schema.statusColumn && schema.statusColumn > 0) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(WORKFLOW_STATUSES, true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, schema.statusColumn, Math.max(sheet.getMaxRows() - 1, 50), 1).setDataValidation(rule);
  }

  return {
    sheetName: sheetName,
    created: created,
    rowCount: Math.max(sheet.getLastRow() - 1, 0)
  };
}

/**
 * Seeds non-secret defaults in PORTFOLIO_CONFIG without overwriting existing settings.
 */
function seedDefaultPublicConfig(ss) {
  var sheet = ss.getSheetByName('PORTFOLIO_CONFIG');
  if (!sheet) return;
  var existingKeys = {};
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var rows = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    rows.forEach(function (r) {
      if (r[0]) existingKeys[String(r[0]).trim()] = true;
    });
  }

  var now = new Date().toISOString();
  var defaults = [
    ['AVAILABILITY_STATUS', 'OPEN', 'Public availability indicator (OPEN, LIMITED, BUSY)', now],
    ['AVAILABILITY_HEADLINE', 'Open to Remote Roles, Internships & Startup MVP Builds', 'Public hero availability line', now],
    ['PUBLIC_LOCATION', 'New Delhi, India · US/UK/EU Remote Overlap', 'Displayed public base & remote overlap', now],
    ['NEWSLETTER_ENABLED', 'true', 'Enables explicit opt-in engineering updates subscription', now]
  ];

  defaults.forEach(function (entry) {
    if (!existingKeys[entry[0]]) {
      sheet.appendRow(entry);
    }
  });
}

/**
 * One-time (and safely re-runnable) administrator initializer.
 * Creates the spreadsheet if absent, stores SPREADSHEET_ID in Script Properties,
 * creates/validates all 9 required sheets, formats headers, and returns a full report.
 */
function initializePortfolioDatabase() {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = getDatabaseSpreadsheet();
    var sheetNames = Object.keys(SHEET_SCHEMAS);
    var results = [];

    for (var i = 0; i < sheetNames.length; i++) {
      var name = sheetNames[i];
      results.push(ensureSheetExists(name, SHEET_SCHEMAS[name].headers));
    }

    // Remove unused default "Sheet1" only if empty
    var defaultSheet = ss.getSheetByName('Sheet1');
    if (defaultSheet && defaultSheet.getLastRow() === 0 && ss.getSheets().length > 1) {
      ss.deleteSheet(defaultSheet);
    }

    seedDefaultPublicConfig(ss);

    // Validate all required sheets exist
    var missing = sheetNames.filter(function (name) {
      return !ss.getSheetByName(name);
    });

    if (missing.length > 0) {
      throw new Error('Database validation failed; missing sheets: ' + missing.join(', '));
    }

    logSystemEvent('DATABASE_INIT', ss.getId(), 'SUCCESS', 'Initialized/verified ' + sheetNames.length + ' sheets.');

    var report = {
      ok: true,
      spreadsheetId: ss.getId(),
      spreadsheetUrl: ss.getUrl(),
      sheets: results,
      verifiedCount: sheetNames.length,
      timestamp: new Date().toISOString()
    };

    Logger.log(JSON.stringify(report, null, 2));
    return report;
  } catch (err) {
    Logger.log('Database initialization failed: ' + err.message);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Appends an operational audit entry to SYSTEM_LOGS without throwing on log failure.
 */
function logSystemEvent(eventType, relatedId, status, details) {
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('SYSTEM_LOGS');
    if (!sheet) return;
    sheet.appendRow([
      generateRecordId('log'),
      new Date().toISOString(),
      sanitizeCell(eventType, 80),
      sanitizeCell(relatedId || '', 80),
      sanitizeCell(status || 'INFO', 40),
      sanitizeCell(details || '', 500)
    ]);
  } catch (e) {
    Logger.log('logSystemEvent fallback: ' + e.message);
  }
}
