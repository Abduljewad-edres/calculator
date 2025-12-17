// Advanced To-Do App — JS
// Features: add/edit/delete, complete, due, priority, filters, search,
// localStorage persistence, export/import JSON, drag & drop reorder, theme.

const SELECTORS = {
  title: '#title',
  notes: '#notes',
  due: '#due',
  priority: '#priority',
  addBtn: '#addBtn',
  list: '#list',
  tpl: '#taskTpl',
  count: '#count',
  clearCompleted: '#clearCompleted',
  search: '#search',
  filters: '.filters button',
  exportBtn: '#exportBtn',
  importBtn: '#importBtn',
  fileInput: '#file',
  themeToggle: '#themeToggle',
  toast: '#toast'
};

const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

const titleEl = $(SELECTORS.title);
const dueEl = $(SELECTORS.due);
const priorityEl = $(SELECTORS.priority);
const addBtn = $(SELECTORS.addBtn);
const listEl = $(SELECTORS.list);
const tpl = document.getElementById('taskTpl');
const countEl = $(SELECTORS.count);
const clearCompletedBtn = $(SELECTORS.clearCompleted);
const searchEl = $(SELECTORS.search);
const filterBtns = $$(SELECTORS.filters);
const exportBtn = $(SELECTORS.exportBtn);
const importBtn = $(SELECTORS.importBtn);
const fileInput = $(SELECTORS.fileInput);
const themeToggle = $(SELECTORS.themeToggle);
const toastEl = $(SELECTORS.toast);

let tasks = JSON.parse(localStorage.getItem('abdul_tasks') || '[]');
let currentFilter = 'all';

// Helpers
const uid = () => 't_' + Math.random().toString(36).slice(2,9);
const todayISO = () => new Date().toISOString().slice(0,10);

function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(()=> toastEl.classList.remove('show'), 2000);
}

function save(){
  localStorage.setItem('abdul_tasks', JSON.stringify(tasks));
  render();
}

function createTaskEl(task){
  const node = tpl.content.cloneNode(true);
  const li = node.querySelector('li');
  li.dataset.id = task.id;
  if(task.completed) li.classList.add('completed');
  const chk = li.querySelector('.toggle');
  const title = li.querySelector('.title');
  const meta = li.querySelector('.meta');
  const editBtn = li.querySelector('.edit');
  const delBtn = li.querySelector('.delete');

  chk.checked = !!task.completed;
  title.textContent = task.title;
  // meta content (priority, due, notes)
  let metaParts = [];
  metaParts.push(`<span class="badge ${task.priority}">${task.priority}</span>`);
  if(task.due) {
    metaParts.push(`Due: ${task.due}`);
  }
  if(task.notes) metaParts.push(task.notes);
  meta.innerHTML = metaParts.join(' • ');

  // toggle complete
  chk.addEventListener('change', () => {
    task.completed = chk.checked;
    if(task.completed) li.classList.add('completed'); else li.classList.remove('completed');
    save();
  });

  // delete
  delBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => t.id !== task.id);
    save();
    toast('Task deleted');
  });

  // edit title/notes/due/priority via prompt (simple)
  editBtn.addEventListener('click', () => {
    const newTitle = prompt('Edit title', task.title);
    if(newTitle === null) return;
    const newNotes = prompt('Edit notes (leave blank to keep)', task.notes || '');
    const newDue = prompt('Edit due date (YYYY-MM-DD) or blank', task.due || '');
    const newPriority = prompt('Edit priority (high, normal, low)', task.priority || 'normal');
    task.title = newTitle.trim() || task.title;
    task.notes = (newNotes || '').trim();
    task.due = (newDue || '').trim() || null;
    task.priority = ['high','normal','low'].includes(newPriority) ? newPriority : task.priority;
    save();
    toast('Task updated');
  });

  // drag handlers attached later
  return li;
}

