// A visitor who is already logged out has nothing to confirm, so send them to login.
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}

const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// Show the saved name and photo in the top bar
const profile = JSON.parse(localStorage.getItem('examhub_profile') || '{}');
if (profile.name) $('topName').textContent = profile.name;
if (profile.avatar) $('topAvatar').innerHTML = `<img src="${profile.avatar}" alt="Profile photo">`;

// Cancel: go back to the page the user came from (or the dashboard)
$('cancelBtn').addEventListener('click', () => {
  const cameFromApp = document.referrer.startsWith(window.location.origin) && !document.referrer.includes('logout.html');
  if (cameFromApp) window.history.back();
  else window.location.href = 'dashboard.html';
});

// Logout: end the session only. Profile, settings and exam history stay saved for next time.
$('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('examhub_loggedIn');
  $('confirmView').hidden = true;
  $('doneView').hidden = false;
  setTimeout(() => { window.location.href = 'login.html'; }, 1500);
});