/**
 * Testimonials for the portfolio. Runs free in the owner's own Google account.
 *  1. The form on the website sends a testimonial here.
 *  2. It is saved as "waiting" and the owner gets an email with Allow and Don't allow.
 *  3. Only allowed testimonials are given to the website. The same email can change the decision later.
 *
 * Deploy: New deployment > Web app > Execute as: Me > Who has access: Anyone.
 * Names that end in _ cannot be called from a web page.
 */
var MAX_SAVED = 180;   // Google keeps up to 500 KB of properties
var MAX_WAITING = 30;  // stops a flood of emails

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true }); // hidden field that only robots fill in
    var t = {
      project: String(d.project || ''), quote: clean_(d.quote, 700), name: line_(d.name, 80), role: line_(d.role, 100),
      logo: d.logo === true, status: 'waiting', at: Date.now(), token: (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '')
    };
    if (!/^[a-z0-9-]{1,40}$/.test(t.project) || t.quote.length < 10 || !t.name || !t.role || d.ok !== true) return json_({ ok: false, error: 'missing' });
    lock.waitLock(15000);
    var all = all_(), waiting = all.filter(function (x) { return x.status === 'waiting'; });
    if (waiting.some(function (x) { return x.quote === t.quote && x.name === t.name; })) return json_({ ok: true });
    if (waiting.length >= MAX_WAITING) return json_({ ok: false, error: 'full' });
    if (all.length >= MAX_SAVED) {
      var old = all.filter(function (x) { return x.status === 'refused'; })[0];
      if (!old) return json_({ ok: false, error: 'full' });
      store_().deleteProperty('t_' + old.id);
    }
    t.id = Utilities.getUuid().replace(/-/g, '');
    save_(t);
    try { mail_(t); } catch (err) { store_().deleteProperty('t_' + t.id); throw err; }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'list') {
    return json_({ items: all_().filter(function (t) { return t.status === 'allowed'; }).reverse().map(function (t) {
      return { project: t.project, quote: t.quote, name: t.name, role: t.role };
    }) });
  }
  var t = find_(p.id, p.token);
  return page_(t ? review_(t, p.want) : '<h1>This link does not work</h1><p>Open it again from the email.</p>');
}

/** Called by the button on the review page. Works only with the secret token from the email. */
function decide(id, token, allow) {
  var t = find_(id, token);
  if (!t) throw new Error('Not found');
  t.status = allow === true ? 'allowed' : 'refused';
  save_(t);
  return t.status;
}

/** Optional: run this once in the editor to receive a test email. */
function sendTestEmail() {
  if (Session.getActiveUser().getEmail() !== Session.getEffectiveUser().getEmail()) return;
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Testimonial test', 'It works. New testimonials will arrive like this.');
}

function mail_(t) {
  var link = ScriptApp.getService().getUrl() + '?id=' + t.id + '&token=' + t.token + '&want=';
  var btn = 'display:inline-block;padding:14px 24px;border-radius:10px;font-weight:bold;text-decoration:none;margin:0 8px 8px 0;';
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    name: 'Portfolio',
    subject: 'New testimonial from ' + t.name,
    body: t.name + ' (' + t.role + ') wrote:\n\n' + t.quote + '\n\nAllow: ' + link + 'yes\nDon\'t allow: ' + link + 'no',
    htmlBody: '<div style="font:16px/1.6 sans-serif;color:#14204d;max-width:560px"><p>Someone wrote a testimonial for your portfolio:</p>' + quote_(t) +
      '<p><a style="' + btn + 'background:#1a7f4b;color:#fff" href="' + link + 'yes">Allow</a><a style="' + btn + 'background:#eceff6;color:#14204d" href="' + link + 'no">Don&#39;t allow</a></p>' +
      '<p style="color:#4d5a80;font-size:14px">It stays hidden until you allow it. You can change your decision later from this same email.</p></div>'
  });
}

function quote_(t) {
  return '<blockquote style="margin:16px 0;padding:16px 20px;border-left:4px solid #25ace3;background:#f3f6fb;white-space:pre-line">' + esc_(t.quote) +
    '</blockquote><p><b>' + esc_(t.name) + '</b><br>' + esc_(t.role) + '<br><small>Project: ' + esc_(t.project) +
    '<br>Organization name and logo: ' + (t.logo ? 'allowed' : 'not allowed') + '</small></p>';
}

function review_(t, want) {
  var yes = want !== 'no', now = { waiting: 'waiting for your decision', allowed: 'shown on your portfolio', refused: 'hidden' }[t.status];
  return '<h1>' + (yes ? 'Show this on your portfolio?' : 'Hide this from your portfolio?') + '</h1>' + quote_(t) + '<p id="s" role="status">Now: ' + now + '</p>' +
    '<button id="b" class="' + (yes ? 'y' : 'n') + '">' + (yes ? 'Yes, show it' : 'Yes, hide it') + '</button>' +
    '<script>var b=document.getElementById("b"),s=document.getElementById("s");b.onclick=function(){b.disabled=true;s.textContent="Saving…";' +
    'google.script.run.withSuccessHandler(function(r){b.hidden=true;s.textContent=r==="allowed"?"Allowed. It is now on your portfolio.":"Not allowed. It is hidden from your portfolio."})' +
    '.withFailureHandler(function(){b.disabled=false;s.textContent="Not saved. Please try again."}).decide("' + t.id + '","' + t.token + '",' + yes + ')}</script>';
}

function page_(html) {
  return HtmlService.createHtmlOutput('<style>body{font:18px/1.6 sans-serif;color:#14204d;max-width:560px;margin:32px auto;padding:0 20px}h1{font-size:1.5rem}' +
    'button{font:bold 1.1rem sans-serif;padding:14px 26px;border:0;border-radius:10px;color:#fff;cursor:pointer}.y{background:#1a7f4b}.n{background:#a3302a}button:disabled{opacity:.6}</style>' + html)
    .setTitle('Testimonial').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function store_() { return PropertiesService.getScriptProperties(); }
function save_(t) { store_().setProperty('t_' + t.id, JSON.stringify(t)); }
function all_() {
  var p = store_().getProperties();
  return Object.keys(p).filter(function (k) { return k.indexOf('t_') === 0; }).map(function (k) { return JSON.parse(p[k]); })
    .sort(function (a, b) { return a.at - b.at; });
}
function find_(id, token) {
  if (!/^[a-f0-9]{32}$/i.test(String(id || ''))) return null;
  var s = store_().getProperty('t_' + id), t = s && JSON.parse(s);
  return t && t.token === String(token) ? t : null;
}
function clean_(v, max) { return String(v || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max); }
function line_(v, max) { return clean_(v, 1000).replace(/\s+/g, ' ').slice(0, max); }
function esc_(v) { return String(v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
