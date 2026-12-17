(function () {
  var KEY = 'gpdRecruitingDemo';
  var ICONS = ['police', 'headset', 'paw', 'briefcase', 'shield', 'star', 'people', 'car'];
  var ICON_LABELS = {
    police: 'Police', headset: 'Dispatch', paw: 'Animal', briefcase: 'Admin',
    shield: 'Shield', star: 'Star', people: 'People', car: 'Vehicle'
  };
  var DEFAULT_JOBS = [
    { id: 'police_officer', title: 'Police Officer', description: 'Protect and serve the Greenville community.', icon: 'police', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/4427925/police-officer-certified' },
    { id: 'dispatch', title: 'Dispatch', description: 'Answer 911 calls and coordinate emergency response.', icon: 'headset', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/5482581/telecommunicator' },
    { id: 'animal_control', title: 'Animal Control Services', description: 'Protect animals and promote public safety.', icon: 'paw', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc/jobs/5547924/animal-protective-services-officer' },
    { id: 'administration', title: 'Administration', description: "Support the department’s day-to-day operations.", icon: 'briefcase', postingUrl: 'https://www.governmentjobs.com/careers/greenvillenc' }
  ];

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function save(state) { localStorage.setItem(KEY, JSON.stringify(state)); }
  function ensure() {
    return load() || { seeded: false, settings: { eventName: 'ECU Spring Career Fair', activeEventId: 'evt-ecu', events: [{ id: 'evt-ecu', name: 'ECU Spring Career Fair', type: 'Career fair', date: '', location: 'East Carolina University' }], enabled: DEFAULT_JOBS.map(function (j) { return j.id; }) }, jobs: [], leads: [] };
  }
  function iso(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function nextBusinessDayFrom(ymd) {
    var p = String(ymd || '').split('-');
    if (p.length !== 3) return '';
    var cursor = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
    if (isNaN(cursor.getTime())) return '';
    for (var n = 0; n < 7; n++) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      var wd = cursor.getUTCDay();
      if (wd !== 0 && wd !== 6) return cursor.toISOString().slice(0, 10);
    }
    return '';
  }
  var EVENT_TYPES = ['College', 'High school', 'Career fair', 'Community', 'Other'];
  function activeEvent(state) {
    var events = (state && state.settings && state.settings.events) || [];
    var id = state && state.settings && state.settings.activeEventId;
    for (var i = 0; i < events.length; i++) if (events[i].id === id) return events[i];
    return null;
  }
  function syncActiveName(state) {
    var ev = activeEvent(state);
    state.settings.eventName = ev ? ev.name : '';
  }
  function copyJob(j) {
    return { id: j.id, title: j.title, description: j.description || '', icon: j.icon || 'briefcase', postingUrl: j.postingUrl };
  }
  function jobById(id) {
    var jobs = (ensure().jobs || []);
    for (var i = 0; i < jobs.length; i++) if (jobs[i].id === id) return jobs[i];
    return null;
  }
  function validUrl(url) {
    return /^https:\/\/\S+$/i.test(String(url || '').trim());
  }
  function normalizeJob(input, existingId) {
    var title = String(input.title || '').trim();
    var description = String(input.description || '').trim();
    var icon = ICONS.indexOf(input.icon) === -1 ? 'briefcase' : input.icon;
    var url = String(input.postingUrl || '').trim();
    if (title.length < 2 || title.length > 80) return { error: 'Enter a job title (2 to 80 characters).' };
    if (description.length > 140) return { error: 'Keep the description to 140 characters.' };
    if (!validUrl(url)) return { error: 'Application link must be an https URL.' };
    var id = existingId || ('job_' + Math.random().toString(36).slice(2, 10));
    return { job: { id: id, title: title, description: description, icon: icon, postingUrl: url } };
  }
  function iconOptions(selected) {
    return ICONS.map(function (id) {
      return '<option value="' + id + '"' + (id === selected ? ' selected' : '') + '>' + ICON_LABELS[id] + '</option>';
    }).join('');
  }
  function seed() {
    var state = ensure();
    var fresh = !state.seeded;
    state.seeded = true;
    state.settings = state.settings || { eventName: 'ECU Spring Career Fair', enabled: DEFAULT_JOBS.map(function (j) { return j.id; }) };
    if (!state.settings.events || !state.settings.events.length || (fresh && state.settings.events.length < 2 && state.settings.events[0] && state.settings.events[0].id === 'evt-ecu')) {
      var migrated = String((state.settings.events && state.settings.events[0] && state.settings.events[0].name) || state.settings.eventName || 'ECU Spring Career Fair').trim() || 'ECU Spring Career Fair';
      state.settings.events = [
        { id: 'evt-ecu', name: migrated, type: 'Career fair', date: '', location: 'East Carolina University' },
        { id: 'evt-pcc', name: 'Pitt Community College', type: 'College', date: '', location: 'Winterville' },
        { id: 'evt-downtown', name: 'Downtown Open House', type: 'Community', date: '', location: 'Greenville' }
      ];
      state.settings.activeEventId = 'evt-ecu';
    }
    if (!state.settings.activeEventId) state.settings.activeEventId = state.settings.events[0] ? state.settings.events[0].id : '';
    syncActiveName(state);
    if (!state.jobs || !state.jobs.length) state.jobs = DEFAULT_JOBS.map(copyJob);
    if (!state.settings.enabled || !state.settings.enabled.length) {
      state.settings.enabled = state.jobs.map(function (j) { return j.id; });
    }
    if (fresh) {
      var existing = state.leads || [];
      state.leads = [
        { id: 'sample-due', sample: true, name: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '2525550101', jobId: 'police_officer', jobTitle: 'Police Officer', postingUrl: DEFAULT_JOBS[0].postingUrl, event: 'ECU Spring Career Fair', eventId: 'evt-ecu', eventType: 'Career fair', notes: 'Asked about dispatch shifts', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Demo', deliveryDetail: 'Sample — no email sent' },
        { id: 'sample-overdue', sample: true, name: 'Sam Ortiz', email: 'sam.ortiz@example.com', phone: '2525550102', jobId: 'dispatch', jobTitle: 'Dispatch', postingUrl: DEFAULT_JOBS[1].postingUrl, event: 'ECU Spring Career Fair', eventId: 'evt-ecu', eventType: 'Career fair', notes: 'Call after graduation', followUpDate: iso(-2), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Sent', deliveryDetail: 'Sample simulated status' },
        { id: 'sample-upcoming', sample: true, name: 'Riley Chen', email: 'riley.chen@example.com', phone: '2525550103', jobId: 'animal_control', jobTitle: 'Animal Control Services', postingUrl: DEFAULT_JOBS[2].postingUrl, event: 'Pitt Community College', eventId: 'evt-pcc', eventType: 'College', notes: '', followUpDate: iso(12), followUpStatus: 'pending', contacted: true, contactedDate: iso(-1), applied: false, deliveryStatus: 'Failed', deliveryDetail: 'Sample simulated failure' },
        { id: 'sample-bounce', sample: true, name: 'Morgan Blake', email: 'morgan.blake@example.com', phone: '2525550104', jobId: 'administration', jobTitle: 'Administration', postingUrl: DEFAULT_JOBS[3].postingUrl, event: 'Downtown Open House', eventId: 'evt-downtown', eventType: 'Community', notes: 'Wants civilian records work', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: true, deliveryStatus: 'Bounced', deliveryDetail: 'Sample simulated bounce' },
        { id: 'sample-blank', sample: true, name: 'Alex Nguyen', email: 'alex.nguyen@example.com', phone: '2525550105', jobId: 'police_officer', jobTitle: 'Police Officer', postingUrl: DEFAULT_JOBS[0].postingUrl, event: 'ECU Spring Career Fair', eventId: 'evt-ecu', eventType: 'Career fair', notes: '', followUpDate: '', followUpStatus: 'new', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Sent', deliveryDetail: 'Saved before a follow-up date was set' }
      ].concat(existing);
    }
    state.leads.forEach(function (l) {
      var job = null;
      for (var i = 0; i < state.jobs.length; i++) if (state.jobs[i].id === l.jobId) job = state.jobs[i];
      if (!l.jobTitle) l.jobTitle = job ? job.title : (l.jobId || '');
      if (!l.postingUrl && job) l.postingUrl = job.postingUrl;
    });
    save(state);
    return state;
  }

  function mailto(lead) {
    var job = jobById(lead.jobId);
    var first = String(lead.name || '').trim().split(/\s+/)[0] || 'there';
    var role = lead.jobTitle || (job && job.title) || lead.jobId;
    var url = lead.postingUrl || (job && job.postingUrl) || '';
    var subject = 'Greenville Police — ' + role + ' application';
    var body = 'Hi ' + first + ',\n\nIt was good meeting you at ' + (lead.event || 'the career event') + '. Here is the application link for ' + role + ':\n' + url + '\n\nReply if you have any questions.\n\nGreenville Police Department';
    return 'mailto:' + encodeURIComponent(lead.email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function filtered(state) {
    var rows = state.leads || [];
    var f = state.uiFilter || 'all';
    if (f && f !== 'all') rows = rows.filter(function (l) { return l.event === f; });
    if (tab === 'results') {
      var kind = state.uiTypeFilter || 'all';
      if (kind && kind !== 'all') rows = rows.filter(function (l) { return (l.eventType || '') === kind; });
    }
    return rows;
  }
  function todayStr() { return iso(0); }
  function dueLeads(leads) {
    var t = todayStr();
    return leads.filter(function (l) {
      if (l.followUpStatus === 'done') return false;
      if (!l.followUpDate) return true;
      return l.followUpDate <= t;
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
  var flash = '';
  var selectedId = '';
  var phoneDetail = false;
  var jobPanel = null;
  var modalTrap = null;
  function releaseModalTrap() {
    if (!modalTrap) return;
    document.removeEventListener('keydown', modalTrap);
    modalTrap = null;
  }
  var passwordOpen = false;
  var noticeDismissed = false;
  var DEMO_EMAIL = 'daniel.nock43@gmail.com';
  var DEFAULT_PASS = 'password';

  function currentPassword(state) {
    return (state && state.recruiterPassword) || DEFAULT_PASS;
  }
  function usingDefaultPassword(state) {
    return currentPassword(state) === DEFAULT_PASS;
  }

  function render() {
    var root = document.getElementById('recruiterRoot');
    var state = seed();
    var leads = filtered(state);
    var events = [];
    state.leads.forEach(function (l) { if (events.indexOf(l.event) === -1) events.push(l.event); });
    root.innerHTML = shell(state, events, leads);
    if (flash) {
      var note = document.getElementById('newJobMsg') || document.getElementById('jobMsg') || document.getElementById('eventMsg');
      if (note) note.textContent = flash;
      flash = '';
    }
    var logo = document.getElementById('dashLogo');
    if (logo && configRef && configRef.logoUrl) logo.src = configRef.logoUrl;
    bind(root, state);
  }

  function eventSelect(state, events) {
    var opts = '<option value="all">All events</option>' + events.map(function (ev) {
      return '<option value="' + esc(ev) + '"' + (state.uiFilter === ev ? ' selected' : '') + '>' + esc(ev) + '</option>';
    }).join('');
    return '<label class="event-field">Event <select id="eventFilter">' + opts + '</select></label>';
  }
  function typeSelect(state) {
    var opts = '<option value="all">All types</option>' + EVENT_TYPES.map(function (kind) {
      return '<option value="' + esc(kind) + '"' + (state.uiTypeFilter === kind ? ' selected' : '') + '>' + esc(kind) + '</option>';
    }).join('');
    return '<label class="event-field">Type <select id="typeFilter">' + opts + '</select></label>';
  }
  function topbar(state) {
    var logo = configRef && configRef.logoUrl ? esc(configRef.logoUrl) : '';
    var ev = activeEvent(state);
    var active = ev ? '<div class="top-active">Active: ' + esc(ev.name) + '</div>' : '<div class="top-active">No active event</div>';
    return '<header class="topbar"><img class="top-logo" id="dashLogo" alt="" src="' + logo + '">' +
      '<div class="top-copy"><div class="top-title"><span class="top-title-long">Greenville Police | Recruiting</span><span class="top-title-short">GPD Recruiting</span></div><div class="top-sub">City of Greenville, North Carolina</div>' + active + '</div>' +
      '<div class="top-actions"><a class="top-pill" href="./">Kiosk</a><button type="button" class="top-pill" id="signOut">Sign out</button></div></header>';
  }
  function banner() {
    return '<p class="demo-banner"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg><span><strong>Demo mode:</strong> Demo data stays in this browser. Nothing is emailed. Sample rows are labeled.</span></p>';
  }
  function shell(state, events, leads) {
    var select = eventSelect(state, events);
    var tools = '<div class="tool-row">' + (tab === 'jobs' ? select : '') +
      '<nav class="rd-tabs" id="tabRow">' +
      tabBtn('due', 'Due today') + tabBtn('leads', 'Leads') + tabBtn('results', 'Results') +
      tabBtn('event', 'Events') + tabBtn('jobs', 'Jobs') + '</nav></div>';
    var slideOpen = jobPanel && jobPanel.mode !== 'eventForm';
    return '<div class="shell' + (slideOpen ? ' panel-open' : '') + '">' + topbar(state) + '<div class="rd">' + tools + banner() + accountBar(state) +
      '<div id="rdPanel">' + panel(state, events, leads, select) + '</div></div>' + slide(state) + '</div>';
  }
  function accountBar(state) {
    var notice = '';
    if (!noticeDismissed && usingDefaultPassword(state)) {
      notice = '<div class="pw-notice" id="defaultPwNotice" role="status"><span>You are still using the default password. Change it before you share this dashboard.</span><button type="button" id="dismissPwNotice">Dismiss</button></div>';
    }
    var form = '';
    if (passwordOpen) {
      form = '<form class="white-card pw-card" id="changePwForm"><h2>Change password</h2><p id="pwMsg" class="pw-msg" hidden></p>' +
        '<label for="pwCurrent">Current password</label><input id="pwCurrent" type="password" autocomplete="current-password" required>' +
        '<label for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password" required>' +
        '<label for="pwConfirm">Confirm new password</label><input id="pwConfirm" type="password" autocomplete="new-password" required>' +
        '<div class="pw-actions"><button type="submit" class="btn-solid" id="savePassword">Save password</button><button type="button" class="btn-outline" id="cancelPassword">Cancel</button></div></form>';
    }
    return notice + '<div class="acct-row"><button type="button" class="btn-outline" id="openChangePassword">Change password</button></div>' + form;
  }
  function tabBtn(id, label) {
    return '<button type="button" class="rd-tab' + (tab === id ? ' on' : '') + '" data-tab="' + id + '">' + label + '</button>';
  }
  function panel(state, events, leads, select) {
    if (tab === 'results') return resultsHtml(leads, select + typeSelect(state));
    if (tab === 'event') return eventHtml(state);
    if (tab === 'jobs') return jobsHtml(state);
    var rows = tab === 'leads' ? leads.slice() : dueLeads(leads);
    var hint = '';
    if (tab !== 'leads') {
      var ev = activeEvent(state);
      hint = '<p class="active-hint" id="activeEventLine">' + (ev
        ? 'New signups are tagged <strong>' + esc(ev.name) + '</strong>.'
        : 'No active event. New signups are saved without an event name.') + '</p>';
    }
    return masterDetail(tab === 'leads' ? 'leadList' : 'dueToday', tab === 'leads' ? 'Leads' : 'Due today', rows, select, hint);
  }
  function prettyDate(isoDate) {
    var p = String(isoDate || '').split('-');
    if (p.length !== 3) return isoDate || '';
    return Number(p[1]) + '/' + Number(p[2]) + '/' + p[0];
  }
  function dueLabel(lead) {
    var t = todayStr();
    if (lead.followUpStatus === 'done') return '';
    if (!lead.followUpDate || lead.followUpDate === t) return 'Due today';
    if (lead.followUpDate < t) return 'Overdue';
    return prettyDate(lead.followUpDate);
  }
  function masterDetail(sectionId, title, rows, select, hint) {
    if (!rows.some(function (l) { return l.id === selectedId; })) selectedId = rows[0] ? rows[0].id : '';
    var unit = sectionId === 'leadList' ? 'lead' : 'follow-up';
    var count = rows.length + ' ' + unit + (rows.length === 1 ? '' : 's');
    var list = rows.length ? rows.map(function (l) {
      var label = dueLabel(l);
      var pill = label ? '<span class="pill ' + (label === 'Overdue' ? 'pill-over' : 'pill-due') + '">' + esc(label) + '</span>' : '';
      return '<button type="button" class="md-row' + (l.id === selectedId ? ' on' : '') + '" data-id="' + esc(l.id) + '">' +
        '<span class="md-name">' + esc(l.name) + '</span><span class="md-meta">' + esc(l.jobTitle || l.jobId) + ' · ' + esc(l.event) + '</span>' + pill + '</button>';
    }).join('') : '<p class="rd-empty">' + (sectionId === 'leadList' ? 'No leads yet.' : 'Nothing due.') + '</p>';
    var lead = null;
    rows.forEach(function (l) { if (l.id === selectedId) lead = l; });
    return '<section id="' + sectionId + '"><div class="page-head"><h2>' + title + ' <span class="count-pill">' + count + '</span></h2>' + select + '</div>' + (hint || '') +
      '<div class="md' + (phoneDetail ? ' is-detail' : '') + '"><div class="md-list">' + list + '</div><div class="md-detail">' +
      (lead ? detailHtml(lead) : '<p class="rd-empty">Select a lead.</p>') + '</div></div></section>';
  }
  function statusPills(lead) {
    var bits = [];
    if (!lead.contacted) bits.push('<span class="pill pill-new">New</span>');
    var d = lead.deliveryStatus || 'Demo';
    var cls = 'pill-demo';
    var label = d;
    if (d === 'Sent') { cls = 'pill-sent'; label = 'Email sent'; }
    else if (d === 'Failed' || d === 'Bounced') cls = 'pill-bad';
    bits.push('<span class="pill ' + cls + '">' + esc(label) + '</span>');
    if (lead.applied) bits.push('<span class="pill pill-applied">Applied</span>');
    if (lead.sample) bits.push('<span class="pill pill-new">Sample</span>');
    return bits.join('');
  }
  function detailHtml(lead) {
    var mailIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>';
    var note = lead.notes ? '<p class="lc-note">' + esc(lead.notes) + '</p>' : '<p class="lc-note muted">No notes yet.</p>';
    return '<article class="lead-card detail-card" data-id="' + esc(lead.id) + '">' +
      '<button type="button" class="md-back">Back</button>' +
      '<div class="detail-top"><div><h3>' + esc(lead.name) + '</h3><p class="job-line">' + esc(lead.jobTitle || lead.jobId) + '</p></div>' +
      '<span class="date-chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>' + esc(prettyDate(lead.followUpDate)) + '</span></div>' +
      '<div class="pill-row">' + statusPills(lead) + '</div>' +
      '<p class="detail-label">Notes</p>' + note +
      '<div class="detail-actions"><a class="mailto" href="' + esc(mailto(lead)) + '">' + mailIcon + 'Draft email</a>' +
      '<button type="button" class="contact' + (lead.contacted ? ' on' : '') + '">Mark contacted</button>' +
      '<details class="more"><summary>More</summary><div class="more-menu">' +
      '<button type="button" class="applied">Mark applied</button>' +
      '<button type="button" class="snooze">Snooze 7 days</button>' +
      '<button type="button" class="done">Done</button>' +
      '<button type="button" class="edit-notes">Edit notes</button>' +
      '<button type="button" class="edit-date">Change follow-up date</button>' +
      '<button type="button" class="edit-email">Fix email &amp; resend</button></div></details></div>' +
      '<div class="inline-editor notes-editor" hidden><label>Notes <textarea class="note" rows="3">' + esc(lead.notes || '') + '</textarea></label><button type="button" class="save-drawer">Save</button></div>' +
      '<div class="inline-editor date-editor" hidden><label>Follow-up <input class="fdate" type="date" value="' + esc(lead.followUpDate || '') + '"></label><button type="button" class="save-date">Save</button></div>' +
      '<div class="inline-editor email-editor" hidden><label>Fix email <input class="remail" type="email" value="' + esc(lead.email) + '"></label><button type="button" class="resend">Resend link</button></div>' +
      '<div class="info-grid"><div><span>Event</span><strong>' + esc(lead.event) + '</strong></div><div><span>Email</span><strong>' + esc(lead.email) + '</strong></div></div></article>';
  }
  function resultsHtml(leads, select) {
    var map = {};
    leads.forEach(function (l) {
      var role = l.jobTitle || l.jobId;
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
    return '<section id="resultsView"><div class="page-head"><h2>Results</h2><div class="result-filters">' + select + '</div></div><div class="table-wrap"><table><thead><tr><th>Event</th><th>Role</th><th>Signups</th><th>Contacted</th><th>Applied</th></tr></thead><tbody>' +
      body + '</tbody><tfoot><tr><td colspan="2">Totals</td><td id="totalSignups">' + totals.signups + '</td><td id="totalContacted">' + totals.contacted + '</td><td id="totalApplied">' + totals.applied + '</td></tr></tfoot></table></div>' +
      '<div class="results-actions"><button type="button" id="copySummary">Copy summary</button><button type="button" id="csvExport">Download CSV</button><button type="button" id="resetDemo">Reset demo data</button></div></section>';
  }
  function iconSvg(name) {
    var paths = {
      police: '<path d="M12 3 5 6.2v5.1C5 15.8 8 19.7 12 21c4-1.3 7-5.2 7-9.7V6.2L12 3Z"/>',
      headset: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/>',
      paw: '<circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="6" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/><path d="M8.5 16.5c.7-1.8 6.3-1.8 7 0"/>',
      briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2"/>',
      shield: '<path d="M12 3 5 6v6c0 4 2.7 6.8 7 8 4.3-1.2 7-4 7-8V6l-7-3Z"/>',
      star: '<path d="m12 3 2.2 4.8L19 8.6l-3.5 3.4.8 5L12 14.8 7.7 17l.8-5L5 8.6l4.8-.8L12 3Z"/>',
      people: '<circle cx="9" cy="8" r="2.2"/><circle cx="16" cy="9" r="1.7"/><path d="M4.5 18c.6-2.3 2.3-3.5 4.5-3.5s3.9 1.2 4.5 3.5"/>',
      car: '<path d="M4 15h16l-1.4-4.4A2 2 0 0 0 16.7 9H7.3a2 2 0 0 0-1.9 1.6L4 15Z"/><circle cx="7.5" cy="16.2" r="1.2"/><circle cx="16.5" cy="16.2" r="1.2"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' + (paths[name] || paths.briefcase) + '</svg>';
  }
  function eventMeta(ev) {
    var bits = [ev.type || 'Other'];
    if (ev.date) bits.push(prettyDate(ev.date));
    if (ev.location) bits.push(ev.location);
    return bits.join(' · ');
  }
  function eventHtml(state) {
    var events = (state.settings && state.settings.events) || [];
    var activeId = state.settings.activeEventId || '';
    var list = events.length ? events.map(function (ev) {
      var on = ev.id === activeId;
      return '<article class="event-row" data-id="' + esc(ev.id) + '"><div class="copy"><strong>' + esc(ev.name) + '</strong><p>' + esc(eventMeta(ev)) + '</p></div>' +
        (on ? '<span class="event-badge">Active</span>' : '<button type="button" class="btn-outline set-active">Set active</button>') +
        '<button type="button" class="btn-outline event-edit">Edit</button>' +
        '<button type="button" class="btn-outline event-delete">Delete</button></article>';
    }).join('') : '<p class="rd-empty">No events yet. Add the next visit.</p>';
    var boxes = state.jobs.map(function (job) {
      var on = state.settings.enabled.indexOf(job.id) !== -1;
      return '<label class="check"><input type="checkbox" class="role" value="' + esc(job.id) + '"' + (on ? ' checked' : '') + '><span>' + esc(job.title) + '</span></label>';
    }).join('');
    var preview = state.jobs.filter(function (job) { return state.settings.enabled.indexOf(job.id) !== -1; }).map(function (job) {
      return '<article class="mini-job"><span class="mini-ico">' + iconSvg(job.icon) + '</span><div><strong>' + esc(job.title) + '</strong><p>' + esc(job.description || '') + '</p></div><span class="mini-arrow" aria-hidden="true">→</span></article>';
    }).join('');
    return '<section id="eventSetup"><h2 class="page-title">Events</h2><div class="split">' +
      '<div class="event-col"><div class="white-card events-card"><div class="page-head"><h2>Your events</h2><button type="button" class="btn-solid" id="addEvent">+ Add event</button></div><div class="event-list" id="eventList">' + list + '</div></div>' +
      '<div class="white-card event-form"><p class="field-label">Roles shown on kiosk</p><div class="role-list">' + boxes + '</div>' +
      '<button type="button" class="text-link" id="addEventJob"><span class="plus-badge" aria-hidden="true">+</span><span>Add a job for this event</span></button>' +
      '<button type="button" class="btn-solid wide" id="saveEvent">Save roles</button><p id="eventMsg"></p>' +
      (jobPanel && jobPanel.mode === 'event' ? '' : '<p id="newJobMsg"></p>') + '</div></div>' +
      '<aside class="white-card preview"><h3>Kiosk preview</h3><p class="hint">How the kiosk will look. Visitors do not pick an event.</p><div id="kioskPreview">' + preview + '</div>' +
      '<a class="btn-outline" id="openKiosk" href="./">Open kiosk</a></aside></div>' +
      '<div class="mail-status" id="mailStatus"><p><strong>Email sender:</strong> Demo mode. No email is sent. The live app uses Resend when RESEND_API_KEY is set, otherwise Gmail.</p>' +
      '<div class="mail-actions"><button type="button" class="btn-outline" id="previewEmail">Preview email</button><button type="button" class="btn-outline" id="sendTestEmail">Send test email</button></div><p id="testEmailMsg" hidden></p></div></section>';
  }
  function jobsHtml(state) {
    var rows = state.jobs.map(function (job, index) {
      return '<article class="job-row" data-id="' + esc(job.id) + '">' +
        '<span class="job-ico">' + iconSvg(job.icon) + '</span>' +
        '<div class="job-row-copy"><strong>' + esc(job.title) + '</strong><p>' + esc(job.description || '') + '</p></div>' +
        '<a class="open-posting" href="' + esc(job.postingUrl) + '" target="_blank" rel="noopener">Open posting</a>' +
        '<details class="row-menu"><summary aria-label="Job actions">…</summary><div class="menu">' +
        '<button type="button" class="job-edit">Edit</button>' +
        '<button type="button" class="job-up"' + (index === 0 ? ' disabled' : '') + '>Move up</button>' +
        '<button type="button" class="job-down"' + (index === state.jobs.length - 1 ? ' disabled' : '') + '>Move down</button>' +
        '<button type="button" class="job-delete">Delete</button></div></details></article>';
    }).join('');
    return '<section id="jobManager"><div class="page-head"><h2>Jobs</h2><button type="button" class="btn-solid" id="addJob">+ Add job</button></div><div id="jobList">' + rows + '</div></section>';
  }
  function eventById(id) {
    var events = (ensure().settings && ensure().settings.events) || [];
    for (var i = 0; i < events.length; i++) if (events[i].id === id) return events[i];
    return null;
  }
  function normalizeEvent(input, existingId) {
    var name = String(input.name || '').trim();
    var type = EVENT_TYPES.indexOf(input.type) === -1 ? 'Other' : input.type;
    var date = String(input.date || '').trim();
    var location = String(input.location || '').trim().slice(0, 120);
    if (name.length < 2 || name.length > 120) return { error: 'Enter an event name (2 to 120 characters).' };
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Use a valid date.' };
    var id = existingId || ('evt_' + Math.random().toString(36).slice(2, 10));
    return { event: { id: id, name: name, type: type, date: date, location: location } };
  }
  function typeOptions(selected) {
    return EVENT_TYPES.map(function (kind) {
      return '<option value="' + esc(kind) + '"' + (kind === selected ? ' selected' : '') + '>' + esc(kind) + '</option>';
    }).join('');
  }
  function slide(state) {
    if (!jobPanel) return '';
    if (jobPanel.mode === 'eventForm' && tab === 'event') {
      var editing = jobPanel.id ? eventById(jobPanel.id) : null;
      var title = editing ? 'Edit event' : 'Add event';
      return '<div class="modal-root" id="eventModal">' +
        '<div class="scrim" data-close="1"></div>' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="eventModalTitle">' +
        '<div class="slide-head"><h2 id="eventModalTitle">' + title + '</h2><button type="button" class="icon-x" id="cancelJob" aria-label="Close">×</button></div>' +
        '<form id="eventForm"><input type="hidden" id="eventEditId" value="' + esc(editing ? editing.id : '') + '">' +
        '<label>Name <input id="eventTitle" required value="' + esc(editing ? editing.name : '') + '"></label>' +
        '<label>Type <select id="eventType">' + typeOptions(editing ? editing.type : 'College') + '</select></label>' +
        '<label>Date <input id="eventDate" type="date" value="' + esc(editing && editing.date ? editing.date : '') + '"></label>' +
        '<label>Location <input id="eventLocation" value="' + esc(editing ? editing.location || '' : '') + '"></label>' +
        '<p id="eventFormMsg"></p><div class="modal-actions"><button type="button" class="btn-outline" id="cancelJob2">Cancel</button><button type="submit" class="btn-solid" id="saveEventForm">Save event</button></div></form></div></div>';
    }
    if (jobPanel.mode === 'event' && tab === 'event') {
      return '<div class="scrim" data-close="1"></div><aside class="slide" id="jobPanel"><div class="slide-head"><h2>Add a job</h2><button type="button" class="icon-x" id="cancelJob" aria-label="Close">×</button></div>' +
        '<form id="newJobForm"><label>Title <input id="newJobTitle" required></label><label>Description <textarea id="newJobDesc" maxlength="140" rows="3"></textarea></label>' +
        '<label>Icon <select id="newJobIcon">' + iconOptions('briefcase') + '</select></label>' +
        '<label>Application link <input id="newJobUrl" type="url" inputmode="url" placeholder="https://"></label><p id="newJobMsg"></p>' +
        '<button type="submit" class="btn-solid wide" id="createJob">Save job</button><button type="button" class="btn-outline wide" id="cancelJob2">Cancel</button></form></aside>';
    }
    if (tab !== 'jobs' || (jobPanel.mode !== 'add' && jobPanel.mode !== 'edit')) return '';
    var job = jobPanel.mode === 'edit' ? jobById(jobPanel.id) : null;
    return '<div class="scrim" data-close="1"></div><aside class="slide" id="jobPanel"><div class="slide-head"><h2 id="jobFormTitle">' + (job ? 'Edit job' : 'Add a job') + '</h2><button type="button" class="icon-x" id="cancelJob" aria-label="Close">×</button></div>' +
      '<form id="jobForm"><input type="hidden" id="jobEditId" value="' + esc(job ? job.id : '') + '">' +
      '<label>Title <input id="jobTitle" required value="' + esc(job ? job.title : '') + '"></label>' +
      '<label>Description <textarea id="jobDesc" maxlength="140" rows="3">' + esc(job ? job.description : '') + '</textarea></label>' +
      '<label>Icon <select id="jobIcon">' + iconOptions(job ? job.icon : 'police') + '</select></label>' +
      '<label>Application link <input id="jobUrl" type="url" inputmode="url" placeholder="https://" value="' + esc(job ? job.postingUrl : '') + '"></label>' +
      '<p id="jobMsg"></p><button type="submit" class="btn-solid wide" id="saveJob">Save job</button><button type="button" class="btn-outline wide" id="cancelJob2">Cancel</button></form></aside>';
  }

  function bind(root, state) {
    var dismiss = root.querySelector('#dismissPwNotice');
    if (dismiss) dismiss.addEventListener('click', function () { noticeDismissed = true; render(); });
    var openPw = root.querySelector('#openChangePassword');
    if (openPw) openPw.addEventListener('click', function () { passwordOpen = true; render(); });
    var cancelPw = root.querySelector('#cancelPassword');
    if (cancelPw) cancelPw.addEventListener('click', function () { passwordOpen = false; render(); });
    var pwForm = root.querySelector('#changePwForm');
    if (pwForm) pwForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = root.querySelector('#pwMsg');
      var current = root.querySelector('#pwCurrent').value;
      var next = root.querySelector('#pwNew').value;
      var confirm = root.querySelector('#pwConfirm').value;
      function fail(text) {
        msg.hidden = false;
        msg.textContent = text;
      }
      var st = ensure();
      if (current !== currentPassword(st)) { fail('Current password is incorrect.'); return; }
      if (next.length < 8) { fail('New password must be at least 8 characters.'); return; }
      if (next !== confirm) { fail('New password and confirmation do not match.'); return; }
      st.recruiterPassword = next;
      save(st);
      passwordOpen = false;
      noticeDismissed = false;
      render();
    });
    var signOut = root.querySelector('#signOut');
    if (signOut) signOut.addEventListener('click', function () {
      if (window.GpdSession) window.GpdSession.clear();
      renderSignIn('');
    });
    root.querySelectorAll('.rd-tab').forEach(function (btn) {
      btn.addEventListener('click', function () { tab = btn.getAttribute('data-tab'); jobPanel = null; phoneDetail = false; render(); });
    });
    var filter = root.querySelector('#eventFilter');
    if (filter) filter.addEventListener('change', function () { state.uiFilter = filter.value; save(state); render(); });
    var typeFilter = root.querySelector('#typeFilter');
    if (typeFilter) typeFilter.addEventListener('change', function () { state.uiTypeFilter = typeFilter.value; save(state); render(); });
    var back = root.querySelector('.md-back');
    if (back) back.addEventListener('click', function () { phoneDetail = false; render(); });
    root.querySelectorAll('.md-row').forEach(function (row) {
      row.addEventListener('click', function () { selectedId = row.getAttribute('data-id'); phoneDetail = true; render(); });
    });
    var card = root.querySelector('.detail-card');
    if (card) {
      var id = card.getAttribute('data-id');
      function patch(fn) {
        var st = ensure();
        st.uiFilter = state.uiFilter;
        var row = st.leads.filter(function (l) { return l.id === id; })[0];
        if (!row) return;
        fn(row);
        save(st);
        render();
      }
      function showEditor(sel) {
        var menu = card.querySelector('.more');
        if (menu) menu.removeAttribute('open');
        card.querySelectorAll('.inline-editor').forEach(function (el) { el.hidden = true; });
        var box = card.querySelector(sel);
        if (box) box.hidden = false;
      }
      var editNotes = card.querySelector('.edit-notes');
      if (editNotes) editNotes.addEventListener('click', function () { showEditor('.notes-editor'); });
      var editDate = card.querySelector('.edit-date');
      if (editDate) editDate.addEventListener('click', function () { showEditor('.date-editor'); });
      var editEmail = card.querySelector('.edit-email');
      if (editEmail) editEmail.addEventListener('click', function () { showEditor('.email-editor'); });
      card.querySelector('.save-drawer').addEventListener('click', function () {
        patch(function (row) {
          row.notes = card.querySelector('.note').value;
          if (row.followUpStatus === 'done') row.followUpStatus = 'pending';
        });
      });
      var saveDate = card.querySelector('.save-date');
      if (saveDate) saveDate.addEventListener('click', function () {
        patch(function (row) {
          row.followUpDate = card.querySelector('.fdate').value;
          if (row.followUpStatus === 'done' || row.followUpStatus === 'snoozed') row.followUpStatus = 'pending';
        });
      });
      card.querySelector('.done').addEventListener('click', function () { patch(function (row) { row.followUpStatus = 'done'; }); });
      card.querySelector('.snooze').addEventListener('click', function () { patch(function (row) { row.followUpDate = iso(7); row.followUpStatus = 'snoozed'; }); });
      card.querySelector('.contact').addEventListener('click', function () { patch(function (row) { row.contacted = !row.contacted; row.contactedDate = row.contacted ? iso(0) : ''; }); });
      card.querySelector('.applied').addEventListener('click', function () { patch(function (row) { row.applied = !row.applied; }); });
      card.querySelector('.mailto').addEventListener('click', function () {
        var st = ensure();
        st.uiFilter = state.uiFilter;
        var row = st.leads.filter(function (l) { return l.id === id; })[0];
        if (!row) return;
        row.contacted = true;
        row.contactedDate = row.contactedDate || iso(0);
        save(st);
      });
      var resend = card.querySelector('.resend');
      if (resend) resend.addEventListener('click', function () {
        var email = card.querySelector('.remail').value.trim();
        patch(function (row) { row.email = email; row.deliveryStatus = 'Demo'; row.deliveryDetail = 'Demo resend — no email sent'; });
      });
    }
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
      var header = ['Name','Email','Phone','Role','Link','Event','Notes','Follow-up Date','Follow-up Status','Contacted','Applied','Delivery Status'];
      var lines = [header.join(',')].concat(rows.map(function (l) {
        return [l.name, l.email, l.phone, l.jobTitle || l.jobId, l.postingUrl || '', l.event, l.notes, l.followUpDate, l.followUpStatus, l.contacted ? 'Yes' : 'No', l.applied ? 'Yes' : 'No', l.deliveryStatus].map(csvCell).join(',');
      }));
      var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'career-fair-results.csv';
      a.click();
    });
    var reset = root.querySelector('#resetDemo');
    if (reset) reset.addEventListener('click', function () { localStorage.removeItem(KEY); selectedId = ''; render(); });
    var previewMail = root.querySelector('#previewEmail');
    if (previewMail) previewMail.addEventListener('click', function () {
      emailOpenPreview_(emailSampleApplicant_().html);
    });
    var testMail = root.querySelector('#sendTestEmail');
    if (testMail) testMail.addEventListener('click', function () {
      var el = root.querySelector('#testEmailMsg');
      el.hidden = false;
      el.textContent = 'No email sent in demo mode.';
    });
    var saveEvent = root.querySelector('#saveEvent');
    if (saveEvent) saveEvent.addEventListener('click', function () {
      var st = ensure();
      var enabled = [];
      root.querySelectorAll('.role').forEach(function (box) { if (box.checked) enabled.push(box.value); });
      var msg = root.querySelector('#eventMsg');
      if (!enabled.length) { msg.textContent = 'Enable at least one role.'; return; }
      st.settings.enabled = enabled;
      save(st);
      msg.textContent = 'Saved. The kiosk will show ' + enabled.length + ' role' + (enabled.length === 1 ? '' : 's') + '.';
    });
    var addEvent = root.querySelector('#addEvent');
    if (addEvent) addEvent.addEventListener('click', function () { jobPanel = { mode: 'eventForm' }; render(); });
    root.querySelectorAll('.event-row').forEach(function (row) {
      var id = row.getAttribute('data-id');
      var setActive = row.querySelector('.set-active');
      if (setActive) setActive.addEventListener('click', function () {
        var st = ensure();
        st.settings.activeEventId = id;
        syncActiveName(st);
        save(st);
        render();
      });
      row.querySelector('.event-edit').addEventListener('click', function () { jobPanel = { mode: 'eventForm', id: id }; render(); });
      row.querySelector('.event-delete').addEventListener('click', function () {
        var st = ensure();
        st.settings.events = (st.settings.events || []).filter(function (ev) { return ev.id !== id; });
        if (st.settings.activeEventId === id) st.settings.activeEventId = st.settings.events[0] ? st.settings.events[0].id : '';
        syncActiveName(st);
        save(st);
        render();
      });
    });
    var eventForm = root.querySelector('#eventForm');
    if (eventForm) eventForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var st = ensure();
      var editId = root.querySelector('#eventEditId').value;
      var norm = normalizeEvent({
        name: root.querySelector('#eventTitle').value,
        type: root.querySelector('#eventType').value,
        date: root.querySelector('#eventDate').value,
        location: root.querySelector('#eventLocation').value
      }, editId || '');
      var msg = root.querySelector('#eventFormMsg');
      if (norm.error) { msg.textContent = norm.error; return; }
      st.settings.events = st.settings.events || [];
      if (editId) {
        var idx = -1;
        st.settings.events.forEach(function (item, i) { if (item.id === editId) idx = i; });
        if (idx >= 0) st.settings.events[idx] = norm.event;
      } else {
        st.settings.events.push(norm.event);
        if (!st.settings.activeEventId) st.settings.activeEventId = norm.event.id;
      }
      syncActiveName(st);
      save(st);
      jobPanel = null;
      flash = 'Saved ' + norm.event.name + '.';
      render();
    });
    var addEventJob = root.querySelector('#addEventJob');
    if (addEventJob) addEventJob.addEventListener('click', function () { jobPanel = { mode: 'event' }; render(); });
    var addJob = root.querySelector('#addJob');
    if (addJob) addJob.addEventListener('click', function () { jobPanel = { mode: 'add' }; render(); });
    function closePanel() { jobPanel = null; render(); }
    var cancelJob = root.querySelector('#cancelJob');
    if (cancelJob) cancelJob.addEventListener('click', closePanel);
    var cancel2 = root.querySelector('#cancelJob2');
    if (cancel2) cancel2.addEventListener('click', closePanel);
    var scrim = root.querySelector('.scrim');
    if (scrim) scrim.addEventListener('click', closePanel);
    releaseModalTrap();
    var eventModal = root.querySelector('#eventModal');
    if (eventModal) {
      var card = eventModal.querySelector('.modal-card');
      function focusables() {
        return Array.prototype.filter.call(card.querySelectorAll('button, [href], input, select, textarea'), function (el) {
          return !el.disabled && el.getAttribute('tabindex') !== '-1';
        });
      }
      var nameField = card.querySelector('#eventTitle');
      if (nameField) nameField.focus();
      modalTrap = function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closePanel();
          return;
        }
        if (e.key !== 'Tab') return;
        var items = focusables();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        var active = document.activeElement;
        if (e.shiftKey && (active === first || !card.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !card.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      };
      document.addEventListener('keydown', modalTrap);
    }
    var newJob = root.querySelector('#newJobForm');
    if (newJob) newJob.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var st = ensure();
      var norm = normalizeJob({
        title: root.querySelector('#newJobTitle').value,
        description: root.querySelector('#newJobDesc').value,
        icon: root.querySelector('#newJobIcon').value,
        postingUrl: root.querySelector('#newJobUrl').value
      });
      var msg = root.querySelector('#newJobMsg');
      if (norm.error) { msg.textContent = norm.error; return; }
      st.jobs.push(norm.job);
      if (st.settings.enabled.indexOf(norm.job.id) === -1) st.settings.enabled.push(norm.job.id);
      save(st);
      jobPanel = null;
      flash = 'Added ' + norm.job.title + ' and turned it on.';
      render();
    });
    var jobForm = root.querySelector('#jobForm');
    if (jobForm) jobForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var st = ensure();
      var editId = root.querySelector('#jobEditId').value;
      var norm = normalizeJob({
        title: root.querySelector('#jobTitle').value,
        description: root.querySelector('#jobDesc').value,
        icon: root.querySelector('#jobIcon').value,
        postingUrl: root.querySelector('#jobUrl').value
      }, editId || '');
      var msg = root.querySelector('#jobMsg');
      if (norm.error) { msg.textContent = norm.error; return; }
      if (editId) {
        var idx = -1;
        st.jobs.forEach(function (j, i) { if (j.id === editId) idx = i; });
        if (idx >= 0) st.jobs[idx] = norm.job;
      } else {
        st.jobs.push(norm.job);
        if (st.settings.enabled.indexOf(norm.job.id) === -1) st.settings.enabled.push(norm.job.id);
      }
      save(st);
      jobPanel = null;
      render();
    });
    root.querySelectorAll('.job-row').forEach(function (row) {
      var id = row.getAttribute('data-id');
      row.querySelector('.job-edit').addEventListener('click', function () { jobPanel = { mode: 'edit', id: id }; render(); });
      row.querySelector('.job-delete').addEventListener('click', function () {
        var st = ensure();
        if (st.jobs.length <= 1) return;
        st.jobs = st.jobs.filter(function (j) { return j.id !== id; });
        st.settings.enabled = st.settings.enabled.filter(function (x) { return x !== id; });
        if (!st.settings.enabled.length) st.settings.enabled = [st.jobs[0].id];
        save(st);
        render();
      });
      row.querySelector('.job-up').addEventListener('click', function () { moveJob(id, -1); });
      row.querySelector('.job-down').addEventListener('click', function () { moveJob(id, 1); });
    });
  }
  function moveJob(id, dir) {
    var st = ensure();
    var i = -1;
    st.jobs.forEach(function (j, n) { if (j.id === id) i = n; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= st.jobs.length) return;
    var tmp = st.jobs[i];
    st.jobs[i] = st.jobs[j];
    st.jobs[j] = tmp;
    save(st);
    render();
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
      '#recruiterRoot{position:fixed;inset:0;z-index:5;width:100%;max-width:100%;overflow-x:clip;overflow-y:auto;background:#eef3f9;color:#12243c;font-family:Outfit,Segoe UI,system-ui,sans-serif;}',
      '#recruiterRoot button{appearance:none;-webkit-appearance:none;font-family:inherit;margin:0;}',
      '.shell{min-height:100%;min-width:0;max-width:100%;}',
      '.topbar{display:flex;align-items:center;gap:12px;background:#102a4c;color:#fff;padding:10px 20px;min-height:68px;position:sticky;top:0;z-index:4;}',
      '#recruiterRoot .top-pill{border-radius:999px;border:1.5px solid rgba(255,255,255,.85);background:transparent;color:#fff;min-height:38px;height:38px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;cursor:pointer;box-sizing:border-box;font:inherit;font-weight:700;font-size:.9rem;}',
      '.top-logo{width:44px;height:44px;object-fit:contain;background:transparent;flex-shrink:0;}',
      '.top-copy{min-width:0;flex:1;}',
      '.top-title{font-weight:800;font-size:1.15rem;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.top-title-short{display:none;}',
      '.top-sub{font-size:.78rem;color:#c5d4e6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.top-active{font-size:.72rem;font-weight:650;color:#9bcef9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}',
      '.active-hint{margin:-4px 0 16px;color:#5c6e84;font-size:.92rem;line-height:1.4;}',
      '.result-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}',
      '.event-col{display:grid;gap:16px;min-width:0;}',
      '.events-card .page-head{margin-bottom:8px;}',
      '.events-card .page-head h2{font-size:1.15rem;}',
      '.event-list{display:grid;gap:8px;}',
      '.event-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff;border:1px solid #e1e8f0;border-radius:14px;padding:12px;min-width:0;}',
      '.event-row .copy{flex:1 1 160px;min-width:0;}',
      '.event-row p{margin:2px 0 0;color:#5c6e84;font-size:.82rem;line-height:1.35;overflow-wrap:anywhere;}',
      '.event-badge{display:inline-flex;align-items:center;height:36px;padding:0 12px;border-radius:999px;background:#e5f6ea;color:#1b7a3a;font-size:.78rem;font-weight:700;}',
      '#recruiterRoot .event-row .btn-outline{height:36px;min-height:36px;padding:0 12px;}',
      '.top-actions{display:flex;gap:8px;flex-shrink:0;}',
      '.rd-tab,#recruiterRoot .btn-solid,#recruiterRoot .btn-outline,#recruiterRoot .mailto,#recruiterRoot .contact{font:inherit;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;box-sizing:border-box;}',
      '.rd{width:100%;max-width:1100px;min-width:0;margin:0 auto;padding:24px 24px 48px;box-sizing:border-box;}',
      '.tool-row{display:flex;align-items:center;gap:8px;margin-bottom:16px;}',
      '.rd-tabs{display:flex;flex-wrap:wrap;gap:8px;min-width:0;}',
      '.rd-tab{background:#fff;color:#24384f;border:1.5px solid #d5e0ec;height:40px;min-height:40px;padding:0 14px;white-space:nowrap;flex-shrink:0;}',
      '.rd-tab.on{background:#1a6fd4;border-color:#1a6fd4;color:#fff;}',
      '.event-field{display:flex;align-items:center;gap:8px;font-size:.72rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#5c6e84;}',
      '.event-field select,.white-card input,.white-card textarea,.white-card select,.slide input,.slide textarea,.slide select,.modal-card input,.modal-card select,.inline-editor input,.inline-editor textarea{font:inherit;font-size:16px;border:1.5px solid #d5e0ec;border-radius:12px;padding:10px 12px;background:#fff;color:#12243c;min-height:44px;box-sizing:border-box;}',
      '.event-field select{width:180px;height:40px;min-height:40px;border-radius:999px;padding:0 12px;}',
      '.demo-banner{display:flex;align-items:flex-start;gap:12px;background:#e7f2fc;border:1px solid #c5ddf5;color:#1a3e66;border-radius:12px;padding:12px 16px;margin:0 0 24px;font-size:.92rem;line-height:1.5;min-width:0;max-width:100%;box-sizing:border-box;}',
      '.demo-banner span{min-width:0;overflow-wrap:anywhere;}',
      '.demo-banner svg{width:18px;height:18px;flex-shrink:0;margin-top:1px;color:#1a6fd4;}',
      '.page-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 16px;}',
      '.page-head h2,.page-title{margin:0;font-size:1.7rem;letter-spacing:-.02em;line-height:1.15;}',
      '#eventSetup .events-card .page-head h2{font-size:1.15rem;}',
      '.count-pill{display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:999px;background:#e7eef6;color:#3d5168;font-size:.85rem;font-weight:700;margin-left:8px;vertical-align:middle;}',
      '.md{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:16px;align-items:start;min-width:0;width:100%;}',
      '.md-list{display:grid;gap:12px;min-width:0;}',
      '.md-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name pill" "meta pill";gap:2px 8px;text-align:left;width:100%;background:#fff;border:1px solid #e1e8f0;border-radius:14px;padding:12px 14px;color:#12243c;cursor:pointer;font:inherit;}',
      '.md-row.on{background:#e8f3ff;border-color:#8ebff0;}',
      '.md-name{grid-area:name;font-weight:800;}',
      '.md-meta{grid-area:meta;min-width:0;color:#5c6e84;font-size:.82rem;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;}',
      '.md-detail{min-width:0;}',
      '.detail-card{background:#fff;border:1px solid #e1e8f0;border-radius:16px;padding:24px;box-shadow:0 8px 24px rgba(16,42,76,.04);}',
      '.detail-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;}',
      '.detail-card h3{margin:0;font-size:1.7rem;}',
      '.job-line{margin:8px 0 0;color:#5c6e84;line-height:1.5;}',
      '.date-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #d5e0ec;border-radius:10px;padding:6px 10px;color:#3d5168;font-size:.85rem;white-space:nowrap;}',
      '.date-chip svg{width:16px;height:16px;}',
      '.pill-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;}',
      '.pill-row .pill,.md-row>.pill{display:inline-flex;align-items:center;align-self:center;height:26px;padding:0 10px;border-radius:999px;font-size:.78rem;font-weight:700;background:#eef3f8;color:#1a6fd4;border:none;min-height:0;}',
      '.pill-due{background:#e7f1fb;color:#1a6fd4;}',
      '.pill-over{background:#fdecec;color:#9b2c2c;}',
      '.pill-new{background:#eef2f6;color:#3d5168;}',
      '.pill-sent{background:#e5f6ea;color:#1b7a3a;}',
      '.pill-bad{background:#fdecec;color:#9b2c2c;}',
      '.pill-demo{background:#e7f1fb;color:#1a6fd4;}',
      '.pill-applied{background:#e7f1fb;color:#1a6fd4;}',
      '.detail-label{margin:16px 0 8px;font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#7b8da3;line-height:1.5;}',
      '.lc-note{margin:0 0 16px;color:#12243c;line-height:1.5;}',
      '.lc-note.muted{color:#7b8da3;}',
      '.detail-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}',
      '#recruiterRoot a.mailto,#recruiterRoot a.mailto:link,#recruiterRoot a.mailto:visited,#recruiterRoot a.mailto:hover,#recruiterRoot a.mailto:active{background:#1a6fd4;border:1.5px solid #1a6fd4;color:#fff;font-weight:700;width:auto;height:42px;min-height:42px;padding:0 18px;gap:8px;white-space:nowrap;text-decoration:none;-webkit-text-decoration:none;}',
      '#recruiterRoot .mailto svg{width:20px;height:20px;flex-shrink:0;}',
      '#recruiterRoot .contact,#recruiterRoot .more summary{background:#fff;color:#24384f;border:1.5px solid #d5e0ec;height:42px;min-height:42px;border-radius:999px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;text-decoration:none;}',
      '#recruiterRoot .contact.on{background:#e7f1fb;border-color:#1a6fd4;color:#1a6fd4;}',
      '.more{position:relative;}',
      '.more summary{list-style:none;cursor:pointer;}',
      '.more summary::-webkit-details-marker{display:none;}',
      '.more-menu{position:absolute;right:0;top:46px;background:#fff;border:1px solid #e1e8f0;border-radius:12px;box-shadow:0 10px 30px rgba(16,42,76,.12);min-width:220px;z-index:6;padding:6px;display:grid;}',
      '.more-menu button{font:inherit;display:flex;align-items:center;background:#fff;color:#12243c;border:none;border-radius:10px;min-height:40px;height:auto;justify-content:flex-start;padding:8px 10px;width:100%;cursor:pointer;}',
      '.inline-editor{margin-top:12px;}',
      '.inline-editor label,.slide label,.modal-card label,.field-label{display:block;font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#5c6e84;margin-top:16px;line-height:1.5;}',
      '.inline-editor textarea,.inline-editor input,.slide input,.slide textarea,.slide select,.modal-card input,.modal-card select,.white-card input{width:100%;}',
      '#recruiterRoot .btn-solid,#recruiterRoot #signInBtn,#recruiterRoot .save-drawer,#recruiterRoot .save-date,#recruiterRoot .resend{background:#1a6fd4;border:1.5px solid #1a6fd4;color:#fff;font-weight:700;height:42px;min-height:42px;border-radius:999px;padding:0 16px;display:inline-flex;align-items:center;justify-content:center;}',
      '#recruiterRoot #saveEvent,#recruiterRoot #signInBtn{height:48px;min-height:48px;font-weight:800;}',
      '.info-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:24px;padding-top:16px;border-top:1px solid #e6edf5;}',
      '.info-grid span{display:block;font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#7b8da3;}',
      '.info-grid strong{display:block;margin-top:4px;font-weight:600;word-break:break-word;line-height:1.5;}',
      '.md-back{display:none;margin-bottom:8px;background:#fff;color:#12315c;border:1.5px solid #d5e0ec;border-radius:999px;font:inherit;font-weight:700;min-height:40px;padding:0 14px;}',
      '#eventSetup .split{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(260px,.85fr);gap:16px;align-items:start;grid-auto-rows:min-content;}',
      '#eventSetup .split>.white-card{align-self:start;justify-self:stretch;height:auto;min-height:0;max-height:none;}',
      '#eventSetup .event-form{height:fit-content;}',
      '#eventMsg:empty,#newJobMsg:empty{min-height:0;margin:0;}',
      '.white-card{background:#fff;border:1px solid #e1e8f0;border-radius:16px;padding:18px;box-shadow:0 8px 24px rgba(16,42,76,.04);}',
      '.role-list{display:grid;gap:8px;margin:8px 0 12px;}',
      '#eventSetup .check{position:relative;display:flex;align-items:center;min-height:48px;padding:8px 12px 8px 48px;border:1px solid #d5e0ec;border-radius:12px;background:#fff;color:#12243c;font-weight:650;cursor:pointer;}',
      '#eventSetup .check input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none;}',
      '#eventSetup .check::before{content:"";position:absolute;left:14px;top:50%;transform:translateY(-50%);width:20px;height:20px;border-radius:6px;border:2px solid #b7c6d8;background:#fff;box-sizing:border-box;}',
      '#eventSetup .check:has(input:checked)::before{background:#1a6fd4;border-color:#1a6fd4;}',
      '#eventSetup .check:has(input:checked)::after{content:"";position:absolute;left:21px;top:50%;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:translateY(-60%) rotate(45deg);}',
      '#recruiterRoot .text-link{display:inline-flex;align-items:center;gap:10px;background:transparent;border:none;color:#1a6fd4;font-family:inherit;font-size:.95rem;font-weight:650;line-height:1.25;padding:10px 0;height:auto;min-height:40px;cursor:pointer;text-align:left;}',
      '#recruiterRoot .text-link .plus-badge{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;background:#e7f1fb;color:#1a6fd4;font-size:1.15rem;font-weight:800;line-height:1;flex-shrink:0;}',
      '#recruiterRoot #saveEvent.wide{margin-top:8px;}',
      '.preview h3{margin:0 0 4px;}',
      '.hint,.rd-empty{color:#5c6e84;margin:0 0 10px;}',
      '.mini-job{display:grid;grid-template-columns:36px minmax(0,1fr) 28px;gap:8px;align-items:center;background:#12315c;color:#fff;border-radius:12px;padding:10px;margin:0 0 8px;}',
      '.mini-ico{color:#9bcef9;}',
      '.mini-ico svg,.job-ico svg{width:26px;height:26px;}',
      '.mini-job p{margin:2px 0 0;color:#c5d6ea;font-size:.75rem;}',
      '.mini-arrow{width:26px;height:26px;border-radius:50%;background:#1a6fd4;display:grid;place-items:center;font-size:.8rem;}',
      '#recruiterRoot .btn-outline{background:#fff;color:#1a6fd4;border:1.5px solid #1a6fd4;height:44px;min-height:44px;font-weight:700;padding:0 16px;}',
      '#recruiterRoot #openKiosk,#recruiterRoot .btn-outline.wide{width:100%;margin-top:8px;}',
      '#recruiterRoot #openKiosk{text-decoration:none;}',
      '.job-row{display:grid;grid-template-columns:48px minmax(0,1fr) auto auto;gap:12px;align-items:center;background:#fff;border:1px solid #e1e8f0;border-radius:14px;padding:12px 14px;margin:0 0 10px;}',
      '.job-ico{width:42px;height:42px;border-radius:12px;background:#e7f1fb;color:#1a6fd4;display:grid;place-items:center;}',
      '.job-row-copy{min-width:0;}',
      '.job-row-copy p{margin:2px 0 0;color:#5c6e84;font-size:.88rem;}',
      '.open-posting{color:#1a6fd4;font-weight:700;text-decoration:none;white-space:nowrap;}',
      '.row-menu{position:relative;}',
      '.row-menu summary{width:36px;height:36px;min-height:36px;border-radius:10px;border:1px solid #d5e0ec;background:#fff;color:#24384f;display:grid;place-items:center;cursor:pointer;list-style:none;font-weight:800;}',
      '.row-menu summary::-webkit-details-marker{display:none;}',
      '.menu{position:absolute;right:0;top:40px;background:#fff;border:1px solid #e1e8f0;border-radius:12px;box-shadow:0 10px 24px rgba(16,42,76,.12);min-width:150px;z-index:5;padding:6px;display:grid;}',
      '.menu button{font:inherit;display:flex;align-items:center;background:#fff;color:#12243c;border:none;border-radius:10px;justify-content:flex-start;height:36px;min-height:36px;padding:8px 10px;cursor:pointer;}',
      '.shell.panel-open .rd{margin-right:min(420px,100%);}',
      '.scrim{position:fixed;inset:0;background:rgba(16,32,56,.28);z-index:20;}',
      '.slide{position:fixed;top:0;right:0;height:100%;width:min(420px,100%);background:#fff;z-index:21;padding:18px 18px 28px;overflow:auto;box-shadow:-12px 0 40px rgba(16,32,56,.18);box-sizing:border-box;}',
      '#recruiterRoot:has(#eventModal){overflow:hidden;}',
      '.modal-root{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}',
      '.modal-root .scrim{z-index:1;background:rgba(16,32,56,.48);}',
      '.modal-card{position:relative;z-index:2;width:min(520px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#12243c;border-radius:16px;padding:20px;box-sizing:border-box;box-shadow:0 18px 50px rgba(16,32,56,.22);}',
      '.modal-actions{display:flex;gap:8px;margin-top:16px;}',
      '.modal-actions .btn-outline,.modal-actions .btn-solid{flex:1 1 0;}',
      '.slide-head{display:flex;align-items:center;justify-content:space-between;}',
      '.slide-head h2{margin:0;font-size:1.25rem;}',
      '#recruiterRoot .icon-x{width:36px;height:36px;min-height:36px;border:none;border-radius:10px;background:transparent;color:#12243c;font-size:1.4rem;}',
      '#recruiterRoot .wide{width:100%;margin-top:10px;}',
      '.table-wrap{overflow:auto;max-width:100%;background:#fff;border:1px solid #e1e8f0;border-radius:14px;}',
      'table{width:100%;border-collapse:collapse;}',
      'th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #e6edf5;}',
      '.results-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;}',
      '#recruiterRoot .results-actions button{font:inherit;font-weight:700;background:#fff;color:#12315c;border:1.5px solid #d5e0ec;border-radius:999px;min-height:40px;height:40px;padding:0 14px;display:inline-flex;align-items:center;}',
      '#jobMsg,#newJobMsg,#eventMsg{min-height:1.2em;color:#1a6fd4;margin:8px 0 0;}',
      '.signin{min-height:100%;background:#eef3f9;}',
      '.signin .topbar{position:sticky;}',
      '.signin-wrap{display:grid;place-items:center;padding:32px 16px 48px;}',
      '.signin-card{width:min(440px,100%);background:#fff;border:1px solid #e1e8f0;border-radius:18px;padding:24px;box-shadow:0 10px 30px rgba(16,42,76,.06);box-sizing:border-box;}',
      '.signin-card h1{margin:0 0 12px;font-size:1.6rem;line-height:1.15;}',
      '.signin-error{background:#fdecec;color:#8a2424;border-radius:10px;padding:10px 12px;margin:0 0 8px;}',
      '.signin-card label{display:block;font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#5c6e84;margin-top:16px;line-height:1.5;}',
      '.signin-card input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;border:1.5px solid #d5e0ec;border-radius:12px;padding:12px;margin-top:4px;min-height:48px;}',
      '.pw-field{position:relative;}',
      '.pw-field input{padding-right:48px;margin-top:0;}',
      '.pw-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:40px;height:40px;min-height:40px;padding:0;border:none;border-radius:10px;background:transparent;color:#5c6e84;}',
      '.pw-eye svg{width:22px;height:22px;display:block;margin:0 auto;}',
      '#recruiterRoot #signInBtn{width:100%;margin-top:14px;font-size:16px;font-weight:600;}',
      '#recruiterRoot #forgotPassword{display:inline-flex;margin-top:12px;background:transparent;border:none;color:#1a6fd4;font:inherit;font-weight:700;cursor:pointer;padding:8px 0;min-height:44px;align-items:center;}',
      '.forgot-note{margin:8px 0 0;color:#3d5168;line-height:1.5;}',
      '.mail-status{margin-top:16px;background:#fff;border:1px solid #e1e8f0;border-radius:16px;padding:16px;line-height:1.5;}',
      '.mail-status p{margin:0 0 12px;}',
      '.mail-actions{display:flex;flex-wrap:wrap;gap:8px;}',
      '#recruiterRoot #backToKiosk{display:flex;width:100%;margin-top:8px;background:#fff;color:#12315c;border:1.5px solid #d5e0ec;height:46px;border-radius:12px;text-decoration:none;align-items:center;justify-content:center;font-weight:700;}',
      '.pw-notice{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;background:#fff8e8;border:1px solid #f0d48a;color:#5c4814;border-radius:12px;padding:12px 16px;margin:0 0 16px;line-height:1.5;}',
      '#recruiterRoot .pw-notice button{font:inherit;font-weight:700;background:#fff;color:#5c4814;border:1.5px solid #e2c56a;border-radius:999px;min-height:36px;height:36px;padding:0 12px;flex-shrink:0;}',
      '.acct-row{display:flex;justify-content:flex-end;margin:0 0 16px;}',
      '#recruiterRoot .acct-row .btn-outline{height:40px;min-height:40px;padding:0 16px;}',
      '.pw-card{margin:0 0 24px;}',
      '.pw-card h2{margin:0 0 8px;font-size:1.35rem;line-height:1.15;}',
      '.pw-card label{display:block;margin-top:16px;}',
      '.pw-card input{width:100%;margin-top:8px;}',
      '.pw-msg{margin:0 0 8px;color:#8a2424;line-height:1.5;}',
      '.pw-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;}',
      'button:disabled{opacity:.45;}',
      '@media (max-width:800px),(max-device-width:500px){.md{grid-template-columns:1fr;}.md-detail{display:none;}.md.is-detail .md-list{display:none;}.md.is-detail .md-detail{display:block;}.md-back{display:inline-flex;}#eventSetup .split{grid-template-columns:1fr;}.page-head{flex-wrap:wrap;align-items:center;}.page-head h2{flex:1 1 100%;font-size:1.45rem;}.count-pill{white-space:nowrap;}.shell.panel-open .rd{margin-right:0;}.detail-actions{display:grid;grid-template-columns:1fr 1fr;width:100%;}#recruiterRoot .mailto{grid-column:1 / -1;width:100%;justify-content:center;}#recruiterRoot .contact,#recruiterRoot .more,#recruiterRoot .more summary{width:100%;}}',
      '@media (max-width:599px),(max-device-width:500px){.topbar{min-height:64px;padding:8px 12px;align-items:center;}.top-logo{width:36px;height:36px;}.top-title-long{display:none;}.top-title-short{display:block;white-space:nowrap;font-size:.95rem;line-height:1.15;}.top-sub,.top-active{display:none;}.top-actions{gap:6px;flex-shrink:0;}#recruiterRoot .top-pill{min-height:34px;height:34px;padding:0 10px;font-size:.8rem;}.tool-row{position:relative;overflow:hidden;margin-bottom:10px;}.tool-row::after{content:"";position:absolute;top:0;right:0;bottom:0;width:36px;background:linear-gradient(90deg,rgba(238,243,249,0),#eef3f9 88%);pointer-events:none;}.rd-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;max-width:100%;padding-right:28px;}.rd-tabs::-webkit-scrollbar{display:none;}.job-row{grid-template-columns:42px minmax(0,1fr) auto;}.open-posting{grid-column:2;}.info-grid{grid-template-columns:1fr;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function renderSignIn(message) {
    var root = document.getElementById('recruiterRoot');
    var logo = configRef && configRef.logoUrl ? configRef.logoUrl : '';
    var eyeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
    root.innerHTML = '<div class="signin"><header class="topbar"><img class="top-logo" id="signLogo" alt="Greenville Police Department" src="' + esc(logo) + '"><div class="top-copy"><div class="top-title"><span class="top-title-long">Greenville Police | Recruiting</span><span class="top-title-short">GPD Recruiting</span></div><div class="top-sub">City of Greenville, North Carolina</div></div></header>' +
      '<div class="signin-wrap"><form class="signin-card" id="signInForm"><h1>Recruiter sign in</h1>' +
      '<p id="signInError" class="signin-error"' + (message ? '' : ' hidden') + '>' + esc(message || '') + '</p>' +
      '<label for="signUser">Email</label><input id="signUser" name="username" type="email" autocomplete="username" required>' +
      '<label for="signPass">Password</label><div class="pw-field"><input id="signPass" name="password" type="password" autocomplete="current-password" required>' +
      '<button type="button" id="togglePass" class="pw-eye" aria-label="Show password">' + eyeSvg + '</button></div>' +
      '<button type="submit" id="signInBtn">Sign in</button>' +
      '<button type="button" id="forgotPassword">Forgot password</button>' +
      '<p id="forgotNote" class="forgot-note" hidden>Forgot password is disabled in demo mode. No email is sent.</p>' +
      '<a class="rd-btn" id="backToKiosk" href="./">Back to kiosk</a></form></div></div>';
    var logoEl = document.getElementById('signLogo');
    if (logo) logoEl.src = logo;
    else logoEl.hidden = true;
    document.getElementById('togglePass').addEventListener('click', function () {
      var input = document.getElementById('signPass');
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      this.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      this.setAttribute('aria-pressed', show ? 'true' : 'false');
    });
    document.getElementById('forgotPassword').addEventListener('click', function () {
      document.getElementById('forgotNote').hidden = false;
    });
    document.getElementById('signInForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = document.getElementById('signInBtn');
      var user = String(document.getElementById('signUser').value || '').trim().toLowerCase();
      var pass = document.getElementById('signPass').value;
      btn.disabled = true;
      window.setTimeout(function () {
        var state = ensure();
        if (user === DEMO_EMAIL && pass === currentPassword(state)) {
          if (window.GpdSession) window.GpdSession.write('demo');
          noticeDismissed = false;
          render();
          return;
        }
        renderSignIn('Email or password is incorrect.');
      }, 180);
    });
  }

  window.GpdDemo = {
    isRecruiterView: function () {
      var q = new URLSearchParams(location.search);
      return q.get('view') === 'recruiter' || location.hash === '#recruiter';
    },
    enabledIds: function () {
      var jobs = this.jobsForKiosk();
      return jobs ? jobs.map(function (j) { return j.id; }) : null;
    },
    jobsForKiosk: function () {
      var state = load();
      if (!state || !state.jobs || !state.jobs.length) return null;
      var enabled = state.settings && state.settings.enabled;
      return state.jobs.filter(function (j) {
        return !enabled || !enabled.length || enabled.indexOf(j.id) !== -1;
      }).map(function (j) {
        return { id: j.id, cardTitle: j.title, cardSubtitle: j.description || '', icon: j.icon || 'briefcase', postingUrl: j.postingUrl };
      });
    },
    recordSignup: function (payload, status) {
      var state = ensure();
      if (!state.jobs || !state.jobs.length) state.jobs = DEFAULT_JOBS.map(copyJob);
      var job = null;
      state.jobs.forEach(function (j) { if (j.id === payload.jobId) job = j; });
      state.leads.unshift({
        id: 'live-' + Date.now(),
        sample: false,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        jobId: payload.jobId,
        jobTitle: job ? job.title : payload.jobId,
        postingUrl: job ? job.postingUrl : '',
        event: (activeEvent(state) && activeEvent(state).name) || (state.settings && state.settings.eventName) || '',
        eventId: (activeEvent(state) && activeEvent(state).id) || '',
        eventType: (activeEvent(state) && activeEvent(state).type) || '',
        notes: '',
        followUpDate: nextBusinessDayFrom(iso(0)),
        followUpStatus: 'new',
        contacted: false,
        contactedDate: '',
        applied: false,
        deliveryStatus: status,
        deliveryDetail: status === 'Failed' ? 'Simulated demo failure' : 'Demo — no email sent'
      });
      save(state);
    },
    boot: function (config) {
      configRef = { logoUrl: config.logoUrl, badgeWatermarkUrl: config.badgeWatermarkUrl };
      injectCss();
      var stage = document.querySelector('.stage');
      if (stage) stage.hidden = true;
      var root = document.getElementById('recruiterRoot');
      root.hidden = false;
      var authed = window.GpdSession && window.GpdSession.read();
      if (authed) render();
      else renderSignIn('');
    }
  };
})();
