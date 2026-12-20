/* =====================================================================
   Jayhind Foundation Trust · Adarsh High School: Website Admin Backend
   ---------------------------------------------------------------------
   Google Apps Script, bound to the Google Sheet "Jayhind Website Data".
   It provides:
     1. The ADMIN PANEL (Admin.html): staff log in with Google.
     2. A small DATA SERVICE that the website reads (notices, gallery,
        exams, fees, sections) and the student fee lookup.
   Storage: Google Sheets (data) + Google Drive (files & photos). Cost: ₹0.

   Setup: see admin-backend/SETUP.md. Run setup() once, then deploy.
   You do not need to change anything in this file.
   ===================================================================== */

var APP_VERSION = '1.3'; // shown by ?action=ping: check that both deployments run the newest version
var TZ = 'Asia/Kolkata';

/* ---------- Sheet layouts (first row = these column keys) ---------- */
var SHEETS = {
  Settings:     ['key', 'value', 'note'],
  Notices:      ['id', 'date', 'title', 'title_hi', 'tag', 'tag_hi', 'link', 'fileId', 'site', 'visible', 'createdOn'],
  Events:       ['id', 'date', 'title', 'title_hi', 'details', 'details_hi', 'site', 'visible'],
  Exams:        ['id', 'exam', 'exam_hi', 'class', 'date', 'subject', 'subject_hi', 'time', 'visible'],
  Downloads:    ['id', 'date', 'title', 'title_hi', 'category', 'link', 'fileId', 'site', 'visible'],
  Albums:       ['id', 'title', 'title_hi', 'date', 'site', 'folderId', 'coverId', 'visible', 'order'],
  Photos:       ['id', 'albumId', 'fileId', 'caption', 'order', 'createdOn'],
  Sections:     ['id', 'title', 'title_hi', 'body', 'body_hi', 'imageId', 'buttonText', 'buttonText_hi', 'buttonLink', 'placement', 'site', 'order', 'visible', 'slug'],
  FeeStructure: ['class', 'admission', 'tuition', 'exam', 'annual', 'other', 'note'],
  Transport:    ['id', 'route', 'route_hi', 'monthly', 'visible'],
  Students:     ['id', 'name', 'father', 'mother', 'dob', 'gender', 'class', 'section', 'mobile', 'address', 'hostel', 'route',
                 'feeFrom', 'feeTo', 'newAdmission', 'concession', 'concessionNote', 'session', 'status', 'formRow', 'notes', 'createdOn', 'updatedOn', 'email'],
  Verifications: ['token', 'email', 'createdOn'],
  Payments:     ['receipt', 'date', 'studentId', 'session', 'amount', 'mode', 'head', 'remarks', 'status', 'enteredBy', 'createdOn']
};
var KEY_COL = { Settings: 'key', FeeStructure: 'class', Payments: 'receipt' }; // default key column is "id"
var EDITABLE = ['Notices', 'Events', 'Exams', 'Downloads', 'Albums', 'Sections', 'Transport', 'Students', 'Payments'];

var DEFAULT_SETTINGS = [
  ['schoolName', 'Adarsh High School', 'Shown on receipts'],
  ['schoolName_hi', 'आदर्श हाई स्कूल', ''],
  ['schoolAddress', 'Village & Post Pahariya, Block Panwari, District Mahoba (UP) – 210429', 'Shown on receipts'],
  ['schoolPhone', '+91 94502 74153', 'Shown on receipts'],
  ['session', '2027-28', 'Current academic session'],
  ['sessionStart', '2027-04', 'First month of fees (YYYY-MM)'],
  ['sessionEnd', '2028-03', 'Last month of fees (YYYY-MM)'],
  ['admissionsOpen', 'Yes', 'Yes / No'],
  ['admissionsText', 'Admissions open for session 2027–28', ''],
  ['admissionsText_hi', 'सत्र 2027–28 के लिए प्रवेश प्रारंभ', ''],
  ['admissionFormUrl', '', 'Filled automatically by setup()'],
  ['admissionFormEditUrl', '', 'Filled automatically by setup()'],
  ['admissionFormId', '', 'Filled automatically by setup()'],
  ['hostelMonthly', '0', 'Boys hostel fee per month (₹)'],
  ['hostelOneTime', '0', 'Hostel admission / security, one-time (₹)'],
  ['hostelNote', 'Hostel is available for boys only.', ''],
  ['hostelNote_hi', 'छात्रावास केवल छात्रों (बालकों) के लिए उपलब्ध है।', ''],
  ['feeNote', 'Fees are payable at the school office. Please keep your receipt.', ''],
  ['feeNote_hi', 'शुल्क विद्यालय कार्यालय में जमा करें। कृपया रसीद संभाल कर रखें।', ''],
  ['studentIdPrefix', 'AHS', 'Student IDs look like AHS-2027-0001'],
  ['lastStudentNo', '0', 'Do not edit: used for unique student IDs'],
  ['lastReceiptNo', '0', 'Do not edit: used for receipt numbers'],
  ['admins', '', 'Extra admin Gmail addresses, comma separated (managed from the Admin Panel)'],
  ['folderId', '', 'Google Drive folder for website files (filled by setup)'],
  ['websiteUrl', 'https://jayhindfoundationtrust.github.io/adarsh-high-school/index.html', '']
];

var FEE_HEADS = [
  ['admission', 'Admission fee (one-time, new students)', 'प्रवेश शुल्क (एकमुश्त, नए विद्यार्थी)'],
  ['tuition', 'Tuition fee (per month)', 'शिक्षण शुल्क (प्रति माह)'],
  ['exam', 'Exam fee (per year)', 'परीक्षा शुल्क (वार्षिक)'],
  ['annual', 'Annual charges (per year)', 'वार्षिक शुल्क'],
  ['other', 'Other charges (per year)', 'अन्य शुल्क (वार्षिक)']
];

/* =====================================================================
   SETUP: run once from the Apps Script editor (Run ▶ setup)
   ===================================================================== */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open this script from the Google Sheet (Extensions → Apps Script) and run again.');
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SSID', ss.getId());
  resetCaches_(); forgetSettings_(); _ss = ss; // use this one spreadsheet object everywhere during setup
  props.setProperty('OWNER', Session.getEffectiveUser().getEmail().toLowerCase());

  Object.keys(SHEETS).forEach(function (name) { ensureSheet_(ss, name, SHEETS[name]); });

  // remove the default empty "Sheet1" (done early, before anything else reads the sheets)
  var s1 = ss.getSheetByName('Sheet1');
  if (s1 && ss.getSheets().length > 1 && s1.getLastRow() === 0) { ss.deleteSheet(s1); SpreadsheetApp.flush(); _sheets = {}; }

  // default settings (only adds missing keys)
  var settings = readRows_('Settings');
  var have = {};
  settings.forEach(function (r) { have[r.key] = true; });
  DEFAULT_SETTINGS.forEach(function (d) { if (!have[d[0]]) appendRow_('Settings', { key: d[0], value: d[1], note: d[2] }); });

  // fee structure rows for class 1..10
  if (readRows_('FeeStructure').length === 0) {
    for (var c = 1; c <= 10; c++) appendRow_('FeeStructure', { 'class': String(c), admission: '0', tuition: '0', exam: '0', annual: '0', other: '0', note: '' });
  }
  if (readRows_('Transport').length === 0) {
    appendRow_('Transport', { id: newId_(), route: 'Route 1 – [village names]', route_hi: 'मार्ग 1 – [गाँवों के नाम]', monthly: '0', visible: 'Yes' });
  }

  // Drive folders
  var folder = rootFolder_();
  ['Notices', 'Downloads', 'Gallery', 'Sections'].forEach(function (n) { subFolder_(folder, n); });

  // Admission Google Form
  if (!getSetting_('admissionFormId')) createAdmissionForm_();
  upgradeAdmissionForm_(); // adds the email + verification-number questions (email OTP)

  resetCaches_(); forgetSettings_(); // re-read after the form added its responses tab
  bumpVersion_();
  Logger.log('Setup complete. Admission form: ' + getSetting_('admissionFormUrl'));
  return 'OK';
}

