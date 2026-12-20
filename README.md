# DAKOR Season 01 — Website

Responsive static website for GitHub Pages. No build tools or dependencies required.

## Upload to GitHub
1. Create a new GitHub repository (for example, `dakor-season-01`).
2. Upload **all files and folders inside this project** to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

## Add the Google Form registration link
Open `data.js` and replace the empty `registrationUrl` value with the published Google Form URL:

```js
registrationUrl: "https://forms.gle/YOUR_FORM_LINK",
```

Save and push the change to GitHub. The registration buttons will then open the form in a new tab.

## Manually update teams and leaderboard
Open `data.js`. Add only confirmed/verified entries to the `leaderboard` array. Example:

```js
leaderboard: [
  { rank: 1, squad: "YOUR SQUAD", played: 3, points: 57 },
  { rank: 2, squad: "ANOTHER SQUAD", played: 3, points: 49 }
]
```

Change the prize, stage, schedule or other content in the same file where applicable. For every update, commit and push the file to GitHub. The public site will refresh after Pages deploys the change.

## Important current limitations
- This is a static GitHub Pages website. It does not include an admin login or a database.
- Google Form and its linked Google Sheet handle registrations and response storage.
- Leaderboard, teams and published content are updated manually in `data.js` and redeployed.
- Payment collection/verification has intentionally not been added yet, as the organizer will confirm the method.
- Tournament dates and detailed schedule are not published because they have not yet been finalized.
- Do not put private player phone numbers, payment screenshots or sensitive participant details in `data.js`.

## Included brand assets
The original poster and logo supplied for this website are included in `assets/` and are used without editing their artwork.
