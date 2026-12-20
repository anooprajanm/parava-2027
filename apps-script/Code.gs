/**
 * Parava 2027 team registration: Google Apps Script backend.
 * Lives in the Apps Script project bound to the registration Google Sheet (club account).
 * Setup steps: apps-script/SETUP.md
 *
 *  POST  (web app)      a team submits the form on the site -> row in the sheet, files in Drive, emails
 *  GET   ?action=teams  public list for the site: Pending / Confirmed teams, name + city + logo only, plus a waitlist count
 *  onStatusEdit         Anand or Manu change Status -> the contact person is emailed
 *
 * Queue order is the server time a submission arrived ("Submitted" column), not the row order.
 * Slots: 24 = 2 host teams (HOSTS) + slots held for teams based outside India (HELD_SLOTS) + open slots.
 * Never delete rows: set Status to Withdrawn or Rejected instead, so IDs and the queue stay intact.
 */

const CFG = {
  sheet: 'Registrations',
  tz: 'Asia/Kolkata',
  cap: 24,
  players: 6,          // players' fees paid to register
  perPlayerINR: 2000,  // teams based in India
  perPlayerUSD: 25,    // teams based outside India
  maxProofMB: 5,
  maxLogoMB: 2,
};

// The host club's teams hold 2 of the 24 slots. setup() adds them as Confirmed rows (no emails are sent for them).
const HOSTS = [{ team: 'KoCatchis', city: 'Kochi' }, { team: 'KiduCatchis', city: 'Kochi' }];
const HOST_MARK = 'Host team';   // written in "Amount due" and "Notes" on host rows
// Slots held for teams based outside India: script property HELD_SLOTS (default 4).
// Set it to 0 on the day the held slots are released to the waitlist; the site updates within a minute.

const COLS = ['ID', 'Submitted (IST)', 'Status', 'Team', 'City', 'Based in', 'Country',
  'Contact name', 'Email', 'WhatsApp', 'Amount due', 'Payment reference', 'Payment proof', 'Logo',
  'Verified by', 'Notes (reason if rejected)', 'Last email sent'];
const C = Object.fromEntries(COLS.map((h, i) => [h, i + 1]));   // column numbers by header
const STATUSES = ['Pending', 'Confirmed', 'Waitlist', 'Rejected', 'Withdrawn'];
const PUBLIC = ['Pending', 'Confirmed', 'Waitlist'];

/* ---------- one-time setup: run from the editor (Run > setup) ---------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(CFG.sheet) || ss.insertSheet(CFG.sheet, 0);
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight('bold').setBackground('#FFF9C7');
  sh.setFrozenRows(1);
  sh.getRange(2, C['Submitted (IST)'], sh.getMaxRows() - 1, 1).setNumberFormat('dd mmm yyyy, hh:mm:ss');
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sh.getRange(2, C.Status, sh.getMaxRows() - 1, 1).setDataValidation(rule);

  const p = props();
  const defaults = {
    OPEN_AT: '2026-12-01T19:00:00+05:30',
    CLUB_EMAIL: Session.getEffectiveUser().getEmail(),
    SITE_URL: 'https://paravaultimate.com',
    CONTACTS: 'Anand (WhatsApp +91 88264 20897) or Manu (WhatsApp +91 94008 97108)',
    NEXT_ID: '1',
    HELD_SLOTS: '4',
  };
  Object.keys(defaults).forEach(k => { if (!p.getProperty(k)) p.setProperty(k, defaults[k]); });
  if (!p.getProperty('FOLDER_ID')) {
    p.setProperty('FOLDER_ID', DriveApp.createFolder('Parava 2027 registration files - ' + ss.getName()).getId());
  }
  addHosts();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'onStatusEdit').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onStatusEdit').forSpreadsheet(ss).onEdit().create();
  Logger.log('Setup done. Script properties: ' + JSON.stringify(p.getProperties(), null, 1));
}

// Adds the host teams as Confirmed rows if they are not in the sheet yet. Safe to run again.
function addHosts() {
  const p = props();
  HOSTS.forEach(h => {
    if (findActive(h.team)) return;
    const n = Number(p.getProperty('NEXT_ID') || '1');
    p.setProperty('NEXT_ID', String(n + 1));
    sheet().appendRow(['P27-' + String(n).padStart(3, '0'), new Date(), 'Confirmed', h.team, h.city, 'India', '',
      '', '', '', HOST_MARK, '', '', '', '', HOST_MARK, 'Confirmed (host team, no email)']);
  });
  CacheService.getScriptCache().remove('teams');
}
function isHost(r) { return r[C['Amount due'] - 1] === HOST_MARK; }
function heldSlots() { const v = props().getProperty('HELD_SLOTS'); const n = Number(v); return v !== null && v !== '' && isFinite(n) && n >= 0 ? n : 4; }

/* ---------- public list for the site ---------- */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'teams';
  if (action !== 'teams') return json({ ok: false, error: 'Unknown action.' });
  const cache = CacheService.getScriptCache();
  const hit = cache.get('teams');
  const out = hit ? JSON.parse(hit) : publicTeams();
  if (!hit) cache.put('teams', JSON.stringify(out), 30);
  out.now = Date.now();   // server clock: the site unlocks the form on this, not on the visitor's device clock
  return json(out);
}