function ensureSheet_(ss, name, cols) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  if (!head[0]) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#0f2c52').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  } else {
    cols.forEach(function (c) { // add any new columns at the end
      if (head.indexOf(c) < 0) { var n = sh.getLastColumn() + 1; sh.getRange(1, n).setValue(c).setFontWeight('bold').setBackground('#0f2c52').setFontColor('#ffffff'); }
    });
  }
  sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getLastColumn(), cols.length)).setNumberFormat('@'); // keep everything as plain text
  delete _heads[name]; delete _sheets[name];
  return sh;
}

/* =====================================================================
   WEB ENTRY POINTS
   ===================================================================== */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'data') return json_(publicData_());
  if (p.action === 'ping') return json_({ ok: true, version: APP_VERSION });
  return adminPage_();
}

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }
  if (body.action === 'fee') return json_(feeLookup_(body.id, body.dob));
  if (body.action === 'otp_send') return json_(otpSend_(body.email));
  if (body.action === 'otp_verify') return json_(otpVerify_(body.email, body.code));
  return json_({ ok: false, error: 'unknown_action' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function adminPage_() {
  var me = currentEmail_();
  if (!isAdmin_()) {
    var t = HtmlService.createHtmlOutput(
      '<div style="font-family:system-ui,sans-serif;max-width:560px;margin:60px auto;padding:24px;border:1px solid #ddd;border-radius:12px">' +
      '<h2 style="color:#0f2c52">Admin Panel – Access needed</h2>' +
      '<p>' + (me ? 'You are signed in as <b>' + me + '</b>, which is not an admin.' : 'Please open the <b>Admin Panel link</b> (not the website data link) and sign in with your Google account.') + '</p>' +
      '<p>Ask the main admin to add your Gmail address in <b>Admin Panel → Settings → Admins</b>.</p>' +
      '<hr><p>आप इस पैनल के एडमिन नहीं हैं। मुख्य एडमिन से अपना Gmail पता <b>Settings → Admins</b> में जुड़वाएँ।</p></div>');
    return t.setTitle('Admin Panel');
  }
  return HtmlService.createTemplateFromFile('Admin').evaluate()
    .setTitle('Admin Panel – Adarsh High School')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* =====================================================================
   AUTH
   ===================================================================== */
function currentEmail_() { return String(Session.getActiveUser().getEmail() || '').toLowerCase(); }
function ownerEmail_() { return String(PropertiesService.getScriptProperties().getProperty('OWNER') || '').toLowerCase(); }
function adminList_() {
  return String(getSetting_('admins') || '').split(/[,;\s]+/).map(function (s) { return s.trim().toLowerCase(); }).filter(String);
}
function isAdmin_() {
  var me = currentEmail_();
  if (!me) return false;
  if (me === ownerEmail_()) return true;
  try { return adminList_().indexOf(me) >= 0; } catch (e) { return false; } // no access to the sheet = not an admin
}
function requireAdmin_() { if (!isAdmin_()) throw new Error('Not authorised. Please sign in with an admin Google account.'); }
function requireOwner_() { if (currentEmail_() !== ownerEmail_()) throw new Error('Only the main admin (' + ownerEmail_() + ') can do this.'); }

/* =====================================================================
   SHEET HELPERS
   ===================================================================== */
var _ss = null, _cache = {}, _sheets = {}, _heads = {}, _settingsFromCache = false;
function ss_() {
  if (_ss) return _ss;
  var active = null;
  try { active = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { /* not available */ }
  var id = PropertiesService.getScriptProperties().getProperty('SSID');
  _ss = active && (!id || active.getId() === id) ? active : (id ? SpreadsheetApp.openById(id) : active);
  return _ss;
}
function sheet_(name) {
  if (_sheets[name]) return _sheets[name];
  var sh = ss_().getSheetByName(name);
  if (!sh) throw new Error('Sheet "' + name + '" is missing. Run setup() again.');
  return (_sheets[name] = sh);
}
function resetCaches_() { _ss = null; _cache = {}; _sheets = {}; _heads = {}; }
/* Settings are read on every action (admin check), so they are also kept in
   Google's fast cache for 5 minutes and refreshed whenever they change. */
var SETTINGS_CACHE = 'settings_rows_v1';
function forgetSettings_() { try { CacheService.getScriptCache().remove(SETTINGS_CACHE); } catch (e) { /* ignore */ } }
function cellStr_(v, key) {
  if (v instanceof Date) {
    if (/^(feeFrom|feeTo|sessionStart|sessionEnd)$/.test(key || '')) return Utilities.formatDate(v, TZ, 'yyyy-MM');
    return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  }
  return v === null || v === undefined ? '' : String(v);
}
function readRows_(name) {
  if (_cache[name]) return _cache[name];
  if (name === 'Settings') {
    try { var hit = CacheService.getScriptCache().get(SETTINGS_CACHE); if (hit) { _settingsFromCache = true; return (_cache.Settings = JSON.parse(hit)); } } catch (e) { /* ignore */ }
    _settingsFromCache = false;
  }
  var sh = sheet_(name);
  var last = sh.getLastRow(), cols = sh.getLastColumn();
  if (last < 2 || cols < 1) return (_cache[name] = []);
  var vals = sh.getRange(1, 1, last, cols).getValues();
  var head = vals[0].map(String);
  _heads[name] = head;
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var o = {}, empty = true;
    for (var j = 0; j < head.length; j++) { if (!head[j]) continue; o[head[j]] = cellStr_(vals[i][j], head[j]); if (o[head[j]] !== '') empty = false; }
    if (!empty) { o._row = i + 1; out.push(o); }
  }
  if (name === 'Settings') { try { CacheService.getScriptCache().put(SETTINGS_CACHE, JSON.stringify(out), 300); } catch (e) { /* ignore */ } }
  return (_cache[name] = out);
}
function headers_(name) {
  if (_heads[name]) return _heads[name];
  var sh = sheet_(name);
  return (_heads[name] = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String));
}
function changed_(name) { delete _cache[name]; if (name === 'Settings') forgetSettings_(); }
function rowArray_(name, obj) { return headers_(name).map(function (h) { return obj[h] === undefined || obj[h] === null ? '' : String(obj[h]); }); }
function appendRow_(name, obj) {
  var sh = sheet_(name);
  var row = rowArray_(name, obj);
  var r = sh.getLastRow() + 1;
  var max = sh.getMaxRows();
  if (r > max) { // sheet is full: add 500 empty plain-text rows
    sh.insertRowsAfter(max, 500);
    sh.getRange(max + 1, 1, 500, Math.max(sh.getMaxColumns(), row.length)).setNumberFormat('@');
  }
  sh.getRange(r, 1, 1, row.length).setValues([row]); // rows are already plain text (set in setup)
  changed_(name);
}
function updateRow_(name, rowNo, obj) {
  var sh = sheet_(name);
  var row = rowArray_(name, obj);
  sh.getRange(rowNo, 1, 1, row.length).setValues([row]);
  changed_(name);
}
function findRow_(name, key, value) {
  var rows = readRows_(name);
  for (var i = 0; i < rows.length; i++) if (String(rows[i][key]) === String(value)) return rows[i];
  return null;
}
function getSetting_(key) { var r = findRow_('Settings', 'key', key); return r ? r.value : ''; }
function freshSettings_() { if (_settingsFromCache) { delete _cache.Settings; forgetSettings_(); _settingsFromCache = false; } }
function setSetting_(key, value) {
  freshSettings_(); // always write using the real sheet, never the fast cache
  var r = findRow_('Settings', 'key', key);
  if (r) { r.value = String(value); updateRow_('Settings', r._row, r); }
  else appendRow_('Settings', { key: key, value: String(value), note: '' });
}
function settingsObj_() { var o = {}; readRows_('Settings').forEach(function (r) { o[r.key] = r.value; }); return o; }
function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function clean_(o) { var c = {}; Object.keys(o).forEach(function (k) { if (k.charAt(0) !== '_') c[k] = o[k]; }); return c; }
function isYes_(v) { return /^(yes|y|true|1|हाँ)$/i.test(String(v || '').trim()); }
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function bumpVersion_() { CacheService.getScriptCache().remove('public_v1'); }

/* ---------- Drive helpers ---------- */
function rootFolder_() {
  var id = getSetting_('folderId');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* recreate */ } }
  var f = DriveApp.createFolder('Jayhind Website Files');
  // keep it next to the spreadsheet
  try { var parent = DriveApp.getFileById(ss_().getId()).getParents(); if (parent.hasNext()) f.moveTo(parent.next()); } catch (e) { /* ignore */ }
  setSetting_('folderId', f.getId());
  return f;
}
function subFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function fileUrl_(id) { return id ? 'https://drive.google.com/file/d/' + id + '/view' : ''; }
function thumbUrl_(id, w) { return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 800) : ''; }

