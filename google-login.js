// "Continue with Google": signs in with a Google account and uses its name, email and photo.
//
// SETUP (once): create a Web OAuth client in Google Cloud Console, add your site's address
// under "Authorized JavaScript origins", and paste the Client ID below.
const GOOGLE_CLIENT_ID = 'PASTE_YOUR_CLIENT_ID_HERE.apps.googleusercontent.com';

const googleBtn = document.getElementById('googleBtn');
const authMsg = document.getElementById('authMsg');

function showAuthMessage(text) {
  authMsg.textContent = text;
  authMsg.hidden = !text;
}

// Turn the Google profile picture into a saved image (falls back to no photo if blocked)
async function pictureToDataUrl(url) {
  try {
    const blob = await (await fetch(url)).blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

async function saveGoogleProfile(info) {
  const saved = JSON.parse(localStorage.getItem('examhub_profile') || '{}');
  const sameAccount = saved.email === info.email;

  const profile = sameAccount
    ? { ...saved }                                   // returning user: keep their own edits
    : {                                              // new account: start a clean profile
        name: '', email: '', phone: '', location: '', dob: '', gender: '',
        studentId: 'EXM' + String(Math.floor(100000 + Math.random() * 900000)), avatar: ''
      };

  if (!sameAccount || !profile.name) profile.name = info.name || info.email.split('@')[0];
  profile.email = info.email;
  if (!profile.avatar && info.picture) profile.avatar = await pictureToDataUrl(info.picture);

  localStorage.setItem('examhub_profile', JSON.stringify(profile));
}

googleBtn.addEventListener('click', () => {
  showAuthMessage('');

  if (GOOGLE_CLIENT_ID.startsWith('PASTE_YOUR')) {
    showAuthMessage('Google sign-in is not set up yet. Add your Client ID in js/google-login.js.');
    return;
  }
  if (!window.google || !google.accounts || !google.accounts.oauth2) {
    showAuthMessage('Google sign-in could not load. Check your internet connection and try again.');
    return;
  }

  const client = google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: 'openid profile email',
    callback: async (response) => {
      if (response.error) {
        showAuthMessage('Google sign-in was cancelled or failed. Please try again.');
        return;
      }
      googleBtn.disabled = true;
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${response.access_token}` }
        });
        const info = await res.json();
        if (!info.email) throw new Error('No email returned');
        await saveGoogleProfile(info);
        localStorage.setItem('examhub_loggedIn', 'true');
        window.location.href = 'dashboard.html';
      } catch {
        googleBtn.disabled = false;
        showAuthMessage('Could not read your Google account details. Please try again.');
      }
    },
    error_callback: () => showAuthMessage('The Google sign-in window was closed.')
  });
  client.requestAccessToken();
});