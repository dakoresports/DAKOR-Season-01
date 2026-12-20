# DAKOR Season 01 — Website

Premium dark-theme static website for DAKOR Season 01, with the DAKOR logo/poster assets and a four-player squad registration form.

## Publish on GitHub Pages
Upload the contents of this folder to the repository root on `main`. In GitHub, open Settings → Pages and select `Deploy from a branch`, `main`, and `/ (root)`.

## Registration backend
`config.js` is configured with the Google Apps Script Web App URL supplied by the owner. The browser posts registration JSON to that endpoint. It uses `no-cors`, so the browser cannot read the Apps Script response; therefore the website cannot confirm the server-generated Registration ID. **Test a registration and verify the row in the private Google Sheet before launching publicly.**

The Apps Script project must be deployed as a Web App, execute as the owner, and allow access to Anyone. The supplied Apps Script code writes to the `Sheet1` tab in the spreadsheet ID configured in that script.

## Included files
- `index.html`, `styles.css`, `script.js`, `config.js`: public website
- `assets/`: DAKOR logo and poster
- `admin.html`, `worker/`, `database/`: retained admin / alternate backend materials
- `google-sheets/Code.gs`: reference Apps Script integration code

No payment flow is enabled. Do not put private admin tokens or Google credentials in the public repository.
