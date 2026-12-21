
const SPREADSHEET_ID = '1J-mJdtb76eBalZfyA4mRC8L63ho5Gw2D322Sqsgx_iw';
const SHEET_NAME = 'Registrations';

const HEADERS = [
  'Registration ID', 'Registration Date', 'Squad Name', 'Captain Name',
  'Captain Phone', 'Captain Email',
  'Player 1 IGN', 'Player 1 UID',
  'Player 2 IGN', 'Player 2 UID',
  'Player 3 IGN', 'Player 3 UID',
  'Player 4 IGN', 'Player 4 UID',
  'Consent', 'Status'
];

const INITIAL_STATUS = 'PAYMENT PENDING';

/**
 * API health check and registration status lookup.
 *
 * Health:
 *   /exec
 *
 * Status:
 *   /exec?action=check&registrationId=DAKOR-S1-001&phone=9876543210&callback=callbackName
 */
function doGet(e) {
  const params = (e && e.parameter) || {};

  if (params.action === 'check') {
    const callback = clean(params.callback || '');

    if (!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
      return jsonOutput({
        success: false,
        message: 'Invalid callback.'
      });
    }

    let result;

    try {
      result = checkRegistrationStatus(
        params.registrationId,
        params.phone
      );
    } catch (err) {
      result = {
        success: false,
        message: String(err.message || err)
      };
    }

    const safeJson = JSON.stringify(result).replace(/</g, '\\u003c');

    return ContentService
      .createTextOutput(callback + '(' + safeJson + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return jsonOutput({
    success: true,
    service: 'DAKOR Season 01 Registration API',
    status: 'running'
  });
}

/**
 * Save a new squad registration.
 */
function doPost(e) {
  let result;

  try {
    const raw = e && e.parameter && e.parameter.payload;

    if (!raw) {
      throw new Error('Registration data was not received.');
    }

    const data = JSON.parse(raw);
    validateRegistration(data);

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);

    try {
      const sheet = getRegistrationSheet();

      checkForDuplicates(sheet, data);

      const registrationId = getNextRegistrationId(sheet);
      const players = data.players;

      const row = [
        registrationId,
        new Date(),
        safeCell(data.squadName),
        safeCell(data.captainName),
        safeCell(data.phone),
        safeCell(data.email),

        safeCell(players[0].ign),
        safeCell(players[0].uid),
        safeCell(players[1].ign),
        safeCell(players[1].uid),
        safeCell(players[2].ign),
        safeCell(players[2].uid),
        safeCell(players[3].ign),
        safeCell(players[3].uid),

        'YES',
        INITIAL_STATUS
      ];

      sheet.appendRow(row);
      sheet.autoResizeColumns(1, HEADERS.length);

      result = {
        type: 'DAKOR_REGISTRATION_RESULT',
        success: true,
        registrationId: registrationId,
        status: INITIAL_STATUS,
        message: 'Squad details saved successfully. Payment verification is pending.'
      };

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

  const html =
    '<!doctype html>' +
    '<html><head><meta charset="utf-8"></head><body>' +
    '<script>' +
    'window.top.postMessage(' + safe + ', "*");' +
    '</script>' +
    '</body></html>';

  return HtmlService
    .createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Get or create the registration sheet.
 * Existing records are preserved.
 */
function getRegistrationSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }

  return sheet;
}

/**
 * Generate sequential IDs:
 * DAKOR-S1-001, DAKOR-S1-002, etc.
 */
function getNextRegistrationId(sheet) {
  const lastRow = sheet.getLastRow();
  let highest = 0;

  if (lastRow >= 2) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();

    ids.forEach(function(item) {
      const match = String(item[0]).match(/^DAKOR-S1-(\d+)$/i);

      if (match) {
        highest = Math.max(highest, Number(match[1]));
      }
    });
  }

  return 'DAKOR-S1-' + String(highest + 1).padStart(3, '0');
}

/**
 * Block duplicate squad names, captain contacts and player UIDs.
 */
function checkForDuplicates(sheet, data) {
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) return;

  const records = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getDisplayValues();

  const squadName = normalizeName(data.squadName);
  const phone = normalizePhone(data.phone);
  const email = normalizeEmail(data.email);

  const submittedUids = data.players.map(function(player) {
    return normalizeUid(player.uid);
  });

  if (new Set(submittedUids).size !== submittedUids.length) {
    throw new Error('The same player UID cannot be used more than once in a squad.');
  }

  records.forEach(function(row) {
    if (normalizeName(row[2]) === squadName) {
      throw new Error('This squad name is already registered.');
    }

    if (normalizePhone(row[4]) === phone) {
      throw new Error('This captain phone number is already registered.');
    }

    if (normalizeEmail(row[5]) === email) {
      throw new Error('This captain email address is already registered.');
    }

    const existingUids = [
      row[7], row[9], row[11], row[13]
    ].map(normalizeUid);

    submittedUids.forEach(function(uid) {
      if (existingUids.includes(uid)) {
        throw new Error('One or more player UIDs are already registered in another squad.');
      }
    });
  });
}

