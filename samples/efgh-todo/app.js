const STORAGE_KEY = 'efgh-todos';

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  const todos = loadTodos();
  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  list.innerHTML = '';

  todos.forEach((text, index) => {
    const item = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todos[index + '_done'];
    checkbox.addEventListener('change', () => {
      item.classList.toggle('done', checkbox.checked);
    });
    const label = document.createElement('span');
    label.textContent = text;
    item.appendChild(checkbox);
    item.appendChild(label);
    list.appendChild(item);
  });

  empty.hidden = todos.length > 0;
}

document.getElementById('add-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('todo-input');
  const value = input.value.trim();
  if (!value) return;
  const todos = loadTodos();
  todos.push(value);
  saveTodos(todos);
  input.value = '';
  render();
});

render();