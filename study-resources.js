// ---------- Guard & mobile menu ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}
const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Data ----------
const tabs = [
  { key: 'all',    label: 'All Resources',  icon: 'fa-table-cells-large' },
  { key: 'past',   label: 'Past Questions', icon: 'fa-file-lines' },
  { key: 'notes',  label: 'Study Notes',    icon: 'fa-book-open' },
  { key: 'guides', label: 'Revision Guides', icon: 'fa-lightbulb' },
  { key: 'tests',  label: 'Practice Tests', icon: 'fa-square-check' }
];

// "href" opens a page; "modal" opens a popup with the intro and items
const resources = [
  { cat: 'past', color: 'purple', icon: 'fa-file-lines', title: 'JAMB Past Questions (With Answers)',
    text: 'Practice with real JAMB questions from past years.', href: 'past-questions.html' },
  { cat: 'notes', color: 'green', icon: 'fa-note-sticky', title: 'Key Study Notes',
    text: 'Concise notes for all JAMB subjects.',
    modal: { intro: 'Short notes are being prepared for these subjects:', items: ['Mathematics', 'English Language', 'Physics', 'Chemistry', 'Biology', 'Government', 'Economics'] } },
  { cat: 'notes', color: 'orange', icon: 'fa-play', title: 'Video Tutorials',
    text: 'Watch easy-to-follow lessons.',
    modal: { intro: 'Video lessons are coming soon. Planned topics include:', items: ['Algebra and equations', 'Essay and comprehension skills', 'Motion and forces', 'The mole concept', 'Cell biology'] } },
  { cat: 'guides', color: 'blue', icon: 'fa-file-pdf', title: 'Revision Guides',
    text: 'Detailed guides to help you prepare better.',
    modal: { intro: 'Revision guides planned for each subject cover:', items: ['Topic summaries', 'Worked examples', 'Common question patterns', 'End-of-topic checklists'] } },
  { cat: 'tests', color: 'green', icon: 'fa-square-check', title: 'Practice Tests',
    text: 'Test yourself with practice quizzes.', href: 'exam.html' },
  { cat: 'notes', color: 'purple', icon: 'fa-chart-line', title: 'Exam Tips',
    text: 'Proven tips to boost your performance.',
    modal: { intro: 'Tips that help on exam day:', items: ['Answer the easy questions first, then return to harder ones.', 'Never leave a question blank. Make an educated guess.', 'Check the time every 10 questions.', 'Read each question fully before looking at the options.'] } }
];

const quickLinks = [
  { title: 'JAMB Syllabus', intro: 'The official syllabus lists every topic examined in each subject.', items: ['Download it for free from the JAMB website (jamb.gov.ng).', 'Tick off each topic as you finish studying it.'] },
  { title: 'Exam Format', intro: 'The JAMB UTME is a computer-based test.', items: ['180 questions in total', 'English Language: 60 questions', 'Three other subjects: 40 questions each', 'Time allowed: 2 hours'] },
  { title: 'Study Plan', intro: 'A simple weekly routine works better than last-minute cramming.', items: ['Study one subject per session.', 'Finish each session with 10 practice questions.', 'Take one full practice exam every week.', 'Review every wrong answer.'] },
  { title: 'Common Mistakes', intro: 'Avoid these common exam mistakes:', items: ['Ignoring the syllabus and studying random topics.', 'Only reading notes without practising questions.', 'Spending too long on one hard question.', 'Not revising wrong answers.'] },
  { title: 'Time Management Tips', intro: 'Use your time well in the exam hall:', items: ['Divide the total time by the number of questions.', 'Skip and flag questions that take too long.', 'Keep the last 5 minutes for review.'] }
];

const studyTips = [
  'Focus on understanding the concepts, not just memorizing. Practice regularly and review your mistakes.',
  'Study in short blocks of 25 to 30 minutes, then take a 5 minute break.',
  'Teach a topic out loud to yourself. If you can explain it, you understand it.',
  'Practice past questions under timed conditions to get used to the pressure.',
  'Sleep well before exam day. A rested brain remembers more.'
];

const state = { tab: 'all', query: '' };

// ---------- Render ----------
function renderTabs() {
  $('tabs').innerHTML = tabs.map((t) =>
    `<button class="res-tab ${state.tab === t.key ? 'active' : ''}" data-tab="${t.key}">
       <i class="fa-solid ${t.icon}"></i>${t.label}</button>`).join('');
}

function renderGrid() {
  const shown = resources.map((r, i) => ({ ...r, i })).filter((r) =>
    (state.tab === 'all' || r.cat === state.tab) &&
    (r.title + ' ' + r.text).toLowerCase().includes(state.query));

  $('grid').innerHTML = shown.length
    ? shown.map((r) => `
      <article class="card res-card">
        <div class="res-icon ic-${r.color}"><i class="fa-solid ${r.icon}"></i></div>
        <h3>${r.title}</h3>
        <p>${r.text}</p>
        <button class="res-link" data-resource="${r.i}">View Resource <i class="fa-solid fa-arrow-right"></i></button>
      </article>`).join('')
    : '<p class="no-results">No resources match your search.</p>';
}

$('quickLinks').innerHTML = quickLinks.map((q, i) =>
  `<li><button data-quick="${i}">${q.title}<i class="fa-solid fa-chevron-right"></i></button></li>`).join('');

$('tipText').textContent = studyTips[Math.floor(Math.random() * studyTips.length)];

// ---------- Events ----------
document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab) { state.tab = tab.dataset.tab; renderTabs(); renderGrid(); return; }

  const res = e.target.closest('[data-resource]');
  if (res) {
    const r = resources[Number(res.dataset.resource)];
    if (r.href) window.location.href = r.href;
    else openModal(r.title, r.modal.intro, r.modal.items);
    return;
  }

  const quick = e.target.closest('[data-quick]');
  if (quick) {
    const q = quickLinks[Number(quick.dataset.quick)];
    openModal(q.title, q.intro, q.items);
  }
});

$('searchInput').addEventListener('input', (e) => { state.query = e.target.value.trim().toLowerCase(); renderGrid(); });
$('exploreBtn').addEventListener('click', () => $('resourcesArea').scrollIntoView({ behavior: 'smooth' }));

// ---------- Modal ----------
function openModal(title, intro, items) {
  $('modalTitle').textContent = title;
  $('modalIntro').textContent = intro;
  $('modalList').innerHTML = items.map((item) => `<li>${item}</li>`).join('');
  $('modal').hidden = false;
}
const closeModal = () => { $('modal').hidden = true; };
$('modalClose').addEventListener('click', closeModal);
$('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

renderTabs();
renderGrid();