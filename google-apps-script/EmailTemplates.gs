/**
 * YUGAL / ATELIER — Responsive Email Automation Engine
 * Includes strict HTML escaping, reusable dark-charcoal + crisp-white + violet layout,
 * plain-text fallback, quota checking, and EMAIL_LOGS auditing.
 */

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderEmailShell(options) {
  var config = getRuntimeConfig();
  var preheader = escapeHtml(options.preheader || '');
  var heading = escapeHtml(options.heading || '');
  var kicker = escapeHtml(options.kicker || 'YUGAL / ATELIER');
  var bodyHtml = options.bodyHtml || '';
  var ctaLabel = options.ctaLabel ? escapeHtml(options.ctaLabel) : '';
  var ctaUrl = options.ctaUrl && /^https?:\/\//i.test(options.ctaUrl) ? escapeHtml(options.ctaUrl) : '';
  var footerNote = escapeHtml(
    options.footerNote ||
      'Yugal · AI Engineer, Product Builder & Full-Stack Developer · New Delhi, India'
  );

  var ctaBlock =
    ctaLabel && ctaUrl
      ? '<div style="margin:28px 0 8px 0;">' +
        '<a href="' +
        ctaUrl +
        '" style="display:inline-block;background:#7C5CFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">' +
        ctaLabel +
        '</a></div>'
      : '';

  return (
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:24px 12px;background:#F4F5F7;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111319;">' +
    '<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;">' +
    preheader +
    '</span>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">' +
    '<tr><td style="background:#090A0D;padding:24px 28px;border-bottom:2px solid #9B7BFF;">' +
    '<p style="margin:0;font-size:11px;letter-spacing:0.12em;color:#9B7BFF;font-family:monospace;">' +
    kicker +
    '</p>' +
    '<h1 style="margin:8px 0 0 0;font-size:20px;line-height:1.3;color:#F3F2F0;font-weight:600;">' +
    heading +
    '</h1></td></tr>' +
    '<tr><td style="padding:28px;font-size:14px;line-height:1.65;color:#1F2430;">' +
    bodyHtml +
    ctaBlock +
    '</td></tr>' +
    '<tr><td style="background:#F9FAFB;padding:18px 28px;border-top:1px solid #E5E7EB;font-size:12px;color:#6B7280;">' +
    '<p style="margin:0;">' +
    footerNote +
    '</p>' +
    '<p style="margin:6px 0 0 0;"><a href="' +
    escapeHtml(config.siteUrl) +
    '" style="color:#6D4AFF;text-decoration:none;">' +
    escapeHtml(config.siteUrl) +
    '</a></p>' +
    '</td></tr></table></body></html>'
  );
}

function buildDetailTable(rows) {
  var html =
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;border-collapse:collapse;border:1px solid #E5E7EB;border-radius:8px;">';
  rows.forEach(function (pair) {
    if (!pair[1]) return;
    html +=
      '<tr>' +
      '<td style="padding:10px 14px;width:36%;background:#F9FAFB;border-bottom:1px solid #E5E7EB;font-size:12px;font-weight:600;color:#4B5563;vertical-align:top;">' +
      escapeHtml(pair[0]) +
      '</td>' +
      '<td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#111319;white-space:pre-wrap;vertical-align:top;">' +
      escapeHtml(pair[1]) +
      '</td>' +
      '</tr>';
  });
  html += '</table>';
  return html;
}

/**
 * Builds subject, HTML body, and plain-text fallback for all 9 templates.
 */
