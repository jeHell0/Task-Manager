import React, { useEffect, useState } from 'react';
import { 
  Brain, 
  Zap, 
  ChevronDown, 
  Check, 
  Calendar as CalendarIcon, 
  Play, 
  Pause, 
  RotateCcw, 
  Trash2, 
  Edit2, 
  Clock, 
  ArrowRight, 
  CornerUpLeft, 
  UserCheck, 
  Sparkles, 
  Plus, 
  AlertTriangle, 
  Moon, 
  Sun,
  LayoutGrid,
  CalendarDays,
  LogOut,
  Wifi,
  WifiOff,
  User,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react';
import './App.css';

// ─── Shadcn custom components fallback ───
function Select({ value, onValueChange, children }) {
  const [open, setOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  
  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  const handleSelect = (val) => {
    setSelectedValue(val);
    if (onValueChange) onValueChange(val);
    setOpen(false);
  };

  return (
    <div className="shadcn-select-wrapper">
      {React.Children.map(children, child => {
        if (!child) return null;
        if (child.type === SelectTrigger) {
          return React.cloneElement(child, { 
            onClick: () => setOpen(!open), 
            selectedValue,
            isOpen: open
          });
        }
        if (child.type === SelectContent) {
          return open ? (
            <>
              <div className="shadcn-select-backdrop" onClick={() => setOpen(false)} />
              {React.cloneElement(child, { 
                onSelect: handleSelect,
                selectedValue
              })}
            </>
          ) : null;
        }
        return child;
      })}
    </div>
  );
}

function SelectTrigger({ onClick, selectedValue, isOpen, placeholder, children }) {
  const humanize = (val) => {
    if (val === 'dueDate') return 'Due Date';
    if (val === 'priority') return 'Priority';
    if (val === 'title') return 'Title';
    return val;
  };
  return (
    <button type="button" className="shadcn-select-trigger" onClick={onClick}>
      <span className="shadcn-select-value">
        {humanize(selectedValue) || placeholder}
      </span>
      <ChevronDown size={14} className={`opacity-50 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
    </button>
  );
}

function SelectContent({ children, onSelect, selectedValue }) {
  return (
    <div className="shadcn-select-content">
      {React.Children.map(children, child => {
        if (!child) return null;
        if (child.type === SelectItem) {
          return React.cloneElement(child, {
            onSelect,
            isSelected: selectedValue === child.props.value
          });
        }
        return child;
      })}
    </div>
  );
}

function SelectItem({ value, children, onSelect, isSelected }) {
  return (
    <div 
      className={`shadcn-select-item ${isSelected ? 'active' : ''}`}
      onClick={() => onSelect && onSelect(value)}
    >
      <span>{children}</span>
      {isSelected && <Check size={14} className="select-check-icon" />}
    </div>
  );
}

function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date(value || new Date()));

  const handleDateSelect = (dateStr) => {
    onChange(dateStr);
    setOpen(false);
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const monthName = currentMonth.toLocaleString('default', { month: 'long' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const selectedDateStr = value ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pick a date';

  return (
    <div className="shadcn-date-picker-wrapper">
      <button 
        type="button" 
        className="shadcn-date-picker-trigger" 
        onClick={() => setOpen(!open)}
      >
        <CalendarIcon size={14} className="mr-2 opacity-50" />
        <span>{selectedDateStr}</span>
      </button>

      {open && (
        <>
          <div className="shadcn-date-picker-backdrop" onClick={() => setOpen(false)} />
          <div className="shadcn-date-picker-content">
            <div className="shadcn-date-picker-nav">
              <button type="button" className="cal-nav-btn" onClick={prevMonth}>‹</button>
              <span className="cal-month-label">{monthName} {year}</span>
              <button type="button" className="cal-nav-btn" onClick={nextMonth}>›</button>
            </div>
            <div className="shadcn-date-picker-grid">
              {['su','mo','tu','we','th','fr','sa'].map(d => <div key={d} className="cal-dname">{d}</div>)}
              {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} className="cal-day empty" />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const d = i + 1;
                const ds = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
                return (
                  <div 
                    key={d} 
                    className={`cal-day ${ds === value ? 'selected' : ''}`}
                    onClick={() => handleDateSelect(ds)}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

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
const CATS = ['Personal', 'Work', 'Health', 'Study', 'Finance', 'Creative', 'Someday/Maybe'];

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

const FocusAudio = {
  ctx: null,
  rainSource: null,
  rainGain: null,
  synthGain: null,
  synthInterval: null,
  synthOscs: [],

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  start(synthVol, rainVol) {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // 1. Rain noise generator
    if (!this.rainSource) {
      try {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        this.rainSource = this.ctx.createBufferSource();
        this.rainSource.buffer = noiseBuffer;
        this.rainSource.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 350;

        this.rainGain = this.ctx.createGain();
        this.rainGain.gain.value = rainVol;

        this.rainSource.connect(filter);
        filter.connect(this.rainGain);
        this.rainGain.connect(this.ctx.destination);
        this.rainSource.start();
      } catch (err) {
        console.error("Rain noise synth error:", err);
      }
    } else {
      this.setRainVolume(rainVol);
    }

    // 2. Ambient synth drone (triangle oscillators detuned playing major/minor 7th/9th)
    if (!this.synthInterval) {
      try {
        this.synthGain = this.ctx.createGain();
        this.synthGain.gain.value = synthVol;
        this.synthGain.connect(this.ctx.destination);

        const playChord = () => {
          this.synthOscs.forEach(o => { try { o.stop(); } catch(e){} });
          this.synthOscs = [];

          const progressions = [
            [110.00, 130.81, 164.81, 196.00], // Am7 (A2, C3, E3, G3)
            [87.31, 130.81, 174.61, 220.00],  // Fmaj7 (F2, C3, F3, A3)
            [130.81, 164.81, 196.00, 246.94], // Cmaj7 (C3, E3, G3, B3)
            [98.00, 146.83, 196.00, 246.94]   // G6 (G2, D3, G3, B3)
          ];

          const notes = progressions[Math.floor(Math.random() * progressions.length)];
          notes.forEach(freq => {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            osc.detune.setValueAtTime(Math.random() * 8 - 4, this.ctx.currentTime);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(250, this.ctx.currentTime);

            oscGain.gain.setValueAtTime(0, this.ctx.currentTime);
            oscGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 3);
            oscGain.gain.setValueAtTime(0.12, this.ctx.currentTime + 5);
            oscGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 7.8);

            osc.connect(filter);
            filter.connect(oscGain);
            oscGain.connect(this.synthGain);

            osc.start();
            osc.stop(this.ctx.currentTime + 8);
            this.synthOscs.push(osc);
          });
        };

        playChord();
        this.synthInterval = setInterval(playChord, 8000);
      } catch (err) {
        console.error("Drone synth error:", err);
      }
    } else {
      this.setSynthVolume(synthVol);
    }
  },

  setSynthVolume(vol) {
    if (this.synthGain && this.ctx) {
      this.synthGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  },

  setRainVolume(vol) {
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  },

  beep() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    oscGain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  },

  stop() {
    if (this.rainSource) {
      try { this.rainSource.stop(); } catch(e){}
      this.rainSource = null;
    }
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    this.synthOscs.forEach(o => { try { o.stop(); } catch(e){} });
    this.synthOscs = [];
    if (this.ctx) {
      this.ctx.suspend();
    }
  }
};

function isStale(task) {
  if (task.status === 'Completed') return false;
  if (!task.lastTouched) return false;
  const lastTouchDate = new Date(task.lastTouched);
  const diffTime = Math.abs(new Date() - lastTouchDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 7;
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

  const blank = { 
    title: '', 
    description: '', 
    category: 'Personal', 
    priority: 'Medium', 
    dueDate: new Date().toISOString().split('T')[0],
    energy: 'Medium',
    subTasks: [],
    microStep: ''
  };
  const [form, setForm] = useState(blank);

  // Auth form states
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Unique Feature States
  const [activeFocusTask, setActiveFocusTask] = useState(null);
  const [focusTimer, setFocusTimer] = useState(25 * 60);
  const [focusTimerRunning, setFocusTimerRunning] = useState(false);
  const [synthVolume, setSynthVolume] = useState(0.5);
  const [rainVolume, setRainVolume] = useState(0.5);
  const [synthOn, setSynthOn] = useState(true);
  const [rainOn, setRainOn] = useState(false);

  const [smartPlannerOpen, setSmartPlannerOpen] = useState(false);
  const [energyBudget, setEnergyBudget] = useState('Medium'); // 'Minimal' | 'Medium' | 'High'
  const [committedTasks, setCommittedTasks] = useState(() => {
    const saved = localStorage.getItem('focus_committed');
    return saved ? JSON.parse(saved) : [];
  });

  const [antiProcrastinationTask, setAntiProcrastinationTask] = useState(null);

  // Persist committed task ids
  useEffect(() => {
    localStorage.setItem('focus_committed', JSON.stringify(committedTasks));
  }, [committedTasks]);

  // Audio Engine Effect
  useEffect(() => {
    if (activeFocusTask && focusTimerRunning) {
      FocusAudio.start(synthOn ? synthVolume : 0, rainOn ? rainVolume : 0);
    } else {
      FocusAudio.stop();
    }
    return () => FocusAudio.stop();
  }, [activeFocusTask, focusTimerRunning, synthOn, rainOn, synthVolume, rainVolume]);

  // Focus Timer Countdown Effect
  useEffect(() => {
    let interval = null;
    if (activeFocusTask && focusTimerRunning) {
      interval = setInterval(() => {
        setFocusTimer(prev => {
          if (prev <= 1) {
            FocusAudio.beep();
            setFocusTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeFocusTask, focusTimerRunning]);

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
          { 
            id: 1, 
            title: 'Redesign task dashboard',  
            description: 'Clean light theme styling and premium typography', 
            category: 'Work', 
            priority: 'High',   
            dueDate: new Date().toISOString().split('T')[0], 
            status: 'In Progress',
            energy: 'High',
            createdAt: new Date().toISOString(),
            lastTouched: new Date().toISOString(),
            subTasks: [
              { title: 'Create layout skeleton', isCompleted: true },
              { title: 'Implement CSS variables', isCompleted: false }
            ]
          },
          { 
            id: 2, 
            title: 'Review team feedback',  
            description: 'Go over client comments and update specifications',                    
            category: 'Work',    
            priority: 'High',   
            dueDate: new Date().toISOString().split('T')[0], 
            status: 'Pending',
            energy: 'Medium',
            createdAt: new Date().toISOString(),
            lastTouched: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), // 9 days ago (STALE!)
            subTasks: [
              { title: 'Consolidate list of suggestions', isCompleted: false }
            ]
          },
          { 
            id: 3, 
            title: 'Gym session',          
            description: 'Leg day and core workout 🦵',                      
            category: 'Health',   
            priority: 'Medium', 
            dueDate: new Date().toISOString().split('T')[0], 
            status: 'Completed',
            energy: 'Medium',
            createdAt: new Date().toISOString(),
            lastTouched: new Date().toISOString(),
            subTasks: []
          },
          { 
            id: 4, 
            title: 'Grocery run',          
            description: 'Oat milk, fresh fruits, vegetables',         
            category: 'Personal', 
            priority: 'Low',    
            dueDate: new Date().toISOString().split('T')[0], 
            status: 'Pending',
            energy: 'Minimal',
            createdAt: new Date().toISOString(),
            lastTouched: new Date().toISOString(),
            subTasks: []
          },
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
    setForm({ 
      title: task.title, 
      description: task.description || '', 
      category: task.category || 'Personal', 
      priority: task.priority || 'Medium', 
      dueDate: task.dueDate?.split('T')[0] || blank.dueDate,
      energy: task.energy || 'Medium',
      subTasks: task.subTasks || [],
      microStep: ''
    });
    setModal(task);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !currentUser) return;
    if (modal === 'add') {
      const subTasks = form.microStep.trim() ? [{ title: form.microStep.trim(), isCompleted: false }] : [];
      const newTaskBody = { 
        title: form.title, 
        description: form.description, 
        category: form.category, 
        priority: form.priority, 
        dueDate: form.dueDate, 
        energy: form.energy || 'Medium',
        subTasks: subTasks,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        lastTouched: new Date().toISOString()
      };
      
      try {
        const r = await fetch('http://localhost:5278/api/task', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': currentUser.userId.toString()
          },
          body: JSON.stringify(newTaskBody)
        });
        if (!r.ok) throw new Error();
        setBackendConnected(true);
        fetchTasks();
      }
      catch {
        setBackendConnected(false);
        const t = { ...newTaskBody, id: Date.now(), userId: currentUser.userId };
        const updated = [...tasks, t];
        setTasks(updated);
        localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
      }
    } else {
      const u = { 
        ...modal, 
        title: form.title, 
        description: form.description, 
        category: form.category, 
        priority: form.priority, 
        dueDate: form.dueDate,
        energy: form.energy || 'Medium',
        subTasks: form.subTasks || [],
        lastTouched: new Date().toISOString()
      };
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

  const handleToggleSubtask = async (task, subIndex) => {
    const updatedSub = task.subTasks.map((s, idx) => 
      idx === subIndex ? { ...s, isCompleted: !s.isCompleted } : s
    );
    const u = { ...task, subTasks: updatedSub, lastTouched: new Date().toISOString() };
    try {
      const r = await fetch(`http://localhost:5278/api/task/${task.id}`, {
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
    } catch {
      setBackendConnected(false);
      const updated = tasks.map(t => t.id === task.id ? u : t);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
  };

  const handleBreakDownTask = async (task, steps) => {
    const microTasks = steps.filter(s => s.trim()).map(s => ({ title: s.trim(), isCompleted: false }));
    const u = { ...task, subTasks: [...(task.subTasks || []), ...microTasks], lastTouched: new Date().toISOString() };
    try {
      const r = await fetch(`http://localhost:5278/api/task/${task.id}`, {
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
    } catch {
      setBackendConnected(false);
      const updated = tasks.map(t => t.id === task.id ? u : t);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
    setAntiProcrastinationTask(null);
  };

  const handleGraveyardTask = async (task) => {
    const u = { ...task, category: 'Someday/Maybe', lastTouched: new Date().toISOString() };
    try {
      const r = await fetch(`http://localhost:5278/api/task/${task.id}`, {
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
    } catch {
      setBackendConnected(false);
      const updated = tasks.map(t => t.id === task.id ? u : t);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
    setAntiProcrastinationTask(null);
  };

  const handleScheduleTask = async (id, dateStr) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const u = { ...task, dueDate: dateStr, lastTouched: new Date().toISOString() };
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
    } catch {
      setBackendConnected(false);
      const updated = tasks.map(t => t.id === id ? u : t);
      setTasks(updated);
      localStorage.setItem(`focus_tasks_${currentUser.userId}`, JSON.stringify(updated));
    }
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
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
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
                    <span className="feature-icon"><LayoutGrid size={24} className="text-primary" /></span>
                    <h3>Agile Kanban</h3>
                    <p>Track tasks seamlessly through Pending, In Progress, and Completed columns.</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon"><CalendarDays size={24} className="text-primary" /></span>
                    <h3>Timeline Scheduler</h3>
                    <p>A full calendar layout built in to visually capture deadlines and stay ahead.</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon"><Sparkles size={24} className="text-primary" /></span>
                    <h3>Personalized Scopes</h3>
                    <p>Scoping filters, real-time sync with API status checks, and localized databases.</p>
                  </div>
                </div>
              </section>
            )}
 
            {(authMode === 'login' || authMode === 'signup') && (
              <section className="auth-section">
                <div className="auth-card">
                  <h2>{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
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
                      {authMode === 'login' ? 'LOG IN' : 'SIGN UP'}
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
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </div>

          <div className="nav-group">
            {[{ id: 'dashboard', icon: <LayoutGrid size={16} />, label: 'dashboard' }, { id: 'calendar', icon: <CalendarDays size={16} />, label: 'calendar' }].map(n => (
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
            ? <Dashboard 
                tasks={tasks} 
                filter={filter} 
                setFilter={setFilter} 
                search={search} 
                setSearch={setSearch} 
                sortBy={sortBy} 
                setSortBy={setSortBy} 
                onUpdate={updateStatus} 
                onDelete={deleteTask} 
                onEdit={openEdit} 
                onStartFocus={(task) => { setActiveFocusTask(task); setFocusTimer(25 * 60); setFocusTimerRunning(true); }}
                onToggleSubtask={handleToggleSubtask}
                onOpenAntiProcrastination={(task) => setAntiProcrastinationTask(task)}
                committedTasks={committedTasks}
                onOpenPlanner={() => setSmartPlannerOpen(true)}
              />
            : <Calendar  
                tasks={tasks} 
                sortBy={sortBy} 
                onUpdate={updateStatus} 
                onDelete={deleteTask} 
                onEdit={openEdit} 
                onScheduleTask={handleScheduleTask}
                onToggleSubtask={handleToggleSubtask}
                onStartFocus={(task) => { setActiveFocusTask(task); setFocusTimer(25 * 60); setFocusTimerRunning(true); }}
                committedTasks={committedTasks}
              />
          }
        </main>

        <button className="fab" onClick={openAdd} title="Add task">+</button>

        {modal !== null && (
          <TaskModal
            title={modal === 'add' ? 'new task ✦' : 'edit task ✦'}
            isEdit={modal !== 'add'}
            form={form} setForm={setForm}
            onSave={handleSave} onClose={() => setModal(null)}
          />
        )}

        {/* --- 1. Focus Mode Immersive Overlay --- */}
        {activeFocusTask !== null && (
          <div className="overlay focus-overlay">
            <div className="focus-container">
              <button className="focus-close-btn" onClick={() => { setActiveFocusTask(null); FocusAudio.stop(); }}>
                <X size={14} className="inline mr-1" /> Close Focus Mode
              </button>
              <div className="focus-card">
                <div className="focus-meta">
                  <span className="badge b-cat">{activeFocusTask.category}</span>
                  <span className="badge b-energy">
                    <Zap size={12} className="inline mr-1" /> {activeFocusTask.energy} Required
                  </span>
                </div>
                <h2 className="focus-title">{activeFocusTask.title}</h2>
                {activeFocusTask.description && <p className="focus-desc">{activeFocusTask.description}</p>}
                
                <div className="focus-timer-display">
                  {Math.floor(focusTimer / 60).toString().padStart(2, '0')}:{Math.floor(focusTimer % 60).toString().padStart(2, '0')}
                </div>
                
                <div className="focus-timer-controls">
                  <button className="btn-primary focus-btn-play" onClick={() => setFocusTimerRunning(!focusTimerRunning)}>
                    {focusTimerRunning ? <><Pause size={14} className="mr-2 inline" /> Pause</> : <><Play size={14} className="mr-2 inline" /> Start Work</>}
                  </button>
                  <button className="btn-cancel" onClick={() => setFocusTimer(25 * 60)}>
                    <RotateCcw size={14} className="mr-2 inline" /> Reset
                  </button>
                </div>

                <div className="focus-sound-mixer">
                  <h3>Ambient Focus Mixer</h3>
                  <div className="mixer-row">
                    <label className="mixer-checkbox-label">
                      <input type="checkbox" checked={synthOn} onChange={(e) => setSynthOn(e.target.checked)} />
                      <span>Focus Beats (Synth)</span>
                    </label>
                    <input type="range" min="0" max="1" step="0.05" value={synthVolume} onChange={(e) => setSynthVolume(parseFloat(e.target.value))} />
                  </div>
                  <div className="mixer-row">
                    <label className="mixer-checkbox-label">
                      <input type="checkbox" checked={rainOn} onChange={(e) => setRainOn(e.target.checked)} />
                      <span>Ambient Rain (White Noise)</span>
                    </label>
                    <input type="range" min="0" max="1" step="0.05" value={rainVolume} onChange={(e) => setRainVolume(parseFloat(e.target.value))} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 2. Smart Day Planner Modal --- */}
        {smartPlannerOpen && (
          <div className="overlay" onClick={(e) => e.target === e.currentTarget && setSmartPlannerOpen(false)}>
            <div className="modal planner-modal">
              <div className="modal-title">
                <Brain size={18} className="mr-2 inline-block text-primary" /> Smart Day Planner
              </div>
              <p className="modal-description">Align today's workload with your current focus and energy levels to avoid burnout.</p>
              
              <div className="fg">
                <label className="fl">Your Available Energy Level</label>
                <div className="energy-selector-row">
                  {[
                    { level: 'Minimal', val: 30, desc: 'Minimal energy (e.g. emails, file sorting, low effort)' },
                    { level: 'Medium', val: 60, desc: 'Balanced energy (e.g. standard tasks, moderate effort)' },
                    { level: 'High', val: 100, desc: 'Peak focus energy (e.g. heavy coding, architecture design)' }
                  ].map(item => (
                    <button 
                      key={item.level} 
                      className={`energy-select-btn ${energyBudget === item.level ? 'active' : ''}`}
                      onClick={() => setEnergyBudget(item.level)}
                    >
                      <strong>{item.level}</strong>
                      <span>{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="planner-recommendations">
                {(() => {
                  const allowed = energyBudget === 'Minimal' 
                    ? ['Minimal'] 
                    : energyBudget === 'Medium' 
                      ? ['Minimal', 'Medium'] 
                      : ['Minimal', 'Medium', 'High'];
                  const recommended = tasks.filter(t => t.status !== 'Completed' && allowed.includes(t.energy || 'Medium'));
                  
                  const ENERGY_COSTS = { Minimal: 20, Medium: 40, High: 60 };
                  const ENERGY_LIMITS = { Minimal: 30, Medium: 60, High: 100 };
                  const currentBudgetLimit = ENERGY_LIMITS[energyBudget] || 60;
                  
                  const totalEnergyCost = recommended
                    .filter(t => committedTasks.includes(t.id))
                    .reduce((acc, t) => acc + (ENERGY_COSTS[t.energy || 'Medium'] || 40), 0);
                  
                  const overBudget = totalEnergyCost > currentBudgetLimit;
                  const budgetPercentage = Math.min(100, Math.round((totalEnergyCost / currentBudgetLimit) * 100));

                  const handleAutoSelect = () => {
                    let sum = 0;
                    const autoCommits = [];
                    const priorityWeight = { High: 3, Medium: 2, Low: 1 };
                    const sorted = [...recommended].sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0));
                    for (const t of sorted) {
                      const cost = ENERGY_COSTS[t.energy || 'Medium'] || 40;
                      if (sum + cost <= currentBudgetLimit) {
                        sum += cost;
                        autoCommits.push(t.id);
                      }
                    }
                    setCommittedTasks(prev => {
                      const nonRec = prev.filter(id => !recommended.some(r => r.id === id));
                      return [...nonRec, ...autoCommits];
                    });
                  };

                  if (recommended.length === 0) {
                    return (
                      <>
                        <div className="planner-recs-header">
                          <h4>AI Recommended Task Flow:</h4>
                        </div>
                        <div className="empty-planner-tasks">No matching tasks found. Great time to rest.</div>
                      </>
                    );
                  }
                  
                  return (
                    <>
                      <div className="planner-recs-header">
                        <h4>AI Recommended Task Flow:</h4>
                        <button type="button" className="btn-auto-select" onClick={handleAutoSelect}>
                          Auto-Select Path
                        </button>
                      </div>
                      
                      <div className="planner-energy-meter">
                        <div className="energy-meter-labels">
                          <span>Energy Budget Load</span>
                          <span className={overBudget ? 'text-danger font-bold' : ''}>
                            {totalEnergyCost} / {currentBudgetLimit}%
                          </span>
                        </div>
                        <div className="energy-meter-bar">
                          <div 
                            className={`energy-meter-fill ${overBudget ? 'fill-danger' : totalEnergyCost > currentBudgetLimit * 0.8 ? 'fill-warning' : 'fill-success'}`} 
                            style={{ width: `${budgetPercentage}%` }} 
                          />
                        </div>
                        {overBudget && (
                          <div className="energy-meter-warning">
                            ⚠️ Energy limit exceeded! Focus on fewer items to avoid fatigue.
                          </div>
                        )}
                      </div>

                      <div className="planner-tasks-list">
                        {recommended.map(t => {
                          const isChecked = committedTasks.includes(t.id);
                          return (
                            <div key={t.id} className={`planner-task-item ${isChecked ? 'selected' : ''}`}>
                              <input 
                                type="checkbox" 
                                checked={isChecked} 
                                onChange={() => {
                                  if (isChecked) {
                                    setCommittedTasks(prev => prev.filter(id => id !== t.id));
                                  } else {
                                    setCommittedTasks(prev => [...prev, t.id]);
                                  }
                                }} 
                              />
                              <div className="planner-task-info">
                                <span className="planner-task-title">{t.title}</span>
                                <span className="badge b-cat">{t.category}</span>
                                <span className="planner-task-energy">
                                  <Zap size={12} className="inline mr-1 text-warning" /> {t.energy || 'Medium'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="modal-btns">
                <button className="btn-cancel" onClick={() => setSmartPlannerOpen(false)}>Close</button>
                <button className="btn-primary" onClick={() => setSmartPlannerOpen(false)}>Commit to Today's Flow</button>
              </div>
            </div>
          </div>
        )}

        {/* --- 3. Anti-Procrastination Assistant Modal --- */}
        {antiProcrastinationTask !== null && (
          <div className="overlay" onClick={(e) => e.target === e.currentTarget && setAntiProcrastinationTask(null)}>
            <div className="modal procrastination-modal">
              <div className="modal-title">
                <AlertTriangle size={18} className="mr-2 inline-block text-danger" /> Anti-Procrastination Assistant
              </div>
              <p className="modal-description">
                You haven't touched <strong>"{antiProcrastinationTask.title}"</strong> in over a week. Let's overcome the starting friction without guilt!
              </p>
              
              <div className="procrastination-choices">
                <div className="procrastination-card">
                  <h4>Option A: Break it down into micro-tasks</h4>
                  <p>Divide this daunting task into smaller, highly actionable steps. We will add these as sub-tasks for you.</p>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const steps = [e.target.step1.value, e.target.step2.value, e.target.step3.value];
                    handleBreakDownTask(antiProcrastinationTask, steps);
                  }}>
                    <input name="step1" placeholder="Step 1: The very first thing to do (e.g. Open browser)" required className="fi fg" />
                    <input name="step2" placeholder="Step 2: The next micro-step" className="fi fg" />
                    <input name="step3" placeholder="Step 3: What comes next" className="fi fg" />
                    <button type="submit" className="btn-primary">Add Micro-Steps & Keep Working</button>
                  </form>
                </div>
                
                <div className="procrastination-divider">OR</div>

                <div className="procrastination-card graveyard-card-option">
                  <h4>Option B: Move to the 'Someday/Maybe' Graveyard</h4>
                  <p>If this task is not critical right now, let it rest. Move it to the Someday/Maybe graveyard to clear your mind and dashboard.</p>
                  <button className="btn-edit" style={{ width: '100%', padding: '12px' }} onClick={() => handleGraveyardTask(antiProcrastinationTask)}>
                    Move to Someday/Maybe
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ tasks, filter, setFilter, search, setSearch, sortBy, setSortBy, onUpdate, onDelete, onEdit, onStartFocus, onToggleSubtask, onOpenAntiProcrastination, committedTasks, onOpenPlanner }) {
  const overdueCount = tasks.filter(t => t.status !== 'Completed' && isOverdue(t.dueDate)).length;
  const FILTERS = ['All', 'High', 'Medium', 'Low', 'Personal', 'Work', 'Health', 'Study', 'Someday/Maybe'];
  const filtered = tasks.filter(t => {
    const mf = filter === 'All' || t.priority === filter || t.category === filter;
    const ms = !search || t.title.toLowerCase().includes(search.toLowerCase()) || (t.description||'').toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  const sortedTasks = sortTasks(filtered, sortBy);

  return (
    <>
      <header className="page-header header-with-planner">
        <div>
          <h1 className="page-title">get it <span className="accent">done.</span></h1>
          <p className="page-sub">
            {overdueCount > 0 ? (
              <span className="text-danger flex items-center gap-1">
                <AlertTriangle size={14} className="inline text-danger" /> {overdueCount} overdue · stay on track.
              </span>
            ) : (
              'your tasks at a glance.'
            )}
          </p>
        </div>
        <button className="btn-primary btn-smart-planner" onClick={onOpenPlanner}>
          <Brain size={14} className="mr-2 inline" /> Smart Day Planner
        </button>
      </header>

      <div className="controls-row">
        <input className="search-bar" placeholder=" search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="sort-wrapper">
          <SlidersHorizontal size={14} className="inline opacity-50" style={{ marginRight: '6px' }} />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger placeholder="Sort by" />
            <SelectContent>
              <SelectItem value="dueDate">Due Date</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
              <SelectItem value="title">Title</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}
      </div>

      <div className="kanban">
        {['Pending','In Progress','Completed'].map(s => (
          <KanbanCol 
            key={s} 
            status={s} 
            tasks={sortedTasks.filter(t => t.status === s)} 
            onUpdate={onUpdate} 
            onDelete={onDelete} 
            onEdit={onEdit} 
            onStartFocus={onStartFocus}
            onToggleSubtask={onToggleSubtask}
            onOpenAntiProcrastination={onOpenAntiProcrastination}
            committedTasks={committedTasks}
          />
        ))}
      </div>
    </>
  );
}

function KanbanCol({ status, tasks, onUpdate, onDelete, onEdit, onStartFocus, onToggleSubtask, onOpenAntiProcrastination, committedTasks }) {
  const [isOver, setIsOver] = useState(false);
  const cfg = SC[status];

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = () => {
    setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e) => {
    const taskIdStr = e.dataTransfer.getData('text/plain');
    if (!taskIdStr) return;
    const taskId = parseInt(taskIdStr);
    const task = tasks.find(t => t.id === taskId) || null;
    onUpdate(taskId, task, status);
    setIsOver(false);
  };

  return (
    <div 
      className={`column ${isOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="col-head">
        <div className="col-dot" style={{ background: cfg.dot }} />
        <span className="col-title">{cfg.label}</span>
        <span className="col-ct">{tasks.length}</span>
      </div>
      {tasks.length === 0
        ? (
          <div className="empty empty-dropzone">
            <div className="empty-i"><Sparkles size={20} className="text-muted opacity-50" /></div>
            <div className="empty-t">drop tasks here</div>
          </div>
        )
        : tasks.map(t => (
            <TaskCard 
              key={t.id} 
              task={t} 
              onUpdate={onUpdate} 
              onDelete={onDelete} 
              onEdit={onEdit} 
              onStartFocus={onStartFocus}
              onToggleSubtask={onToggleSubtask}
              onOpenAntiProcrastination={onOpenAntiProcrastination}
              isCommitted={committedTasks.includes(t.id)}
            />
          ))
      }
    </div>
  );
}

function TaskCard({ task, onUpdate, onDelete, onEdit, onStartFocus, onToggleSubtask, onOpenAntiProcrastination, isCommitted }) {
  const pc = PC[task.priority] || PC.Medium;
  const ov = isOverdue(task.dueDate) && task.status !== 'Completed';
  const stale = isStale(task);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task.id.toString());
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
  };

  return (
    <div 
      className={`task-card ${stale ? 'stale-task' : ''} ${isCommitted ? 'committed-task-glow' : ''}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {stale && (
        <div className="dust-overlay">
          <Clock size={12} className="inline text-muted mr-1 animate-pulse" /> stale backlog
        </div>
      )}
      <div className="task-meta">
        <span className={`badge ${pc.cls}`}>{task.priority}</span>
        {task.category && <span className="badge b-cat">{task.category}</span>}
        {task.energy && (
          <span className="badge b-energy">
            <Zap size={12} className="inline text-warning mr-0.5" /> {task.energy}
          </span>
        )}
        {isCommitted && (
          <span className="badge b-flow">
            <Brain size={12} className="inline text-danger mr-0.5" /> Today's Flow
          </span>
        )}
      </div>
      <div className="task-title">{task.title}</div>
      {task.description && <div className="task-desc">{task.description}</div>}
      
      {/* Subtasks checklist */}
      {task.subTasks && task.subTasks.length > 0 && (
        <div className="task-checklist">
          <div className="checklist-title">Checklist ({task.subTasks.filter(s => s.isCompleted).length}/{task.subTasks.length})</div>
          {task.subTasks.map((st, idx) => (
            <label key={idx} className="checklist-item" onClick={(e) => e.stopPropagation()}>
              <input 
                type="checkbox" 
                checked={st.isCompleted} 
                onChange={() => onToggleSubtask(task, idx)} 
              />
              <span className={st.isCompleted ? 'completed' : ''}>{st.title}</span>
            </label>
          ))}
        </div>
      )}

      {task.dueDate && (
        <div className={`task-due${ov ? ' ov' : ''}`}>
          {ov ? <AlertTriangle size={14} className="inline mr-1 text-danger" /> : <Clock size={14} className="inline mr-1 text-muted" />}
          {ov ? 'overdue · ' : ''}
          {fmt(task.dueDate)}
        </div>
      )}
      
      {stale && (
        <div className="stale-action-box">
          <span>Stale for 7+ days untouched</span>
          <button className="btn-edit btn-stale-break" onClick={() => onOpenAntiProcrastination(task)}>
            Break Down / Graveyard
          </button>
        </div>
      )}

      <div className="task-actions">
        {task.status !== 'Completed' && (
          <button className="btn-done" onClick={() => onUpdate(task.id, task, 'Completed')}>
            <Check size={14} className="inline mr-1" /> done
          </button>
        )}
        {task.status === 'Pending' && (
          <button className="btn-start" onClick={() => onUpdate(task.id, task, 'In Progress')}>
            <Play size={12} className="inline mr-1" /> start
          </button>
        )}
        {task.status === 'Completed' && (
          <button className="btn-start" onClick={() => onUpdate(task.id, task, 'Pending')}>
            <RotateCcw size={14} className="inline mr-1" /> reopen
          </button>
        )}
        {task.status !== 'Completed' && (
          <button className="btn-start btn-focus-trigger" onClick={() => onStartFocus(task)} title="Start Focus Pomodoro">
            <Clock size={14} className="inline mr-1" /> focus
          </button>
        )}
        <button className="btn-edit" onClick={() => onEdit(task)}>
          <Edit2 size={12} className="inline mr-1" /> edit
        </button>
        <button className="btn-del" onClick={() => onDelete(task.id)}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function TaskModal({ title, isEdit, form, setForm, onSave, onClose }) {
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{title}</div>
        <div className="fg"><label className="fl">Title *</label><input className="fi" placeholder="what's the move?" value={form.title} onChange={e => f('title', e.target.value)} autoFocus /></div>
        <div className="fg"><label className="fl">Details</label><textarea className="fta" placeholder="add some context..." value={form.description} onChange={e => f('description', e.target.value)} /></div>
        <div className="frow">
          <div className="fg"><label className="fl">Priority</label>
            <Select value={form.priority} onValueChange={v => f('priority', v)}>
              <SelectTrigger placeholder="Select Priority" />
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="fg"><label className="fl">Category</label>
            <Select value={form.category} onValueChange={v => f('category', v)}>
              <SelectTrigger placeholder="Select Category" />
              <SelectContent>
                {CATS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="frow">
          <div className="fg"><label className="fl">Energy Required</label>
            <Select value={form.energy || 'Medium'} onValueChange={v => f('energy', v)}>
              <SelectTrigger placeholder="Select Energy" />
              <SelectContent>
                <SelectItem value="Minimal">Minimal Brainpower</SelectItem>
                <SelectItem value="Medium">Medium Brainpower</SelectItem>
                <SelectItem value="High">High Brainpower</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="fg"><label className="fl">Deadline</label>
            <DatePicker value={form.dueDate} onChange={v => f('dueDate', v)} />
          </div>
        </div>
        
        {!isEdit && (
          <div className="fg visual-friction-fg">
            <label className="fl label-friction">
              <Brain size={14} className="inline mr-2 text-primary" /> Intentional Friction Step
            </label>
            <input 
              className="fi input-friction" 
              placeholder="What is the absolute first micro-step to start this?" 
              value={form.microStep || ''} 
              onChange={e => f('microStep', e.target.value)} 
              required
            />
            <span className="friction-hint">Answering this reduces the activation energy needed to begin.</span>
          </div>
        )}
        
        <div className="modal-btns">
          <button className="btn-cancel" onClick={onClose}>cancel</button>
          <button className="btn-primary" onClick={onSave}>SAVE TASK</button>
        </div>
      </div>
    </div>
  );
}

// ─── Calendar ────────────────────────────────────────────────────────────────
function Calendar({ tasks, sortBy, onUpdate, onDelete, onEdit, onScheduleTask, onToggleSubtask, onStartFocus, committedTasks }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year,  setYear]  = useState(today.getFullYear());
  const [sel,   setSel]   = useState(today.toISOString().split('T')[0]);
  const [dragOverDay, setDragOverDay] = useState(null);

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName   = new Date(year, month).toLocaleString('default', { month: 'long' });
  
  // A task is scheduled if it has a due date
  const scheduledTasks = tasks.filter(t => t.dueDate && t.dueDate.trim() !== '');
  const unscheduledTasks = tasks.filter(t => !t.dueDate || t.dueDate.trim() === '');

  const taskDates   = new Set(scheduledTasks.map(t => t.dueDate.split('T')[0]));
  const selTasks    = sortTasks(scheduledTasks.filter(t => t.dueDate.split('T')[0] === sel), sortBy);
  const todayStr    = today.toISOString().split('T')[0];

  const prev = () => month === 0 ? (setMonth(11), setYear(y => y - 1)) : setMonth(m => m - 1);
  const next = () => month === 11 ? (setMonth(0), setYear(y => y + 1)) : setMonth(m => m + 1);

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">schedule<span className="accent">.</span></h1>
        <p className="page-sub">drag and drop tasks from the inbox to schedule them instantly.</p>
      </header>

      <div className="cal-layout">
        {/* Sidebar: Unscheduled Tasks (Inbox) */}
        <div className="cal-sidebar">
          <div className="cal-sidebar-title">
            <Clock size={14} className="inline mr-2 text-muted" /> Inbox
          </div>
          <div className="cal-sidebar-list">
            {unscheduledTasks.length === 0 ? (
              <div className="empty-inbox">All caught up!</div>
            ) : (
              unscheduledTasks.map(t => {
                const pc = PC[t.priority] || PC.Medium;
                return (
                  <div 
                    key={t.id} 
                    className="cal-sidebar-item" 
                    draggable 
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', t.id.toString());
                    }}
                  >
                    <div className="cal-item-dot" style={{ background: pc.dot }} />
                    <div className="cal-sidebar-item-content">
                      <div className="cal-item-name">{t.title || t.Title}</div>
                      <span className={`badge ${pc.cls}`} style={{ display: 'inline-block', marginTop: '4px' }}>{t.priority}</span>
                      {t.category && <span className="badge b-cat" style={{ marginLeft: '4px' }}>{t.category}</span>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Unified Calendar Card: Month View (Left) & Selected Day Tasks (Right) */}
        <div className="shadcn-card cal-card">
          <div className="cal-card-left">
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
                const isDragOver = ds === dragOverDay;
                return (
                  <div 
                    key={d} 
                    className={`cal-day ${ds === todayStr ? 'today' : ''} ${taskDates.has(ds) ? 'has-tasks' : ''} ${ds === sel ? 'selected' : ''} ${isDragOver ? 'cal-day-dragover' : ''}`} 
                    onClick={() => setSel(ds)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverDay !== ds) setDragOverDay(ds);
                    }}
                    onDragLeave={() => setDragOverDay(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = parseInt(e.dataTransfer.getData('text/plain'));
                      if (id) onScheduleTask(id, ds);
                      setDragOverDay(null);
                    }}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="cal-card-right">
            <div className="cal-date-header">{fmt(sel)} · {selTasks.length} task{selTasks.length !== 1 ? 's' : ''}</div>
            {selTasks.length === 0 ? (
              <div className="empty">
                <div className="empty-i"><Sparkles size={20} className="text-muted opacity-50" /></div>
                <div className="empty-t">free day — enjoy it.</div>
              </div>
            ) : (
              selTasks.map(t => {
                const pc = PC[t.priority] || PC.Medium;
                const isCommitted = committedTasks && committedTasks.includes(t.id);
                return (
                  <div key={t.id} className={`cal-item ${isCommitted ? 'committed-task-glow' : ''}`}>
                    <div className="cal-item-dot" style={{ background: pc.dot }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="cal-item-name">{t.title || t.Title}</div>
                      {(t.description || t.Description) && <div className="cal-item-desc">{t.description || t.Description}</div>}
                      
                      {/* Subtasks checklist inside calendar */}
                      {t.subTasks && t.subTasks.length > 0 && (
                        <div className="task-checklist cal-task-checklist" style={{ marginTop: '8px' }}>
                          {t.subTasks.map((st, idx) => (
                            <label key={idx} className="checklist-item" onClick={(e) => e.stopPropagation()}>
                              <input 
                                type="checkbox" 
                                checked={st.isCompleted} 
                                onChange={() => onToggleSubtask(t, idx)} 
                              />
                              <span className={st.isCompleted ? 'completed' : ''}>{st.title}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className={`badge ${pc.cls}`}>{t.priority || t.Priority}</span>
                    {(t.energy || t.Energy) && (
                      <span className="badge b-energy">
                        <Zap size={12} className="inline text-warning mr-0.5" /> {t.energy || t.Energy}
                      </span>
                    )}
                    
                    <div className="task-actions" style={{ marginTop: 0, gap: '6px', borderTop: 'none', paddingTop: 0 }}>
                      {t.status !== 'Completed' && (
                        <button className="btn-done" onClick={() => onUpdate(t.id, t, 'Completed')}>
                          <Check size={14} />
                        </button>
                      )}
                      {t.status !== 'Completed' && (
                        <button className="btn-start btn-focus-trigger" style={{ padding: '5px 8px' }} onClick={() => onStartFocus(t)} title="Start Focus">
                          <Clock size={14} />
                        </button>
                      )}
                      <button className="btn-edit" onClick={() => onEdit(t)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn-del" onClick={() => onDelete(t.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}