function publicTeams() {
  const all = rows()
    .filter(r => PUBLIC.indexOf(r[C.Status - 1]) > -1)
    .map(r => ({
      status: r[C.Status - 1],
      team: String(r[C.Team - 1]),
      city: String(r[C.City - 1]),
      country: r[C['Based in'] - 1] === 'Outside India' ? String(r[C.Country - 1]) : '',
      logo: logoUrl(r[C.Logo - 1]),
      host: isHost(r),
      t: new Date(r[C['Submitted (IST)'] - 1]).getTime(),
    }))
    .sort((a, b) => a.t - b.t);
  const waitlist = all.filter(x => x.status === 'Waitlist').length;
  const list = all.filter(x => x.status !== 'Waitlist').map(x => { delete x.t; return x; });
  return { ok: true, cap: CFG.cap, held: heldSlots(), open: isOpen(), openAt: openAt().toISOString(), teams: list, waitlist: waitlist };
}

// New IDs from the form: P27- plus 4 unambiguous characters (A-H, J-N except L, P-Z, 2-9).
// A suffix of only digits is rejected so the ID cannot be read as a queue number.
// Already issued sequential IDs are never changed. NEXT_ID is not used here.
const ID_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newRegistrationId(taken) {
  for (let i = 0; i < 80; i++) {
    let suffix = '';
    for (let j = 0; j < 4; j++) suffix += ID_CHARS.charAt(Math.floor(Math.random() * ID_CHARS.length));
    if (/^[2-9]{4}$/.test(suffix)) continue;
    const id = 'P27-' + suffix;
    if (taken.indexOf(id) < 0) return id;
  }
  return null;
}

