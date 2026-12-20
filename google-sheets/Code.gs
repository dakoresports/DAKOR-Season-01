// Google Apps Script: paste into Extensions > Apps Script in a private Google Sheet.
const SHEET_NAME = 'Registrations';
function doPost(e) {
  const body = JSON.parse(e.postData.contents || '{}');
  const expected = PropertiesService.getScriptProperties().getProperty('DAKOR_SYNC_SECRET');
  if (!expected || body.secret !== expected) return output({ok:false,error:'Unauthorized'});
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(['Registration ID','Squad','Captain','Phone','Email','Player 1 IGN','Player 1 UID','Player 2 IGN','Player 2 UID','Player 3 IGN','Player 3 UID','Player 4 IGN','Player 4 UID','Created At','Status']);
  const p = body.players || [];
  sh.appendRow([body.registrationId,body.squadName,body.captainName,body.phone,body.email,
    p[0]?.ign||'',p[0]?.uid||'',p[1]?.ign||'',p[1]?.uid||'',p[2]?.ign||'',p[2]?.uid||'',p[3]?.ign||'',p[3]?.uid||'',body.createdAt,body.status]);
  return output({ok:true});
}
function output(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);}