// Rendering with filter & search
function applyFilters(list){
  const q = (searchEl.value || '').toLowerCase();
  let out = list.filter(t => t.title.toLowerCase().includes(q) || (t.notes && t.notes.toLowerCase().includes(q)));
  if(currentFilter === 'active') out = out.filter(t => !t.completed);
  if(currentFilter === 'completed') out = out.filter(t => t.completed);
  if(currentFilter === 'today') out = out.filter(t => t.due === todayISO());
  return out;
}

function render(){
  listEl.innerHTML = '';
  const visible = applyFilters([...tasks]);
  for(const t of visible){
    const el = createTaskEl(t);
    listEl.appendChild(el);
  }
  countEl.textContent = `${tasks.filter(t => !t.completed).length} tasks left`;
  attachDrag();
}

// Add new task
addBtn.addEventListener('click', () => {
  const title = titleEl.value.trim();
  if(!title) { toast('Enter a task title'); return; }
  const task = {
    id: uid(),
    title,
    notes: document.getElementById('notes') ? document.getElementById('notes').value.trim() : '',
    due: dueEl.value || null,
    priority: priorityEl.value || 'normal',
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(task);
  save();
  titleEl.value = '';
  if(document.getElementById('notes')) document.getElementById('notes').value = '';
  dueEl.value = '';
  priorityEl.value = 'normal';
  toast('Task added');
});

titleEl.addEventListener('keydown', (e) => { if(e.key === 'Enter') addBtn.click(); });

// filters
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// search
searchEl.addEventListener('input', () => render());

// clear completed
clearCompletedBtn && clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  save();
  toast('Cleared completed');
});

// export
exportBtn.addEventListener('click', () => {
  const data = JSON.stringify(tasks, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'tasks_export.json'; a.click();
  URL.revokeObjectURL(url);
});

// import
importBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => {
  const f = e.target.files[0];
  if(!f) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try{
      const imported = JSON.parse(ev.target.result);
      if(Array.isArray(imported)){
        // merge but ensure ids unique
        const importedClean = imported.map(it => ({...it, id: uid()}));
        tasks = importedClean.concat(tasks);
        save();
        toast('Imported tasks');
      } else toast('Invalid JSON file');
    } catch(err){ toast('Invalid JSON'); }
  };
  reader.readAsText(f);
});

// theme
themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('abdul_theme', next);
});
const savedTheme = localStorage.getItem('abdul_theme');
if(savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

// Drag & Drop (reorder tasks)
let dragSrcEl = null;

function handleDragStart(e){
  this.classList.add('dragging');
  dragSrcEl = this;
  e.dataTransfer.effectAllowed = 'move';
  try { e.dataTransfer.setData('text/plain', this.dataset.id); } catch(e){}
}
function handleDragOver(e){
  if(e.preventDefault) e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  return false;
}
function handleDragEnter(){ this.classList.add('over'); }
function handleDragLeave(){ this.classList.remove('over'); }
function handleDrop(e){
  if(e.stopPropagation) e.stopPropagation();
  const id = e.dataTransfer.getData('text/plain');
  if(!id) return;
  if(dragSrcEl !== this){
    const fromId = id;
    const toId = this.dataset.id;
    // reorder tasks array
    const fromIdx = tasks.findIndex(t=>t.id===fromId);
    const toIdx = tasks.findIndex(t=>t.id===toId);
    if(fromIdx > -1 && toIdx > -1){
      const [moved] = tasks.splice(fromIdx,1);
      tasks.splice(toIdx,0,moved);
      save();
      toast('Reordered');
    }
  }
  return false;
}
function handleDragEnd(){ this.classList.remove('dragging'); $$('.task').forEach(n=>n.classList.remove('over')); }

function attachDrag(){
  const nodes = $$('.task');
  nodes.forEach(n => {
    n.addEventListener('dragstart', handleDragStart, false);
    n.addEventListener('dragenter', handleDragEnter, false);
    n.addEventListener('dragover', handleDragOver, false);
    n.addEventListener('dragleave', handleDragLeave, false);
    n.addEventListener('drop', handleDrop, false);
    n.addEventListener('dragend', handleDragEnd, false);
  });
}

// initial render
render();
