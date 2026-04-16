// Aura Todo Logic

let tasks = JSON.parse(localStorage.getItem('aura_tasks')) || [];

const taskInput = document.getElementById('taskName');
const timeInput = document.getElementById('taskTime');
const addBtn = document.getElementById('addTaskBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const tagSelector = document.getElementById('tagSelector');

let currentTag = 'work';

// Tag Selection Logic
tagSelector.addEventListener('click', (e) => {
    const pill = e.target.closest('.tag-pill');
    if (!pill) return;

    // UI Update
    document.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    // State Update
    currentTag = pill.getAttribute('data-tag');
});

// Initialize
renderTasks();

// Add Task
addBtn.addEventListener('click', () => {
    const name = taskInput.value.trim();
    const time = timeInput.value;

    if (!name) {
        taskInput.style.borderColor = 'var(--danger)';
        setTimeout(() => taskInput.style.borderColor = '', 1000);
        return;
    }

    const newTask = {
        id: Date.now(),
        name,
        time,
        tag: currentTag,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveAndRender();
    taskInput.value = '';
    timeInput.value = '';
});

// Render List
function renderTasks() {
    todoList.innerHTML = '';
    
    if (tasks.length === 0) {
        todoList.appendChild(emptyState);
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    const tagNames = {
        work: '⚙️ 工作',
        life: '🏠 生活',
        study: '🎯 學習',
        urgent: '⚡ 優先'
    };

    tasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `todo-item ${task.completed ? 'checked' : ''}`;
        
        const formattedTime = task.time 
            ? new Date(task.time).toLocaleString('zh-TW', { 
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
            })
            : '未設定時間';

        const taskTag = task.tag || 'work';

        item.innerHTML = `
            <div class="checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
                <i class="fa-solid fa-check"></i>
            </div>
            <div class="task-info">
                <div class="task-title">${task.name}</div>
                <div class="task-meta">
                    <span class="task-tag">
                        <span class="tag-dot dot-${taskTag}"></span>
                        ${tagNames[taskTag]}
                    </span>
                    <span><i class="fa-regular fa-clock"></i> ${formattedTime}</span>
                </div>
            </div>
            <div class="item-actions">
                ${task.time ? `
                    <button class="icon-btn cal-btn" title="加入行事曆" onclick="addToCalendar(${task.id})">
                        <i class="fa-regular fa-calendar-plus"></i>
                    </button>
                ` : ''}
                <button class="icon-btn del-btn" title="刪除" onclick="deleteTask(${task.id})">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        todoList.appendChild(item);
    });
}

// Actions
window.toggleTask = (id) => {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveAndRender();
};

window.deleteTask = (id) => {
    const el = document.querySelector(`.todo-item`); // Simplified for animation demo
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
};

window.addToCalendar = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task || !task.time) return;

    const startDate = new Date(task.time);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 預設 1 小時

    const formatICSDate = (date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Aura Todo//Custom//EN',
        'BEGIN:VEVENT',
        `UID:${task.id}@auratodo.local`,
        `DTSTAMP:${formatICSDate(new Date())}`,
        `DTSTART:${formatICSDate(startDate)}`,
        `DTEND:${formatICSDate(endDate)}`,
        `SUMMARY:${task.name}`,
        'DESCRIPTION:由 Aura Todo 產生的任務',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${task.name.replace(/\s+/g, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

function saveAndRender() {
    localStorage.setItem('aura_tasks', JSON.stringify(tasks));
    renderTasks();
}