/* =====================================================================
   PUBLIC DATA (read by the website, cached for 5 minutes)
   ===================================================================== */
function publicData_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('public_v1');
  if (hit) return JSON.parse(hit);
  var vis = function (r) { return r.visible === '' || isYes_(r.visible); };
  var s = settingsObj_();
  var photos = readRows_('Photos');
  var data = {
    ok: true,
    updated: now_(),
    settings: {
      session: s.session, sessionStart: s.sessionStart, sessionEnd: s.sessionEnd,
      admissionsOpen: isYes_(s.admissionsOpen), admissionsText: s.admissionsText, admissionsText_hi: s.admissionsText_hi,
      hostelNote: s.hostelNote, hostelNote_hi: s.hostelNote_hi,
      feeNote: s.feeNote, feeNote_hi: s.feeNote_hi
    },
    notices: readRows_('Notices').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, tag: r.tag, tag_hi: r.tag_hi, link: r.link || fileUrl_(r.fileId), site: r.site || 'school' };
    }),
    events: readRows_('Events').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, details: r.details, details_hi: r.details_hi, site: r.site || 'school' };
    }),
    exams: readRows_('Exams').filter(vis).map(function (r) {
      return { exam: r.exam, exam_hi: r.exam_hi, 'class': r['class'], date: r.date, subject: r.subject, subject_hi: r.subject_hi, time: r.time };
    }),
    downloads: readRows_('Downloads').filter(vis).map(function (r) {
      return { date: r.date, title: r.title, title_hi: r.title_hi, category: r.category, link: r.link || fileUrl_(r.fileId), site: r.site || 'school' };
    }),
    albums: readRows_('Albums').filter(vis).sort(byOrder_).map(function (a) {
      var ph = photos.filter(function (p) { return p.albumId === a.id; }).sort(byOrder_);
      var cover = a.coverId || (ph[0] && ph[0].fileId) || '';
      return {
        id: a.id, title: a.title, title_hi: a.title_hi, date: a.date, site: a.site || 'school',
        cover: cover, link: a.folderId ? 'https://drive.google.com/drive/folders/' + a.folderId : '',
        photos: ph.map(function (p) { return { id: p.fileId, caption: p.caption }; })
      };
    }),
    sections: readRows_('Sections').filter(vis).sort(byOrder_).map(function (r) {
      return { slug: r.slug || r.id, title: r.title, title_hi: r.title_hi, body: r.body, body_hi: r.body_hi, image: r.imageId,
        buttonText: r.buttonText, buttonText_hi: r.buttonText_hi, buttonLink: r.buttonLink, placement: r.placement || 'home', site: r.site || 'school' };
    }),
    fees: feeConfig_(s)
  };
  try { var str = JSON.stringify(data); if (str.length < 95000) cache.put('public_v1', str, 300); } catch (e) { /* too big to cache */ }
  return data;
}
function byOrder_(a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); }

function feeConfig_(s) {
  s = s || settingsObj_();
  return {
    session: s.session, sessionStart: s.sessionStart, sessionEnd: s.sessionEnd,
    hostelMonthly: Number(s.hostelMonthly) || 0, hostelOneTime: Number(s.hostelOneTime) || 0,
    classes: readRows_('FeeStructure').map(function (r) {
      return { 'class': r['class'], admission: Number(r.admission) || 0, tuition: Number(r.tuition) || 0, exam: Number(r.exam) || 0,
        annual: Number(r.annual) || 0, other: Number(r.other) || 0, note: r.note };
    }),
    routes: readRows_('Transport').filter(function (r) { return r.visible === '' || isYes_(r.visible); })
      .map(function (r) { return { id: r.id, route: r.route, route_hi: r.route_hi, monthly: Number(r.monthly) || 0 }; })
  };
}

/* =====================================================================
   FEE CALCULATION (same logic is used on the website calculator)
   ===================================================================== */
function monthsBetween(from, to) {
  var out = [];
  if (!/^\d{4}-\d{1,2}$/.test(from || '') || !/^\d{4}-\d{1,2}$/.test(to || '')) return out;
  var a = from.split('-').map(Number), b = to.split('-').map(Number);
  var y = a[0], m = a[1], guard = 0;
  while ((y < b[0] || (y === b[0] && m <= b[1])) && guard++ < 36) {
    out.push(y + '-' + (m < 10 ? '0' : '') + m);
    m++; if (m > 12) { m = 1; y++; }
  }
  return out;
}

/**
 * st:   { class, hostel, route, feeFrom, feeTo, newAdmission, concession }
 * fees: feeConfig_() result
 * payments: [{ amount, status, date, receipt, mode }]
 */
function feeStatement(st, fees, payments) {
  var num = function (x) { return Number(String(x === undefined || x === null ? '' : x).replace(/[^\d.\-]/g, '')) || 0; };
  var yes = function (v) { return /^(yes|y|true|1|हाँ)$/i.test(String(v || '').trim()); };
  var cls = null;
  (fees.classes || []).forEach(function (c) { if (String(c['class']) === String(st['class'])) cls = c; });
  cls = cls || { admission: 0, tuition: 0, exam: 0, annual: 0, other: 0 };
  var route = null;
  (fees.routes || []).forEach(function (r) { if (st.route && (r.id === st.route || r.route === st.route)) route = r; });
  var from = st.feeFrom || fees.sessionStart, to = st.feeTo || fees.sessionEnd;
  var months = monthsBetween(from, to);
  var n = months.length;
  var hostel = yes(st.hostel), isNew = yes(st.newAdmission);
  var monthly = { tuition: num(cls.tuition), hostel: hostel ? num(fees.hostelMonthly) : 0, transport: route ? num(route.monthly) : 0 };
  var monthlyTotal = monthly.tuition + monthly.hostel + monthly.transport;

  var once = [];
  var add = function (arr, group, key, label, label_hi, amount) { if (amount) arr.push({ group: group, key: key, label: label, label_hi: label_hi, amount: amount }); };
  if (isNew) add(once, 'school', 'admission', 'Admission fee (one-time)', 'प्रवेश शुल्क (एकमुश्त)', num(cls.admission));
  add(once, 'school', 'exam', 'Exam fee (yearly)', 'परीक्षा शुल्क (वार्षिक)', num(cls.exam));
  add(once, 'school', 'annual', 'Annual charges', 'वार्षिक शुल्क', num(cls.annual));
  add(once, 'school', 'other', 'Other charges', 'अन्य शुल्क', num(cls.other));
  if (hostel && isNew) add(once, 'hostel', 'hostelOneTime', 'Hostel admission (one-time)', 'छात्रावास प्रवेश शुल्क (एकमुश्त)', num(fees.hostelOneTime));

  var lines = once.slice();
  add(lines, 'school', 'tuition', 'Tuition fee', 'शिक्षण शुल्क', monthly.tuition * n);
  add(lines, 'hostel', 'hostel', 'Hostel fee', 'छात्रावास शुल्क', monthly.hostel * n);
  add(lines, 'transport', 'transport', 'Transport fee' + (route ? ' (' + route.route + ')' : ''), 'परिवहन शुल्क' + (route ? ' (' + (route.route_hi || route.route) + ')' : ''), monthly.transport * n);
  lines.forEach(function (l) {
    if (l.key === 'tuition' || l.key === 'hostel' || l.key === 'transport') { l.perMonth = monthly[l.key]; l.months = n; }
  });
  var concession = Math.abs(num(st.concession));
  if (concession) lines.push({ group: 'school', key: 'concession', label: 'Concession / scholarship', label_hi: 'छूट / छात्रवृत्ति', amount: -concession });

  var groups = { school: 0, hostel: 0, transport: 0 };
  var total = 0;
  lines.forEach(function (l) { groups[l.group] = (groups[l.group] || 0) + l.amount; total += l.amount; });

  var valid = (payments || []).filter(function (p) { return String(p.status || '').toLowerCase() !== 'cancelled'; });
  var paid = 0;
  valid.forEach(function (p) { paid += num(p.amount); });

  // Schedule: one row for one-time/yearly charges, then one row per month.
  var onceTotal = 0;
  once.forEach(function (l) { onceTotal += l.amount; });
  var rows = [];
  if (onceTotal) rows.push({ key: 'start', label: 'At admission / yearly charges', label_hi: 'प्रवेश / वार्षिक शुल्क', due: onceTotal });
  months.forEach(function (m) { rows.push({ key: m, month: m, due: monthlyTotal }); });
  // concession reduces the last rows first; payments fill from the first row
  var c = concession;
  for (var i = rows.length - 1; i >= 0 && c > 0; i--) { var d = Math.min(c, rows[i].due); rows[i].concession = d; c -= d; }
  var left = paid;
  rows.forEach(function (r) {
    var need = r.due - (r.concession || 0);
    var p = Math.max(0, Math.min(left, need));
    left -= p;
    r.net = need; r.paid = p; r.balance = need - p;
    r.status = r.balance <= 0 ? 'paid' : (p > 0 ? 'partial' : 'due');
  });

  return {
    from: from, to: to, months: n, monthly: monthly, monthlyTotal: monthlyTotal,
    lines: lines, groups: groups, total: total, concession: concession,
    paid: paid, balance: total - paid, advance: left > 0 ? left : 0,
    rows: rows,
    payments: valid.map(function (p) { return { receipt: p.receipt, date: p.date, amount: num(p.amount), mode: p.mode, head: p.head }; })
  };
}

