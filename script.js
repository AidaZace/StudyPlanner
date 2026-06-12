/* ═══════════════════════════════════════════════
   SCENE PARTICLE GENERATION
═══════════════════════════════════════════════ */

// Stars
(function () {
  const container = document.getElementById('stars');
  for (let i = 0; i < 200; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 2.2 + 0.4;
    Object.assign(star.style, {
      width:   size + 'px',
      height:  size + 'px',
      left:    Math.random() * 100 + '%',
      top:     Math.random() * 70 + '%',
      '--op':  Math.random() * 0.65 + 0.25,
      '--d':   (Math.random() * 4 + 2) + 's',
      '--del': (Math.random() * 7) + 's',
    });
    container.appendChild(star);
  }
})();

// Fireflies
(function () {
  const container = document.getElementById('fireflies');
  const rnd = (a, b) => (Math.random() * (b - a) + a).toFixed(1);
  for (let i = 0; i < 26; i++) {
    const ff = document.createElement('div');
    ff.className = 'ff';
    Object.assign(ff.style, {
      left:  Math.random() * 100 + '%',
      top:   (Math.random() * 50 + 28) + '%',
      '--fm': rnd(5, 12) + 's',
      '--fd': rnd(0, 6) + 's',
      '--fb': rnd(0, 2) + 's',
      '--x1': rnd(-50, 50) + 'px',
      '--y1': rnd(-30, 5) + 'px',
      '--x2': rnd(-70, 70) + 'px',
      '--y2': rnd(-55, 0) + 'px',
      '--x3': rnd(-40, 40) + 'px',
      '--y3': rnd(-40, 5) + 'px',
    });
    container.appendChild(ff);
  }
})();

// Falling leaves
(function () {
  const container = document.getElementById('leaves');
  const colors = ['#7A5020', '#9A6828', '#5A7820', '#8A5818', '#7A6040'];
  for (let i = 0; i < 18; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'lf';
    Object.assign(leaf.style, {
      left:      Math.random() * 100 + '%',
      background: colors[Math.floor(Math.random() * colors.length)],
      '--ld':    (Math.random() * 10 + 7) + 's',
      '--ldel':  (Math.random() * 15) + 's',
      '--lx':    ((Math.random() - 0.5) * 160) + 'px',
      '--lr':    ((Math.random() * 720) - 360) + 'deg',
      transform: `rotate(${Math.random() * 360}deg)`,
    });
    container.appendChild(leaf);
  }
})();

/* ═══════════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }),
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ═══════════════════════════════════════════════
   LIGHT / DARK MODE
   Default = dark. Toggle adds 'light-mode' class
   which the CSS uses to override to light styles.
═══════════════════════════════════════════════ */
const darkToggle = document.getElementById('darkModeToggle');

function applyTheme(isLight) {
  document.body.classList.toggle('light-mode', isLight);
  darkToggle.querySelector('.moon-icon').textContent = isLight ? '🌙' : '☀️';
  localStorage.setItem('lightMode', isLight);
}

darkToggle.addEventListener('click', () => {
  applyTheme(!document.body.classList.contains('light-mode'));
});

// Restore saved preference on load (default is dark)
applyTheme(localStorage.getItem('lightMode') === 'true');

/* ═══════════════════════════════════════════════
   TASKS
═══════════════════════════════════════════════ */
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let filter = 'all';

const taskForm  = document.getElementById('taskForm');
const tasksList = document.getElementById('tasksList');

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  tasks.push({
    id:        Date.now(),
    name:      document.getElementById('taskName').value.trim(),
    subject:   document.getElementById('subject').value.trim(),
    dueDate:   document.getElementById('dueDate').value,
    priority:  document.getElementById('priority').value,
    completed: false,
  });
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
  taskForm.reset();
});

function renderTasks() {
  let list = tasks;
  if (filter === 'active')   list = tasks.filter(t => !t.completed);
  if (filter === 'complete') list = tasks.filter(t =>  t.completed);

  if (!list.length) {
    const msgs = {
      all:      'No tasks yet — add one above.',
      active:   "All done! You're amazing.",
      complete: 'Nothing finished yet. Keep going!',
    };
    tasksList.innerHTML = `<div class="empty">${msgs[filter]}</div>`;
    return;
  }

  const pIcons = { high: '🔥', medium: '🌸', low: '🌿' };

  tasksList.innerHTML = list.map(t => {
    const meta = [
      t.subject,
      t.dueDate ? `Due: ${new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : null,
      t.priority ? `${pIcons[t.priority]} ${t.priority[0].toUpperCase() + t.priority.slice(1)}` : null,
    ].filter(Boolean).join(' · ');

    return `
      <div class="task-item ${t.completed ? 'completed' : ''}" data-priority="${t.priority}">
        <div class="tinfo">
          <span class="tname">${t.name.replace(/</g, '&lt;')}</span>
          ${meta ? `<span class="tmeta">${meta}</span>` : ''}
        </div>
        <div class="tactions">
          <button class="btn-icon cbtn" onclick="toggleComplete(${t.id})">✓</button>
          <button class="btn-icon dbtn"  onclick="deleteTask(${t.id})">✕</button>
        </div>
      </div>`;
  }).join('');
}

function toggleComplete(id) {
  const t = tasks.find(t => t.id === id);
  if (t) {
    t.completed = !t.completed;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    renderTasks();
  });
});

renderTasks();

/* ═══════════════════════════════════════════════
   POMODORO TIMER
═══════════════════════════════════════════════ */
const timerDisplay  = document.getElementById('timerDisplay');
const timerProgress = document.getElementById('timerProgress');
const timerLabel    = document.getElementById('timerLabel');

const CIRCUMFERENCE = 2 * Math.PI * 90; // r = 90 → ≈ 565
timerProgress.style.strokeDasharray = CIRCUMFERENCE;

let timerInterval;
let timeLeft  = 50 * 60;
let totalTime = 50 * 60;

function updateTimer() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  timerProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - timeLeft / totalTime);
}

function startTimer(duration, isRest) {
  clearInterval(timerInterval);
  timeLeft  = duration;
  totalTime = duration;
  timerProgress.classList.toggle('rest', isRest);
  timerLabel.textContent = isRest ? 'resting…' : 'studying…';
  updateTimer();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerLabel.textContent = isRest ? 'break over! ✨' : 'session done! 🎉';
      playDing();
    }
  }, 1000);
}

document.getElementById('startBtn').addEventListener('click', () => startTimer(50 * 60, false));
document.getElementById('restBtn').addEventListener('click',  () => startTimer(15 * 60, true));

function playDing() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [[880, 0], [1109, 0.3], [1318, 0.58]].forEach(([freq, when]) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.22, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + 0.9);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + 0.95);
    });
  } catch (e) {}
}

// Initialise display
updateTimer();