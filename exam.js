// ---------- Guard ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}

// ---------- Setup ----------
const params = new URLSearchParams(window.location.search);
const subject = questionBank[params.get('subject')] ? params.get('subject') : 'Mathematics';
const questions = questionBank[subject];
const total = questions.length;
const durationSeconds = total * 60;          // 1 minute per question

let current = 0;
let timeLeft = durationSeconds;
const answers = new Array(total).fill(null); // chosen option index per question
const bookmarks = new Set();

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');

$('examMeta').textContent = `${subject} \u2022 ${total} Questions \u2022 ${total} Minutes`;

// ---------- Palette ----------
function buildPalette() {
  $('paletteGrid').innerHTML = '';
  questions.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'q-btn';
    btn.textContent = i + 1;
    btn.addEventListener('click', () => goTo(i));
    $('paletteGrid').appendChild(btn);
  });
}

function updatePalette() {
  document.querySelectorAll('.q-btn').forEach((btn, i) => {
    btn.classList.toggle('current', i === current);
    btn.classList.toggle('answered', answers[i] !== null && i !== current);
    btn.classList.toggle('bookmarked', bookmarks.has(i));
  });
}

// ---------- Render a question ----------
function render() {
  const q = questions[current];
  $('qBadge').textContent = `Question ${current + 1} of ${total}`;
  $('qText').textContent = q.q;

  $('options').innerHTML = '';
  q.options.forEach((text, i) => {
    const label = document.createElement('label');
    label.className = 'option' + (answers[current] === i ? ' selected' : '');
    label.innerHTML = `<input type="radio" name="option" ${answers[current] === i ? 'checked' : ''}>
                       <span><b>${'ABCD'[i]}.</b> ${text}</span>`;
    label.querySelector('input').addEventListener('change', () => {
      answers[current] = i;
      render();
    });
    $('options').appendChild(label);
  });

  const answered = answers.filter((a) => a !== null).length;
  $('progressFill').style.width = `${(answered / total) * 100}%`;
  $('progressText').textContent = `${answered} / ${total}`;

  $('prevBtn').disabled = current === 0;
  $('nextBtn').innerHTML = current === total - 1
    ? 'Finish <i class="fa-solid fa-check"></i>'
    : 'Next Question <i class="fa-solid fa-arrow-right"></i>';

  const marked = bookmarks.has(current);
  $('bookmarkBtn').classList.toggle('active', marked);
  $('bookmarkBtn').innerHTML = `<i class="fa-${marked ? 'solid' : 'regular'} fa-bookmark"></i> Bookmark`;

  updatePalette();
}

function goTo(i) {
  current = i;
  render();
}

// ---------- Buttons ----------
$('prevBtn').addEventListener('click', () => { if (current > 0) goTo(current - 1); });
$('nextBtn').addEventListener('click', () => {
  if (current < total - 1) goTo(current + 1);
  else confirmEnd();
});
$('bookmarkBtn').addEventListener('click', () => {
  bookmarks.has(current) ? bookmarks.delete(current) : bookmarks.add(current);
  render();
});
$('navigatorBtn').addEventListener('click', () => {
  $('palette').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('endBtn').addEventListener('click', confirmEnd);

// Keyboard: arrows move, A-D pick an answer
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && current < total - 1) goTo(current + 1);
  if (e.key === 'ArrowLeft' && current > 0) goTo(current - 1);
  const pick = 'abcd'.indexOf(e.key.toLowerCase());
  if (pick !== -1 && pick < questions[current].options.length) {
    answers[current] = pick;
    render();
  }
});

// ---------- Timer ----------
function tick() {
  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;
  $('timer').textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  document.querySelector('.timer').classList.toggle('low', timeLeft <= 60);

  if (timeLeft <= 0) {
    clearInterval(timerId);
    alert("Time is up! Your exam will now be submitted.");
    submitExam();
    return;
  }
  timeLeft--;
}
const timerId = setInterval(tick, 1000);

// ---------- Submit ----------
function confirmEnd() {
  const unanswered = answers.filter((a) => a === null).length;
  const msg = unanswered
    ? `You have ${unanswered} unanswered question(s). End the exam anyway?`
    : 'End the exam and submit your answers?';
  if (confirm(msg)) submitExam();
}

function submitExam() {
  clearInterval(timerId);
  let correct = 0;
  let unanswered = 0;
  questions.forEach((q, i) => {
    if (answers[i] === null) unanswered++;
    else if (answers[i] === q.answer) correct++;
  });

  const result = {
    title: 'JAMB UTME Practice Exam',
    subject,
    total,
    correct,
    wrong: total - correct - unanswered,
    unanswered,
    percent: Math.round((correct / total) * 100),
    date: new Date().toISOString(),
    secondsTaken: durationSeconds - timeLeft,
    answers
  };
  localStorage.setItem('examhub_lastResult', JSON.stringify(result));
  const history = JSON.parse(localStorage.getItem('examhub_history') || '[]');
  history.push(result);
  localStorage.setItem('examhub_history', JSON.stringify(history));
  window.location.href = 'results.html';
}

// ---------- Mobile menu ----------
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Start ----------
buildPalette();
render();
tick();