/* ---------- public student fee lookup (ID + date of birth) ---------- */
function feeLookup_(id, dob) {
  id = String(id || '').trim().toUpperCase();
  dob = String(dob || '').trim();
  if (!id || !dob) return { ok: false, error: 'missing' };
  var cache = CacheService.getScriptCache();
  var k = 'fail_' + id;
  var fails = Number(cache.get(k) || 0);
  if (fails >= 5) return { ok: false, error: 'locked' };
  var st = findRow_('Students', 'id', id);
  if (!st || normDate_(st.dob) !== normDate_(dob)) {
    cache.put(k, String(fails + 1), 900);
    return { ok: false, error: 'not_found' };
  }
  cache.remove(k);
  var s = settingsObj_();
  var session = st.session || s.session;
  var pays = readRows_('Payments').filter(function (p) { return p.studentId === st.id && (p.session || session) === session; });
  return {
    ok: true,
    student: { id: st.id, name: st.name, 'class': st['class'], section: st.section, hostel: st.hostel, route: st.route, session: session, status: st.status },
    statement: feeStatement(st, feeConfig_(s), pays),
    note: s.feeNote, note_hi: s.feeNote_hi, today: Utilities.formatDate(new Date(), TZ, 'yyyy-MM')
  };
}
function normDate_(d) {
  d = String(d || '').trim();
  var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(d);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(d);
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  return d;
}

/* =====================================================================
   ADMIN API (called from Admin.html with google.script.run)
   ===================================================================== */
function apiBootstrap() {
  requireAdmin_();
  var s = settingsObj_();
  var lists = {};
  EDITABLE.concat(['Photos', 'FeeStructure']).forEach(function (n) { lists[n] = readRows_(n).map(clean_); });
  return {
    me: currentEmail_(), owner: ownerEmail_(), isOwner: currentEmail_() === ownerEmail_(),
    admins: adminList_(), settings: s, lists: lists, feeHeads: FEE_HEADS,
    spreadsheetUrl: ss_().getUrl(), folderUrl: s.folderId ? 'https://drive.google.com/drive/folders/' + s.folderId : '',
    today: today_(), version: APP_VERSION,
    dash: (function () { try { return apiDashboard(); } catch (e) { return null; } })()
  };
}

function apiSave(name, obj) {
  requireAdmin_();
  if (EDITABLE.indexOf(name) < 0) throw new Error('Not editable: ' + name);
  return withLock_(function () {
    var key = KEY_COL[name] || 'id';
    var o = {};
    Object.keys(obj || {}).forEach(function (k) { if (SHEETS[name].indexOf(k) >= 0) o[k] = obj[k] === null || obj[k] === undefined ? '' : String(obj[k]).trim(); });
    var existing = o[key] ? findRow_(name, key, o[key]) : null;

    if (name === 'Students') {
      if (!o.name) throw new Error('Student name is required.');
      if (!o['class']) throw new Error('Class is required.');
      if (/girl|female|बालिका/i.test(o.gender || '') && isYes_(o.hostel)) throw new Error('Hostel is available for boys only.');
      o.updatedOn = now_();
      if (!existing) { o.id = nextStudentId_(); o.createdOn = now_(); if (!o.session) o.session = getSetting_('session'); if (!o.status) o.status = 'Active'; }
      else { o.id = existing.id; o.createdOn = existing.createdOn; } // ID never changes
    } else if (name === 'Payments') {
      if (existing) {
        // only status / remarks of an existing receipt may change (cancel), amount is locked
        existing.status = o.status || existing.status;
        existing.remarks = o.remarks !== undefined ? o.remarks : existing.remarks;
        updateRow_(name, existing._row, existing);
        bumpVersion_();
        return clean_(existing);
      }
      if (!o.studentId || !findRow_('Students', 'id', o.studentId)) throw new Error('Please choose a valid student.');
      if (!(Number(o.amount) > 0)) throw new Error('Amount must be more than 0.');
      o.receipt = nextReceiptNo_();
      o.session = o.session || getSetting_('session');
      o.date = o.date || today_();
      o.status = 'Valid';
      o.enteredBy = currentEmail_();
      o.createdOn = now_();
      appendRow_(name, o);
      return o;
    } else {
      if (!o[key]) o[key] = newId_();
      if (name === 'Notices' && !existing) o.createdOn = now_();
      if (name === 'Sections') o.slug = o.slug || slug_(o.title) || o.id;
      if (name === 'Albums' && !o.folderId) o.folderId = subFolder_(subFolder_(rootFolder_(), 'Gallery'), (o.title || 'Album') + ' – ' + o.id).getId();
    }
    if (existing) { var merged = clean_(existing); Object.keys(o).forEach(function (k) { merged[k] = o[k]; }); updateRow_(name, existing._row, merged); o = merged; }
    else appendRow_(name, o);
    bumpVersion_();
    return o;
  });
}

function apiDelete(name, id) {
  requireAdmin_();
  if (EDITABLE.indexOf(name) < 0 || name === 'Payments') throw new Error('Cannot delete from ' + name + '.');
  if (name === 'Students') throw new Error('Students are never deleted (their ID is permanent). Set status to "Left" instead.');
  return withLock_(function () {
    var key = KEY_COL[name] || 'id';
    var row = findRow_(name, key, id);
    if (!row) return true;
    if (name === 'Albums') {
      readRows_('Photos').filter(function (p) { return p.albumId === id; }).reverse().forEach(function (p) { trashFile_(p.fileId); sheet_('Photos').deleteRow(p._row); delete _cache.Photos; });
      if (row.folderId) { try { DriveApp.getFolderById(row.folderId).setTrashed(true); } catch (e) { /* ignore */ } }
      row = findRow_(name, key, id);
    }
    if (row.fileId) trashFile_(row.fileId);
    if (row.imageId) trashFile_(row.imageId);
    sheet_(name).deleteRow(row._row);
    delete _cache[name];
    bumpVersion_();
    return true;
  });
}

