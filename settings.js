// ---------- Guard & mobile menu ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}
const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Saved data ----------
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) || 'null') || fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const defaults = {
  nExam: true, nResults: true, nTips: true, nUpdates: true, nOffers: false,
  eExam: true, eSummary: false,
  theme: 'light', accent: '#5b21f0', fontSize: 'normal', density: 'spacious',
  twoFA: false, hideProfile: false, visibility: 'Only Me', showActivity: true, showAchievements: true
};
const settings = { ...defaults, ...load('examhub_settings', {}) };
const profile = { name: 'John Jatto', email: 'johnjatto@email.com', phone: '08123456789', location: 'Benin, Edo State', gender: 'Male', avatar: '', ...load('examhub_profile', {}) };

// ---------- Build the lists ----------
const row = (icon, title, desc, control) =>
  `<li><i class="fa-solid ${icon}"></i><div><b>${title}</b><small>${desc}</small></div>${control}</li>`;
const toggle = (key) => `<label class="switch"><input type="checkbox" data-setting="${key}"><span></span></label>`;

const notifItems = [
  ['nExam', 'fa-calendar-days', 'Exam Reminders', 'Get reminded before your scheduled exams.'],
  ['nResults', 'fa-trophy', 'Results Notifications', 'Be notified when your exam results are ready.'],
  ['nTips', 'fa-book-open', 'Study Tips', 'Receive helpful study tips and learning advice.'],
  ['nUpdates', 'fa-bullhorn', 'Platform Updates', 'Get updates about new features and improvements.'],
  ['nOffers', 'fa-gift', 'Special Offers', 'Be the first to know about special deals and offers.']
];
const emailItems = [
  ['eExam', 'fa-envelope', 'Exam Reminders by Email', 'Get exam reminders in your inbox.'],
  ['eSummary', 'fa-chart-simple', 'Results Summary by Email', 'Receive a summary of your performance.']
];
const themes = [
  ['light', 'fa-sun', 'Light Mode', 'Bright and clear interface'],
  ['dark', 'fa-moon', 'Dark Mode', 'Easy on the eyes'],
  ['system', 'fa-desktop', 'System Default', 'Follow your device setting']
];
const accents = ['#5b21f0', '#2f7df6', '#1fa35c', '#f59e0b', '#e5303f', '#ec4899', '#14b8c4', '#7c5cff', '#9a98b8'];

const fill = (id, html) => { $(id).innerHTML = html; };
fill('notifList', notifItems.map(([k, i, t, d]) => row(i, t, d, toggle(k))).join(''));
fill('miniNotif', notifItems.slice(0, 3).map(([k, i, t, d]) => row(i, t, d, toggle(k))).join(''));
fill('emailList', emailItems.map(([k, i, t, d]) => row(i, t, d, toggle(k))).join(''));
fill('miniTheme', themes.map(([v, i, t]) =>
  `<li><label class="mini-radio"><i class="fa-solid ${i}"></i>${t}<input type="radio" name="themeMini" data-setting="theme" value="${v}"></label></li>`).join(''));
fill('themeCards', themes.map(([v, i, t, d]) =>
  `<label class="theme-card"><input type="radio" name="themeMain" data-setting="theme" value="${v}">
     <div class="tc-body"><i class="fa-solid ${i}"></i><b>${t}</b><small>${d}</small></div></label>`).join(''));
fill('swatches', accents.map((c) => `<button class="swatch" data-accent="${c}" style="background:${c}" aria-label="Accent ${c}"></button>`).join(''));
fill('miniPrivacy',
  row('fa-lock', 'Two-Factor Authentication (2FA)', 'Add an extra layer of protection.', toggle('twoFA')) +
  row('fa-eye', 'Hide My Profile', 'Make your profile private.', toggle('hideProfile')));
fill('privacyList',
  row('fa-user-gear', 'Profile Visibility', 'Choose who can view your profile.',
    '<select data-setting="visibility"><option>Only Me</option><option>Everyone</option></select>') +
  row('fa-chart-simple', 'Show Study Activity', 'Allow others to see your exam activity.', toggle('showActivity')) +
  row('fa-trophy', 'Show Achievements', 'Let others see your badges and achievements.', toggle('showAchievements')));

