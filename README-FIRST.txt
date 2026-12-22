DAKOR TOURNAMENT — SEASON 01 | WEBSITE PACKAGE

CONTENTS
- index.html, styles.css, script.js, config.js: website frontend
- assets/: supplied logo, poster, game artwork and payment QR
- backend/Code.gs: complete Google Apps Script source
- database/GOOGLE-SHEET-LINK.txt: live Google Sheet link

LIVE DATABASE
https://docs.google.com/spreadsheets/d/17ERftGqy8wla6Aq4Tn76NAM9pe8pfBWd_NV6EythFHw/edit

BACKEND DEPLOYMENT (REQUIRED)
1. Open https://script.google.com/home/projects/ and open the existing DAKOR_SEASON_01_REGISTRATION_API project.
2. Replace all Code.gs content with backend/Code.gs from this ZIP. Save.
3. Run setupDatabase() once and approve permissions. It creates/initializes the Registrations tab and header row.
4. Deploy > Manage deployments > Edit (pencil) > New version. Execute as: Me. Who has access: Anyone. Deploy.
5. Copy the /exec URL and update apiUrl in config.js if the deployment URL changed.
6. Test the API URL in a browser; it should return status running.
7. Submit one TEST registration and confirm a row appears in the Google Sheet. Then test the status checker with that ID and captain mobile. Delete the test row before launch if appropriate.

IMPORTANT TECHNICAL LIMITATION
Apps Script web apps do not reliably expose readable cross-origin POST responses to static websites. This frontend sends the registration using a browser-safe no-cors POST and then asks the user to check status. It cannot display the server-generated registration ID immediately. The status checker uses JSONP. Test on the actual hosting domain before public launch. Do not claim live registration is verified until a real test row is visible in the Sheet.

REGISTRATION SETTINGS
- Deadline: 15 Jan 2027, 00:00 IST (end of 14 Jan)
- Fee: ₹300 per squad
- Initial payment status: PAYMENT PENDING
- Registration status: SUBMITTED
- Registration ID: DAKOR-S1-001 sequence

LEGAL PDF
The canonical T&C PDF was not available in this build workspace. Add it at legal/DAKOR-Season-01-Terms-and-Conditions.pdf before launch. Do not replace it with an invented document.

HOSTING
Upload the contents of the DAKOR-S1-Website-Build folder to the root of your static hosting repository (e.g. GitHub Pages).
