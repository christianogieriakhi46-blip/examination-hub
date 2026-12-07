// Shows the saved profile name and photo everywhere they appear.
//   data-user-name   -> the person's name
//   data-user-avatar -> the profile photo (the default icon stays if no photo is saved)
// Loaded with "defer" in the <head> of every page after login.

const savedProfile = JSON.parse(localStorage.getItem('examhub_profile') || '{}');

if (savedProfile.name) {
  document.querySelectorAll('[data-user-name]').forEach((el) => { el.textContent = savedProfile.name; });
}
if (savedProfile.avatar) {
  document.querySelectorAll('[data-user-avatar]').forEach((el) => {
    el.innerHTML = `<img src="${savedProfile.avatar}" alt="Profile photo">`;
  });
}