function buildTemplateContent(templateType, data) {
  var config = getRuntimeConfig();
  var ssUrl = '';
  try {
    ssUrl = getDatabaseSpreadsheet().getUrl();
  } catch (e) {
    ssUrl = config.siteUrl;
  }

  switch (templateType) {
    case 'PROJECT_INQUIRY_OWNER': {
      var subj1 =
        'New Project Inquiry — ' + (data.projectCategory || 'Custom Build') + ' | ' + (data.name || 'Visitor');
      var html1 = renderEmailShell({
        kicker: 'NEW PROJECT INQUIRY',
        heading: 'Project Brief from ' + (data.name || 'Client'),
        preheader: 'Reference ' + data.id,
        bodyHtml:
          '<p style="margin:0 0 12px 0;">A new project inquiry has been logged in <strong>PROJECT_INQUIRIES</strong>.</p>' +
          buildDetailTable([
            ['Inquiry ID', data.id],
            ['Contact Name', data.name],
            ['Email', data.email],
            ['Company', data.company || 'Not specified'],
            ['Project Category', data.projectCategory || data.inquiryType],
            ['Problem Statement', data.problemStatement || data.description],
            ['Required Features', data.requiredFeatures || 'Not specified'],
            ['Budget Range', data.budget || 'Not specified'],
            ['Expected Timeline', data.timeline || 'Not specified'],
            ['Reference URL', data.referenceUrl || 'None'],
            ['Submitted At', data.createdAt]
          ]),
        ctaLabel: 'Review Project Inquiry',
        ctaUrl: ssUrl
      });
      var text1 =
        'New Project Inquiry (' +
        data.id +
        ')\nName: ' +
        data.name +
        '\nEmail: ' +
        data.email +
        '\nCompany: ' +
        (data.company || '-') +
        '\nCategory: ' +
        (data.projectCategory || data.inquiryType) +
        '\nProblem: ' +
        (data.problemStatement || data.description) +
        '\nFeatures: ' +
        (data.requiredFeatures || '-') +
        '\nBudget: ' +
        (data.budget || '-') +
        '\nTimeline: ' +
        (data.timeline || '-') +
        '\nReview: ' +
        ssUrl;
      return { subject: subj1, htmlBody: html1, textBody: text1 };
    }

    case 'PROJECT_INQUIRY_USER': {
      var subj2 = 'Your Project Inquiry Has Been Received — Yugal';
      var html2 = renderEmailShell({
        kicker: 'INQUIRY CONFIRMATION',
        heading: 'Your Project Inquiry Has Been Received',
        preheader: 'Reference ID ' + data.id,
        bodyHtml:
          '<p style="margin:0 0 14px 0;">Hello ' +
          escapeHtml(data.name) +
          ',</p>' +
          '<p style="margin:0 0 14px 0;">Thank you for sharing your project idea.</p>' +
          '<p style="margin:0 0 14px 0;">Your inquiry has been successfully received. I appreciate the opportunity to understand your requirements.</p>' +
          '<p style="margin:0 0 14px 0;">Your reference ID is <strong>' +
          escapeHtml(data.id) +
          '</strong>.</p>' +
          '<p style="margin:0 0 20px 0;">I will review the information and get back to you if further clarification is required.</p>' +
          '<p style="margin:0;">Regards,<br><strong>Yugal</strong><br>AI Engineer | Product Builder</p>'
      });
      var text2 =
        'Hello ' +
        data.name +
        ',\n\nThank you for sharing your project idea.\n\nYour inquiry has been successfully received. I appreciate the opportunity to understand your requirements.\n\nYour reference ID is ' +
        data.id +
        '.\n\nI will review the information and get back to you if further clarification is required.\n\nRegards,\nYugal\nAI Engineer | Product Builder';
      return { subject: subj2, htmlBody: html2, textBody: text2 };
    }

    case 'CONTACT_OWNER': {
      var subj3 = 'New Website Message — ' + (data.name || 'Visitor');
      var html3 = renderEmailShell({
        kicker: 'GENERAL CONTACT MESSAGE',
        heading: 'Message from ' + (data.name || 'Visitor'),
        bodyHtml:
          '<p style="margin:0 0 12px 0;">A new contact message was stored in <strong>CONTACT_INQUIRIES</strong>.</p>' +
          buildDetailTable([
            ['Reference ID', data.id],
            ['Name', data.name],
            ['Email', data.email],
            ['Company', data.company || 'Not specified'],
            ['Inquiry Type', data.inquiryType],
            ['Subject', data.subject || 'General Inquiry'],
            ['Message', data.description],
            ['Budget', data.budget || 'Not specified'],
            ['Timeline', data.timeline || 'Not specified'],
            ['Submitted At', data.createdAt]
          ]),
        ctaLabel: 'Open Inquiry Sheet',
        ctaUrl: ssUrl
      });
      var text3 =
        'New Website Message (' +
        data.id +
        ')\nName: ' +
        data.name +
        '\nEmail: ' +
        data.email +
        '\nMessage: ' +
        data.description;
      return { subject: subj3, htmlBody: html3, textBody: text3 };
    }

    case 'CONTACT_USER': {
      var subj4 = 'Thanks for Reaching Out — Yugal';
      var html4 = renderEmailShell({
        kicker: 'MESSAGE RECEIVED',
        heading: 'Thanks for Reaching Out',
        bodyHtml:
          '<p style="margin:0 0 14px 0;">Hello ' +
          escapeHtml(data.name) +
          ',</p>' +
          '<p style="margin:0 0 14px 0;">Thank you for getting in touch. Your message has been received and logged under reference <strong>' +
          escapeHtml(data.id) +
          '</strong>.</p>' +
          '<p style="margin:0 0 20px 0;">I will review your note and follow up via email.</p>' +
          '<p style="margin:0;">Best regards,<br><strong>Yugal</strong><br>AI Engineer | Product Builder</p>'
      });
      var text4 =
        'Hello ' +
        data.name +
        ',\n\nThank you for reaching out. Your message has been received under reference ' +
        data.id +
        '. I will review your note and follow up via email.\n\nBest regards,\nYugal';
      return { subject: subj4, htmlBody: html4, textBody: text4 };
    }

    case 'HIRING_OWNER': {
      var subj5 =
        'New Hiring Opportunity — ' +
        (data.company || 'Team') +
        ' | ' +
        (data.jobTitle || data.inquiryType);
      var html5 = renderEmailShell({
        kicker: 'HIRING OPPORTUNITY',
        heading: (data.jobTitle || 'Engineering Role') + ' at ' + (data.company || 'Hiring Team'),
        bodyHtml:
          '<p style="margin:0 0 12px 0;">A recruiter or hiring team submitted an opportunity in <strong>HIRING_INQUIRIES</strong>.</p>' +
          buildDetailTable([
            ['Reference ID', data.id],
            ['Recruiter / Contact', data.name],
            ['Company', data.company || 'Not specified'],
            ['Email', data.email],
            ['Position', data.jobTitle || data.inquiryType],
            ['Employment Type', data.employmentType || 'Not specified'],
            ['Work Mode', data.workMode || 'Not specified'],
            ['Application Link', data.applicationUrl || 'None'],
            ['Role Details', data.description]
          ]),
        ctaLabel: 'Review Hiring Opportunity',
        ctaUrl: ssUrl
      });
      var text5 =
        'New Hiring Opportunity (' +
        data.id +
        ')\nRecruiter: ' +
        data.name +
        '\nCompany: ' +
        (data.company || '-') +
        '\nPosition: ' +
        (data.jobTitle || data.inquiryType) +
        '\nDetails: ' +
        data.description;
      return { subject: subj5, htmlBody: html5, textBody: text5 };
    }

    case 'COLLABORATION_OWNER': {
      var subj6 = 'Collaboration Proposal — ' + (data.company || data.name);
      var html6 = renderEmailShell({
        kicker: 'COLLABORATION PROPOSAL',
        heading: 'Collaboration Request from ' + (data.company || data.name),
        bodyHtml:
          buildDetailTable([
            ['Reference ID', data.id],
            ['Name', data.name],
            ['Email', data.email],
            ['Organization', data.company || 'Independent'],
            ['Collaboration Type', data.collaborationType || 'Startup Collaboration'],
            ['Proposal', data.description],
            ['Expected Contribution', data.expectedContribution || 'Not specified'],
            ['Timeline', data.timeline || 'Not specified']
          ]),
        ctaLabel: 'Review Collaboration Sheet',
        ctaUrl: ssUrl
      });
      var text6 =
        'Collaboration Proposal (' +
        data.id +
        ')\nFrom: ' +
        data.name +
        ' (' +
        data.email +
        ')\nProposal: ' +
        data.description;
      return { subject: subj6, htmlBody: html6, textBody: text6 };
    }

    case 'MEETING_OWNER': {
      var subj7 = 'Meeting Request — ' + data.name + ' | ' + (data.meetingPurpose || 'Discovery Call');
      var html7 = renderEmailShell({
        kicker: 'MEETING REQUEST',
        heading: 'Requested Call: ' + (data.meetingPurpose || 'Discovery Call'),
        bodyHtml:
          buildDetailTable([
            ['Reference ID', data.id],
            ['Name', data.name],
            ['Email', data.email],
            ['Company', data.company || 'Not specified'],
            ['Meeting Purpose', data.meetingPurpose || data.description],
            ['Preferred Date', data.preferredDate || 'Flexible'],
            ['Preferred Time', data.preferredTime || 'Flexible'],
            ['Time Zone', data.timeZone || 'Not specified'],
            ['Notes', data.description]
          ]),
        ctaLabel: 'Review Meeting Requests',
        ctaUrl: ssUrl
      });
      var text7 =
        'Meeting Request (' +
        data.id +
        ')\nName: ' +
        data.name +
        '\nPurpose: ' +
        (data.meetingPurpose || data.description) +
        '\nDate/Time: ' +
        (data.preferredDate || 'Flexible') +
        ' ' +
        (data.preferredTime || '') +
        ' (' +
        (data.timeZone || '-') +
        ')';
      return { subject: subj7, htmlBody: html7, textBody: text7 };
    }

    case 'MEETING_USER': {
      var subj7u = 'Meeting Request Received — Yugal';
      var html7u = renderEmailShell({
        kicker: 'MEETING REQUEST RECEIVED',
        heading: 'We Received Your Meeting Request',
        bodyHtml:
          '<p style="margin:0 0 14px 0;">Hello ' +
          escapeHtml(data.name) +
          ',</p>' +
          '<p style="margin:0 0 14px 0;">Your meeting request has been logged under reference <strong>' +
          escapeHtml(data.id) +
          '</strong>.</p>' +
          '<p style="margin:0 0 14px 0;">Please note this confirms receipt of your requested slot—not a finalized calendar booking yet. I will confirm availability and send a calendar invite directly.</p>' +
          '<p style="margin:0;">Regards,<br><strong>Yugal</strong></p>'
      });
      var text7u =
        'Hello ' +
        data.name +
        ',\n\nYour meeting request (' +
        data.id +
        ') has been received. This confirms receipt of your request rather than a finalized calendar booking; Yugal will confirm availability via email.';
      return { subject: subj7u, htmlBody: html7u, textBody: text7u };
    }

    case 'NEWSLETTER_WELCOME': {
      var unsubUrl = data.unsubscribeUrl || config.siteUrl;
      var subj8 = "Welcome to Yugal's Ideas & Engineering Updates";
      var html8 = renderEmailShell({
        kicker: 'ENGINEERING UPDATES',
        heading: "Welcome to Yugal's Ideas & Engineering Updates",
        bodyHtml:
          '<p style="margin:0 0 14px 0;">Hello ' +
          escapeHtml(data.name || 'there') +
          ',</p>' +
          '<p style="margin:0 0 14px 0;">Thanks for opting in. You will receive occasional notes on practical AI engineering, RAG systems, and new product experiments—never spam.</p>' +
          '<p style="margin:0;font-size:12px;color:#6B7280;">Changed your mind? <a href="' +
          escapeHtml(unsubUrl) +
          '" style="color:#6D4AFF;">Unsubscribe at any time</a>.</p>'
      });
      var text8 =
        "Hello " +
        (data.name || 'there') +
        ",\n\nThanks for opting in to Yugal's Ideas & Engineering Updates.\nUnsubscribe anytime: " +
        unsubUrl;
      return { subject: subj8, htmlBody: html8, textBody: text8 };
    }

    case 'ADMIN_STATUS_UPDATE': {
      var subj9 = 'Inquiry Updated — ' + data.id;
      var html9 = renderEmailShell({
        kicker: 'WORKFLOW STATUS UPDATE',
        heading: 'Inquiry ' + data.id + ' Updated',
        bodyHtml: buildDetailTable([
          ['Record ID', data.id],
          ['Record Type', data.recordType],
          ['Previous Status', data.previousStatus],
          ['New Status', data.newStatus],
          ['Updated At', new Date().toISOString()]
        ]),
        ctaLabel: 'Open Inquiry Spreadsheet',
        ctaUrl: ssUrl
      });
      var text9 =
        'Inquiry Updated (' +
        data.id +
        ')\nType: ' +
        data.recordType +
        '\nStatus: ' +
        data.previousStatus +
        ' -> ' +
        data.newStatus;
      return { subject: subj9, htmlBody: html9, textBody: text9 };
    }

    default:
      throw new Error('Unknown email template type: ' + templateType);
  }
}

