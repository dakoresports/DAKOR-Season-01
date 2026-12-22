
const CONFIG = {
  SPREADSHEET_ID: '17ERftGqy8wla6Aq4Tn76NAM9pe8pfBWd_NV6EythFHw',
  SHEET_NAME: 'Registrations',
  ENTRY_FEE: 300,
  ID_PREFIX: 'DAKOR-S1-'
};

const HEADERS = [
  'Registration ID',
  'Registration Date',
  'Squad Name',
  'Captain Name',
  'Captain Mobile',
  'Captain Email',
  'Player 1 IGN',
  'Player 1 UID',
  'Player 2 IGN',
  'Player 2 UID',
  'Player 3 IGN',
  'Player 3 UID',
  'Player 4 IGN',
  'Player 4 UID',
  'Payment Amount',
  'Payment Status',
  'Registration Status',
  'Transaction ID',
  'Admin Remarks'
];

// GET: health check + JSONP status checker
function doGet(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    let result;

    if (p.action === 'status') {
      result = checkStatus(p.id, p.phone);
    } else {
      result = {
        success: true,
        service: 'DAKOR Season 01 Registration API',
        status: 'running'
      };
    }

    return outputResponse(result, p.callback);

  } catch (error) {
    return outputResponse({
      success: false,
      message: error.message
    }, e && e.parameter ? e.parameter.callback : '');
  }
}

// POST: accepts URL-encoded form data from website
function doPost(e) {
  try {
    let data = {};

    if (e && e.parameter && Object.keys(e.parameter).length) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    if (data.action !== 'register') {
      throw new Error('Invalid action.');
    }

    return outputResponse(registerSquad(data));

  } catch (error) {
    return outputResponse({
      success: false,
      message: error.message
    });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function registerSquad(data) {
  const required = [
    'squadName',
    'captainName',
    'captainMobile',
    'captainEmail',
    'player1IGN',
    'player1UID',
    'player2IGN',
    'player2UID',
    'player3IGN',
    'player3UID',
    'player4IGN',
    'player4UID'
  ];

  required.forEach(function(field) {
    if (!String(data[field] || '').trim()) {
      throw new Error('Missing required field: ' + field);
    }
  });

  const phone = String(data.captainMobile).replace(/\D/g, '');

  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error('Enter a valid 10-digit captain mobile number.');
  }

  const email = String(data.captainEmail).trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Enter a valid email address.');
  }

  const sheet = getSheet();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const lastRow = sheet.getLastRow();

    if (lastRow >= 2) {
      const existing = sheet
        .getRange(2, 1, lastRow - 1, HEADERS.length)
        .getValues();

      const squadName = String(data.squadName).trim().toLowerCase();

      const duplicate = existing.some(function(row) {
        return String(row[2]).trim().toLowerCase() === squadName ||
          String(row[4]).replace(/\D/g, '') === phone;
      });

      if (duplicate) {
        throw new Error(
          'This squad name or captain mobile is already registered.'
        );
      }
    }

    const registrationId = generateRegistrationId(sheet);

    const row = [
      registrationId,
      new Date(),
      String(data.squadName).trim(),
      String(data.captainName).trim(),
      phone,
      email,
      String(data.player1IGN).trim(),
      String(data.player1UID).trim(),
      String(data.player2IGN).trim(),
      String(data.player2UID).trim(),
      String(data.player3IGN).trim(),
      String(data.player3UID).trim(),
      String(data.player4IGN).trim(),
      String(data.player4UID).trim(),
      CONFIG.ENTRY_FEE,
      'PAYMENT PENDING',
      'PENDING',
      String(data.transactionId || '').trim(),
      ''
    ];

    sheet.appendRow(row);
    SpreadsheetApp.flush();

    return {
      success: true,
      registrationId: registrationId,
      paymentStatus: 'PAYMENT PENDING',
      registrationStatus: 'PENDING',
      message: 'Registration submitted successfully.'
    };

  } finally {
    lock.releaseLock();
  }
}

function generateRegistrationId(sheet) {
  const lastRow = sheet.getLastRow();
  let nextNumber = 1;

  if (lastRow >= 2) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();

    ids.forEach(function(item) {
      const match = String(item[0]).match(/DAKOR-S1-(\d+)/);

      if (match) {
        nextNumber = Math.max(
          nextNumber,
          Number(match[1]) + 1
        );
      }
    });
  }

  return CONFIG.ID_PREFIX + String(nextNumber).padStart(3, '0');
}

function checkStatus(id, phone) {
  if (!id || !phone) {
    throw new Error('Registration ID and captain mobile are required.');
  }

  const sheet = getSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return {
      success: false,
      message: 'No registrations found.'
    };
  }

  const rows = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getValues();

  const normalizedPhone = String(phone).replace(/\D/g, '');

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    if (
      String(row[0]).trim().toUpperCase() ===
        String(id).trim().toUpperCase() &&
      String(row[4]).replace(/\D/g, '') === normalizedPhone
    ) {
      return {
        success: true,
        registrationId: row[0],
        squadName: row[2],
        paymentStatus: row[15],
        registrationStatus: row[16],
        remarks: row[18] || ''
      };
    }
  }

  return {
    success: false,
    message: 'Registration not found. Check your details.'
  };
}

// JSONP for GET requests; JSON for other responses
function outputResponse(data, callback) {
  const json = JSON.stringify(data);

  if (callback) {
    if (!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
      throw new Error('Invalid callback.');
    }

    return ContentService
      .createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

// Run once manually if the sheet needs initialization
function setupDatabase() {
  const sheet = getSheet();
  Logger.log('Database ready: ' + sheet.getName());
}
