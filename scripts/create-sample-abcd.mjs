import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sampleDir = join(root, 'samples', 'efgh-todo');
const outPath = join(root, 'samples', 'efgh-todo.abcd');

mkdirSync(join(sampleDir, 'assets'), { recursive: true });

const manifest = {
  name: 'efgh Todo App',
  version: '1.0.0',
  author: 'your friend',
  entry: 'index.html',
  icon: 'assets/icon.svg',
  description: 'A simple todo app',
};

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>efgh Todo</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      padding: 1rem;
    }
    h1 { margin-top: 0; font-size: 1.35rem; }
    form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    input { flex: 1; padding: 0.65rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.5rem; }
    button { border: 0; border-radius: 0.5rem; padding: 0.65rem 0.9rem; background: #0ea5e9; color: white; font-weight: 600; }
    ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
    li {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 0.6rem;
      padding: 0.65rem 0.75rem;
    }
    li.done span { text-decoration: line-through; color: #94a3b8; }
    .empty { color: #64748b; font-size: 0.95rem; }
  </style>
</head>
<body>
  <h1>efgh Todo</h1>
  <form id="add-form">
    <input id="todo-input" placeholder="Add a task" autocomplete="off" />
    <button type="submit">Add</button>
  </form>
  <ul id="list"></ul>
  <p id="empty" class="empty">No tasks yet.</p>
  <script src="app.js"></script>
</body>
</html>`;

const appJs = `const STORAGE_KEY = 'efgh-todos';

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

render();`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="28" fill="#0ea5e9"/>
  <path d="M36 44h56v8H36zm0 24h56v8H36zm0 24h36v8H36z" fill="#fff"/>
</svg>`;

writeFileSync(join(sampleDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
writeFileSync(join(sampleDir, 'index.html'), indexHtml);
writeFileSync(join(sampleDir, 'app.js'), appJs);
writeFileSync(join(sampleDir, 'assets', 'icon.svg'), iconSvg);

const files = {
  'manifest.json': new TextEncoder().encode(JSON.stringify(manifest, null, 2)),
  'index.html': new TextEncoder().encode(indexHtml),
  'app.js': new TextEncoder().encode(appJs),
  'assets/icon.svg': new TextEncoder().encode(iconSvg),
};

const zipped = zipSync(files, { level: 6 });
writeFileSync(outPath, Buffer.from(zipped));

console.log(`Created ${outPath}`);
