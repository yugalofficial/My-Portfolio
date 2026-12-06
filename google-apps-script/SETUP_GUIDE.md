# Yugal Portfolio — Google Apps Script & GitHub Pages Deployment Guide

## 1. Deploy the Complete Google Sheets Backend (`code.gs`)
1. Open **https://script.google.com** and click **New project**.
2. Delete the starter code, copy the entire `/code.gs` file from the project root, paste it into `Code.gs`, and press **Ctrl+S / Cmd+S**.
3. In the top toolbar dropdown, select **`setup`** and click **Run**.
   - Approve Google Sheets & Mail permissions when prompted.
   - `setup()` automatically creates **"Yugal Portfolio — Backend Database"** with 3 formatted sheets (`INQUIRIES`, `ADMIN_CONFIG`, `SYSTEM_LOGS`) and prints your Google Sheet URL in the Execution Log.
4. Click **Deploy -> New deployment**.
   - Select type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the Web App URL (`https://script.google.com/macros/s/.../exec`).

## 2. Connect the Deployed URL to Your Frontend
- Either paste the URL into `APPS_SCRIPT_DEPLOYED_URL` inside `src/config/backendConfig.ts`, **or** set `VITE_APPS_SCRIPT_URL` in your GitHub Actions / build environment.
- Security note: Only strict `https://script.google.com/macros/s/.../exec` URLs are accepted by the frontend validator. Admin passwords are never stored in frontend code or `localStorage`; they are salted and SHA-256 hashed in Google Apps Script `ScriptProperties`.

## 3. Deploy to GitHub Pages (No White Blank Screen)
1. Run `npm run build` — Vite outputs `dist/` with relative `./` asset paths (`base: './'`) and `.nojekyll` automatically included.
2. Publish the `dist/` folder to GitHub Pages (via `gh-pages` branch or GitHub Actions Pages artifact).
3. Open your live site -> scroll to the footer -> click **Admin** -> claim your strong Admin Password on first run.
