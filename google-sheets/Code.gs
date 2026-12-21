const SPREADSHEET_ID = '1J-mJdtb76eBalZfyA4mRC8L63ho5Gw2D322Sqsgx_iw';
const SHEET_NAME = 'Registrations';
const HEADERS = [
  'Registration ID', 'Registration Date', 'Squad Name', 'Captain Name',
  'Captain Phone', 'Captain Email',
  'Player 1 IGN', 'Player 1 UID', 'Player 2 IGN', 'Player 2 UID',
  'Player 3 IGN', 'Player 3 UID', 'Player 4 IGN', 'Player 4 UID',
  'Consent', 'Status'
];

function doGet() {
  return ContentService.createTextOutput('DAKOR Season 01 Registration API is running.');
}

function doPost(e) {
  let result;
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw) throw new Error('Registration data was not received.');
    const data = JSON.parse(raw);
    validateRegistration(data);

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      let sheet = spreadsheet.getSheetByName(SHEET_NAME);
      if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      }

      const registrationId = 'DAKOR-' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
      const p = data.players;
      const row = [
        registrationId, new Date(), clean(data.squadName), clean(data.captainName),
        "'" + clean(data.phone), clean(data.email),
        clean(p[0].ign), "'" + clean(p[0].uid),
        clean(p[1].ign), "'" + clean(p[1].uid),
        clean(p[2].ign), "'" + clean(p[2].uid),
        clean(p[3].ign), "'" + clean(p[3].uid),
        'YES', 'REGISTERED'
      ];
      sheet.appendRow(row);
      sheet.autoResizeColumns(1, HEADERS.length);
      result = { type: 'DAKOR_REGISTRATION_RESULT', success: true, registrationId: registrationId };
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    result = {
      type: 'DAKOR_REGISTRATION_RESULT',
      success: false,
      message: String(err && err.message ? err.message : err)
    };
  }

  const safe = JSON.stringify(result).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><body><script>window.parent.postMessage(' + safe + ', "*");</script></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function validateRegistration(data) {
  if (!data || typeof data !== 'object') throw new Error('Registration details are missing.');
  ['squadName', 'captainName', 'phone', 'email'].forEach(function(key) {
    if (!clean(data[key])) throw new Error('Please enter ' + key + '.');
  });
  if (!/^[0-9]{10}$/.test(clean(data.phone))) throw new Error('Captain phone number must contain exactly 10 digits.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(data.email))) throw new Error('Please enter a valid email address.');
  if (data.consent !== true) throw new Error('Please accept the tournament terms and conditions.');
  if (!Array.isArray(data.players) || data.players.length !== 4) throw new Error('Exactly four players are required.');
  data.players.forEach(function(player, index) {
    if (!player || !clean(player.ign) || !clean(player.uid)) {
      throw new Error('Enter the IGN and UID for player ' + (index + 1) + '.');
    }
    if (clean(player.uid).length > 24) throw new Error('Player ' + (index + 1) + ' UID is too long.');
  });
}
function clean(value) {
  return String(value == null ? '' : value).trim().replace(/[\u0000-\u001F\u007F]/g, '');
}
