// ---------- Guard & mobile menu ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}
const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Saved data ----------
const defaultProfile = {
  name: 'John Jatto', email: 'johnjatto@email.com', phone: '08123456789',
  location: 'Benin, Edo State', dob: '2005-05-15', gender: 'Male',
  studentId: 'EXM001245', avatar: ''
};
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) || 'null') || fallback;
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let profile = { ...defaultProfile, ...load('examhub_profile', {}) };
const prefs = { notifications: true, emailUpdates: true, darkMode: false, ...load('examhub_prefs', {}) };
const examHistory = load('examhub_history', []);

// ---------- Profile header & details ----------
function formatDob(iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function setAvatar(el, src) {
  el.innerHTML = src ? `<img src="${src}" alt="Profile photo">` : '<i class="fa-solid fa-user"></i>';
}

function renderProfile() {
  $('heroName').textContent = profile.name;
  $('topName').textContent = profile.name;
  $('heroId').textContent = profile.studentId;
  $('heroEmail').textContent = profile.email;
  $('heroLocation').textContent = profile.location;
  setAvatar($('bigAvatar'), profile.avatar);
  setAvatar($('topAvatar'), profile.avatar);

  const rows = [
    ['Full Name:', profile.name], ['Email Address:', profile.email],
    ['Phone Number:', profile.phone], ['Location:', profile.location],
    ['Date of Birth:', formatDob(profile.dob)], ['Gender:', profile.gender]
  ];
  $('details').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v || '-'}</dd>`).join('');
}

// ---------- Stats & activity (from saved exam examHistory) ----------
function renderStats() {
  const taken = examHistory.length;
  const passed = examHistory.filter((h) => h.percent >= 50).length;
  const avg = taken ? Math.round(examHistory.reduce((sum, h) => sum + h.percent, 0) / taken) : 0;

  $('stTaken').textContent = taken;
  $('stPassed').textContent = passed;
  $('stFailed').textContent = taken - passed;
  $('stAvg').textContent = avg + '%';
  $('jExams').textContent = taken;
  $('jAvg').textContent = avg + '%';
}

function timeAgo(iso) {
  const mins = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

function renderActivity() {
  const recent = examHistory.slice(-3).reverse();
  $('activity').innerHTML = recent.length
    ? recent.map((h) => `
      <li>
        <div class="act-icon"><i class="fa-solid fa-clipboard-list"></i></div>
        <div class="act-text"><b>${h.title}</b>
          <small>Taken on ${new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} \u2022 Score: ${h.percent}%</small></div>
        <span class="act-time">${timeAgo(h.date)}</span>
      </li>`).join('')
    : '<li><span class="none">No activity yet. Take an exam to see it here.</span></li>';
}

// ---------- Preferences ----------
const appearance = load('examhub_settings', {});
document.querySelectorAll('[data-pref]').forEach((box) => {
  const key = box.dataset.pref;
  box.checked = key === 'darkMode' ? appearance.theme === 'dark' : prefs[key];
  box.addEventListener('change', () => {
    if (key === 'darkMode') {                         // shared with Settings > Appearance
      appearance.theme = box.checked ? 'dark' : 'light';
      save('examhub_settings', appearance);
      applyAppearance(appearance);                    // from theme.js
      return;
    }
    prefs[key] = box.checked;
    save('examhub_prefs', prefs);
    showToast('Preference saved.');
  });
});

// ---------- Change password (front-end validation only) ----------
$('pwForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const cur = $('curPw').value, next = $('newPw').value, conf = $('confPw').value;
  let error = '';
  if (!cur || !next || !conf) error = 'Fill in all three password fields.';
  else if (next.length < 6) error = 'New password must be at least 6 characters.';
  else if (next === cur) error = 'New password must be different from the current one.';
  else if (next !== conf) error = 'New password and confirmation do not match.';

  $('pwError').textContent = error;
  if (error) return;
  $('pwForm').reset();
  showToast('Password updated.');
});

// ---------- Profile photo (resized, then saved) ----------
$('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 256, canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const side = Math.min(img.width, img.height);           // crop to a centered square
      canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      profile.avatar = canvas.toDataURL('image/jpeg', 0.85);
      save('examhub_profile', profile);
      renderProfile();
      showToast('Profile photo updated.');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

// ---------- Edit profile modal ----------
const editForm = $('editForm');
$('editBtn').addEventListener('click', () => {
  ['name', 'email', 'phone', 'location', 'dob', 'gender'].forEach((f) => { editForm.elements[f].value = profile[f]; });
  $('editError').textContent = '';
  $('editModal').hidden = false;
});

editForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(editForm));
  if (!data.name.trim()) { $('editError').textContent = 'Enter your full name.'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { $('editError').textContent = 'Enter a valid email address.'; return; }

  profile = { ...profile, ...data, name: data.name.trim(), email: data.email.trim() };
  save('examhub_profile', profile);
  renderProfile();
  closeEdit();
  showToast('Profile updated.');
});

const closeEdit = () => { $('editModal').hidden = true; };
$('editClose').addEventListener('click', closeEdit);
$('editModal').addEventListener('click', (e) => { if (e.target === $('editModal')) closeEdit(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeEdit(); });

// ---------- Toast ----------
function showToast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { $('toast').hidden = true; }, 2500);
}

renderProfile();
renderStats();
renderActivity();