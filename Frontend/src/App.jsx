import { useEffect, useState } from 'react';
import './App.css';

// ─── Config ───────────────────────────────────────────────────────────────────
const PC = {
  High:   { cls: 'b-high',   dot: '#ff7a7a' },
  Medium: { cls: 'b-medium', dot: '#fbbf24' },
  Low:    { cls: 'b-low',    dot: '#b5c88a' },
};
const SC = {
  Pending:       { dot: '#E36973',             label: 'to do' },
  'In Progress': { dot: '#b5c88a',             label: 'doing' },
  Completed:     { dot: 'rgba(255,193,200,0.5)', label: 'done'  },
};
const CATS = ['Personal', 'Work', 'Health', 'Study', 'Finance', 'Creative'];

function isOverdue(d) { return d && new Date(d.split('T')[0]) < new Date(new Date().toISOString().split('T')[0]); }
function fmt(d) { if (!d) return ''; return new Date(d.split('T')[0] + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [view,  setView]  = useState('dashboard');
  const [modal, setModal] = useState(null); // null | 'add' | task-object (edit)
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const blank = { title: '', description: '', category: 'Personal', priority: 'Medium', dueDate: new Date().toISOString().split('T')[0] };
  const [form, setForm] = useState(blank);

  const fetchTasks = async () => {
    try {
      const r = await fetch('http://localhost:5278/api/task');
      setTasks(await r.json());
    } catch {
      setTasks([
        { id: 1, title: 'redesign portfolio',  description: 'update the aesthetic, new fonts', category: 'Creative', priority: 'High',   dueDate: '2026-02-25', status: 'In Progress' },
        { id: 2, title: 'study for midterms',  description: 'chapters 5–8',                    category: 'Study',    priority: 'High',   dueDate: '2026-02-24', status: 'Pending' },
        { id: 3, title: 'gym session',          description: 'leg day 🦵',                      category: 'Health',   priority: 'Medium', dueDate: '2026-02-22', status: 'Completed' },
        { id: 4, title: 'grocery run',          description: 'oat milk, fruits, snacks',         category: 'Personal', priority: 'Low',    dueDate: '2026-02-23', status: 'Pending' },
      ]);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const openAdd  = () => { setForm(blank); setModal('add'); };
  const openEdit = (task) => {
    setForm({ title: task.title, description: task.description || '', category: task.category || 'Personal', priority: task.priority || 'Medium', dueDate: task.dueDate?.split('T')[0] || blank.dueDate });
    setModal(task);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    if (modal === 'add') {
      const t = { ...form, status: 'Pending', id: Date.now() };
      try { await fetch('http://localhost:5278/api/task', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, status: 'Pending' }) }); fetchTasks(); }
      catch { setTasks(p => [...p, t]); }
    } else {
      const u = { ...modal, ...form };
      try { await fetch(`http://localhost:5278/api/task/${modal.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u) }); fetchTasks(); }
      catch { setTasks(p => p.map(t => t.id === modal.id ? u : t)); }
    }
    setModal(null);
  };

  const updateStatus = async (id, task, s) => {
    const u = { ...task, status: s };
    try { await fetch(`http://localhost:5278/api/task/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(u) }); fetchTasks(); }
    catch { setTasks(p => p.map(t => t.id === id ? u : t)); }
  };

  const deleteTask = async (id) => {
    try { await fetch(`http://localhost:5278/api/task/${id}`, { method: 'DELETE' }); fetchTasks(); }
    catch { setTasks(p => p.filter(t => t.id !== id)); }
  };

  const done = tasks.filter(t => t.status === 'Completed').length;
  const pct  = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <>
      <div className="blob-canvas">
        <div className="blob blob-1" /><div className="blob blob-2" />
        <div className="blob blob-3" /><div className="blob blob-4" />
      </div>
      <div className="grain" />

      <div className="app">
        <aside className="sidebar">
          <span className="logo">fo<span>cus.</span></span>
          {[{ id: 'dashboard', icon: '⊞', label: 'dashboard' }, { id: 'calendar', icon: '◷', label: 'calendar' }].map(n => (
            <button key={n.id} className={`nav-btn ${view === n.id ? 'active' : ''}`} onClick={() => setView(n.id)}>
              <span className="nav-icon">{n.icon}</span>{n.label}
            </button>
          ))}
          <div className="sidebar-bottom">
            <div className="prod-label">productivity</div>
            <div className="prog-bar"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
            <div className="prog-pct">{pct}%</div>
            <div className="stats">
              {[['Pending','todo'],['In Progress','doing'],['Completed','done']].map(([s,l]) => (
                <div key={s} className="stat"><span className="n">{tasks.filter(t => t.status === s).length}</span><span className="l">{l}</span></div>
              ))}
            </div>
          </div>
        </aside>

        <main className="main">
          {view === 'dashboard'
            ? <Dashboard tasks={tasks} filter={filter} setFilter={setFilter} search={search} setSearch={setSearch} onUpdate={updateStatus} onDelete={deleteTask} onEdit={openEdit} />
            : <Calendar  tasks={tasks} onUpdate={updateStatus} onDelete={deleteTask} onEdit={openEdit} />
          }
        </main>

        <button className="fab" onClick={openAdd} title="Add task">+</button>

        {modal !== null && (
          <TaskModal
            title={modal === 'add' ? 'new task ✦' : 'edit task ✦'}
            form={form} setForm={setForm}
            onSave={handleSave} onClose={() => setModal(null)}
          />
        )}
      </div>
    </>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ tasks, filter, setFilter, search, setSearch, onUpdate, onDelete, onEdit }) {
  const overdueCount = tasks.filter(t => t.status !== 'Completed' && isOverdue(t.dueDate)).length;
  const FILTERS = ['All', 'High', 'Medium', 'Low', 'Personal', 'Work', 'Health', 'Study'];
  const filtered = tasks.filter(t => {
    const mf = filter === 'All' || t.priority === filter || t.category === filter;
    const ms = !search || t.title.toLowerCase().includes(search.toLowerCase()) || (t.description||'').toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });
  return (
    <>
      <header className="page-header">
        <h1 className="page-title">get it <span className="accent">done.</span></h1>
        <p className="page-sub">{overdueCount > 0 ? `⚠ ${overdueCount} overdue · stay on track.` : ''}</p>
      </header>
      <input className="search-bar" placeholder=" search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
      <div className="filter-bar">
        {FILTERS.map(f => <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className="kanban">
        {['Pending','In Progress','Completed'].map(s => (
          <KanbanCol key={s} status={s} tasks={filtered.filter(t => t.status === s)} onUpdate={onUpdate} onDelete={onDelete} onEdit={onEdit} />
        ))}
      </div>
    </>
  );
}

function KanbanCol({ status, tasks, onUpdate, onDelete, onEdit }) {
  const cfg = SC[status];
  return (
    <div className="column">
      <div className="col-head">
        <div className="col-dot" style={{ background: cfg.dot }} />
        <span className="col-title">{cfg.label}</span>
        <span className="col-ct">{tasks.length}</span>
      </div>
      {tasks.length === 0
        ? <div className="empty"><div className="empty-i">✦</div><div className="empty-t">nothing here yet</div></div>
        : tasks.map(t => <TaskCard key={t.id} task={t} onUpdate={onUpdate} onDelete={onDelete} onEdit={onEdit} />)
      }
    </div>
  );
}

function TaskCard({ task, onUpdate, onDelete, onEdit }) {
  const pc = PC[task.priority] || PC.Medium;
  const ov = isOverdue(task.dueDate) && task.status !== 'Completed';
  const grad = task.priority === 'High' ? 'linear-gradient(90deg,#ff7a7a55,transparent)'
             : task.priority === 'Low'  ? 'linear-gradient(90deg,#b5c88a55,transparent)'
             :                            'linear-gradient(90deg,#fbbf2455,transparent)';
  return (
    <div className="task-card">
      <div className="top-line" style={{ background: grad }} />
      <div className="task-meta">
        <span className={`badge ${pc.cls}`}>{task.priority}</span>
        {task.category && <span className="badge b-cat">{task.category}</span>}
      </div>
      <div className="task-title">{task.title}</div>
      {task.description && <div className="task-desc">{task.description}</div>}
      {task.dueDate && <div className={`task-due${ov ? ' ov' : ''}`}>{ov ? '⚠ overdue · ' : '◷ '}{fmt(task.dueDate)}</div>}
      <div className="task-actions">
        {task.status !== 'Completed' && <button className="btn-done"  onClick={() => onUpdate(task.id, task, 'Completed')}>✓ done</button>}
        {task.status === 'Pending'   && <button className="btn-start" onClick={() => onUpdate(task.id, task, 'In Progress')}>→ start</button>}
        {task.status === 'Completed' && <button className="btn-start" onClick={() => onUpdate(task.id, task, 'Pending')}>↩ reopen</button>}
        <button className="btn-edit" onClick={() => onEdit(task)}>✎ edit</button>
        <button className="btn-del"  onClick={() => onDelete(task.id)}>✕</button>
      </div>
    </div>
  );
}

function TaskModal({ title, form, setForm, onSave, onClose }) {
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{title}</div>
        <div className="fg"><label className="fl">Title *</label><input className="fi" placeholder="what's the move?" value={form.title} onChange={e => f('title', e.target.value)} autoFocus /></div>
        <div className="fg"><label className="fl">Details</label><textarea className="fta" placeholder="add some context..." value={form.description} onChange={e => f('description', e.target.value)} /></div>
        <div className="frow">
          <div className="fg"><label className="fl">Priority</label>
            <select className="fs" value={form.priority} onChange={e => f('priority', e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select>
          </div>
          <div className="fg"><label className="fl">Category</label>
            <select className="fs" value={form.category} onChange={e => f('category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
          </div>
        </div>
        <div className="fg"><label className="fl">Deadline</label><input type="date" className="fi" value={form.dueDate} onChange={e => f('dueDate', e.target.value)} /></div>
        <div className="modal-btns">
          <button className="btn-cancel" onClick={onClose}>cancel</button>
          <button className="btn-primary" onClick={onSave}>SAVE TASK ✦</button>
        </div>
      </div>
    </div>
  );
}

// ─── Calendar ────────────────────────────────────────────────────────────────
function Calendar({ tasks, onUpdate, onDelete, onEdit }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year,  setYear]  = useState(today.getFullYear());
  const [sel,   setSel]   = useState(today.toISOString().split('T')[0]);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName   = new Date(year, month).toLocaleString('default', { month: 'long' });
  const taskDates   = new Set(tasks.map(t => t.dueDate?.split('T')[0]));
  const selTasks    = tasks.filter(t => t.dueDate?.split('T')[0] === sel);
  const todayStr    = today.toISOString().split('T')[0];

  const prev = () => month === 0 ? (setMonth(11), setYear(y => y - 1)) : setMonth(m => m - 1);
  const next = () => month === 11 ? (setMonth(0), setYear(y => y + 1)) : setMonth(m => m + 1);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">schedule<span className="accent">.</span></h1>
        {/* <p className="page-sub">your timeline at a glance.</p> */}
      </header>

      <div className="cal-layout">
        <div className="cal-left">
          <div className="cal-nav">
            <button className="cal-nav-btn" onClick={prev}>‹</button>
            <span className="cal-month-label">{monthName} {year}</span>
            <button className="cal-nav-btn" onClick={next}>›</button>
          </div>
          <div className="cal-grid">
            {['su','mo','tu','we','th','fr','sa'].map(d => <div key={d} className="cal-dname">{d}</div>)}
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} className="cal-day empty" />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const d  = i + 1;
              const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
              return (
                <div key={d} className={`cal-day ${ds === todayStr ? 'today' : ''} ${taskDates.has(ds) ? 'has-tasks' : ''} ${ds === sel ? 'selected' : ''}`} onClick={() => setSel(ds)}>
                  {d}
                </div>
              );
            })}
          </div>
        </div>

        <div className="cal-right">
          <div className="cal-date-header">{fmt(sel)} · {selTasks.length} task{selTasks.length !== 1 ? 's' : ''}</div>
          {selTasks.length === 0
            ? <div className="empty"><div className="empty-i">✧</div><div className="empty-t">free day — enjoy it.</div></div>
            : selTasks.map(t => {
                const pc = PC[t.priority] || PC.Medium;
                return (
                  <div key={t.id} className="cal-item">
                    <div className="cal-item-dot" style={{ background: pc.dot }} />
                    <div style={{ flex: 1 }}>
                      <div className="cal-item-name">{t.title}</div>
                      {t.description && <div className="cal-item-desc">{t.description}</div>}
                    </div>
                    <span className={`badge ${pc.cls}`}>{t.priority}</span>
                    <div className="task-actions" style={{ marginTop: 0, gap: '6px' }}>
                      {t.status !== 'Completed' && <button className="btn-done" onClick={() => onUpdate(t.id, t, 'Completed')}>✓</button>}
                      <button className="btn-edit" onClick={() => onEdit(t)}>✎</button>
                      <button className="btn-del"  onClick={() => onDelete(t.id)}>✕</button>
                    </div>
                  </div>
                );
              })
          }
        </div>
      </div>
    </>
  );
}