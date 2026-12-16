(function () {
  var KEY = 'gpdRecruitingDemo';
  var ALL = ['police_officer', 'dispatch', 'animal_control', 'administration'];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function save(state) { localStorage.setItem(KEY, JSON.stringify(state)); }
  function ensure() {
    return load() || { seeded: false, settings: { eventName: 'ECU Spring Career Fair', enabled: ALL.slice() }, leads: [] };
  }
  function iso(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function jobById(config, id) {
    return (config.jobs || []).filter(function (j) { return j.id === id; })[0] || null;
  }
  function seed(config) {
    var state = ensure();
    if (state.seeded) return state;
    state.seeded = true;
    state.settings = state.settings || { eventName: 'ECU Spring Career Fair', enabled: ALL.slice() };
    if (!state.settings.enabled || !state.settings.enabled.length) state.settings.enabled = ALL.slice();
    var existing = state.leads || [];
    state.leads = [
      { id: 'sample-due', sample: true, name: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '2525550101', jobId: 'police_officer', event: 'ECU Spring Career Fair', notes: 'Asked about dispatch shifts', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Demo', deliveryDetail: 'Sample — no email sent' },
      { id: 'sample-overdue', sample: true, name: 'Sam Ortiz', email: 'sam.ortiz@example.com', phone: '2525550102', jobId: 'dispatch', event: 'ECU Spring Career Fair', notes: 'Call after graduation', followUpDate: iso(-2), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Sent', deliveryDetail: 'Sample simulated status' },
      { id: 'sample-upcoming', sample: true, name: 'Riley Chen', email: 'riley.chen@example.com', phone: '2525550103', jobId: 'animal_control', event: 'Pitt Community College', notes: '', followUpDate: iso(12), followUpStatus: 'pending', contacted: true, contactedDate: iso(-1), applied: false, deliveryStatus: 'Failed', deliveryDetail: 'Sample simulated failure' },
      { id: 'sample-bounce', sample: true, name: 'Morgan Blake', email: 'morgan.blake@example.com', phone: '2525550104', jobId: 'administration', event: 'Downtown Open House', notes: 'Wants civilian records work', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: true, deliveryStatus: 'Bounced', deliveryDetail: 'Sample simulated bounce' }
    ].concat(existing);
    save(state);
    return state;
  }

  function mailto(lead, job) {
    var first = String(lead.name || '').trim().split(/\s+/)[0] || 'there';
    var role = job ? job.cardTitle : lead.jobId;
    var url = job && job.postingUrl ? job.postingUrl : '';
    var subject = 'Greenville Police — ' + role + ' application';
    var body = 'Hi ' + first + ',\n\nIt was good meeting you at ' + (lead.event || 'the career event') + '. Here is the application link for ' + role + ':\n' + url + '\n\nReply if you have any questions.\n\nGreenville Police Department';
    return 'mailto:' + encodeURIComponent(lead.email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function filtered(state) {
    var f = state.uiFilter || 'all';
    if (!f || f === 'all') return state.leads;
    return state.leads.filter(function (l) { return l.event === f; });
  }
  function todayStr() { return iso(0); }
  function dueLeads(leads) {
    var t = todayStr();
    return leads.filter(function (l) {
      return l.followUpDate && l.followUpDate <= t && l.followUpStatus !== 'done';
    });
  }
  function upcoming(leads) {
    var t = todayStr();
    return leads.filter(function (l) {
      return l.followUpDate && l.followUpDate > t && l.followUpStatus !== 'done';
    });
  }

  var configRef = null;
  var tab = 'due';

  function render() {
    var root = document.getElementById('recruiterRoot');
    var state = seed(configRef);
    var leads = filtered(state);
    var events = [];
    state.leads.forEach(function (l) { if (events.indexOf(l.event) === -1) events.push(l.event); });
    root.innerHTML = shell(state, events, leads);
    bind(root, state);
  }

  function shell(state, events, leads) {
    var opts = '<option value="all">All events</option>' + events.map(function (ev) {
      return '<option value="' + esc(ev) + '"' + (state.uiFilter === ev ? ' selected' : '') + '>' + esc(ev) + '</option>';
    }).join('');
    return '' +
      '<div class="rd">' +
      '<header class="rd-bar"><div><p class="rd-kicker">Recruiter</p><h1>' + esc(state.settings.eventName) + '</h1></div>' +
      '<a class="rd-link" href="./">Kiosk</a></header>' +
      '<p class="rd-note">Demo data stays in this browser. Nothing is emailed. Sample rows are labeled.</p>' +
      '<div class="rd-tools"><label>Event <select id="eventFilter">' + opts + '</select></label>' +
      '<nav class="rd-tabs">' + tabBtn('due', 'Due today') + tabBtn('leads', 'Leads') + tabBtn('results', 'Results') + tabBtn('event', 'Event setup') + '</nav></div>' +
      '<div id="rdPanel">' + panel(state, leads) + '</div></div>';
  }
  function tabBtn(id, label) {
    return '<button type="button" class="rd-tab' + (tab === id ? ' on' : '') + '" data-tab="' + id + '">' + label + '</button>';
  }
  function panel(state, leads) {
    if (tab === 'results') return resultsHtml(leads);
    if (tab === 'event') return eventHtml(state);
    if (tab === 'leads') return '<section id="leadList">' + leads.map(cardHtml).join('') + '</section>';
    var due = dueLeads(leads);
    var up = upcoming(leads);
    return '<section id="dueToday"><h2>Due today</h2>' + (due.length ? due.map(cardHtml).join('') : '<p class="rd-empty">Nothing due.</p>') +
      '<h2>Upcoming</h2>' + (up.length ? up.map(cardHtml).join('') : '<p class="rd-empty">Nothing upcoming.</p>') + '</section>';
  }
  function cardHtml(lead) {
    var job = jobById(configRef, lead.jobId);
    var badge = lead.deliveryStatus || 'Demo';
    return '<article class="lead-card" data-id="' + esc(lead.id) + '">' +
      '<header><h3>' + esc(lead.name) + (lead.sample ? ' <span class="sample">Sample</span>' : '') + '</h3>' +
      '<span class="deliv deliv-' + esc(badge.toLowerCase()) + '">' + esc(badge) + '</span></header>' +
      '<p class="meta">' + esc(job ? job.cardTitle : lead.jobId) + ' · ' + esc(lead.event) + '</p>' +
      '<p class="notes-view">' + (lead.notes ? esc(lead.notes) : 'No notes yet') + '</p>' +
      '<label>Notes <textarea class="note" rows="2">' + esc(lead.notes || '') + '</textarea></label>' +
      '<label>Follow-up <input class="fdate" type="date" value="' + esc(lead.followUpDate || '') + '"></label>' +
      '<div class="rd-actions">' +
      '<a class="mailto" href="' + esc(mailto(lead, job)) + '">Email draft</a>' +
      '<button type="button" class="done">Done</button>' +
      '<button type="button" class="snooze">Snooze 7 days</button>' +
      '<button type="button" class="contact">' + (lead.contacted ? 'Contacted' : 'Mark contacted') + '</button>' +
      '<button type="button" class="applied">' + (lead.applied ? 'Applied' : 'Mark applied') + '</button>' +
      '</div>' +
      '<label>Fix email <input class="remail" type="email" value="' + esc(lead.email) + '"></label>' +
      '<button type="button" class="resend">Resend link</button>' +
      '</article>';
  }
  function resultsHtml(leads) {
    var map = {};
    leads.forEach(function (l) {
      var job = jobById(configRef, l.jobId);
      var role = job ? job.cardTitle : l.jobId;
      var key = l.event + '|' + role;
      if (!map[key]) map[key] = { event: l.event, role: role, signups: 0, contacted: 0, applied: 0 };
      map[key].signups++;
      if (l.contacted) map[key].contacted++;
      if (l.applied) map[key].applied++;
    });
    var rows = Object.keys(map).map(function (k) { return map[k]; });
    var totals = rows.reduce(function (a, r) {
      a.signups += r.signups; a.contacted += r.contacted; a.applied += r.applied; return a;
    }, { signups: 0, contacted: 0, applied: 0 });
    var body = rows.map(function (r) {
      return '<tr><td>' + esc(r.event) + '</td><td>' + esc(r.role) + '</td><td>' + r.signups + '</td><td>' + r.contacted + '</td><td>' + r.applied + '</td></tr>';
    }).join('');
    return '<section id="resultsView"><h2>Career fair results</h2><div class="table-wrap"><table><thead><tr><th>Event</th><th>Role</th><th>Signups</th><th>Contacted</th><th>Applied</th></tr></thead><tbody>' +
      body + '</tbody><tfoot><tr><td colspan="2">Totals</td><td id="totalSignups">' + totals.signups + '</td><td id="totalContacted">' + totals.contacted + '</td><td id="totalApplied">' + totals.applied + '</td></tr></tfoot></table></div>' +
      '<div class="rd-actions"><button type="button" id="copySummary">Copy summary</button><button type="button" id="csvExport">Download CSV</button><button type="button" id="resetDemo">Reset demo data</button></div></section>';
  }
  function eventHtml(state) {
    var boxes = ALL.map(function (id) {
      var job = jobById(configRef, id);
      var on = state.settings.enabled.indexOf(id) !== -1;
      return '<label class="check"><input type="checkbox" class="role" value="' + id + '"' + (on ? ' checked' : '') + '> ' + esc(job ? job.cardTitle : id) + '</label>';
    }).join('');
    return '<section id="eventSetup"><h2>Event setup</h2><label>Event name <input id="eventName" value="' + esc(state.settings.eventName) + '"></label>' +
      boxes + '<button type="button" id="saveEvent">Save event</button><p id="eventMsg"></p></section>';
  }

  function bind(root, state) {
    root.querySelectorAll('.rd-tab').forEach(function (btn) {
      btn.addEventListener('click', function () { tab = btn.getAttribute('data-tab'); render(); });
    });
    var filter = root.querySelector('#eventFilter');
    if (filter) filter.addEventListener('change', function () { state.uiFilter = filter.value; save(state); render(); });
    root.querySelectorAll('.lead-card').forEach(function (card) {
      var id = card.getAttribute('data-id');
      function lead() { return ensure().leads.filter(function (l) { return l.id === id; })[0]; }
      function patch(fn) {
        var st = ensure();
        st.uiFilter = state.uiFilter;
        var row = st.leads.filter(function (l) { return l.id === id; })[0];
        if (!row) return;
        fn(row);
        save(st);
        render();
      }
      card.querySelector('.note').addEventListener('change', function (e) {
        patch(function (row) { row.notes = e.target.value; });
      });
      card.querySelector('.fdate').addEventListener('change', function (e) {
        patch(function (row) { row.followUpDate = e.target.value; row.followUpStatus = 'pending'; });
      });
      card.querySelector('.done').addEventListener('click', function () {
        patch(function (row) { row.followUpStatus = 'done'; });
      });
      card.querySelector('.snooze').addEventListener('click', function () {
        patch(function (row) { row.followUpDate = iso(7); row.followUpStatus = 'snoozed'; });
      });
      card.querySelector('.contact').addEventListener('click', function () {
        patch(function (row) { row.contacted = !row.contacted; row.contactedDate = row.contacted ? iso(0) : ''; });
      });
      card.querySelector('.applied').addEventListener('click', function () {
        patch(function (row) { row.applied = !row.applied; });
      });
      card.querySelector('.mailto').addEventListener('click', function () {
        var st = ensure();
        st.uiFilter = state.uiFilter;
        var row = st.leads.filter(function (l) { return l.id === id; })[0];
        if (!row) return;
        row.contacted = true;
        row.contactedDate = row.contactedDate || iso(0);
        save(st);
      });
      card.querySelector('.resend').addEventListener('click', function () {
        var email = card.querySelector('.remail').value.trim();
        patch(function (row) {
          row.email = email;
          row.deliveryStatus = 'Demo';
          row.deliveryDetail = 'Demo resend — no email sent';
        });
      });
    });
    var copy = root.querySelector('#copySummary');
    if (copy) copy.addEventListener('click', function () {
      var text = root.querySelector('#resultsView').innerText;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
      copy.textContent = 'Copied';
    });
    var csv = root.querySelector('#csvExport');
    if (csv) csv.addEventListener('click', function () {
      var st = ensure();
      var rows = filtered(st);
      var header = ['Name','Email','Phone','Role','Event','Notes','Follow-up Date','Follow-up Status','Contacted','Applied','Delivery Status'];
      var lines = [header.join(',')].concat(rows.map(function (l) {
        var job = jobById(configRef, l.jobId);
        return [l.name, l.email, l.phone, job ? job.cardTitle : l.jobId, l.event, l.notes, l.followUpDate, l.followUpStatus, l.contacted ? 'Yes' : 'No', l.applied ? 'Yes' : 'No', l.deliveryStatus].map(csvCell).join(',');
      }));
      var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'career-fair-results.csv';
      a.click();
    });
    var reset = root.querySelector('#resetDemo');
    if (reset) reset.addEventListener('click', function () {
      localStorage.removeItem(KEY);
      render();
    });
    var saveEvent = root.querySelector('#saveEvent');
    if (saveEvent) saveEvent.addEventListener('click', function () {
      var st = ensure();
      var name = root.querySelector('#eventName').value.trim();
      var enabled = [];
      root.querySelectorAll('.role').forEach(function (box) { if (box.checked) enabled.push(box.value); });
      var msg = root.querySelector('#eventMsg');
      if (name.length < 2 || !enabled.length) { msg.textContent = 'Enter a name and at least one role.'; return; }
      st.settings.eventName = name;
      st.settings.enabled = enabled;
      save(st);
      msg.textContent = 'Saved. The kiosk will show ' + enabled.length + ' role' + (enabled.length === 1 ? '' : 's') + '.';
    });
  }

  function csvCell(v) {
    var s = v == null ? '' : String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function injectCss() {
    if (document.getElementById('rdCss')) return;
    var style = document.createElement('style');
    style.id = 'rdCss';
    style.textContent = [
      '#recruiterRoot{position:fixed;inset:0;z-index:5;overflow:auto;background:#051b37;color:#fff;font-family:Outfit,Segoe UI,system-ui,sans-serif;}',
      '.rd{max-width:980px;margin:0 auto;padding:16px 16px 32px;}',
      '.rd-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #7fc5e7;padding-bottom:10px;}',
      '.rd-kicker{margin:0;letter-spacing:.14em;text-transform:uppercase;font-size:.72rem;color:#9bcef9;}',
      '.rd h1{margin:4px 0 0;font-size:1.4rem;}',
      '.rd-note{color:#e8e7ef;font-size:.85rem;}',
      '.rd-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;}',
      '.rd-tabs{display:flex;flex-wrap:wrap;gap:8px;}',
      '.rd-tab,.rd button,.mailto{font:inherit;border-radius:999px;border:1px solid rgba(155,206,249,.5);background:rgba(6,30,56,.55);color:#fff;padding:8px 12px;min-height:44px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;}',
      '.rd-tab.on{background:#0a66c6;}',
      '.lead-card{border:1px solid rgba(155,206,249,.45);background:rgba(6,30,56,.5);border-radius:16px;padding:12px 14px;margin:0 0 12px;}',
      '.lead-card header{display:flex;justify-content:space-between;gap:8px;align-items:center;}',
      '.lead-card h3{margin:0;font-size:1.05rem;}',
      '.sample{font-size:.68rem;border:1px solid #7fc5e7;border-radius:999px;padding:2px 6px;margin-left:6px;}',
      '.deliv{font-size:.72rem;font-weight:700;border-radius:999px;padding:4px 8px;background:#0a66c6;}',
      '.deliv-failed,.deliv-bounced{background:#8a2a2a;}',
      '.meta,.notes-view,.rd-empty{color:#e8e7ef;font-size:.88rem;}',
      '.lead-card label{display:block;font-size:.75rem;margin:8px 0 0;}',
      '.lead-card input,.lead-card textarea,.rd select,#eventName{width:100%;box-sizing:border-box;font:inherit;font-size:16px;border-radius:10px;border:1px solid rgba(155,206,249,.4);padding:8px;background:#f4f7fb;color:#051b37;}',
      '.rd-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;}',
      '.table-wrap{overflow:auto;}',
      'table{width:100%;border-collapse:collapse;font-size:.9rem;}',
      'th,td{border-bottom:1px solid rgba(155,206,249,.3);text-align:left;padding:8px;}',
      '#eventSetup .check{display:block;margin:8px 0;font-size:1rem;}',
      '@media (max-width:700px){.rd h1{font-size:1.15rem;}}'
    ].join('');
    document.head.appendChild(style);
  }

  window.GpdDemo = {
    isRecruiterView: function () {
      var q = new URLSearchParams(location.search);
      return q.get('view') === 'recruiter' || location.hash === '#recruiter';
    },
    enabledIds: function () {
      var state = load();
      var ids = state && state.settings && state.settings.enabled;
      return ids && ids.length ? ids : ALL.slice();
    },
    recordSignup: function (payload, status) {
      var state = ensure();
      state.leads.unshift({
        id: 'live-' + Date.now(),
        sample: false,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        jobId: payload.jobId,
        event: state.settings.eventName || 'Career fair',
        notes: '',
        followUpDate: '',
        followUpStatus: '',
        contacted: false,
        contactedDate: '',
        applied: false,
        deliveryStatus: status,
        deliveryDetail: status === 'Failed' ? 'Simulated demo failure' : 'Demo — no email sent'
      });
      save(state);
    },
    boot: function (config) {
      configRef = config;
      var full = (config.jobs || []).slice();
      configRef = { jobs: full.length ? full : config.jobs };
      if (!configRef.jobs || configRef.jobs.length < 4) {
        configRef = { jobs: [
          { id: 'police_officer', cardTitle: 'Police Officer', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/4427925/police-officer-certified' },
          { id: 'dispatch', cardTitle: 'Dispatch', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/5482581/telecommunicator' },
          { id: 'animal_control', cardTitle: 'Animal Control Services', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/5547924/animal-protective-services-officer' },
          { id: 'administration', cardTitle: 'Administration', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc' }
        ]};
      }
      injectCss();
      var stage = document.querySelector('.stage');
      if (stage) stage.hidden = true;
      var root = document.getElementById('recruiterRoot');
      root.hidden = false;
      render();
    }
  };
})();
