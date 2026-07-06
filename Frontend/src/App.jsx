import { useEffect, useState } from 'react';
import './App.css';

// ─── Config ───────────────────────────────────────────────────────────────────
const PC = {
  High:   { cls: 'b-high',   dot: '#ef4444' },
  Medium: { cls: 'b-medium', dot: '#f59e0b' },
  Low:    { cls: 'b-low',    dot: '#10b981' },
};
const SC = {
  Pending:       { dot: '#ef4444',             label: 'to do' },
  'In Progress': { dot: '#3b82f6',             label: 'doing' },
  Completed:     { dot: '#10b981',             label: 'done'  },
};
const CATS = ['Personal', 'Work', 'Health', 'Study', 'Finance', 'Creative'];

function isOverdue(d) { return d && new Date(d.split('T')[0]) < new Date(new Date().toISOString().split('T')[0]); }
function fmt(d) { if (!d) return ''; return new Date(d.split('T')[0] + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

const priorityWeight = { High: 3, Medium: 2, Low: 1 };
function sortTasks(taskList, sortBy) {
  return [...taskList].sort((a, b) => {
    if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortBy === 'priority') {
      const wa = priorityWeight[a.priority] || 0;
      const wb = priorityWeight[b.priority] || 0;
      return wb - wa; // High to Low
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('focus_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('home'); // 'home' | 'login' | 'signup'
  const [tasks, setTasks] = useState([]);
  const [view,  setView]  = useState('dashboard');
  const [modal, setModal] = useState(null); // null | 'add' | task-object (edit)
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');
  const [backendConnected, setBackendConnected] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('focus_dark') === 'true');

  const blank = { title: '', description: '', category: 'Personal', priority: 'Medium', dueDate: new Date().toISOString().split('T')[0] };
  const [form, setForm] = useState(blank);

  // Auth form states
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
    localStorage.setItem('focus_dark', darkMode);
  }, [darkMode]);

  const fetchTasks = async () => {
    if (!currentUser) return;
    try {
      const r = await fetch('http://localhost:5278/api/task', {
        headers: { 'X-User-Id': currentUser.userId.toString() }
      });
      if (!r.ok) throw new Error('Offline');
      const data = await r.json();
      setTasks(data);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(data));
      setBackendConnected(true);
    } catch {
      setBackendConnected(false);
      const cached = localStorage.getItem(`focus_tasks_${currentUser.userId}`);
      if (cached) {
        setTasks(JSON.parse(cached));
      } else {
        const seed = [
          { id: 1, title: 'Redesign task dashboard',  description: 'Clean light theme styling and premium typography', category: 'Work', priority: 'High',   dueDate: new Date().toISOString().split('T')[0], status: 'In Progress' },
          { id: 2, title: 'Review team feedback',  description: 'Go over client comments and update specifications',                    category: 'Work',    priority: 'High',   dueDate: new Date().toISOString().split('T')[0], status: 'Pending' },
          { id: 3, title: 'Gym session',          description: 'Leg day and core workout 🦵',                      category: 'Health',   priority: 'Medium', dueDate: new Date().toISOString().split('T')[0], status: 'Completed' },
          { id: 4, title: 'Grocery run',          description: 'Oat milk, fresh fruits, vegetables',         category: 'Personal', priority: 'Low',    dueDate: new Date().toISOString().split('T')[0], status: 'Pending' },
        ];
        setTasks(seed);
        localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(seed));
      }
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [currentUser]);

  const openAdd  = () => { setForm(blank); setModal('add'); };
  const openEdit = (task) => {
    setForm({ title: task.title, description: task.description || '', category: task.category || 'Personal', priority: task.priority || 'Medium', dueDate: task.dueDate?.split('T')[0] || blank.dueDate });
    setModal(task);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !currentUser) return;
    if (modal === 'add') {
      const t = { ...form, status: 'Pending', id: Date.now(), userId: currentUser.userId };
      try {
        const r = await fetch('http://localhost:5278/api/task', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': currentUser.userId.toString()
          },
          body: JSON.stringify({ ...form, status: 'Pending' })
        });
        if (!r.ok) throw new Error();
        setBackendConnected(true);
        fetchTasks();
      }
      catch {
        setBackendConnected(false);
        const updated = [...tasks, t];
        setTasks(updated);
        localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
      }
    } else {
      const u = { ...modal, ...form };
      try {
        const r = await fetch(`http://localhost:5278/api/task/${modal.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': currentUser.userId.toString()
          },
          body: JSON.stringify(u)
        });
        if (!r.ok) throw new Error();
        setBackendConnected(true);
        fetchTasks();
      }
      catch {
        setBackendConnected(false);
        const updated = tasks.map(t => t.id === modal.id ? u : t);
        setTasks(updated);
        localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
      }
    }
    setModal(null);
  };

  const updateStatus = async (id, task, s) => {
    if (!currentUser) return;
    const u = { ...task, status: s };
    try {
      const r = await fetch(`http://localhost:5278/api/task/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': currentUser.userId.toString()
        },
        body: JSON.stringify(u)
      });
      if (!r.ok) throw new Error();
      setBackendConnected(true);
      fetchTasks();
    }
    catch {
      setBackendConnected(false);
      const updated = tasks.map(t => t.id === id ? u : t);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
  };

  const deleteTask = async (id) => {
    if (!currentUser) return;
    try {
      const r = await fetch(`http://localhost:5278/api/task/${id}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': currentUser.userId.toString() }
      });
      if (!r.ok) throw new Error();
      setBackendConnected(true);
      fetchTasks();
    }
    catch {
      setBackendConnected(false);
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
  };

  // Auth Operations
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError('Fill in all fields.');
      return;
    }

    try {
      const r = await fetch('http://localhost:5278/api/user/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      if (!r.ok) {
        const errorData = await r.json().catch(() => ({}));
        throw new Error(errorData.message || 'Registration failed.');
      }
      const data = await r.json();
      const userSession = { userId: data.userId, username: data.username };
      setCurrentUser(userSession);
      localStorage.setItem('focus_user', JSON.stringify(userSession));
    } catch (err) {
      // Local storage fallback for registration
      const mockUsers = JSON.parse(localStorage.getItem('focus_mock_users') || '[]');
      if (mockUsers.some(u => u.username.toLowerCase() === usernameInput.toLowerCase())) {
        setAuthError('Username is already taken.');
        return;
      }
      const newId = Date.now();
      const newUser = { id: newId, username: usernameInput, password: passwordInput };
      mockUsers.push(newUser);
      localStorage.setItem('focus_mock_users', JSON.stringify(mockUsers));

      const userSession = { userId: newId, username: usernameInput };
      setCurrentUser(userSession);
      localStorage.setItem('focus_user', JSON.stringify(userSession));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setAuthError('Fill in all fields.');
      return;
    }

    try {
      const r = await fetch('http://localhost:5278/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      if (!r.ok) {
        const errorData = await r.json().catch(() => ({}));
        throw new Error(errorData.message || 'Invalid username or password.');
      }
      const data = await r.json();
      const userSession = { userId: data.userId, username: data.username };
      setCurrentUser(userSession);
      localStorage.setItem('focus_user', JSON.stringify(userSession));
    } catch (err) {
      // Local storage fallback for login
      const mockUsers = JSON.parse(localStorage.getItem('focus_mock_users') || '[]');
      const user = mockUsers.find(u => u.username.toLowerCase() === usernameInput.toLowerCase() && u.password === passwordInput);
      
      // Default offline users check
      if (!user && usernameInput === 'admin' && passwordInput === 'password') {
        const userSession = { userId: 1, username: 'admin' };
        setCurrentUser(userSession);
        localStorage.setItem('focus_user', JSON.stringify(userSession));
        return;
      }

      if (!user) {
        setAuthError('Invalid credentials or server offline.');
        return;
      }

      const userSession = { userId: user.id, username: user.username };
      setCurrentUser(userSession);
      localStorage.setItem('focus_user', JSON.stringify(userSession));
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('focus_user');
    setAuthMode('home');
    setUsernameInput('');
    setPasswordInput('');
    setAuthError('');
  };

  const done = tasks.filter(t => t.status === 'Completed').length;
  const pct  = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  // Unauthenticated Views
  if (!currentUser) {
    return (
      <>
        <div className="grain" />
        <div className="landing-page">
          <header className="landing-nav">
            <span className="logo" onClick={() => setAuthMode('home')}>fo<span>cus.</span></span>
            <div className="nav-actions">
              <button className="dark-toggle" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? '☀️' : '🌙'}
              </button>
              {authMode !== 'login' && (
                <button className="btn-link" onClick={() => { setAuthMode('login'); setAuthError(''); setUsernameInput(''); setPasswordInput(''); }}>Log In</button>
              )}
              {authMode !== 'signup' && (
                <button className="btn-signup-nav" onClick={() => { setAuthMode('signup'); setAuthError(''); setUsernameInput(''); setPasswordInput(''); }}>Sign Up</button>
              )}
              {authMode !== 'home' && (
                <button className="btn-link" onClick={() => setAuthMode('home')}>Home</button>
              )}
            </div>
          </header>

          <main className="landing-body">
            {authMode === 'home' && (
              <section className="hero-section">
                <h1 className="hero-title">simplify your <span className="accent">flow.</span></h1>
                <p className="hero-sub">
                  Organize your workflow, schedule your timeline, and reach your goals in a professional, distraction-free workspace.
                </p>
                <div className="hero-ctas">
                  <button className="btn-primary-landing" onClick={() => setAuthMode('signup')}>Get Started for Free</button>
                  <button className="btn-secondary-landing" onClick={() => setAuthMode('login')}>Explore Features</button>
                </div>

                <div className="features-grid">
                  <div className="feature-card">
                    <span className="feature-icon">⊞</span>
                    <h3>Agile Kanban</h3>
                    <p>Track tasks seamlessly through Pending, In Progress, and Completed columns.</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon">◷</span>
                    <h3>Timeline Scheduler</h3>
                    <p>A full calendar layout built in to visually capture deadlines and stay ahead.</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon">✦</span>
                    <h3>Personalized Scopes</h3>
                    <p>Scoping filters, real-time sync with API status checks, and localized databases.</p>
                  </div>
                </div>
              </section>
            )}

            {(authMode === 'login' || authMode === 'signup') && (
              <section className="auth-section">
                <div className="auth-card">
                  <h2>{authMode === 'login' ? 'Welcome Back ✦' : 'Create Account ✦'}</h2>
                  {authError && <div className="auth-error-msg">{authError}</div>}
                  <form onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
                    <div className="fg">
                      <label className="fl">Username</label>
                      <input className="fi" type="text" placeholder="Enter username" value={usernameInput} onChange={e => setUsernameInput(e.target.value)} required />
                    </div>
                    <div className="fg">
                      <label className="fl">Password</label>
                      <input className="fi" type="password" placeholder="Enter password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} required />
                    </div>
                    <button className="btn-primary" type="submit">
                      {authMode === 'login' ? 'LOG IN ✦' : 'SIGN UP ✦'}
                    </button>
                  </form>
                  <p className="auth-toggle-link">
                    {authMode === 'login' ? (
                      <>Don't have an account? <span onClick={() => { setAuthMode('signup'); setAuthError(''); }}>Sign up</span></>
                    ) : (
                      <>Already have an account? <span onClick={() => { setAuthMode('login'); setAuthError(''); }}>Log in</span></>
                    )}
                  </p>
                </div>
              </section>
            )}
          </main>
        </div>
      </>
    );
  }

  // Authenticated View
  return (
    <>
      <div className="grain" />
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-top">
            <span className="logo">fo<span>cus.</span></span>
            
            <div className="user-profile">
              <div className="user-avatar">{currentUser.username[0].toUpperCase()}</div>
              <div className="user-details">
                <span className="user-name">{currentUser.username}</span>
                <span className="user-logout" onClick={handleLogout}>Log out</span>
              </div>
              <button className="dark-mode-sidebar-btn" onClick={() => setDarkMode(!darkMode)} title="Toggle Dark/Light Mode">
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>

          <div className="nav-group">
            {[{ id: 'dashboard', icon: '⊞', label: 'dashboard' }, { id: 'calendar', icon: '◷', label: 'calendar' }].map(n => (
              <button key={n.id} className={`nav-btn ${view === n.id ? 'active' : ''}`} onClick={() => setView(n.id)}>
                <span className="nav-icon">{n.icon}</span>{n.label}
              </button>
            ))}
          </div>
          
          <div className="sidebar-bottom">
            <div className="sync-status">
              <span className={`sync-dot ${backendConnected ? 'connected' : 'offline'}`} />
              <span className="sync-text">{backendConnected ? 'API Connected' : 'Offline Mode'}</span>
            </div>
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
            ? <Dashboard tasks={tasks} filter={filter} setFilter={setFilter} search={search} setSearch={setSearch} sortBy={sortBy} setSortBy={setSortBy} onUpdate={updateStatus} onDelete={deleteTask} onEdit={openEdit} />
            : <Calendar  tasks={tasks} sortBy={sortBy} onUpdate={updateStatus} onDelete={deleteTask} onEdit={openEdit} />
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
function Dashboard({ tasks, filter, setFilter, search, setSearch, sortBy, setSortBy, onUpdate, onDelete, onEdit }) {
  const overdueCount = tasks.filter(t => t.status !== 'Completed' && isOverdue(t.dueDate)).length;
  const FILTERS = ['All', 'High', 'Medium', 'Low', 'Personal', 'Work', 'Health', 'Study'];
  const filtered = tasks.filter(t => {
    const mf = filter === 'All' || t.priority === filter || t.category === filter;
    const ms = !search || t.title.toLowerCase().includes(search.toLowerCase()) || (t.description||'').toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  const sortedTasks = sortTasks(filtered, sortBy);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">get it <span className="accent">done.</span></h1>
        <p className="page-sub">{overdueCount > 0 ? `⚠ ${overdueCount} overdue · stay on track.` : 'your tasks at a glance.'}</p>
      </header>

      <div className="controls-row">
        <input className="search-bar" placeholder=" search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="sort-wrapper">
          <span className="sort-icon">⇅</span>
          <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
          </select>
        </div>
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}
      </div>

      <div className="kanban">
        {['Pending','In Progress','Completed'].map(s => (
          <KanbanCol key={s} status={s} tasks={sortedTasks.filter(t => t.status === s)} onUpdate={onUpdate} onDelete={onDelete} onEdit={onEdit} />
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
  return (
    <div className="task-card">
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
function Calendar({ tasks, sortBy, onUpdate, onDelete, onEdit }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year,  setYear]  = useState(today.getFullYear());
  const [sel,   setSel]   = useState(today.toISOString().split('T')[0]);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName   = new Date(year, month).toLocaleString('default', { month: 'long' });
  const taskDates   = new Set(tasks.map(t => t.dueDate?.split('T')[0]));
  const selTasks    = sortTasks(tasks.filter(t => t.dueDate?.split('T')[0] === sel), sortBy);
  const todayStr    = today.toISOString().split('T')[0];

  const prev = () => month === 0 ? (setMonth(11), setYear(y => y - 1)) : setMonth(m => m - 1);
  const next = () => month === 11 ? (setMonth(0), setYear(y => y + 1)) : setMonth(m => m + 1);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">schedule<span className="accent">.</span></h1>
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