function apiSaveGrid(name, rows) {
  requireAdmin_();
  if (['FeeStructure'].indexOf(name) < 0) throw new Error('Not a grid: ' + name);
  return withLock_(function () {
    (rows || []).forEach(function (r) {
      var ex = findRow_(name, 'class', r['class']);
      var o = {};
      SHEETS[name].forEach(function (k) { o[k] = r[k] === undefined ? (ex ? ex[k] : '') : String(r[k]); });
      if (ex) updateRow_(name, ex._row, o); else appendRow_(name, o);
    });
    bumpVersion_();
    return readRows_(name).map(clean_);
  });
}

var SETTING_KEYS = ['session', 'sessionStart', 'sessionEnd', 'admissionsOpen', 'admissionsText', 'admissionsText_hi', 'admissionFormUrl',
  'hostelMonthly', 'hostelOneTime', 'hostelNote', 'hostelNote_hi', 'feeNote', 'feeNote_hi', 'schoolName', 'schoolName_hi',
  'schoolAddress', 'schoolPhone', 'websiteUrl', 'studentIdPrefix'];
function apiSaveSettings(obj) {
  requireAdmin_();
  return withLock_(function () {
    Object.keys(obj || {}).forEach(function (k) { if (SETTING_KEYS.indexOf(k) >= 0) setSetting_(k, obj[k]); });
    bumpVersion_();
    return settingsObj_();
  });
}

function apiAddAdmin(email) {
  requireOwner_();
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Please enter a valid Gmail address.');
  var list = adminList_();
  if (list.indexOf(email) < 0) list.push(email);
  setSetting_('admins', list.join(', '));
  DriveApp.getFileById(ss_().getId()).addEditor(email);
  rootFolder_().addEditor(email);
  return list;
}
function apiRemoveAdmin(email) {
  requireOwner_();
  email = String(email || '').trim().toLowerCase();
  var list = adminList_().filter(function (e) { return e !== email; });
  setSetting_('admins', list.join(', '));
  try { DriveApp.getFileById(ss_().getId()).removeEditor(email); } catch (e) { /* ignore */ }
  try { rootFolder_().removeEditor(email); } catch (e) { /* ignore */ }
  return list;
}

/* ---------- uploads ---------- */
function apiUpload(kind, name, mime, base64) {
  requireAdmin_();
  var folders = { notice: 'Notices', download: 'Downloads', section: 'Sections' };
  if (!folders[kind]) throw new Error('Unknown upload type.');
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'application/octet-stream', name || 'file');
  var f = subFolder_(rootFolder_(), folders[kind]).createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { fileId: f.getId(), url: fileUrl_(f.getId()), name: f.getName() };
}

function apiUploadPhoto(albumId, name, mime, base64) {
  requireAdmin_();
  var album = findRow_('Albums', 'id', albumId);
  if (!album) throw new Error('Album not found.');
  var folder;
  try { folder = DriveApp.getFolderById(album.folderId); } catch (e) { folder = subFolder_(subFolder_(rootFolder_(), 'Gallery'), album.title + ' – ' + album.id); }
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime || 'image/jpeg', name || 'photo.jpg');
  var f = folder.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var p = { id: newId_(), albumId: albumId, fileId: f.getId(), caption: '', order: String(Date.now()), createdOn: now_() };
  withLock_(function () { appendRow_('Photos', p); });
  bumpVersion_();
  return p;
}

function apiDeletePhoto(photoId) {
  requireAdmin_();
  return withLock_(function () {
    var p = findRow_('Photos', 'id', photoId);
    if (!p) return true;
    trashFile_(p.fileId);
    sheet_('Photos').deleteRow(p._row);
    delete _cache.Photos;
    bumpVersion_();
    return true;
  });
}

function trashFile_(id) { if (!id) return; try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { /* already gone */ } }
function slug_(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }

/* ---------- student IDs & receipt numbers (never reused) ---------- */
function nextStudentId_() {
  freshSettings_();
  var n = (Number(getSetting_('lastStudentNo')) || 0) + 1;
  setSetting_('lastStudentNo', n);
  var prefix = getSetting_('studentIdPrefix') || 'AHS';
  var year = Utilities.formatDate(new Date(), TZ, 'yyyy');
  var id = prefix + '-' + year + '-' + ('000' + n).slice(-4);
  while (findRow_('Students', 'id', id)) { n++; setSetting_('lastStudentNo', n); id = prefix + '-' + year + '-' + ('000' + n).slice(-4); }
  return id;
}
function nextReceiptNo_() {
  freshSettings_();
  var n = (Number(getSetting_('lastReceiptNo')) || 0) + 1;
  setSetting_('lastReceiptNo', n);
  return 'R-' + Utilities.formatDate(new Date(), TZ, 'yyyy') + '-' + ('0000' + n).slice(-5);
}

/* ---------- statements & dashboard ---------- */
function apiStatement(studentId) {
  requireAdmin_();
  var st = findRow_('Students', 'id', studentId);
  if (!st) throw new Error('Student not found.');
  var s = settingsObj_();
  var session = st.session || s.session;
  var pays = readRows_('Payments').filter(function (p) { return p.studentId === st.id && (p.session || session) === session; });
  return { student: clean_(st), statement: feeStatement(st, feeConfig_(s), pays), settings: s, today: Utilities.formatDate(new Date(), TZ, 'yyyy-MM') };
}

function apiDashboard() {
  requireAdmin_();
  var s = settingsObj_();
  var fees = feeConfig_(s);
  var students = readRows_('Students').filter(function (st) { return !st.status || st.status === 'Active'; });
  var pays = readRows_('Payments');
  var collected = 0, outstanding = 0, thisMonth = 0;
  var ym = Utilities.formatDate(new Date(), TZ, 'yyyy-MM');
  pays.forEach(function (p) {
    if (String(p.status).toLowerCase() === 'cancelled' || (p.session && p.session !== s.session)) return;
    collected += Number(p.amount) || 0;
    if (String(p.date).slice(0, 7) === ym) thisMonth += Number(p.amount) || 0;
  });
  var byClass = {};
  students.forEach(function (st) {
    var mine = pays.filter(function (p) { return p.studentId === st.id && (p.session || s.session) === s.session; });
    var stt = feeStatement(st, fees, mine);
    if (stt.balance > 0) outstanding += stt.balance;
    byClass[st['class']] = (byClass[st['class']] || 0) + 1;
  });
  return {
    students: students.length, hostel: students.filter(function (x) { return isYes_(x.hostel); }).length,
    transport: students.filter(function (x) { return !!x.route; }).length,
    collected: collected, thisMonth: thisMonth, outstanding: outstanding, byClass: byClass,
    notices: readRows_('Notices').length, requests: apiAdmissions().filter(function (r) { return !r.added; }).length,
    session: s.session
  };
}

/* =====================================================================
   ADMISSION GOOGLE FORM (class-wise)
   ===================================================================== */
var FQ = {
  cls: 'Class applying for / किस कक्षा में प्रवेश चाहिए',
  name: "Student's full name / विद्यार्थी का पूरा नाम",
  dob: 'Date of birth / जन्म तिथि',
  gender: 'Gender / लिंग',
  category: 'Category / वर्ग',
  father: "Father's name / पिता का नाम",
  mother: "Mother's name / माता का नाम",
  occupation: "Parent's occupation / अभिभावक का व्यवसाय",
  mobile: 'Mobile number / मोबाइल नंबर',
  whatsapp: 'WhatsApp number (if different) / व्हाट्सऐप नंबर (यदि अलग हो)',
  address: 'Full address (village, post, block, district, PIN) / पूरा पता (ग्राम, पोस्ट, विकासखंड, जनपद, पिन)',
  hostel: "Boys' hostel required? / क्या बालक छात्रावास चाहिए?",
  transport: 'School transport required? / क्या विद्यालय वाहन चाहिए?',
  pickup: 'Village / pick-up point for transport / वाहन हेतु गाँव / स्थान',
  prevSchool: 'Previous school name / पिछले विद्यालय का नाम',
  email: "Parent's email (verified on the school website) / अभिभावक का ईमेल (विद्यालय वेबसाइट पर सत्यापित)",
  vcode: 'Verification number / सत्यापन संख्या'
};

