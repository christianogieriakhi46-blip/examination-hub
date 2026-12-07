const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberBox = document.getElementById('remember');
const toggleBtn = document.getElementById('togglePassword');

// Pre-fill remembered email
const savedEmail = localStorage.getItem('examhub_email');
if (savedEmail) {
  emailInput.value = savedEmail;
  rememberBox.checked = true;
}

// Show / hide password
toggleBtn.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';
  passwordInput.type = hidden ? 'text' : 'password';
  toggleBtn.innerHTML = hidden
    ? '<i class="fa-regular fa-eye"></i>'
    : '<i class="fa-regular fa-eye-slash"></i>';
  toggleBtn.setAttribute('aria-label', hidden ? 'Hide password' : 'Show password');
});

// "john.doe99@gmail.com" -> "John Doe"
function nameFromEmail(email) {
  const words = email.split('@')[0].replace(/[0-9]/g, '').split(/[._-]+/).filter(Boolean);
  return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'Student';
}

function setError(input, errorId, message) {
  document.getElementById(errorId).textContent = message;
  input.closest('.input-wrap').classList.toggle('invalid', Boolean(message));
}

function validate() {
  let valid = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email) {
    setError(emailInput, 'emailError', 'Enter your email address.');
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError(emailInput, 'emailError', 'Enter a valid email, like name@example.com.');
    valid = false;
  } else {
    setError(emailInput, 'emailError', '');
  }

  if (!password) {
    setError(passwordInput, 'passwordError', 'Enter your password.');
    valid = false;
  } else if (password.length < 6) {
    setError(passwordInput, 'passwordError', 'Password must be at least 6 characters.');
    valid = false;
  } else {
    setError(passwordInput, 'passwordError', '');
  }
  return valid;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate()) return;

  if (rememberBox.checked) {
    localStorage.setItem('examhub_email', emailInput.value.trim());
  } else {
    localStorage.removeItem('examhub_email');
  }

  // Use a name from the email so the dashboard never shows someone else's name.
  // (A returning user with the same email keeps their saved profile.)
  const email = emailInput.value.trim();
  const saved = JSON.parse(localStorage.getItem('examhub_profile') || '{}');
  if (saved.email !== email) {
    localStorage.setItem('examhub_profile', JSON.stringify({
      name: nameFromEmail(email), email, phone: '', location: '', dob: '', gender: '',
      studentId: 'EXM' + Math.floor(100000 + Math.random() * 900000), avatar: ''
    }));
  }

  // Front-end only "login" for the portfolio demo
  localStorage.setItem('examhub_loggedIn', 'true');
  window.location.href = 'dashboard.html';
});