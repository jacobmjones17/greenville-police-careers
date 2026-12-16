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
    return load() || { seeded: false, settings: { eventName: 'ECU Spring Career Fair', enabled: DEFAULT_JOBS.map(function (j) { return j.id; }) }, jobs: [], leads: [] };
  }
  function iso(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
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
    if (!state.jobs || !state.jobs.length) state.jobs = DEFAULT_JOBS.map(copyJob);
    if (!state.settings.enabled || !state.settings.enabled.length) {
      state.settings.enabled = state.jobs.map(function (j) { return j.id; });
    }
    if (fresh) {
      var existing = state.leads || [];
      state.leads = [
        { id: 'sample-due', sample: true, name: 'Jordan Lee', email: 'jordan.lee@example.com', phone: '2525550101', jobId: 'police_officer', jobTitle: 'Police Officer', postingUrl: DEFAULT_JOBS[0].postingUrl, event: 'ECU Spring Career Fair', notes: 'Asked about dispatch shifts', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Demo', deliveryDetail: 'Sample — no email sent' },
        { id: 'sample-overdue', sample: true, name: 'Sam Ortiz', email: 'sam.ortiz@example.com', phone: '2525550102', jobId: 'dispatch', jobTitle: 'Dispatch', postingUrl: DEFAULT_JOBS[1].postingUrl, event: 'ECU Spring Career Fair', notes: 'Call after graduation', followUpDate: iso(-2), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: false, deliveryStatus: 'Sent', deliveryDetail: 'Sample simulated status' },
        { id: 'sample-upcoming', sample: true, name: 'Riley Chen', email: 'riley.chen@example.com', phone: '2525550103', jobId: 'animal_control', jobTitle: 'Animal Control Services', postingUrl: DEFAULT_JOBS[2].postingUrl, event: 'Pitt Community College', notes: '', followUpDate: iso(12), followUpStatus: 'pending', contacted: true, contactedDate: iso(-1), applied: false, deliveryStatus: 'Failed', deliveryDetail: 'Sample simulated failure' },
        { id: 'sample-bounce', sample: true, name: 'Morgan Blake', email: 'morgan.blake@example.com', phone: '2525550104', jobId: 'administration', jobTitle: 'Administration', postingUrl: DEFAULT_JOBS[3].postingUrl, event: 'Downtown Open House', notes: 'Wants civilian records work', followUpDate: iso(0), followUpStatus: 'pending', contacted: false, contactedDate: '', applied: true, deliveryStatus: 'Bounced', deliveryDetail: 'Sample simulated bounce' }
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
  var flash = '';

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
    var badge = document.getElementById('dashBadge');
    if (badge && configRef && configRef.badgeWatermarkUrl) {
      badge.style.backgroundImage = 'url("' + String(configRef.badgeWatermarkUrl).replace(/"/g, '') + '")';
    }
    bind(root, state);
  }

  function shell(state, events, leads) {
    var opts = '<option value="all">All events</option>' + events.map(function (ev) {
      return '<option value="' + esc(ev) + '"' + (state.uiFilter === ev ? ' selected' : '') + '>' + esc(ev) + '</option>';
    }).join('');
    return '' +
      '<div class="rd-badge" id="dashBadge"></div>' +
      '<div class="rd">' +
      '<header class="rd-bar"><div class="rd-titles"><p class="rd-kicker">Recruiter</p><h1>' + esc(state.settings.eventName) + '</h1></div>' +
      '<div class="rd-head-actions"><a class="rd-btn" href="./">Kiosk</a><button type="button" id="signOut">Sign out</button></div></header>' +
      '<p class="rd-note">Demo data stays in this browser. Nothing is emailed. Sample rows are labeled.</p>' +
      '<div class="rd-tools"><label class="event-field">Event <select id="eventFilter">' + opts + '</select></label>' +
      '<nav class="rd-tabs" id="tabRow">' +
      tabBtn('due', 'Due today') + tabBtn('leads', 'Leads') + tabBtn('results', 'Results') +
      tabBtn('event', 'Event setup') + tabBtn('jobs', 'Jobs') +
      '</nav></div>' +
      '<div id="rdPanel">' + panel(state, leads) + '</div></div>';
  }
  function tabBtn(id, label) {
    return '<button type="button" class="rd-tab' + (tab === id ? ' on' : '') + '" data-tab="' + id + '">' + label + '</button>';
  }
  function panel(state, leads) {
    if (tab === 'results') return resultsHtml(leads);
    if (tab === 'event') return eventHtml(state);
    if (tab === 'jobs') return jobsHtml(state);
    if (tab === 'leads') return '<section id="leadList">' + leads.map(cardHtml).join('') + '</section>';
    var due = dueLeads(leads);
    var up = upcoming(leads);
    return '<section id="dueToday"><h2>Due today</h2>' + (due.length ? due.map(cardHtml).join('') : '<p class="rd-empty">Nothing due.</p>') +
      '<h2>Upcoming</h2>' + (up.length ? up.map(cardHtml).join('') : '<p class="rd-empty">Nothing upcoming.</p>') + '</section>';
  }
  function cardHtml(lead) {
    var badge = lead.deliveryStatus || 'Demo';
    var role = lead.jobTitle || lead.jobId;
    return '<article class="lead-card" data-id="' + esc(lead.id) + '">' +
      '<header><h3>' + esc(lead.name) + (lead.sample ? ' <span class="sample">Sample</span>' : '') + '</h3>' +
      '<span class="deliv deliv-' + esc(badge.toLowerCase()) + '">' + esc(badge) + '</span></header>' +
      '<p class="meta">' + esc(role) + ' · ' + esc(lead.event) + '</p>' +
      '<label>Notes <textarea class="note" rows="2">' + esc(lead.notes || '') + '</textarea></label>' +
      '<label>Follow-up <input class="fdate" type="date" value="' + esc(lead.followUpDate || '') + '"></label>' +
      '<div class="lead-actions">' +
      '<a class="mailto" href="' + esc(mailto(lead)) + '">Email draft</a>' +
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
    return '<section id="resultsView"><h2>Career fair results</h2><div class="table-wrap"><table><thead><tr><th>Event</th><th>Role</th><th>Signups</th><th>Contacted</th><th>Applied</th></tr></thead><tbody>' +
      body + '</tbody><tfoot><tr><td colspan="2">Totals</td><td id="totalSignups">' + totals.signups + '</td><td id="totalContacted">' + totals.contacted + '</td><td id="totalApplied">' + totals.applied + '</td></tr></tfoot></table></div>' +
      '<div class="lead-actions results-actions"><button type="button" id="copySummary">Copy summary</button><button type="button" id="csvExport">Download CSV</button><button type="button" id="resetDemo">Reset demo data</button></div></section>';
  }
  function eventHtml(state) {
    var boxes = state.jobs.map(function (job) {
      var on = state.settings.enabled.indexOf(job.id) !== -1;
      return '<label class="check"><input type="checkbox" class="role" value="' + esc(job.id) + '"' + (on ? ' checked' : '') + '> ' + esc(job.title) + '</label>';
    }).join('');
    return '<section id="eventSetup"><h2>Event setup</h2><label>Event name <input id="eventName" value="' + esc(state.settings.eventName) + '"></label>' +
      '<div class="role-list">' + boxes + '</div>' +
      '<button type="button" id="saveEvent">Save event</button><p id="eventMsg"></p>' +
      '<form id="newJobForm" class="lead-card nest"><h2>New job for this event</h2>' +
      '<label>Title <input id="newJobTitle" required></label>' +
      '<label>Description <input id="newJobDesc" maxlength="140"></label>' +
      '<label>Icon <select id="newJobIcon">' + iconOptions('briefcase') + '</select></label>' +
      '<label>Application link <input id="newJobUrl" type="url" inputmode="url" placeholder="https://"></label>' +
      '<p id="newJobMsg"></p>' +
      '<button type="submit" id="createJob">Add job and turn it on</button></form></section>';
  }
  function jobsHtml(state) {
    var rows = state.jobs.map(function (job, index) {
      return '<article class="job-row" data-id="' + esc(job.id) + '">' +
        '<div class="job-row-copy"><strong>' + esc(job.title) + '</strong>' +
        '<p>' + esc(job.description || 'No description') + '</p>' +
        '<p class="meta">' + esc(ICON_LABELS[job.icon] || job.icon) + ' · ' + esc(job.postingUrl) + '</p></div>' +
        '<div class="job-row-actions">' +
        '<button type="button" class="job-up"' + (index === 0 ? ' disabled' : '') + '>Up</button>' +
        '<button type="button" class="job-down"' + (index === state.jobs.length - 1 ? ' disabled' : '') + '>Down</button>' +
        '<button type="button" class="job-edit">Edit</button>' +
        '<button type="button" class="job-delete">Remove</button></div></article>';
    }).join('');
    return '<section id="jobManager"><h2>Jobs</h2>' +
      '<form id="jobForm" class="lead-card nest"><h2 id="jobFormTitle">Add a job</h2>' +
      '<input type="hidden" id="jobEditId" value="">' +
      '<label>Title <input id="jobTitle" required></label>' +
      '<label>Description <input id="jobDesc" maxlength="140"></label>' +
      '<label>Icon <select id="jobIcon">' + iconOptions('police') + '</select></label>' +
      '<label>Application link <input id="jobUrl" type="url" inputmode="url" placeholder="https://"></label>' +
      '<p id="jobMsg"></p>' +
      '<div class="form-actions"><button type="submit" id="saveJob">Save job</button><button type="button" id="cancelJob">Cancel</button></div></form>' +
      '<div id="jobList">' + rows + '</div></section>';
  }

  function bind(root, state) {
    var signOut = root.querySelector('#signOut');
    if (signOut) signOut.addEventListener('click', function () {
      try { sessionStorage.removeItem('gpdDemoRecruiterAuth'); } catch (e) {}
      renderSignIn('');
    });
    root.querySelectorAll('.rd-tab').forEach(function (btn) {
      btn.addEventListener('click', function () { tab = btn.getAttribute('data-tab'); render(); });
    });
    var filter = root.querySelector('#eventFilter');
    if (filter) filter.addEventListener('change', function () { state.uiFilter = filter.value; save(state); render(); });
    root.querySelectorAll('.lead-card[data-id]').forEach(function (card) {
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
      var name = root.querySelector('#eventName').value.trim();
      if (name.length >= 2) st.settings.eventName = name;
      save(st);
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
      render();
    });
    var cancelJob = root.querySelector('#cancelJob');
    if (cancelJob) cancelJob.addEventListener('click', function () { render(); });
    root.querySelectorAll('.job-row').forEach(function (row) {
      var id = row.getAttribute('data-id');
      row.querySelector('.job-edit').addEventListener('click', function () {
        var job = jobById(id);
        if (!job) return;
        root.querySelector('#jobEditId').value = job.id;
        root.querySelector('#jobTitle').value = job.title;
        root.querySelector('#jobDesc').value = job.description;
        root.querySelector('#jobIcon').value = job.icon;
        root.querySelector('#jobUrl').value = job.postingUrl;
        root.querySelector('#jobFormTitle').textContent = 'Edit job';
        root.querySelector('#saveJob').textContent = 'Save changes';
      });
      row.querySelector('.job-delete').addEventListener('click', function () {
        var st = ensure();
        if (st.jobs.length <= 1) { document.getElementById('jobMsg').textContent = 'Keep at least one job.'; return; }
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
      '#recruiterRoot{position:fixed;inset:0;z-index:5;overflow:auto;background:#051b37;color:#fff;font-family:Outfit,Segoe UI,system-ui,sans-serif;}',
      '.rd-badge{position:fixed;left:50%;top:38%;width:min(92vmin,680px);height:min(92vmin,680px);transform:translate(-50%,-50%);background:center/contain no-repeat;opacity:.22;pointer-events:none;z-index:0;-webkit-mask-image:radial-gradient(circle,#000 42%,transparent 76%);mask-image:radial-gradient(circle,#000 42%,transparent 76%);}',
      '.rd{position:relative;z-index:1;max-width:980px;margin:0 auto;padding:16px 16px 32px;box-sizing:border-box;}',
      '.rd-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:64px;border-bottom:1px solid #7fc5e7;padding:0 0 8px;margin:0 0 8px;}',
      '.rd-titles{min-width:0;}',
      '.rd-kicker{margin:0;letter-spacing:.14em;text-transform:uppercase;font-size:.72rem;color:#9bcef9;line-height:1.2;}',
      '.rd h1{margin:0;font-size:1.35rem;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rd h2{margin:0 0 8px;font-size:1.05rem;}',
      '.rd-head-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;}',
      '.rd-note{margin:8px 0;color:#e8e7ef;font-size:.85rem;}',
      '.rd-tools{display:flex;align-items:flex-end;gap:8px;margin:8px 0 16px;}',
      '.event-field{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;width:min(220px,38vw);flex:0 0 auto;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#9bcef9;}',
      '.rd-tabs{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;overflow-x:auto;flex:1;min-width:0;padding-bottom:2px;}',
      '#recruiterRoot button,.mailto,.rd-btn{font:inherit;border-radius:999px;border:1.5px solid rgba(155,206,249,.5);background:rgba(6,30,56,.72);color:#fff;padding:8px 14px;min-height:44px;height:44px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;line-height:1;}',
      '.rd-tab{flex:0 0 auto;white-space:nowrap;}',
      '#recruiterRoot a.rd-btn,#recruiterRoot #togglePass,#recruiterRoot #cancelJob{background:transparent;border-color:rgba(255,255,255,.45);color:#fff;}',
      '#recruiterRoot #signInBtn,#recruiterRoot .mailto,#recruiterRoot #saveJob,#recruiterRoot #createJob,#recruiterRoot #saveEvent{background:#0a66c6;border-color:#9bcef9;color:#fff;font-weight:700;}',
      '.signin{min-height:100dvh;display:grid;place-items:center;padding:24px 16px;position:relative;overflow:hidden;}',
      '.signin-badge{position:absolute;left:50%;top:42%;width:min(92vmin,640px);height:min(92vmin,640px);transform:translate(-50%,-50%);background:center/contain no-repeat;opacity:.3;pointer-events:none;-webkit-mask-image:radial-gradient(circle,#000 42%,transparent 76%);mask-image:radial-gradient(circle,#000 42%,transparent 76%);}',
      '.signin-card{position:relative;width:min(420px,100%);background:rgba(6,30,56,.55);border:1.5px solid rgba(155,206,249,.52);border-radius:22px;padding:24px 16px 16px;box-sizing:border-box;}',
      '.signin-logo{width:72px;height:72px;object-fit:contain;background:#061426;border-radius:14px;border:1.5px solid rgba(255,255,255,.55);padding:6px;}',
      '.signin-error{background:rgba(155,28,28,.35);border:1px solid rgba(255,180,180,.45);border-radius:10px;padding:8px 12px;margin:8px 0;}',
      '.signin-card label,.lead-card label,.event-field{font-size:.72rem;}',
      '.signin-card label{display:block;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin:8px 0 0;}',
      '.signin-card input,.lead-card input,.lead-card textarea,.lead-card select,.event-field select,#eventName,#newJobTitle,#newJobDesc,#newJobIcon,#newJobUrl{width:100%;box-sizing:border-box;font:inherit;font-size:16px;border-radius:12px;border:1.5px solid rgba(155,206,249,.4);padding:8px 12px;margin-top:4px;background:rgba(255,255,255,.94);color:#0c121c;min-height:44px;}',
      '.pw-row{display:flex;justify-content:flex-end;margin-top:8px;}',
      '.pw-row button{min-height:36px;height:36px;font-size:.85rem;}',
      '.signin-card .rd-btn,.signin-card button[type=submit]{width:100%;margin-top:8px;}',
      'button:disabled{opacity:.45;cursor:default;}',
      '.rd-tab.on{background:#0a66c6;}',
      '.lead-card,.job-row{border:1px solid rgba(155,206,249,.45);background:rgba(6,30,56,.55);border-radius:16px;padding:16px;margin:0 0 8px;box-sizing:border-box;}',
      '.lead-card.nest{margin-top:16px;}',
      '.lead-card header{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;}',
      '.lead-card h3{margin:0;font-size:1.05rem;}',
      '.sample{font-size:.68rem;border:1px solid #7fc5e7;border-radius:999px;padding:2px 6px;margin-left:6px;}',
      '.deliv{font-size:.72rem;font-weight:700;border-radius:999px;padding:4px 8px;background:#0a66c6;}',
      '.deliv-failed,.deliv-bounced{background:#8a2a2a;}',
      '.meta,.rd-empty{color:#e8e7ef;font-size:.88rem;margin:0 0 8px;}',
      '.lead-card label{display:block;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#9bcef9;margin:8px 0 0;}',
      '.lead-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;}',
      '.lead-actions .mailto{grid-column:1 / -1;}',
      '.resend,.form-actions button,#saveEvent,#createJob{margin-top:8px;}',
      '.form-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;}',
      '.form-actions button{width:100%;margin-top:0;}',
      '#saveEvent,#createJob{width:100%;}',
      '.role-list{display:grid;gap:8px;margin:8px 0;}',
      '#eventSetup .check{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 12px;border:1px solid rgba(155,206,249,.35);border-radius:12px;background:rgba(6,30,56,.4);font-size:1rem;text-transform:none;letter-spacing:0;font-weight:600;color:#fff;}',
      '#eventSetup .check input{width:20px;height:20px;min-height:20px;margin:0;}',
      '.job-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;}',
      '.job-row-copy{min-width:0;}',
      '.job-row-copy p{margin:4px 0 0;}',
      '.job-row-copy .meta{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.job-row-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.table-wrap{overflow:auto;border:1px solid rgba(155,206,249,.35);border-radius:12px;background:rgba(6,30,56,.4);}',
      'table{width:100%;border-collapse:collapse;font-size:.9rem;}',
      'th,td{border-bottom:1px solid rgba(155,206,249,.3);text-align:left;padding:8px;}',
      '#jobMsg,#newJobMsg,#eventMsg{min-height:1.2em;margin:8px 0 0;color:#9bcef9;}',
      '.results-actions{grid-template-columns:repeat(3,minmax(0,1fr));}',
      '@media (min-width:840px){.lead-actions{grid-template-columns:repeat(4,minmax(0,1fr));}.lead-actions .mailto{grid-column:1 / -1;}}',
      '@media (max-width:700px){.rd h1{font-size:1.05rem;}.job-row{grid-template-columns:1fr;}.results-actions{grid-template-columns:1fr;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function renderSignIn(message) {
    var root = document.getElementById('recruiterRoot');
    var badge = configRef && configRef.badgeWatermarkUrl ? configRef.badgeWatermarkUrl : '';
    var logo = configRef && configRef.logoUrl ? configRef.logoUrl : '';
    root.innerHTML = '<div class="signin" id="signInPage"><div class="signin-badge" id="signBadge"></div><form class="signin-card" id="signInForm">' +
      '<img class="signin-logo" id="signLogo" alt="Greenville Police Department">' +
      '<p class="rd-kicker">Greenville Police</p><h1>Recruiter sign in</h1>' +
      '<p id="signInError" class="signin-error"' + (message ? '' : ' hidden') + '>' + esc(message || '') + '</p>' +
      '<label for="signUser">Username</label><input id="signUser" name="username" autocomplete="username" required>' +
      '<label for="signPass">Password</label><input id="signPass" name="password" type="password" autocomplete="current-password" required>' +
      '<div class="pw-row"><button type="button" id="togglePass">Show password</button></div>' +
      '<button type="submit" id="signInBtn">Sign in</button>' +
      '<a class="rd-btn" id="backToKiosk" href="./">Back to kiosk</a></form></div>';
    var badgeEl = document.getElementById('signBadge');
    if (badge) badgeEl.style.backgroundImage = 'url("' + String(badge).replace(/"/g, '') + '")';
    var logoEl = document.getElementById('signLogo');
    if (logo) logoEl.src = logo;
    else logoEl.hidden = true;
    document.getElementById('togglePass').addEventListener('click', function () {
      var input = document.getElementById('signPass');
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      this.textContent = show ? 'Hide password' : 'Show password';
    });
    document.getElementById('signInForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = document.getElementById('signInBtn');
      var user = document.getElementById('signUser').value;
      var pass = document.getElementById('signPass').value;
      btn.disabled = true;
      window.setTimeout(function () {
        if (user === 'recruiter' && pass === 'GPDdemo2026') {
          try { sessionStorage.setItem('gpdDemoRecruiterAuth', '1'); } catch (e) {}
          render();
          return;
        }
        renderSignIn('Username or password is incorrect.');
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
        event: (state.settings && state.settings.eventName) || 'Career fair',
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
      configRef = { logoUrl: config.logoUrl, badgeWatermarkUrl: config.badgeWatermarkUrl };
      injectCss();
      var stage = document.querySelector('.stage');
      if (stage) stage.hidden = true;
      var root = document.getElementById('recruiterRoot');
      root.hidden = false;
      var authed = false;
      try { authed = sessionStorage.getItem('gpdDemoRecruiterAuth') === '1'; } catch (e) { authed = false; }
      if (authed) render();
      else renderSignIn('');
    }
  };
})();