function createAdmissionForm_() {
  var s = settingsObj_();
  var form = FormApp.create('Admission Form – Adarsh High School / प्रवेश फ़ॉर्म – आदर्श हाई स्कूल');
  form.setDescription(
    'Adarsh High School, Village & Post Pahariya, Block Panwari, District Mahoba (UP). UP Board · Hindi medium · Class 1 to 10.\n' +
    'Session: ' + (s.session || '') + '. Please fill all details correctly. Bring original documents to the school office.\n\n' +
    'आदर्श हाई स्कूल, ग्राम एवं पोस्ट पहाड़िया, विकासखंड पनवाड़ी, जनपद महोबा (उ.प्र.)। कृपया सभी जानकारी सही भरें और मूल दस्तावेज़ विद्यालय कार्यालय में लाएँ।');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('Thank you! Your application has been received. The school office will contact you soon. Please bring the required documents to the office.\n\nधन्यवाद! आपका आवेदन प्राप्त हो गया है। विद्यालय कार्यालय शीघ्र ही आपसे संपर्क करेगा। कृपया आवश्यक दस्तावेज़ कार्यालय में लाएँ।');

  var yesNo = ['Yes / हाँ', 'No / नहीं'];
  var tcOpts = ['Yes / हाँ', 'No / नहीं', 'Will bring later / बाद में लाएँगे'];

  // Page 1: class
  var clsItem = form.addListItem().setTitle(FQ.cls).setRequired(true)
    .setHelpText('Choose the class. Questions for that class will follow. / कक्षा चुनें, उसी कक्षा के प्रश्न आगे आएँगे।');

  // Class 1
  var p1 = form.addPageBreakItem().setTitle('Class 1 details / कक्षा 1 विवरण')
    .setHelpText('Birth certificate is required for Class 1 (minimum age 6 years on 1 April). / कक्षा 1 हेतु जन्म प्रमाण पत्र आवश्यक है (1 अप्रैल को न्यूनतम आयु 6 वर्ष)।');
  form.addMultipleChoiceItem().setTitle('Has the child attended Anganwadi / pre-school? / क्या बच्चा आंगनवाड़ी / प्री-स्कूल गया है?').setChoiceValues(yesNo);
  form.addMultipleChoiceItem().setTitle('Birth certificate available? / क्या जन्म प्रमाण पत्र उपलब्ध है?').setChoiceValues(yesNo).setRequired(true);

  // Class 2–8
  var p28 = form.addPageBreakItem().setTitle('Class 2 to 8 details / कक्षा 2 से 8 विवरण');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Last class passed / उत्तीर्ण अंतिम कक्षा').setRequired(true);
  form.addTextItem().setTitle('Percentage / grade in last class / पिछली कक्षा में प्रतिशत / ग्रेड');
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Class 9
  var p9 = form.addPageBreakItem().setTitle('Class 9 details / कक्षा 9 विवरण');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Class 8 result (percentage / grade) / कक्षा 8 का परिणाम (प्रतिशत / ग्रेड)').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Board of previous school / पिछले विद्यालय का बोर्ड').setChoiceValues(['UP Board / यूपी बोर्ड', 'UP Basic Shiksha Parishad / बेसिक शिक्षा परिषद', 'CBSE', 'Other / अन्य']);
  form.addMultipleChoiceItem().setTitle('Optional subject preference / वैकल्पिक विषय').setChoiceValues(['Sanskrit / संस्कृत', 'Drawing / चित्रकला', 'Computer / कंप्यूटर']);
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Class 10
  var p10 = form.addPageBreakItem().setTitle('Class 10 details / कक्षा 10 विवरण')
    .setHelpText('Admission to Class 10 depends on UP Board rules for Class 9 registration. / कक्षा 10 में प्रवेश यूपी बोर्ड के कक्षा 9 पंजीकरण नियमों पर निर्भर है।');
  form.addTextItem().setTitle(FQ.prevSchool).setRequired(true);
  form.addTextItem().setTitle('Class 9 result (percentage) / कक्षा 9 का परिणाम (प्रतिशत)').setRequired(true);
  form.addTextItem().setTitle('UP Board Class 9 registration no. (if any) / यूपी बोर्ड कक्षा 9 पंजीकरण संख्या (यदि हो)');
  form.addMultipleChoiceItem().setTitle('Optional subject / वैकल्पिक विषय').setChoiceValues(['Sanskrit / संस्कृत', 'Drawing / चित्रकला', 'Computer / कंप्यूटर']);
  form.addParagraphTextItem().setTitle('Reason for changing school / विद्यालय बदलने का कारण');
  form.addMultipleChoiceItem().setTitle('Transfer Certificate (TC) available? / क्या टी.सी. उपलब्ध है?').setChoiceValues(tcOpts).setRequired(true);

  // Common: student
  var pStudent = form.addPageBreakItem().setTitle('Student details / विद्यार्थी का विवरण');
  form.addTextItem().setTitle(FQ.name).setHelpText('As in birth certificate / TC / जन्म प्रमाण पत्र / टी.सी. के अनुसार').setRequired(true);
  form.addDateItem().setTitle(FQ.dob).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.gender).setChoiceValues(['Boy / बालक', 'Girl / बालिका']).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.category).setChoiceValues(['General / सामान्य', 'OBC / पिछड़ा वर्ग', 'SC / अनुसूचित जाति', 'ST / अनुसूचित जनजाति']);

  // Common: parents
  form.addPageBreakItem().setTitle('Parent / guardian details / अभिभावक का विवरण');
  form.addTextItem().setTitle(FQ.father).setRequired(true);
  form.addTextItem().setTitle(FQ.mother).setRequired(true);
  form.addTextItem().setTitle(FQ.occupation);
  var mob = form.addTextItem().setTitle(FQ.mobile).setRequired(true);
  mob.setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[6-9][0-9]{9}$').setHelpText('Enter a 10-digit mobile number / 10 अंकों का मोबाइल नंबर लिखें').build());
  form.addTextItem().setTitle(FQ.whatsapp);
  form.addParagraphTextItem().setTitle(FQ.address).setRequired(true);

  // Common: facilities
  form.addPageBreakItem().setTitle('Facilities / सुविधाएँ').setHelpText('Hostel is for boys only. / छात्रावास केवल बालकों के लिए है।');
  form.addMultipleChoiceItem().setTitle(FQ.hostel).setChoiceValues(['Yes / हाँ', 'No / नहीं', 'Not applicable (girl) / लागू नहीं (बालिका)']).setRequired(true);
  form.addMultipleChoiceItem().setTitle(FQ.transport).setChoiceValues(yesNo).setRequired(true);
  form.addTextItem().setTitle(FQ.pickup);

  // Declaration
  form.addPageBreakItem().setTitle('Declaration / घोषणा');
  form.addCheckboxItem().setTitle('Declaration / घोषणा').setRequired(true)
    .setChoiceValues(['I confirm that the information given is correct and I will submit the original documents at the school office. / मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है और मूल दस्तावेज़ विद्यालय कार्यालय में जमा करूँगा/करूँगी।']);

  // Navigation: class choice → class section → student section
  var choices = [clsItem.createChoice('Class 1 / कक्षा 1', p1)];
  for (var c = 2; c <= 8; c++) choices.push(clsItem.createChoice('Class ' + c + ' / कक्षा ' + c, p28));
  choices.push(clsItem.createChoice('Class 9 / कक्षा 9', p9));
  choices.push(clsItem.createChoice('Class 10 / कक्षा 10', p10));
  clsItem.setChoices(choices);
  p28.setGoToPage(pStudent); // after Class 1 page → Student
  p9.setGoToPage(pStudent);  // after Class 2–8 page → Student
  p10.setGoToPage(pStudent); // after Class 9 page → Student
  // after Class 10 page the form continues to Student naturally

  // Responses go into this spreadsheet
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss_().getId());
  try { DriveApp.getFileById(form.getId()).moveTo(rootFolder_()); } catch (e) { /* ignore */ }

  setSetting_('admissionFormId', form.getId());
  setSetting_('admissionFormUrl', form.getPublishedUrl());
  setSetting_('admissionFormEditUrl', form.getEditUrl());
  SpreadsheetApp.flush();
  resetCaches_();
  // rename the responses tab
  ss_().getSheets().forEach(function (sh) {
    try { if (sh.getFormUrl() && sh.getFormUrl().indexOf(form.getId()) >= 0) sh.setName('Admission Requests'); } catch (e) { /* ignore */ }
  });
  return form.getPublishedUrl();
}

