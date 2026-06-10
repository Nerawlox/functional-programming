// ─── Чистые функции для работы с задачами ────────────────────────────────────

const createTask = (text) => ({
  id: Date.now() + Math.random(),
  text: text.trim(),
  done: false,
});

const addTask    = (tasks, task) => [...tasks, task];
const removeTask = (tasks, id)   => tasks.filter(t => t.id !== id);
const toggleTask = (tasks, id)   => tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);


// ─── Фильтрация (функции высшего порядка) ────────────────────────────────────

const filterFns = {
  all:    tasks => tasks,
  active: tasks => tasks.filter(t => !t.done),
  done:   tasks => tasks.filter(t =>  t.done),
};

const applyFilter = (tasks, filter) => filterFns[filter](tasks);


// ─── Вспомогательные чистые функции ──────────────────────────────────────────

const countDone   = tasks => tasks.filter(t =>  t.done).length;
const countActive = tasks => tasks.filter(t => !t.done).length;
const buildStats  = tasks =>
  `Всего: ${tasks.length}  ·  Активных: ${countActive(tasks)}  ·  Выполнено: ${countDone(tasks)}`;

const escapeHTML = str =>
  str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const taskToHTML = task => `
  <li class="task-item${task.done ? ' done' : ''}" data-id="${task.id}">
    <button class="check-btn" onclick="handleToggle(${task.id})" title="Отметить выполненной">
      ${task.done ? '✓' : ''}
    </button>
    <span class="task-text">${escapeHTML(task.text)}</span>
    <button class="del-btn" onclick="handleDelete(${task.id})" title="Удалить">✕</button>
  </li>`;


// ─── Состояние (единственное изменяемое место) ────────────────────────────────

let state = {
  tasks:  [],
  filter: 'all',
};

const setState = patch => { state = { ...state, ...patch }; render(); };


// ─── Обработчики событий ──────────────────────────────────────────────────────

const handleAdd = () => {
  const input = document.getElementById('taskInput');
  const text  = input.value.trim();
  if (!text) return;
  setState({ tasks: addTask(state.tasks, createTask(text)) });
  input.value = '';
  input.focus();
};

const handleDelete = id => setState({ tasks: removeTask(state.tasks, id) });
const handleToggle = id => setState({ tasks: toggleTask(state.tasks, id) });
const handleFilter = filter => setState({ filter });

document.getElementById('taskInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleAdd();
});


// ─── Рендер ───────────────────────────────────────────────────────────────────

const render = () => {
  const visible = applyFilter(state.tasks, state.filter);

  document.getElementById('stats').textContent  = buildStats(state.tasks);
  document.getElementById('taskList').innerHTML =
    visible.length
      ? visible.map(taskToHTML).join('')
      : '<li class="empty">Задач нет</li>';

  document.querySelectorAll('.filter-btn').forEach(btn =>
    btn.classList.toggle('active', btn.dataset.filter === state.filter)
  );
};

render();
