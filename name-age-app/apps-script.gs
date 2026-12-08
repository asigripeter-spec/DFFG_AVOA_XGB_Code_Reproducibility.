/**
 * Google Apps Script that receives form submissions and appends them
 * to the Google Sheet it is attached to. Only the sheet's owner can see the data.
 * Setup steps are in README.md.
 */
const SHEET_NAME = 'Responses';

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

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(['Submitted', 'Name', 'Age', 'Email']);
      sheet.setFrozenRows(1);
    }
    // Prefix with ' so text starting with = + - @ is never run as a formula.
    const safe = s => (/^[=+\-@]/.test(s) ? "'" + s : s);
    sheet.appendRow([new Date(), safe(name), Number(age), safe(email)]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: 'Server error' });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