function apiCreateForm() { requireOwner_(); var u = createAdmissionForm_(); upgradeAdmissionForm_(); return u; }

/* =====================================================================
   EMAIL OTP for the online admission form (free: sent from this Gmail)
   Website → enter email → 6-digit code by email → verify → the website
   opens the Google Form with email + verification number filled in.
   The Admin Panel marks each application "Email verified" or not.
   ===================================================================== */
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function upgradeAdmissionForm_() {
  var id = getSetting_('admissionFormId');
  if (!id) return;
  var form = FormApp.openById(id);
  var titles = form.getItems().map(function (it) { return it.getTitle(); });
  if (titles.indexOf(FQ.vcode) < 0) {
    var v = form.addTextItem().setTitle(FQ.vcode).setRequired(true)
      .setHelpText('Filled automatically after you verify your email on the school website (Admissions → Apply Online). / विद्यालय वेबसाइट (प्रवेश → ऑनलाइन आवेदन) पर ईमेल सत्यापित करने के बाद अपने आप भर जाता है।');
    v.setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[A-Z0-9]{8}$')
      .setHelpText('Please verify your email on the school website first. / पहले विद्यालय वेबसाइट पर ईमेल सत्यापित करें।').build());
    form.moveItem(v.getIndex(), 0);
  }
  if (titles.indexOf(FQ.email) < 0) {
    var e = form.addTextItem().setTitle(FQ.email).setRequired(true);
    e.setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText('Enter a valid email / सही ईमेल लिखें').build());
    form.moveItem(e.getIndex(), 0);
  }
}

function otpSend_(email) {
  email = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 100) return { ok: false, error: 'bad_email' };
  if (!isYes_(getSetting_('admissionsOpen'))) return { ok: false, error: 'closed' };
  var cache = CacheService.getScriptCache();
  var sends = Number(cache.get('otp_n_' + email) || 0);
  if (sends >= 3) return { ok: false, error: 'too_many' };          // max 3 codes per email per hour
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: false, error: 'quota' };
  var code = String(100000 + Math.floor(Math.random() * 900000));
  cache.put('otp_' + email, code, 600);                               // valid 10 minutes
  cache.put('otp_n_' + email, String(sends + 1), 3600);
  cache.remove('otp_t_' + email);
  var s = settingsObj_();
  var name = s.schoolName || 'Adarsh High School', name_hi = s.schoolName_hi || 'आदर्श हाई स्कूल';
  MailApp.sendEmail({
    to: email,
    subject: name + ': admission verification code ' + code + ' / प्रवेश सत्यापन कोड',
    name: name,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#1c2433">' +
      '<p>Your verification code for the online admission form of <b>' + name + '</b> is:</p>' +
      '<p style="font-size:30px;letter-spacing:6px;font-weight:bold;color:#0f2c52">' + code + '</p>' +
      '<p>The code is valid for 10 minutes. If you did not ask for it, please ignore this email.</p><hr>' +
      '<p><b>' + name_hi + '</b> के ऑनलाइन प्रवेश फ़ॉर्म के लिए आपका सत्यापन कोड ऊपर दिया गया है। यह कोड 10 मिनट तक मान्य है। यदि आपने यह कोड नहीं माँगा है, तो इस ईमेल को अनदेखा करें।</p>' +
      '<p style="color:#5a6476">' + (s.schoolAddress || '') + ' · ' + (s.schoolPhone || '') + '</p></div>'
  });
  return { ok: true };
}

function otpVerify_(email, code) {
  email = String(email || '').trim().toLowerCase();
  code = String(code || '').replace(/\D/g, '');
  if (!EMAIL_RE.test(email) || code.length !== 6) return { ok: false, error: 'wrong_code' };
  var cache = CacheService.getScriptCache();
  var tries = Number(cache.get('otp_t_' + email) || 0);
  if (tries >= 5) return { ok: false, error: 'too_many' };
  var saved = cache.get('otp_' + email);
  if (!saved) return { ok: false, error: 'expired' };
  if (saved !== code) { cache.put('otp_t_' + email, String(tries + 1), 600); return { ok: false, error: 'wrong_code' }; }
  cache.remove('otp_' + email); cache.remove('otp_t_' + email);
  var token = Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
  withLock_(function () { appendRow_('Verifications', { token: token, email: email, createdOn: now_() }); });
  // Google Form link with email + verification number already filled in
  var form = FormApp.openById(getSetting_('admissionFormId'));
  var resp = form.createResponse();
  form.getItems(FormApp.ItemType.TEXT).forEach(function (it) {
    if (it.getTitle() === FQ.email) resp.withItemResponse(it.asTextItem().createResponse(email));
    if (it.getTitle() === FQ.vcode) resp.withItemResponse(it.asTextItem().createResponse(token));
  });
  return { ok: true, url: resp.toPrefilledUrl(), token: token };
}

/* ---------- admission requests (form responses) ---------- */
function responsesSheet_() {
  var formId = getSetting_('admissionFormId');
  var found = null;
  ss_().getSheets().forEach(function (sh) {
    if (found) return;
    try { var u = sh.getFormUrl(); if (u && (!formId || u.indexOf(formId) >= 0)) found = sh; } catch (e) { /* ignore */ }
  });
  return found || ss_().getSheetByName('Admission Requests');
}

function apiAdmissions() {
  requireAdmin_();
  var sh = responsesSheet_();
  if (!sh || sh.getLastRow() < 2) return [];
  var vals = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues();
  var head = vals[0].map(String);
  var col = function (title) { return head.indexOf(title); };
  var first = function (row, title) { // the same title can appear in several class sections
    for (var j = 0; j < head.length; j++) if (head[j] === title && row[j] !== '') return row[j];
    return '';
  };
  var added = {};
  readRows_('Students').forEach(function (s) { if (s.formRow) added[s.formRow] = s.id; });
  var tokens = {};
  readRows_('Verifications').forEach(function (v) { tokens[String(v.token).toUpperCase()] = String(v.email).toLowerCase(); });
  // a verification number may be used for ONE application: the earliest one counts
  var firstUse = {};
  for (var k = 1; k < vals.length; k++) {
    var t = String(first(vals[k], FQ.vcode)).toUpperCase();
    if (t && !firstUse[t]) firstUse[t] = k;
  }
  var out = [];
  for (var i = vals.length - 1; i >= 1; i--) {
    var r = vals[i];
    if (!r[0]) continue;
    var rowNo = String(i + 1);
    var cls = String(r[col(FQ.cls)] || '').replace(/^Class\s*(\d+).*$/, '$1');
    var dob = first(r, FQ.dob);
    out.push({
      row: rowNo, time: cellStr_(r[0]), 'class': cls, name: first(r, FQ.name), dob: dob instanceof Date ? Utilities.formatDate(dob, TZ, 'yyyy-MM-dd') : String(dob),
      gender: /girl|बालिका/i.test(first(r, FQ.gender)) ? 'Girl' : (first(r, FQ.gender) ? 'Boy' : ''),
      father: first(r, FQ.father), mother: first(r, FQ.mother), mobile: String(first(r, FQ.mobile)), address: first(r, FQ.address),
      hostel: /^yes/i.test(first(r, FQ.hostel)) ? 'Yes' : 'No', transport: /^yes/i.test(first(r, FQ.transport)) ? 'Yes' : 'No',
      pickup: first(r, FQ.pickup), prevSchool: first(r, FQ.prevSchool), added: added[rowNo] || '',
      email: String(first(r, FQ.email)).toLowerCase(),
      verified: !!first(r, FQ.vcode) && tokens[String(first(r, FQ.vcode)).toUpperCase()] === String(first(r, FQ.email)).toLowerCase()
        && firstUse[String(first(r, FQ.vcode)).toUpperCase()] === i,
      reused: !!first(r, FQ.vcode) && firstUse[String(first(r, FQ.vcode)).toUpperCase()] !== i
    });
  }
  return out;
}

