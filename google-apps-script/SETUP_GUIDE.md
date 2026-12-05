# Google Apps Script + Google Sheets Backend Setup Guide

This directory contains the complete, production-ready Google Apps Script backend for **Yugal's Portfolio**. It initializes a 9-sheet Google Sheets database automatically, validates public submissions with formula-injection and concurrency protection (`LockService`), and dispatches responsive HTML + plain-text emails through `MailApp`.

## Security Architecture

- **Server-Side Relay (No `no-cors` shortcuts)**: The React frontend sends validated JSON to the Express backend (`/api/inquiries` and `/api/newsletter/subscribe`), which persists locally and relays server-to-server to your deployed Google Apps Script Web App URL configured via `APPS_SCRIPT_URL`.
- **Zero Secrets in Frontend JS**: `APPS_SCRIPT_URL`, `OWNER_EMAIL`, and `SPREADSHEET_ID` never appear in browser bundles.
- **Separated Public vs Admin Operations**: `doPost()` strictly accepts approved public submission actions (`contact`, `project`, `hiring`, `collaboration`, `meeting`, `newsletter_subscribe`, `newsletter_unsubscribe`). Admin functions (`initializePortfolioDatabase`, `getAdminInquirySummary`, `updateInquiryStatus`, `getSystemHealth`, `createDailyMaintenanceTrigger`) run exclusively as the authenticated owner inside Apps Script or the Google Sheets **Yugal Portfolio Admin** menu.

## 10-Step One-Time Initialization & Deployment

1. **Create Apps Script Project**: Open [script.google.com](https://script.google.com) signed into your Google account and click **New Project**. Name it `Yugal Portfolio Backend`.
2. **Copy Source Files**: Add the following script files to the project:
   - `Code.gs`
   - `Database.gs`
   - `Submissions.gs`
   - `EmailTemplates.gs`
   - Enable *Project Settings → Show "appsscript.json" manifest file in editor* and paste `appsscript.json`.
3. **Configure Script Properties**: Go to **Project Settings → Script Properties** and add:
   - `OWNER_EMAIL` = `yugalna28@gmail.com`
   - `SITE_NAME` = `Yugal — AI Engineer & Product Builder`
   - `SITE_URL` = your live portfolio URL (e.g., `https://yugal.dev`)
   - `EMAIL_SENDER_NAME` = `Yugal`
   - `ADMIN_NOTIFICATION_ENABLED` = `true`
   - *(Leave `SPREADSHEET_ID` empty on first run—`initializePortfolioDatabase()` creates the spreadsheet and stores its ID automatically.)*
4. **Run `initializePortfolioDatabase()`**: Open `Database.gs`, select `initializePortfolioDatabase` from the toolbar, and click **Run**.
5. **Approve Google Permissions**: Complete the Google authorization prompt for Spreadsheets, MailApp, and time-driven triggers.
6. **Confirm All 9 Sheets**: Check the Execution Log for the JSON initialization report and open the returned `spreadsheetUrl`. Verify all 9 sheets exist with styled frozen headers:
   - `CONTACT_INQUIRIES`
   - `PROJECT_INQUIRIES`
   - `HIRING_INQUIRIES`
   - `COLLABORATIONS`
   - `MEETING_REQUESTS`
   - `NEWSLETTER_SUBSCRIBERS`
   - `PORTFOLIO_CONFIG`
   - `EMAIL_LOGS`
   - `SYSTEM_LOGS`
7. **Deploy as Web App**: Click **Deploy → New deployment → Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(required so the Express backend proxy can POST validated submissions without OAuth browser redirects; admin functions are never exposed on `doPost`)*.
   - Copy the resulting `https://script.google.com/macros/s/.../exec` URL.
8. **Connect Portfolio Server**: Set `APPS_SCRIPT_URL="https://script.google.com/macros/s/.../exec"` in your hosting environment / Secrets panel and restart the server.
9. **Run Health Check**: Visit `/api/health` on your portfolio backend and verify `appsScriptConfigured: true` and `appsScriptReachable: true`.
10. **Verify End-to-End Flow**: Submit a test inquiry from the Contact section on your portfolio, confirm the returned reference ID appears in the corresponding Google Sheet, and verify both owner notification and visitor confirmation emails appear in `EMAIL_LOGS`.

## Optional Daily Maintenance Trigger

In Apps Script, run `createDailyMaintenanceTrigger()` once (or click **Yugal Portfolio Admin → Install Daily Maintenance Trigger** inside your Google Sheet) to log daily sheet and email quota health into `SYSTEM_LOGS`.
