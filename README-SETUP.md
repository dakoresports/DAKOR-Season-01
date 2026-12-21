# DAKOR Season 01 — GitHub Pages Website

## Included
- Full championship website: overview, prizes, tournament stages, scoring, rules, leaderboard placeholder, updates and registration.
- Exact DAKOR logo and tournament poster supplied for this project.
- Supplied Free Fire India logo used only as a secondary game/event identifier.
- Registration form connected to Google Apps Script and a private Google Sheet.
- Private admin shortcut page at `admin.html`.
- Season 01 Terms & Conditions PDF in `legal/`.

## Registration backend
`config.js` already contains the Apps Script Web App URL supplied in the conversation.
`google-sheets/Code.gs` writes registrations to the spreadsheet ID configured at the top of that file and creates a `Registrations` tab with headers if needed.

Registration fields: squad name, captain full name, captain phone (10 digits), captain email, four players' in-game names and UIDs, and consent. A unique DAKOR Registration ID is generated on successful submission.

## Required deployment check — do this before accepting real registrations
1. Open the Google Apps Script project connected to the DAKOR Season 01 registration spreadsheet.
2. Replace the project code with the complete contents of `google-sheets/Code.gs`.
3. Save, then Deploy → Manage deployments → Edit (pencil) → select **New version** → Deploy.
4. Confirm the Web App deployment URL ends in `/exec` and matches `REGISTRATION_API_URL` in `config.js`. If Google gives a different URL, update `config.js`.
5. Submit one test squad and verify that exactly one row appears in the private `Registrations` sheet. Do not assume it works until this test succeeds.

Deployment access should be configured so the public registration form can submit to the web app. The script executes as the spreadsheet owner; keep the spreadsheet itself private and share it only with authorised admins.

## GitHub Pages upload
1. Extract this ZIP.
2. Upload **all files and folders inside** `DAKOR-Season-01-FINAL-GITHUB-UPLOAD` to the root of repository `dakoresports/DAKOR-Season-01` on branch `main`.
3. Confirm `index.html`, `styles.css`, `script.js`, `data.js`, `config.js`, `admin.html`, `assets/` and `google-sheets/` are at repository root level (not inside an extra nested folder).
4. GitHub repository Settings → Pages → deploy from `main` branch and `/ (root)`.

Expected website: https://dakoresports.github.io/DAKOR-Season-01/

## Important
- Payment collection is intentionally not implemented yet.
- No tournament date/time has been invented.
- Leaderboard remains blank until verified results are supplied.
- The site describes DAKOR as an independently organised community event, not an official Garena/Free Fire event. Use of third-party game marks remains subject to their owners' terms.
- Google Apps Script backend has not been live-tested from this environment. A successful test submission and sheet check are mandatory before launch.
