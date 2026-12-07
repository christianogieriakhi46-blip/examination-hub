// Send logged-out visitors back to the login page
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}

// Mobile sidebar toggle
const sidebar = document.getElementById('sidebar');
document.getElementById('menuBtn').addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

// Filter subject tiles as the user types in the search bar
const searchInput = document.getElementById('searchInput');
const subjectTiles = document.querySelectorAll('.subject');

searchInput.addEventListener('input', () => {
  const term = searchInput.value.trim().toLowerCase();
  subjectTiles.forEach((tile) => {
    const match = tile.textContent.toLowerCase().includes(term);
    tile.classList.toggle('hidden', !match);
  });
});