/**
 * Return the latest status stored in Google Sheets.
 * Registration ID and captain phone are both required.
 */
function checkRegistrationStatus(registrationId, phone) {
  const id = clean(registrationId).toUpperCase();
  const normalizedPhone = normalizePhone(phone);

  if (!id || !normalizedPhone) {
    throw new Error('Enter your Registration ID and Captain Phone.');
  }

  if (!/^[0-9]{10}$/.test(normalizedPhone)) {
    throw new Error('Enter a valid 10-digit captain phone number.');
  }

  const sheet = getRegistrationSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    throw new Error('No registrations were found.');
  }

  const records = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getDisplayValues();

  for (let i = 0; i < records.length; i++) {
    const row = records[i];

    if (
      String(row[0]).trim().toUpperCase() === id &&
      normalizePhone(row[4]) === normalizedPhone
    ) {
      const status = clean(row[15]) || 'STATUS NOT UPDATED';

      return {
        success: true,
        registrationId: row[0],
        squadName: row[2],
        status: status,
        message: getStatusMessage(status)
      };
    }
  }

  throw new Error('Registration ID or captain phone number does not match.');
}

/**
 * Human-readable status messages.
 */
function getStatusMessage(status) {
  const value = clean(status).toUpperCase();

  const messages = {
    'PAYMENT PENDING': 'Your squad details are saved. Payment verification is pending.',
    'REGISTERED': 'Your payment has been verified. Your squad is officially registered.',
    'REJECTED': 'This registration has been rejected. Please contact the DAKOR team.',
    'CANCELLED': 'This registration has been cancelled. Please contact the DAKOR team.'
  };

  return messages[value] || 'Your registration status: ' + status;
}

/**
 * Validate registration input.
 */
function validateRegistration(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Registration details are missing.');
  }

  ['squadName', 'captainName', 'phone', 'email'].forEach(function(key) {
    if (!clean(data[key])) {
      throw new Error('Please enter ' + key + '.');
    }
  });

  if (!/^[0-9]{10}$/.test(normalizePhone(data.phone))) {
    throw new Error('Captain phone number must contain exactly 10 digits.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(data.email))) {
    throw new Error('Please enter a valid email address.');
  }

  if (data.consent !== true) {
    throw new Error('Please accept the tournament terms and conditions.');
  }

  if (!Array.isArray(data.players) || data.players.length !== 4) {
    throw new Error('Exactly four players are required.');
  }

  data.players.forEach(function(player, index) {
    if (!player || !clean(player.ign) || !clean(player.uid)) {
      throw new Error(
        'Enter the IGN and UID for player ' + (index + 1) + '.'
      );
    }

    if (clean(player.uid).length > 24) {
      throw new Error('Player ' + (index + 1) + ' UID is too long.');
    }
  });
}

/**
 * JSON response helper.
 */
function jsonOutput(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Input normalization and spreadsheet safety.
 */
function clean(value) {
  return String(value == null ? '' : value)
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, '');
}

function normalizeName(value) {
  return clean(value).toLowerCase().replace(/\s+/g, ' ');
}

function normalizePhone(value) {
  return clean(value).replace(/\D/g, '');
}

function normalizeEmail(value) {
  return clean(value).toLowerCase();
}

function normalizeUid(value) {
  return clean(value).toLowerCase();
}

function safeCell(value) {
  const cleaned = clean(value);
  return /^[=+\-@]/.test(cleaned) ? "'" + cleaned : cleaned;
}
