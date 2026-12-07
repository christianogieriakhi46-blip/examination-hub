// ---------- Guard & mobile menu ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}
const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Data ----------
const subjects = [
  { name: 'Mathematics', icon: 'fa-calculator', color: 'purple', count: '1,250+' },
  { name: 'English',     icon: 'fa-book-open',  color: 'blue',   count: '1,200+' },
  { name: 'Physics',     icon: 'fa-atom',       color: 'purple', count: '1,100+' },
  { name: 'Chemistry',   icon: 'fa-flask',      color: 'green',  count: '1,000+' },
  { name: 'Biology',     icon: 'fa-leaf',       color: 'orange', count: '950+' },
  { name: 'Government',  icon: 'fa-landmark' },
  { name: 'History',     icon: 'fa-scroll' },
  { name: 'Economics',   icon: 'fa-chart-line' }
];
const visibleTabs = subjects.slice(0, 5);   // the rest go under "More"
const moreTabs = subjects.slice(5);

// Build the list of papers: every exam body x year x subject
const papers = [];
[2025, 2024, 2023].forEach((year) => {
  ['JAMB', 'WAEC'].forEach((exam) => {
    subjects.forEach((s) => {
      papers.push({
        id: papers.length, exam, year, subject: s.name,
        title: `${exam} ${year} ${s.name} Past Questions`,
        questions: 40, type: 'Multiple Choice'
      });
    });
  });
});

const state = { subject: 'All', sort: 'new', query: '', shown: 6 };

// ---------- Tabs & subject cards ----------
function renderTabs() {
  const tab = (name, icon, label) =>
    `<button class="tab ${state.subject === name ? 'active' : ''}" data-subject="${name}">
       <i class="fa-solid ${icon}"></i>${label || name}</button>`;

  $('tabs').innerHTML =
    tab('All', 'fa-table-cells-large', 'All Subjects') +
    visibleTabs.map((s) => tab(s.name, s.icon)).join('') +
    `<div class="more">
       <button class="tab" id="moreBtn">More <i class="fa-solid fa-chevron-down"></i></button>
       <div class="more-menu" id="moreMenu" hidden>
         ${moreTabs.map((s) => `<button data-subject="${s.name}">${s.name}</button>`).join('')}
       </div>
     </div>`;
}

function renderCards() {
  $('subjectCards').innerHTML = visibleTabs.map((s) =>
    `<a href="#" class="sub-card sc-${s.color} ${state.subject === s.name ? 'selected' : ''}" data-subject="${s.name}">
       <i class="fa-solid ${s.icon}"></i>
       <strong>${s.name}</strong><small>(Past Questions)</small>
       <span class="count">${s.count} Questions</span>
     </a>`).join('');
}

// ---------- Paper list ----------
function renderList() {
  let list = papers.filter((p) =>
    (state.subject === 'All' || p.subject === state.subject) &&
    p.title.toLowerCase().includes(state.query));

  list.sort((a, b) => state.sort === 'new' ? b.year - a.year : a.year - b.year);
  const visible = list.slice(0, state.shown);

  $('paperList').innerHTML = visible.length
    ? visible.map((p) => `
      <div class="paper">
        <div class="paper-logo ${p.exam.toLowerCase()}">${p.exam}</div>
        <div class="paper-info">
          <h4>${p.title}</h4>
          <div class="paper-meta">
            <span><i class="fa-regular fa-calendar"></i>${p.year}</span>
            <span><i class="fa-regular fa-file-lines"></i>${p.questions} Questions</span>
            <span><i class="fa-solid fa-chart-simple"></i>${p.type}</span>
          </div>
        </div>
        <span class="tag">${p.subject}</span>
        <div class="paper-actions">
          <button class="btn-sm" data-action="preview" data-id="${p.id}"><i class="fa-regular fa-eye"></i> Preview</button>
          <button class="btn-sm solid" data-action="download" data-id="${p.id}"><i class="fa-solid fa-download"></i> Download</button>
        </div>
      </div>`).join('')
    : '<p class="empty">No past questions match your search.</p>';

  $('showMore').hidden = list.length <= state.shown;
}

function renderAll() { renderTabs(); renderCards(); renderList(); }

// ---------- Events ----------
function setSubject(name) {
  state.subject = state.subject === name && name !== 'All' ? 'All' : name;  // click a selected card again to clear
  state.shown = 6;
  renderAll();
}

document.addEventListener('click', (e) => {
  const subjectBtn = e.target.closest('[data-subject]');
  if (subjectBtn) { e.preventDefault(); setSubject(subjectBtn.dataset.subject); return; }

  if (e.target.closest('#moreBtn')) { $('moreMenu').hidden = !$('moreMenu').hidden; return; }
  if (!e.target.closest('.more')) { const m = $('moreMenu'); if (m) m.hidden = true; }

  const actionBtn = e.target.closest('[data-action]');
  if (actionBtn) {
    const paper = papers[Number(actionBtn.dataset.id)];
    actionBtn.dataset.action === 'preview' ? openPreview(paper) : downloadPaper(paper);
  }
});

$('sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderList(); });
$('searchInput').addEventListener('input', (e) => { state.query = e.target.value.trim().toLowerCase(); state.shown = 6; renderList(); });
$('showMore').addEventListener('click', () => { state.shown += 6; renderList(); });

// ---------- Preview modal ----------
function openPreview(p) {
  $('modalTitle').textContent = p.title;
  $('modalInfo').innerHTML = `
    <li><b>Exam body</b>${p.exam}</li><li><b>Year</b>${p.year}</li>
    <li><b>Subject</b>${p.subject}</li><li><b>Questions</b>${p.questions}</li>
    <li><b>Type</b>${p.type}</li>`;

  const hasQuestions = Boolean(questionBank[p.subject]);
  $('modalPractice').hidden = !hasQuestions;
  $('modalPractice').href = `exam.html?subject=${p.subject}`;
  $('modalNote').textContent = hasQuestions
    ? 'Practice with the questions we have for this subject.'
    : `${p.subject} practice questions are coming soon.`;
  $('modal').hidden = false;
}
const closeModal = () => { $('modal').hidden = true; };
$('modalClose').addEventListener('click', closeModal);
$('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// ---------- Download (builds a text file from questions.js) ----------
function downloadPaper(p) {
  const bank = questionBank[p.subject];
  if (!bank) { showToast(`${p.subject} questions are not available to download yet.`); return; }

  const text = `${p.title}\n\n` + bank.map((item, i) =>
    `${i + 1}. ${item.q}\n` + item.options.map((o, j) => `   ${'ABCD'[j]}. ${o}`).join('\n')
  ).join('\n\n') + '\n\nAnswers: ' + bank.map((item, i) => `${i + 1}${'ABCD'[item.answer]}`).join(', ');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = `${p.title.replace(/\s+/g, '-')}.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('Download started.');
}

function showToast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { $('toast').hidden = true; }, 2500);
}

renderAll();