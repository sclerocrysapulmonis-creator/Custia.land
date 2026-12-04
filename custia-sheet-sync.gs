/**
 * CUSTIA — Report Admin & Q&A ↔ Google Sheets sync (Google Apps Script)
 *
 * SETUP (once):
 *  1. Create a Google Sheet → Extensions → Apps Script → paste this whole file → Save.
 *  2. Fill CUSTIA_TOKEN below (Admin board → "SHOW SHEET KEY").
 *  3. Run  setup  once (allow the permissions: Sheets, external requests, send e-mail).
 *     It creates the "Reports" and "Questions" tabs and a trigger that syncs every 5 minutes.
 *
 * HOW TO ANSWER:
 *  - Type in the "ANSWER (write here)" column. On the next sync (≤ 5 min) the answer is sent to the site.
 *  - Reports: the player sees the answer on the website (notice + "My reports").
 *  - Questions: the asker gets an e-mail from this Google account; the "E-MAILED" column is filled.
 *  - Answers written on the website Admin board also appear here.
 */
const SUPABASE_URL = 'https://mtupbtlqbjtladkogjrq.supabase.co';
const ANON_KEY = 'sb_publishable_BuroUNv_POvAOMO4Gf2JsQ_3o6sPyCu';   // public key (same as the website)
const CUSTIA_TOKEN = 'PASTE_THE_SHEET_KEY_HERE';                      // secret — from the Admin board
const MAIL_NAME = 'Prisoners of Custia';

const HEAD = ['CODE', 'CREATED', 'STATUS', 'DISCORD', 'ACCOUNT', 'E-MAIL', 'TOPIC', 'MESSAGE', 'ANSWER (write here)', 'ANSWERED BY', 'ANSWERED AT', 'E-MAILED'];
const COL = Object.fromEntries(HEAD.map((h, i) => [h, i + 1]));

function rpc_(name, args) {
  const r = UrlFetchApp.fetch(SUPABASE_URL + '/rest/v1/rpc/' + name, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY },
    payload: JSON.stringify(args || {})
  });
  if (r.getResponseCode() >= 300) throw new Error(name + ': ' + r.getContentText());
  return JSON.parse(r.getContentText() || 'null');
}

function sheet_(name) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidth(COL['MESSAGE'], 420); sh.setColumnWidth(COL['ANSWER (write here)'], 360);
    sh.getRange(2, COL['ANSWER (write here)'], 1000, 1).setBackground('#fff7d6');
    sh.getRange(2, COL['MESSAGE'], 1000, 2).setWrap(true);
  }
  return sh;
}

function setup() {
  sheet_('Reports'); sheet_('Questions');
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'sync') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sync').timeBased().everyMinutes(5).create();
  sync();
}

function sync() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    const list = rpc_('custia_sheet14_pull', { p_token: CUSTIA_TOKEN }) || [];
    const tabs = { report: sheet_('Reports'), question: sheet_('Questions') };
    const rowsOf = {};
    for (const k in tabs) {
      const sh = tabs[k], n = sh.getLastRow(); rowsOf[k] = {};
      if (n > 1) sh.getRange(2, 1, n - 1, HEAD.length).getValues().forEach((r, i) => { if (r[0]) rowsOf[k][r[0]] = { row: i + 2, vals: r }; });
    }
    const fmt = t => t ? Utilities.formatDate(new Date(t), 'Asia/Seoul', 'yyyy-MM-dd HH:mm') : '';
    for (const t of list) {
      const sh = tabs[t.kind]; if (!sh) continue;
      let ex = rowsOf[t.kind][t.code];
      if (!ex) {
        sh.appendRow([t.code, fmt(t.created_at), t.status, t.discord || '', t.username || 'guest', t.email || '', t.topic || '', t.body, t.answer || '', t.answered_by || '', fmt(t.answered_at), fmt(t.emailed_at)]);
        ex = { row: sh.getLastRow(), vals: sh.getRange(sh.getLastRow(), 1, 1, HEAD.length).getValues()[0] };
        rowsOf[t.kind][t.code] = ex;
      }
      const sheetAnswer = String(ex.vals[COL['ANSWER (write here)'] - 1] || '').trim();
      const dbAnswer = String(t.answer || '').trim();
      if (sheetAnswer && sheetAnswer !== dbAnswer) {                 // answered in the Sheet → send to the site
        rpc_('custia_sheet14_answer', { p_token: CUSTIA_TOKEN, p_code: t.code, p_answer: sheetAnswer, p_emailed: false });
        t.answer = sheetAnswer; t.status = t.status === 'open' ? 'answered' : t.status; t.answered_by = 'Google Sheet'; t.answered_at = new Date().toISOString();
      } else if (!sheetAnswer && dbAnswer) {                         // answered on the website → show here
        sh.getRange(ex.row, COL['ANSWER (write here)']).setValue(dbAnswer);
      }
      sh.getRange(ex.row, COL['STATUS']).setValue(t.status);
      sh.getRange(ex.row, COL['ANSWERED BY'], 1, 2).setValues([[t.answered_by || '', fmt(t.answered_at)]]);
      // Q&A: e-mail the answer once
      if (t.kind === 'question' && String(t.answer || '').trim() && !t.emailed_at && t.email) {
        MailApp.sendEmail({
          to: t.email, name: MAIL_NAME,
          subject: 'Custia Q&A · ' + t.code,
          body: 'Your question:\n' + t.body + '\n\n— Answer from the Custia team —\n' + t.answer + '\n\nTicket: ' + t.code + '\n(Please do not reply to this e-mail.)'
        });
        rpc_('custia_sheet14_answer', { p_token: CUSTIA_TOKEN, p_code: t.code, p_answer: null, p_emailed: true });
        sh.getRange(ex.row, COL['E-MAILED']).setValue(fmt(new Date()));
      } else if (t.emailed_at) sh.getRange(ex.row, COL['E-MAILED']).setValue(fmt(t.emailed_at));
    }
  } finally { lock.releaseLock(); }
}