/* ---------- a team submits the form ---------- */
function doPost(e) {
  const arrived = new Date();                 // queue position is decided here, before any slow work
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, error: 'Something went wrong reading the form. Please try again.' }); }
  if (d.website) return json({ ok: true, id: 'P27-000', position: 0 });   // honeypot field: bots fill it, people never see it
  // The site retries when it gets no answer. Each submission carries one ID, and its result is kept for 6 hours,
  // so a retry of a submission that already went through gets the same answer instead of a second registration.
  const sid = typeof d.sid === 'string' && /^[\w-]{8,64}$/.test(d.sid) ? 'sid:' + d.sid : '';
  const cache = CacheService.getScriptCache();
  const done = sid && cache.get(sid);
  if (done) return json(JSON.parse(done));
  if (!isOpen()) return json({ ok: false, error: 'Registration opens on ' + fmt(openAt(), "d MMMM yyyy 'at' h:mm a") + ' IST.' });
  const problem = validate(d);
  if (problem) return json({ ok: false, error: problem });
  if (findActive(d.team)) return json({ ok: false, error: 'A team called "' + d.team.trim() + '" has already registered. If that is your team, message ' + props().getProperty('CONTACTS') + '.' });

  const india = d.based === 'India';
  const amount = india ? 'INR ' + (CFG.perPlayerINR * CFG.players).toLocaleString('en-IN') : 'USD ' + (CFG.perPlayerUSD * CFG.players);
  const folder = DriveApp.getFolderById(props().getProperty('FOLDER_ID'));
  // files are saved before taking the lock (the slow part), then renamed with the ID
  const proof = saveFile(folder, d.proof, 'new payment proof - ' + d.team, false);
  const logo = d.logo ? saveFile(folder, d.logo, 'new logo - ' + d.team, true) : null;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) return json({ ok: false, retry: true, error: 'Lots of teams are registering right now. Please press Register again in a minute.' });
  let id, position;
  try {
    const again = sid && cache.get(sid);   // an earlier attempt of this same submission finished while this one waited
    if (again) return json(JSON.parse(again));
    if (findActive(d.team)) return json({ ok: false, error: 'A team called "' + d.team.trim() + '" has already registered.' });
    id = newRegistrationId(rows().map(r => String(r[C.ID - 1])));
    if (!id) return json({ ok: false, retry: true, error: 'Lots of teams are registering right now. Please press Register again in a minute.' });
    sheet().appendRow([id, arrived, 'Pending', safe(d.team), safe(d.city), d.based, safe(india ? '' : d.country),
      safe(d.name), safe(d.email), safe(d.whatsapp), amount, safe(d.reference), proof.getUrl(), logo ? logo.getUrl() : '', '', '', '']);
    SpreadsheetApp.flush();
    position = rows().filter(r => !isHost(r) && PUBLIC.indexOf(r[C.Status - 1]) > -1 && new Date(r[C['Submitted (IST)'] - 1]) <= arrived).length;
    if (sid) cache.put(sid, JSON.stringify({ ok: true, id: id, position: position }), 21600);
  } finally {
    lock.releaseLock();
  }
  cache.remove('teams');
  proof.setName(proof.getName().replace(/^new /, id + ' '));
  if (logo) logo.setName(logo.getName().replace(/^new /, id + ' '));

  const contacts = props().getProperty('CONTACTS');
  const site = props().getProperty('SITE_URL');
  mail(d.email, 'Parava 2027: registration received for ' + d.team.trim() + ' (' + id + ')',
    'Hi ' + d.name.trim() + ',\n\n' +
    'We have received ' + d.team.trim() + "'s registration for Parava 2027.\n\n" +
    'Registration ID: ' + id + '\n' +
    'Registration payment: ' + amount + ' (reference ' + d.reference.trim() + ')\n\n' +
    'Your team now shows under "Awaiting verification" at ' + site + '/tournament.html#teams. ' +
    'Our team will check your payment and confirm your slot by email.\n\n' +
    'Questions about registration? Message ' + contacts + '.\n\n' +
    'Parava 2027\n2-4 April 2027, High Range Club, Munnar');
  mail(props().getProperty('CLUB_EMAIL'), 'New registration ' + id + ': ' + d.team.trim() + ' (' + d.city.trim() + ')',
    id + ' ' + d.team.trim() + ', ' + d.city.trim() + (india ? '' : ', ' + d.country.trim()) + '\n' +
    'Contact: ' + d.name.trim() + ', ' + d.email.trim() + ', ' + d.whatsapp.trim() + '\n' +
    'Paid: ' + amount + ', reference ' + d.reference.trim() + '\n' +
    'Queue position: ' + position + '\n\n' +
    'Verify and set Status in the sheet: ' + SpreadsheetApp.getActive().getUrl());
  return json({ ok: true, id: id, position: position });
}

function validate(d) {
  const s = v => (typeof v === 'string' ? v.trim() : '');
  if (['India', 'Outside India'].indexOf(d.based) < 0) return 'Choose where your team is based.';
  if (d.based === 'Outside India' && !s(d.country)) return 'Add your country.';
  if (s(d.team).length < 2 || s(d.team).length > 60) return 'Add your team name (up to 60 characters).';
  if (!s(d.city)) return 'Add your city.';
  if (!s(d.name)) return "Add the contact person's name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(d.email))) return 'Enter a valid email address.';
  const digits = s(d.whatsapp).replace(/\D/g, '').length;
  if (!/^\+?[\d\s-]+$/.test(s(d.whatsapp)) || digits < 8 || digits > 15) return 'Enter a WhatsApp number with country code, like +91 98765 43210.';
  if (s(d.reference).length < 4) return 'Add the UTR or transfer reference number.';
  if (d.ratio !== true) return 'Confirm your team will have at least 6 men and 6 women.';
  if (d.consent !== true) return 'Tick the box to agree to your team being listed on the site.';
  const f = fileProblem(d.proof, CFG.maxProofMB, /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/, 'payment proof');
  if (f) return f;
  if (d.logo) { const g = fileProblem(d.logo, CFG.maxLogoMB, /^image\/(jpeg|png|webp|svg\+xml)$/, 'logo'); if (g) return g; }
  return '';
}

function fileProblem(f, maxMB, types, label) {
  if (!f || !f.data) return 'Attach your ' + label + '.';
  if (!types.test(f.type || '')) return 'The ' + label + ' must be ' + (label === 'logo' ? 'a PNG, JPG, WebP or SVG image.' : 'an image or a PDF.');
  if (f.data.length * 0.75 > maxMB * 1024 * 1024) return 'The ' + label + ' must be under ' + maxMB + ' MB.';
  return '';
}