/**
 * Logs every email attempt to EMAIL_LOGS.
 */
function logEmailDelivery(recipient, emailType, subject, relatedId, status, errorMessage) {
  try {
    var ss = getDatabaseSpreadsheet();
    var sheet = ss.getSheetByName('EMAIL_LOGS');
    if (!sheet) return;
    sheet.appendRow([
      generateRecordId('eml'),
      new Date().toISOString(),
      sanitizeCell(recipient, 160),
      sanitizeCell(emailType, 80),
      sanitizeCell(subject, 200),
      sanitizeCell(relatedId || '', 80),
      sanitizeCell(status, 40),
      sanitizeCell(errorMessage || '', 400)
    ]);
  } catch (e) {
    Logger.log('logEmailDelivery failed: ' + e.message);
  }
}

/**
 * Sends a templated email via MailApp with quota guard and full logging.
 */
function sendTemplatedEmail(type, recipient, data) {
  var config = getRuntimeConfig();
  var content = buildTemplateContent(type, data || {});
  var relatedId = (data && data.id) || '';

  try {
    var remaining = MailApp.getRemainingDailyQuota();
    if (remaining <= 1) {
      logEmailDelivery(recipient, type, content.subject, relatedId, 'QUOTA_EXCEEDED', 'Daily MailApp quota nearly exhausted.');
      return { sent: false, status: 'QUOTA_EXCEEDED', error: 'Daily email quota reached.' };
    }

    var mailOptions = {
      name: config.emailSenderName,
      htmlBody: content.htmlBody
    };
    if (data && data.replyTo && isValidEmail(data.replyTo)) {
      mailOptions.replyTo = data.replyTo;
    }

    MailApp.sendEmail(recipient, content.subject, content.textBody, mailOptions);
    logEmailDelivery(recipient, type, content.subject, relatedId, 'SENT', '');
    return { sent: true, status: 'SENT' };
  } catch (err) {
    logEmailDelivery(recipient, type, content.subject, relatedId, 'FAILED', err.message);
    return { sent: false, status: 'FAILED', error: err.message };
  }
}

