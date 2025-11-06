// Task Management
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const tasksList = document.getElementById('tasksList');
const filterButtons = document.querySelectorAll('.filter-btn');
const darkModeToggle = document.getElementById('darkModeToggle');

// Timer Elements
const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const restBtn = document.getElementById('restBtn');

// Timer Variables
let timerInterval;
let timeLeft = 50 * 60; // 50 minutes in seconds
let isRunning = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadDarkMode();
    renderTasks();
});

// Dark Mode
darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    darkModeToggle.querySelector('.moon-icon').textContent = isDarkMode ? '☀️' : '🌙';
});

function loadDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.querySelector('.moon-icon').textContent = '☀️';
    }
}

// Task Functions
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const taskName = document.getElementById('taskName').value;
    const subject = document.getElementById('subject').value;
    const dueDate = document.getElementById('dueDate').value;
    const priority = document.getElementById('priority').value;
    
    const task = {
        id: Date.now(),
        name: taskName,
        subject: subject,
        dueDate: dueDate,
        priority: priority,
        completed: false
    };
    
    tasks.push(task);
    saveTasks();
    renderTasks();
    taskForm.reset();
});

function renderTasks() {
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'complete') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<p style="text-align: center; color: var(--primary-blue); padding: 2rem;">No tasks yet. Add one to get started!</p>';
        return;
    }
    
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-priority="${task.priority}">
            <div class="task-info">
                <span class="task-name">${task.name}</span>
                <span class="task-subject">
                    ${task.subject ? `${task.subject}` : ''}
                    ${task.subject && (task.dueDate || task.priority) ? ' - ' : ''}
                    ${task.dueDate ? `Due: ${formatDate(task.dueDate)}` : ''}
                    ${task.dueDate && task.priority ? ' - ' : ''}
                    ${task.priority ? `Priority: ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}` : ''}
                </span>
            </div>
            <div class="task-actions">
                <button class="btn-icon complete-btn" onclick="toggleComplete(${task.id})" title="Mark as complete">✓</button>
                <button class="btn-icon delete-btn" onclick="deleteTask(${task.id})" title="Delete task">✕</button>
            </div>
        </div>
    `).join('');
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Filter Buttons
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Pomodoro Timer Functions
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer(duration) {
    // Stop any existing timer
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timeLeft = duration;
    isRunning = true;
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft === 0) {
            clearInterval(timerInterval);
            isRunning = false;
            playDingSound();
        }
    }, 1000);
}

function playDingSound() {
    // Create a pleasant ding sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // First ding
    const oscillator1 = audioContext.createOscillator();
    const gainNode1 = audioContext.createGain();
    
    oscillator1.connect(gainNode1);
    gainNode1.connect(audioContext.destination);
    
    oscillator1.frequency.value = 800;
    oscillator1.type = 'sine';
    
    gainNode1.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator1.start(audioContext.currentTime);
    oscillator1.stop(audioContext.currentTime + 0.5);
    
    // Second ding (slightly higher pitch)
    setTimeout(() => {
        const oscillator2 = audioContext.createOscillator();
        const gainNode2 = audioContext.createGain();
        
        oscillator2.connect(gainNode2);
        gainNode2.connect(audioContext.destination);
        
        oscillator2.frequency.value = 1000;
        oscillator2.type = 'sine';
        
        gainNode2.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator2.start(audioContext.currentTime);
        oscillator2.stop(audioContext.currentTime + 0.5);
    }, 200);
}

// Timer Event Listeners
startBtn.addEventListener('click', () => {
    startTimer(50 * 60); // 50 minutes for study session
});

restBtn.addEventListener('click', () => {
    startTimer(15 * 60); // 15 minutes for rest/break
});

// Initialize timer display
updateTimerDisplay();