/* ---------- Anand or Manu change Status: email the contact person ---------- */
function onStatusEdit(e) {
  const r = e.range;
  if (r.getSheet().getName() !== CFG.sheet || r.getColumn() > C.Status || r.getLastColumn() < C.Status || r.getRow() < 2) return;
  CacheService.getScriptCache().remove('teams');
  const sh = r.getSheet();
  for (let row = r.getRow(); row <= r.getLastRow(); row++) {
    const v = sh.getRange(row, 1, 1, COLS.length).getValues()[0];
    const status = v[C.Status - 1];
    if (['Confirmed', 'Waitlist', 'Rejected'].indexOf(status) < 0) continue;
    if (String(v[C['Last email sent'] - 1]).indexOf(status + ' ') === 0) continue;   // already emailed for this status
    const who = e.user && e.user.getEmail ? e.user.getEmail() : '';
    if (who && !v[C['Verified by'] - 1]) sh.getRange(row, C['Verified by']).setValue(who);
    statusMail(v, status);
    sh.getRange(row, C['Last email sent']).setValue(status + ' ' + fmt(new Date(), 'd MMM yyyy, HH:mm'));
  }
}

function statusMail(v, status) {
  const team = v[C.Team - 1], id = v[C.ID - 1], to = v[C.Email - 1], name = v[C['Contact name'] - 1];
  const contacts = props().getProperty('CONTACTS');
  const site = props().getProperty('SITE_URL');
  const sign = '\n\nQuestions? Message ' + contacts + '.\n\nParava 2027\n2-4 April 2027, High Range Club, Munnar';
  let subject, body;
  if (status === 'Confirmed') {
    subject = 'Parava 2027: ' + team + ' is confirmed (' + id + ')';
    body = 'Hi ' + name + ',\n\n' + team + ' is confirmed for Parava 2027. We have verified your registration payment of ' + v[C['Amount due'] - 1] + '.\n\n' +
      'Next steps:\n' +
      '- We will add you to the captains\' WhatsApp group. Schedules and updates are shared there.\n' +
      '- The balance for players beyond the first 6 is due by a date we will announce on the captains\' group and at ' + site + '/register.html.\n\n' +
      'Your team now shows under "Confirmed" at ' + site + '/tournament.html#teams.';
  } else if (status === 'Waitlist') {
    subject = 'Parava 2027: ' + team + ' is on the waitlist (' + id + ')';
    body = 'Hi ' + name + ',\n\nAll the open team slots are taken, so ' + team + ' is on the waitlist. We have verified your payment of ' + v[C['Amount due'] - 1] + '. ' +
      'If a slot opens, or the slots held for teams from outside India are released, we will email you. If no slot opens, your payment is refunded in full.';
  } else {
    const reason = v[C['Notes (reason if rejected)'] - 1];
    subject = 'Parava 2027: we could not verify ' + team + "'s registration (" + id + ')';
    body = 'Hi ' + name + ',\n\nWe could not verify ' + team + "'s registration" + (reason ? ': ' + reason : '.') + '\n\n' +
      'We will contact you on WhatsApp to sort this out.';
  }
  mail(to, subject, body + sign);
}

/* ---------- helpers ---------- */
function props() { return PropertiesService.getScriptProperties(); }
function sheet() { return SpreadsheetApp.getActive().getSheetByName(CFG.sheet); }
function rows() { const sh = sheet(), n = sh.getLastRow() - 1; return n > 0 ? sh.getRange(2, 1, n, COLS.length).getValues() : []; }
function openAt() { return new Date(props().getProperty('OPEN_AT') || '2026-12-01T19:00:00+05:30'); }
function isOpen() { return new Date() >= openAt(); }
function fmt(d, pattern) { return Utilities.formatDate(d, CFG.tz, pattern); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function findActive(team) { const k = norm(team); return rows().some(r => PUBLIC.indexOf(r[C.Status - 1]) > -1 && norm(r[C.Team - 1]) === k); }
// stop "=", "+", "-", "@" at the start of a typed value being read by Sheets as a formula
function safe(v) { v = String(v || '').trim().slice(0, 200); return /^[=+\-@]/.test(v) ? "'" + v : v; }

function saveFile(folder, f, name, isPublic) {
  const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'image/heif': '.heif', 'image/svg+xml': '.svg', 'application/pdf': '.pdf' }[f.type] || '';
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(f.data), f.type, name + ext));
  if (isPublic) file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);   // logos show on the public site
  return file;
}

function logoUrl(cell) {
  const m = String(cell || '').match(/\/d\/([\w-]{20,})/) || String(cell || '').match(/[?&]id=([\w-]{20,})/);
  return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w400' : '';
}

function mail(to, subject, body) {
  try {
    MailApp.sendEmail({ to: to, subject: subject, body: body, name: 'Parava 2027', replyTo: props().getProperty('CLUB_EMAIL') });
  } catch (err) {
    console.error('Email to ' + to + ' failed: ' + err);
  }
}