// ---------- Account overview ----------
function renderAccount() {
  const set = (el, src) => { el.innerHTML = src ? `<img src="${src}" alt="Profile photo">` : '<i class="fa-solid fa-user"></i>'; };
  set($('acctAvatar'), profile.avatar);
  set($('topAvatar'), profile.avatar);
  $('topName').textContent = profile.name;
  const rows = [['Full Name:', profile.name], ['Email Address:', profile.email], ['Phone Number:', profile.phone], ['Gender:', profile.gender], ['Location:', profile.location]];
  $('acctDetails').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v || '-'}</dd>`).join('');
}

// ---------- Keep every control in sync with the saved settings ----------
function syncInputs() {
  document.querySelectorAll('[data-setting]').forEach((el) => {
    const value = settings[el.dataset.setting];
    if (el.type === 'checkbox') el.checked = Boolean(value);
    else if (el.type === 'radio') el.checked = value === el.value;
    else el.value = value;
  });
  document.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('selected', s.dataset.accent === settings.accent));
  $('twoFAStatus').textContent = settings.twoFA ? '2FA is enabled' : '2FA is disabled';
  $('twoFAStatus').classList.toggle('off', !settings.twoFA);
  $('twoFABtn').innerHTML = settings.twoFA
    ? '<i class="fa-solid fa-shield-halved"></i> Disable 2FA' : '<i class="fa-solid fa-shield-halved"></i> Enable 2FA';
}

function update(key, value) {
  settings[key] = value;
  save('examhub_settings', settings);
  applyAppearance(settings);               // from theme.js
  syncInputs();
}

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-setting]');
  if (!el) return;
  update(el.dataset.setting, el.type === 'checkbox' ? el.checked : el.value);
});
document.addEventListener('click', (e) => {
  const swatch = e.target.closest('[data-accent]');
  if (swatch) update('accent', swatch.dataset.accent);
  if (e.target.closest('[data-save]')) showToast('Settings saved.');
});
$('twoFABtn').addEventListener('click', () => {
  update('twoFA', !settings.twoFA);
  showToast(settings.twoFA ? 'Two-factor authentication enabled (demo).' : 'Two-factor authentication disabled.');
});

// ---------- Sections ----------
const sections = {
  account:       { icon: 'fa-gear',           title: 'Settings',              sub: 'Manage your account preferences and customize your experience.' },
  notifications: { icon: 'fa-bell',           title: 'Notification Settings', sub: 'Choose what notifications you want to receive and how you want to get them.' },
  appearance:    { icon: 'fa-palette',        title: 'Appearance',            sub: 'Customize the look and feel of your ExamHub experience.' },
  privacy:       { icon: 'fa-shield-halved',  title: 'Privacy & Security',    sub: 'Keep your account safe and control your privacy.' },
  data:          { icon: 'fa-download',       title: 'Data & Downloads',      sub: 'Download your exam results and study materials.' },
  about:         { icon: 'fa-circle-info',    title: 'About ExamHub',         sub: 'Learn. Practice. Excel.' }
};

function showSection(name) {
  if (!sections[name]) name = 'account';
  const s = sections[name];
  document.querySelectorAll('[data-section]').forEach((p) => p.classList.toggle('active', p.dataset.section === name));
  document.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('active', b.dataset.go === name));
  $('headTitle').textContent = s.title;
  $('headSub').textContent = s.sub;
  $('headIcon').className = `fa-solid ${s.icon}`;
}
document.addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) location.hash = go.dataset.go;
});
window.addEventListener('hashchange', () => showSection(location.hash.slice(1)));

// ---------- Downloads ----------
function download(filename, text, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;

const downloads = {
  results() {
    const list = load('examhub_history', []);
    if (!list.length) return showToast('No exam results to download yet.');
    const header = ['Exam', 'Subject', 'Date', 'Questions', 'Correct', 'Wrong', 'Not Attempted', 'Score (%)'];
    const lines = list.map((r) => [r.title, r.subject, new Date(r.date).toLocaleString(), r.total, r.correct, r.wrong, r.unanswered, r.percent].map(cell).join(','));
    download('examhub-results.csv', [header.map(cell).join(','), ...lines].join('\n'), 'text/csv');
    showToast('Download started.');
  },
  materials() {
    const text = Object.entries(questionBank).map(([subject, qs]) =>
      `${subject.toUpperCase()}\n\n` + qs.map((q, i) =>
        `${i + 1}. ${q.q}\n` + q.options.map((o, j) => `   ${'ABCD'[j]}. ${o}`).join('\n') + `\n   Answer: ${'ABCD'[q.answer]}`).join('\n\n')
    ).join('\n\n\n');
    download('examhub-study-materials.txt', text);
    showToast('Download started.');
  },
  mydata() {
    const data = { profile, settings, examHistory: load('examhub_history', []) };
    download('examhub-my-data.json', JSON.stringify(data, null, 2), 'application/json');
    showToast('Download started.');
  }
};
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-dl]');
  if (btn) downloads[btn.dataset.dl]();
});

// ---------- Danger zone ----------
$('clearHistoryBtn').addEventListener('click', () => {
  if (!confirm('Clear all saved exam results from this browser? This cannot be undone.')) return;
  localStorage.removeItem('examhub_history');
  localStorage.removeItem('examhub_lastResult');
  showToast('Exam history cleared.');
});
$('deleteBtn').addEventListener('click', () => {
  if (!confirm('Delete your account and all saved data? This cannot be undone.')) return;
  Object.keys(localStorage).filter((k) => k.startsWith('examhub_')).forEach((k) => localStorage.removeItem(k));
  window.location.href = 'login.html';
});

// ---------- Toast ----------
function showToast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { $('toast').hidden = true; }, 2500);
}

// ---------- Start ----------
renderAccount();
syncInputs();
showSection(location.hash.slice(1));