function sendOwnerNotification(type, record) {
  var config = getRuntimeConfig();
  if (!config.adminNotificationEnabled || !isValidEmail(config.ownerEmail)) {
    return { sent: false, status: 'DISABLED' };
  }
  var templateMap = {
    project: 'PROJECT_INQUIRY_OWNER',
    contact: 'CONTACT_OWNER',
    hiring: 'HIRING_OWNER',
    collaboration: 'COLLABORATION_OWNER',
    meeting: 'MEETING_OWNER'
  };
  var templateType = templateMap[type] || 'CONTACT_OWNER';
  var enriched = Object.assign({}, record, { replyTo: record.email });
  return sendTemplatedEmail(templateType, config.ownerEmail, enriched);
}

function sendUserConfirmation(type, record) {
  if (!record || !isValidEmail(record.email)) {
    return { sent: false, status: 'INVALID_RECIPIENT' };
  }
  var templateMap = {
    project: 'PROJECT_INQUIRY_USER',
    contact: 'CONTACT_USER',
    hiring: 'CONTACT_USER',
    collaboration: 'CONTACT_USER',
    meeting: 'MEETING_USER'
  };
  var templateType = templateMap[type] || 'CONTACT_USER';
  return sendTemplatedEmail(templateType, record.email, record);
}
