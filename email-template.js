/**
 * Branded recruiting emails. Plain functions so Apps Script (EmailTemplate.gs)
 * and the demo page can share this file.
 */
var GPD_EMAIL_LOGO = 'https://jacobmjones17.github.io/greenville-police-careers/gpd-logo.png';
var GPD_POLICE_LINK = 'https://www.governmentjobs.com/careers/greenvillenc/jobs/4427925/police-officer-certified';

function emailEscapeHtml_(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function emailEscapeAttr_(text) {
  return emailEscapeHtml_(text).replace(/'/g, '&#39;');
}

function emailPlain_(text) {
  return String(text == null ? '' : text).replace(/\r?\n/g, ' ').trim();
}

function emailSafeHttps_(url) {
  var value = String(url || '').trim();
  if (!/^https:\/\/\S+$/i.test(value)) return '';
  return value;
}

function emailFirstName_(name) {
  var part = emailPlain_(name).split(/\s+/)[0];
  return part || 'there';
}

function emailBrandDefaults_(brand) {
  brand = brand || {};
  return {
    departmentName: brand.departmentName || 'Greenville Police Department',
    recruiterName: brand.recruiterName || brand.RECRUITER_NAME || 'Daniel Nock',
    recruiterRank: brand.recruiterRank || brand.RECRUITER_RANK || 'Master Police Officer',
    recruiterTitle: brand.recruiterTitle || brand.RECRUITER_TITLE || 'Recruiter, Greenville Police Department',
    replyTo: brand.replyTo || 'Daniel.nock43@gmail.com',
    logoUrl: brand.logoUrl || GPD_EMAIL_LOGO,
    dashboardUrl: emailSafeHttps_(brand.dashboardUrl),
  };
}

function emailSignoffName_(brand) {
  return emailPlain_([brand.recruiterRank, brand.recruiterName].filter(Boolean).join(' '));
}

function emailButton_(href, label) {
  var url = emailEscapeAttr_(href);
  var text = emailEscapeHtml_(label);
  return '<table role="presentation" class="btn-table" cellspacing="0" cellpadding="0" border="0" style="margin:0;">' +
    '<tr><td align="center" bgcolor="#0b1f3a" style="border-radius:8px;background:#0b1f3a;">' +
    '<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:office" href="' + url + '" style="height:48px;v-text-anchor:middle;width:220px;" arcsize="12%" strokecolor="#0b1f3a" fillcolor="#0b1f3a"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">' + text + '</center></v:roundrect><![endif]-->' +
    '<a class="btn-link" href="' + url + '" style="background-color:#0b1f3a;border:1px solid #0b1f3a;border-radius:8px;color:#ffffff;display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;line-height:48px;text-align:center;text-decoration:none;width:220px;mso-hide:all;">' + text + '</a>' +
    '</td></tr></table>';
}

function emailShell_(opts) {
  var preheader = emailEscapeHtml_(opts.preheader || '');
  var title = emailEscapeHtml_(opts.title || 'Greenville Police');
  var brand = emailBrandDefaults_(opts.brand);
  var footer = opts.footerHtml || '';
  return '<!DOCTYPE html><html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">' +
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">' +
    '<title>' + title + '</title>' +
    '<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->' +
    '<style>:root{color-scheme:light dark;supported-color-schemes:light dark;}@media only screen and (max-width:480px){.email-wrap{width:100%!important;}.pad{padding-left:16px!important;padding-right:16px!important;}.stack{display:block!important;width:100%!important;}.btn-table,.btn-table td,.btn-link{width:100%!important;}}</style>' +
    '</head><body style="margin:0;padding:0;background:#eef3f9;color:#1c2b3a;">' +
    '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#eef3f9;">' + preheader + '</div>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#eef3f9" style="background:#eef3f9;margin:0;padding:0;">' +
    '<tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" class="email-wrap" width="600" cellspacing="0" cellpadding="0" border="0" style="width:600px;max-width:600px;background:#ffffff;" bgcolor="#ffffff">' +
    '<tr><td bgcolor="#0b1f3a" style="background:#0b1f3a;padding:20px 24px;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>' +
    '<td class="stack" valign="middle" width="80" style="width:80px;">' +
    '<img src="' + emailEscapeAttr_(brand.logoUrl) + '" width="64" alt="Greenville Police" style="display:block;width:64px;height:auto;border:0;outline:none;text-decoration:none;">' +
    '</td><td class="stack" valign="middle" style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">' +
    '<div style="font-size:16px;line-height:1.3;font-weight:bold;color:#ffffff;">' + emailEscapeHtml_(brand.departmentName) + '</div>' +
    '<div style="font-size:13px;line-height:1.4;color:#d5e2f2;">Recruiting</div>' +
    '</td></tr></table></td></tr>' +
    '<tr><td class="pad" style="padding:28px 32px 8px;font-family:Arial,Helvetica,sans-serif;color:#1c2b3a;font-size:16px;line-height:1.5;">' +
    opts.bodyHtml +
    '</td></tr>' +
    '<tr><td class="pad" style="padding:8px 32px 28px;font-family:Arial,Helvetica,sans-serif;color:#6b7785;font-size:12px;line-height:1.5;">' +
    footer +
    '</td></tr></table></td></tr></table></body></html>';
}

function emailApplicantCopy_(data, brand) {
  var first = emailFirstName_(data.name);
  var title = emailPlain_(data.jobTitle) || 'this role';
  var eventName = emailPlain_(data.eventName);
  var description = emailPlain_(data.description);
  var link = emailSafeHttps_(data.postingUrl);
  var thanks = eventName
    ? 'Thank you for stopping by the booth at ' + eventName + ' and for your interest in ' + title + '. We put the application link below so you can apply when you are ready.'
    : 'Thank you for your interest in ' + title + ' with the ' + brand.departmentName + '. We put the application link below so you can apply when you are ready.';
  var steps = [
    'We email you the job posting and application link.',
    "Apply online when you're ready.",
    'A recruiter may follow up with you.',
  ];
  return { first: first, title: title, eventName: eventName, description: description, link: link, thanks: thanks, steps: steps };
}

function emailRenderApplicant_(data, brand) {
  data = data || {};
  brand = emailBrandDefaults_(brand);
  var copy = emailApplicantCopy_(data, brand);
  var subject = 'Your ' + copy.title + ' application link | Greenville Police';
  var stepsHtml = copy.steps.map(function (step, index) {
    return '<tr><td valign="top" width="36" style="width:36px;padding:0 0 12px 0;">' +
      '<div style="width:28px;height:28px;border-radius:14px;background:#0b1f3a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;line-height:28px;text-align:center;">' + (index + 1) + '</div>' +
      '</td><td valign="top" style="padding:2px 0 12px 8px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1c2b3a;">' + emailEscapeHtml_(step) + '</td></tr>';
  }).join('');
  var linkHtml = copy.link
    ? emailButton_(copy.link, 'Apply now') +
      '<p style="margin:12px 0 0;font-size:13px;line-height:1.5;color:#5c6b7a;">Or copy this link:<br><a href="' + emailEscapeAttr_(copy.link) + '" style="color:#1a4f8b;overflow-wrap:anywhere;word-break:break-word;">' + emailEscapeHtml_(copy.link) + '</a></p>'
    : '<p style="margin:0;color:#5c6b7a;">Ask a recruiter for the application link.</p>';
  var body = '<p style="margin:0 0 16px;font-size:18px;line-height:1.4;color:#0b1f3a;">Hi ' + emailEscapeHtml_(copy.first) + ',</p>' +
    '<p style="margin:0 0 20px;">' + emailEscapeHtml_(copy.thanks) + '</p>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f4f7fb" style="background:#f4f7fb;border:1px solid #e1e8f0;border-radius:12px;">' +
    '<tr><td style="padding:20px;font-family:Arial,Helvetica,sans-serif;color:#1c2b3a;">' +
    '<div style="font-size:18px;line-height:1.3;font-weight:bold;color:#0b1f3a;">' + emailEscapeHtml_(copy.title) + '</div>' +
    (copy.description ? '<p style="margin:8px 0 16px;font-size:15px;line-height:1.5;color:#3d5168;">' + emailEscapeHtml_(copy.description) + '</p>' : '<div style="height:16px;line-height:16px;">&nbsp;</div>') +
    linkHtml +
    '</td></tr></table>' +
    '<h2 style="margin:28px 0 12px;font-size:16px;line-height:1.3;color:#0b1f3a;">What happens next</h2>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' + stepsHtml + '</table>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:8px;border-top:1px solid #e1e8f0;">' +
    '<tr><td style="padding-top:16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1c2b3a;">' +
    '<strong style="color:#0b1f3a;">' + emailEscapeHtml_(emailSignoffName_(brand)) + '</strong><br>' +
    emailEscapeHtml_(brand.recruiterTitle) + '<br>' +
    '<a href="mailto:' + emailEscapeAttr_(brand.replyTo) + '" style="color:#1a4f8b;">' + emailEscapeHtml_(brand.replyTo) + '</a>' +
    '</td></tr></table>';
  var footer = 'You received this email because you signed up at a Greenville Police recruiting event.<br>Greenville, NC';
  var text = [
    'Hi ' + copy.first + ',',
    '',
    copy.thanks,
    '',
    copy.title,
    copy.description,
    '',
    copy.link ? 'Apply now: ' + copy.link : '',
    '',
    'What happens next',
    '1. ' + copy.steps[0],
    '2. ' + copy.steps[1],
    '3. ' + copy.steps[2],
    '',
    emailSignoffName_(brand),
    brand.recruiterTitle,
    brand.replyTo,
    '',
    'You received this email because you signed up at a Greenville Police recruiting event.',
    'Greenville, NC',
  ].filter(function (line) { return line !== ''; }).join('\n') + '\n';
  return {
    subject: subject,
    html: emailShell_({
      title: subject,
      preheader: "Here's the link to apply, plus what happens next.",
      brand: brand,
      bodyHtml: body,
      footerHtml: footer,
    }),
    text: text,
  };
}

function emailRenderRecruiter_(data, brand) {
  data = data || {};
  brand = emailBrandDefaults_(brand);
  var rows = [
    ['Name', emailPlain_(data.name)],
    ['Email', emailPlain_(data.email)],
    ['Phone', emailPlain_(data.phone)],
    ['Role', emailPlain_(data.jobTitle)],
    ['Event', emailPlain_(data.eventName)],
    ['Time', emailPlain_(data.timestamp)],
    ['Posting', emailSafeHttps_(data.postingUrl)],
  ];
  var table = rows.map(function (row) {
    var value = row[0] === 'Posting' && row[1]
      ? '<a href="' + emailEscapeAttr_(row[1]) + '" style="color:#1a4f8b;overflow-wrap:anywhere;word-break:break-word;">' + emailEscapeHtml_(row[1]) + '</a>'
      : (row[0] === 'Email' && row[1]
        ? '<a href="mailto:' + emailEscapeAttr_(row[1]) + '" style="color:#1a4f8b;">' + emailEscapeHtml_(row[1]) + '</a>'
        : emailEscapeHtml_(row[1] || '—'));
    return '<tr><td valign="top" style="padding:6px 12px 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#5c6b7a;width:88px;">' + emailEscapeHtml_(row[0]) + '</td>' +
      '<td valign="top" style="padding:6px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1c2b3a;">' + value + '</td></tr>';
  }).join('');
  var button = brand.dashboardUrl ? '<div style="margin-top:16px;">' + emailButton_(brand.dashboardUrl, 'Open dashboard') + '</div>' : '';
  var body = '<p style="margin:0 0 12px;font-size:18px;line-height:1.4;color:#0b1f3a;">New recruiting lead</p>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' + table + '</table>' + button;
  var title = emailPlain_(data.jobTitle) || 'New lead';
  var subject = 'New recruiting lead: ' + title + ' — ' + (emailPlain_(data.name) || 'Applicant');
  var text = [
    'New recruiting lead',
    '',
    rows.map(function (row) { return row[0] + ': ' + (row[1] || ''); }).join('\n'),
    '',
    brand.dashboardUrl ? 'Open dashboard: ' + brand.dashboardUrl : '',
  ].filter(Boolean).join('\n') + '\n';
  return {
    subject: subject,
    html: emailShell_({
      title: subject,
      preheader: 'A new lead just signed up at the kiosk.',
      brand: brand,
      bodyHtml: body,
      footerHtml: 'Internal notice for Greenville Police recruiting.<br>Greenville, NC',
    }),
    text: text,
  };
}

function emailRenderReset_(code, brand) {
  brand = emailBrandDefaults_(brand);
  var safeCode = emailPlain_(code);
  var body = '<p style="margin:0 0 12px;font-size:18px;line-height:1.4;color:#0b1f3a;">Reset your password</p>' +
    '<p style="margin:0 0 16px;">Use this code to choose a new recruiter password. It expires in 15 minutes and works once.</p>' +
    '<p style="margin:0;font-size:28px;letter-spacing:2px;font-weight:bold;color:#0b1f3a;">' + emailEscapeHtml_(safeCode) + '</p>';
  var text = 'Your reset code is ' + safeCode + '. It expires in 15 minutes and can be used once.\n';
  return {
    subject: 'Reset your Greenville Police recruiter password',
    html: emailShell_({
      title: 'Reset your Greenville Police recruiter password',
      preheader: 'Your reset code expires in 15 minutes.',
      brand: brand,
      bodyHtml: body,
      footerHtml: 'If you did not ask to reset your password, you can ignore this email.<br>Greenville, NC',
    }),
    text: text,
  };
}

function emailSampleApplicant_(brand, description) {
  return emailRenderApplicant_({
    name: 'Jacob',
    jobTitle: 'Police Officer',
    description: description || 'Join a professional police department serving eastern North Carolina. Certified officers are encouraged to apply for current openings.',
    postingUrl: GPD_POLICE_LINK,
    eventName: '',
  }, brand);
}

function emailOpenPreview_(html) {
  if (typeof document === 'undefined') return;
  var old = document.getElementById('emailPreview');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var overlay = document.createElement('div');
  overlay.id = 'emailPreview';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Email preview');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(11,31,58,.55);overflow:auto;padding:16px;';
  var bar = document.createElement('div');
  bar.style.cssText = 'max-width:640px;margin:0 auto 8px;text-align:right;';
  var close = document.createElement('button');
  close.type = 'button';
  close.id = 'closeEmailPreview';
  close.textContent = 'Close preview';
  close.style.cssText = 'font:inherit;font-weight:700;background:#fff;color:#0b1f3a;border:0;border-radius:999px;padding:8px 14px;cursor:pointer;';
  close.onclick = function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); };
  var frame = document.createElement('iframe');
  frame.title = 'Applicant email preview';
  frame.setAttribute('sandbox', '');
  frame.style.cssText = 'display:block;width:min(640px,100%);height:80vh;margin:0 auto;border:0;background:#eef3f9;border-radius:12px;';
  frame.srcdoc = html;
  bar.appendChild(close);
  overlay.appendChild(bar);
  overlay.appendChild(frame);
  document.body.appendChild(overlay);
}