/* =====================================================================
   DEMO DATA: to test every feature, then remove it again.
   Run loadDemoData() from the Apps Script editor (choose it next to ▶ Run).
   Everything it adds is marked DEMO. Run removeDemoData() to delete it.
   Demo students use IDs DEMO-0001 / DEMO-0002, so real student IDs
   (AHS-…) and receipt numbers are NOT used up.
   ===================================================================== */
function loadDemoData() {
  var ss = ss_(); _cache = {};
  var s = settingsObj_();
  var today = today_();
  var y = Number(today.slice(0, 4));
  var d = function (offsetDays) { var t = new Date(); t.setDate(t.getDate() + offsetDays); return Utilities.formatDate(t, TZ, 'yyyy-MM-dd'); };
  withLock_(function () {
    appendRow_('Notices', { id: 'DEMO-N1', date: today, title: '[DEMO] Half-yearly exam date sheet released', title_hi: '[डेमो] अर्धवार्षिक परीक्षा कार्यक्रम जारी', tag: 'Exam', tag_hi: 'परीक्षा', link: '', fileId: '', site: 'school', visible: 'Yes', createdOn: now_() });
    appendRow_('Notices', { id: 'DEMO-N2', date: d(-3), title: '[DEMO] Winter vacation notice', title_hi: '[डेमो] शीतकालीन अवकाश सूचना', tag: 'Holiday', tag_hi: 'अवकाश', link: '', fileId: '', site: 'both', visible: 'Yes', createdOn: now_() });
    appendRow_('Events', { id: 'DEMO-E1', date: d(20), title: '[DEMO] Annual sports day', title_hi: '[डेमो] वार्षिक खेलकूद दिवस', details: 'On the school ground at 9 AM', details_hi: 'विद्यालय मैदान में प्रातः 9 बजे', site: 'both', visible: 'Yes' });
    [['10', 10, 'Hindi', 'हिंदी'], ['9', 10, 'Mathematics', 'गणित'], ['10', 11, 'Science', 'विज्ञान'], ['All', 12, 'Drawing', 'चित्रकला']].forEach(function (r, i) {
      appendRow_('Exams', { id: 'DEMO-X' + i, exam: '[DEMO] Half-Yearly Exam', exam_hi: '[डेमो] अर्धवार्षिक परीक्षा', 'class': r[0], date: d(r[1]), subject: r[2], subject_hi: r[3], time: '8:00 – 11:00 AM', visible: 'Yes' });
    });
    appendRow_('Downloads', { id: 'DEMO-D1', date: today, title: '[DEMO] School logo (sample file)', title_hi: '[डेमो] विद्यालय लोगो (नमूना फ़ाइल)', category: 'Other', link: 'https://jayhindfoundationtrust.github.io/adarsh-high-school/assets/images/logo-1000.png', fileId: '', site: 'school', visible: 'Yes' });
    appendRow_('Sections', { id: 'DEMO-S1', title: '[DEMO] Scholarship Scheme', title_hi: '[डेमो] छात्रवृत्ति योजना', body: 'This is a sample section made in the Admin Panel.\n\n- Shows on the home page\n- Also has its own page (link in the footer)', body_hi: 'यह एडमिन पैनल से बनाया गया नमूना अनुभाग है।\n\n- मुख्य पृष्ठ पर दिखता है\n- इसका अलग पेज भी है (फ़ुटर में लिंक)', imageId: '', buttonText: 'Contact us', buttonText_hi: 'संपर्क करें', buttonLink: 'contact.html', placement: 'both', site: 'both', order: '1', visible: 'Yes', slug: 'demo-scholarship' });
    var folder = subFolder_(subFolder_(rootFolder_(), 'Gallery'), '[DEMO] Sample Album – DEMO-A1');
    appendRow_('Albums', { id: 'DEMO-A1', title: '[DEMO] Sample Album (upload photos here)', title_hi: '[डेमो] नमूना एल्बम', date: today, site: 'both', folderId: folder.getId(), coverId: '', visible: 'Yes', order: '1' });

    // fees: only if not filled yet (all tuition = 0)
    var fs = readRows_('FeeStructure');
    if (fs.every(function (r) { return !(Number(r.tuition) > 0); })) {
      fs.forEach(function (r) {
        var c = Number(r['class']);
        updateRow_('FeeStructure', r._row, { 'class': r['class'], admission: String(400 + c * 100), tuition: String(250 + c * 50), exam: '200', annual: '500', other: '0', note: 'DEMO' });
      });
      setSetting_('hostelMonthly', '1500'); setSetting_('hostelOneTime', '2000');
    }
    appendRow_('Transport', { id: 'DEMO-R1', route: '[DEMO] Route – Pahariya, Panwari', route_hi: '[डेमो] मार्ग – पहाड़िया, पनवाड़ी', monthly: '400', visible: 'Yes' });

    var session = s.session || (y + '-' + String(y + 1).slice(2));
    appendRow_('Students', { id: 'DEMO-0001', name: '[DEMO] Ramesh Kumar', father: 'Shyam Lal', mother: 'Sita Devi', dob: '2012-05-14', gender: 'Boy', 'class': '9', section: 'A', mobile: '9999999999', address: 'Pahariya', hostel: 'Yes', route: '', feeFrom: s.sessionStart, feeTo: s.sessionEnd, newAdmission: 'Yes', concession: '1000', concessionNote: 'Merit', session: session, status: 'Active', formRow: '', notes: 'Demo student', createdOn: now_(), updatedOn: now_() });
    appendRow_('Students', { id: 'DEMO-0002', name: '[DEMO] Suresh Yadav', father: 'Mohan Yadav', mother: 'Geeta', dob: '2016-08-20', gender: 'Boy', 'class': '5', section: '', mobile: '9999999998', address: 'Panwari', hostel: 'No', route: 'DEMO-R1', feeFrom: s.sessionStart, feeTo: s.sessionEnd, newAdmission: 'No', concession: '0', concessionNote: '', session: session, status: 'Active', formRow: '', notes: 'Demo student', createdOn: now_(), updatedOn: now_() });
    appendRow_('Payments', { receipt: 'DEMO-R-1', date: today, studentId: 'DEMO-0001', session: session, amount: '9000', mode: 'Cash', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
    appendRow_('Payments', { receipt: 'DEMO-R-2', date: today, studentId: 'DEMO-0001', session: session, amount: '6000', mode: 'UPI', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
    appendRow_('Payments', { receipt: 'DEMO-R-3', date: today, studentId: 'DEMO-0002', session: session, amount: '2000', mode: 'Cash', head: 'All', remarks: 'Demo payment', status: 'Valid', enteredBy: 'demo', createdOn: now_() });
  });
  bumpVersion_();
  Logger.log('Demo data added. On the website → Fees → My Fee Status, try: ID DEMO-0001 + date of birth 14-05-2012, or DEMO-0002 + 20-08-2016. Run removeDemoData() to delete it.');
}

function removeDemoData() {
  _cache = {};
  var isDemo = function (name, r) {
    var key = r[KEY_COL[name] || 'id'] || '';
    return /^DEMO-/.test(key) || /^\[DEMO\]/.test(r.title || r.route || r.exam || '');
  };
  withLock_(function () {
    ['Notices', 'Events', 'Exams', 'Downloads', 'Sections', 'Albums', 'Transport', 'Students', 'Payments'].forEach(function (name) {
      readRows_(name).filter(function (r) { return isDemo(name, r); }).reverse().forEach(function (r) {
        if (name === 'Albums') {
          readRows_('Photos').filter(function (p) { return p.albumId === r.id; }).reverse().forEach(function (p) { trashFile_(p.fileId); sheet_('Photos').deleteRow(p._row); });
          delete _cache.Photos;
          if (r.folderId) { try { DriveApp.getFolderById(r.folderId).setTrashed(true); } catch (e) { /* ignore */ } }
        }
        sheet_(name).deleteRow(r._row);
      });
      delete _cache[name];
    });
  });
  bumpVersion_();
  Logger.log('Demo data removed. (Fee amounts filled by the demo, marked "DEMO" in the note column of FeeStructure, are kept: change them in Admin Panel → Fee Settings.)');
}
