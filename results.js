// ---------- Guard & mobile menu ----------
if (localStorage.getItem('examhub_loggedIn') !== 'true') {
  window.location.href = 'login.html';
}
const $ = (id) => document.getElementById(id);
$('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));

// ---------- Load the saved result ----------
const result = JSON.parse(localStorage.getItem('examhub_lastResult') || 'null');

if (!result) {
  $('emptyState').hidden = false;
} else {
  $('resultsView').hidden = false;
  showResult(result);
}

function showResult(r) {
  const pct = r.percent;

  // Summary ring (circumference of r=90 is about 565.5)
  const C = 2 * Math.PI * 90;
  setTimeout(() => { $('ringFill').style.strokeDasharray = `${(pct / 100) * C} ${C}`; }, 100);
  $('ringPercent').textContent = pct + '%';

  // Verdict
  let title, text, tip, level = '';
  if (pct >= 70) {
    title = 'Excellent Performance!';
    text = 'You passed the exam. Keep up the good work!';
    tip = 'You did well! Focus more on the topics you got wrong to make an even higher score next time.';
  } else if (pct >= 50) {
    title = 'Good Effort!';
    text = 'You passed, but there is room to improve.';
    tip = 'Review the questions you missed and practice them again before your next attempt.';
    level = 'warn';
  } else {
    title = 'Keep Practicing!';
    text = "You didn't reach the pass mark this time.";
    tip = 'Go through the study resources for this subject, then try again. Every attempt makes you stronger.';
    level = 'fail';
  }
  $('verdictTitle').textContent = title;
  $('verdictText').textContent = text;
  $('tipText').textContent = tip;
  $('verdictIcon').className = 'verdict-icon ' + level;
  $('verdictIcon').innerHTML = `<i class="fa-solid ${pct >= 50 ? 'fa-check' : 'fa-xmark'}"></i>`;

  // Exam info
  const date = new Date(r.date);
  $('infoTitle').textContent = r.title;
  $('infoSubject').textContent = r.subject;
  $('infoDate').textContent = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    + ' \u2013 ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const pad = (n) => String(n).padStart(2, '0');
  const t = r.secondsTaken;
  $('infoTime').textContent = `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;

  // Stat cards
  $('sCorrect').textContent = `${r.correct} / ${r.total}`;
  $('sWrong').textContent = `${r.wrong} / ${r.total}`;
  $('sSkipped').textContent = r.unanswered;
  $('sScore').textContent = pct + '%';

  drawDonut(r);
  drawLineChart(r);
}

// ---------- Donut: correct / wrong / not attempted ----------
function drawDonut(r) {
  const R = 70, C = 2 * Math.PI * R;
  const parts = [
    { value: r.correct, color: '#1fa35c' },
    { value: r.wrong, color: '#e5303f' },
    { value: r.unanswered, color: '#d4d2e6' }
  ];
  let offset = 0;
  parts.forEach((p) => {
    if (!p.value) return;
    const len = (p.value / r.total) * C;
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', 100);
    circle.setAttribute('cy', 100);
    circle.setAttribute('r', R);
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', p.color);
    circle.setAttribute('stroke-width', 16);
    circle.setAttribute('stroke-dasharray', `${len} ${C - len}`);
    circle.setAttribute('stroke-dashoffset', -offset);
    $('donut').appendChild(circle);
    offset += len;
  });

  const share = (n) => `${n} (${Math.round((n / r.total) * 100)}%)`;
  $('donutPercent').textContent = r.percent + '%';
  $('lCorrect').textContent = share(r.correct);
  $('lWrong').textContent = share(r.wrong);
  $('lSkipped').textContent = share(r.unanswered);
}

// ---------- Line chart: accuracy per block of questions ----------
function drawLineChart(r) {
  const questions = questionBank[r.subject] || [];
  const svg = $('lineChart');
  const W = 600, H = 270, left = 48, right = 20, top = 15, bottom = 40;
  const plotW = W - left - right, plotH = H - top - bottom;

  // Group questions into at most 6 blocks
  const blocks = Math.min(6, r.total);
  const size = Math.ceil(r.total / blocks);
  const points = [];
  for (let b = 0; b < blocks; b++) {
    const start = b * size;
    const end = Math.min(start + size, r.total);
    if (start >= end) break;
    let right_ = 0;
    for (let i = start; i < end; i++) {
      if (questions[i] && r.answers[i] === questions[i].answer) right_++;
    }
    points.push({
      label: end - start === 1 ? `Q${start + 1}` : `Q${start + 1}-${end}`,
      value: Math.round((right_ / (end - start)) * 100)
    });
  }

  const x = (i) => left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v) => top + plotH - (v / 100) * plotH;

  let out = '';
  [0, 25, 50, 75, 100].forEach((g) => {
    out += `<line x1="${left}" x2="${W - right}" y1="${y(g)}" y2="${y(g)}" class="grid-line"/>`;
    out += `<text x="${left - 8}" y="${y(g) + 4}" text-anchor="end">${g}%</text>`;
  });

  const line = points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ');
  out += `<polygon points="${x(0)},${y(0)} ${line} ${x(points.length - 1)},${y(0)}" fill="currentColor" fill-opacity=".12"/>`;
  out += `<polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
  points.forEach((p, i) => {
    out += `<circle cx="${x(i)}" cy="${y(p.value)}" r="5" fill="currentColor"><title>${p.label}: ${p.value}%</title></circle>`;
    out += `<text x="${x(i)}" y="${H - 14}" text-anchor="middle">${p.label}</text>`;
  });
  svg.innerHTML = out;
}