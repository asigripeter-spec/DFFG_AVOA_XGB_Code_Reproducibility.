/**
 * Google Apps Script that receives form submissions and appends them
 * to a Google Sheet. Only the sheet's owner can see the data.
 * Setup steps are in README.md.
 */
const SHEET_NAME = 'Responses';

// Leave empty if this script was opened from the sheet (Extensions → Apps Script).
// If you created the script separately at script.google.com, paste your sheet's ID here:
// the long part of the sheet's address between /d/ and /edit.
const SPREADSHEET_ID = '';

function getSheet_() {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No sheet found: open the script from your sheet (Extensions → Apps Script) or set SPREADSHEET_ID');
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Submitted', 'Name', 'Age', 'Email']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Open the web app URL in your browser to check the setup.
function doGet() {
  try {
    const sheet = getSheet_();
    return json({ ok: true, message: 'Setup OK. Entries will go to: ' + sheet.getParent().getName() + ' → ' + SHEET_NAME });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};
    const name = String(p.name || '').trim().slice(0, 80);
    const age = String(p.age || '').trim();
    const email = String(p.email || '').trim().slice(0, 120);

    if (p.website) return json({ ok: true }); // spam trap
    if (name.length < 2) return json({ ok: false, error: 'Invalid name' });
    if (!/^\d{1,3}$/.test(age) || Number(age) > 130) return json({ ok: false, error: 'Invalid age' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'Invalid email' });

    // Prefix with ' so text starting with = + - @ is never run as a formula.
    const safe = s => (/^[=+\-@]/.test(s) ? "'" + s : s);
    getSheet_().appendRow([new Date(), safe(name), Number(age), safe(email)]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
