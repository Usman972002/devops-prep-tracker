import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  ListChecks,
  Cpu,
  Sparkles,
  Terminal,
  Download,
  Upload,
  RotateCcw,
  Search,
  Play,
  Pause,
  Timer
} from 'lucide-react';
import { INITIAL_DAYS, INITIAL_SKILLS, UPGRADED_RESOURCES } from './data/prepData';
import DashboardTab from './components/DashboardTab';
import DailyTrackerTab from './components/DailyTrackerTab';
import TerminalTab from './components/TerminalTab';
import SkillMatrixTab from './components/SkillMatrixTab';
import ResourcesAndPromptsTab from './components/ResourcesAndPromptsTab';
import RevisionQuizModal from './components/RevisionQuizModal';
import CommandPalette from './components/CommandPalette';

const STORAGE_KEY = 'usman_devops_prep_v3';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [days, setDays] = useState(saved?.days || INITIAL_DAYS);
  const [skills, setSkills] = useState(saved?.skills || INITIAL_SKILLS);
  const [resources, setResources] = useState(saved?.resources || UPGRADED_RESOURCES);
  const [quizResults, setQuizResults] = useState(saved?.quizResults || {});

  // Active 25-Question Revision Quiz Modal (null or dayNum 1..7)
  const [activeQuizDay, setActiveQuizDay] = useState(null);

  // Command Palette & Search Preset
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dailySearchPreset, setDailySearchPreset] = useState('');

  // Focus Session Timer (50m deep work block)
  const [secondsLeft, setSecondsLeft] = useState(50 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        days,
        skills,
        resources,
        quizResults,
        updatedAt: new Date().toISOString()
      })
    );
  }, [days, skills, resources, quizResults]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleUpdateDay = (dayNum, patch) => {
    setDays((prev) => prev.map((d) => (d.day === dayNum ? { ...d, ...patch } : d)));
  };

  const handleToggleSkill = (id, field) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: !s[field] } : s)));
  };

  const handleToggleResource = (id) => {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleSaveQuizResult = (dayNum, result) => {
    setQuizResults((prev) => ({ ...prev, [dayNum]: result }));
  };

  const handleJumpTo = (tab, opts = {}) => {
    setActiveTab(tab);
    if (opts.search !== undefined) setDailySearchPreset(opts.search);
  };

  const handleExportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ days, skills, resources, quizResults }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devops-prep-v3-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.days) setDays(parsed.days);
        if (parsed.skills) setSkills(parsed.skills);
        if (parsed.resources) setResources(parsed.resources);
        if (parsed.quizResults) setQuizResults(parsed.quizResults);
        alert('Progress backup restored successfully!');
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm('Reset all progress and quiz scores back to 0%? Export a backup first if needed.'))
      return;
    setDays(INITIAL_DAYS);
    setSkills(INITIAL_SKILLS);
    setResources(UPGRADED_RESOURCES);
    setQuizResults({});
    localStorage.removeItem(STORAGE_KEY);
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'daily', label: '30-Day Plan & Quizzes', icon: ListChecks },
    { id: 'terminal', label: 'Interactive Terminal', icon: Terminal },
    { id: 'skills', label: 'Skill Matrix (18)', icon: Cpu },
    { id: 'resources', label: 'Resources & Prompt Studio', icon: Sparkles }
  ];

  const completedPct = Math.round((days.filter((d) => d.done).length / days.length) * 100);

  return (
    <div className="min-h-screen text-slate-100">
      {/* Glass Command Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Terminal className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  DevOps & AWS 30-Day Mastery Studio
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  v3.0 · {completedPct}%
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Jan 2, 2027 – Jan 31, 2027 (30 Days · 104h) · 25-Q Revision Quizzes + Multi-Tool Terminal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs bg-white/5 border border-white/10 hover:border-cyan-400/50 text-slate-300 transition"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Quick Jump</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/50 text-slate-400 border border-white/10">
                Ctrl K
              </kbd>
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
              <Timer className="w-3.5 h-3.5 text-amber-400" />
              <span className={timerRunning ? 'text-cyan-300 font-semibold' : 'text-slate-300'}>
                {formatTimer(secondsLeft)}
              </span>
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className="p-1 rounded-md hover:bg-white/10 text-slate-200"
                title={timerRunning ? 'Pause Focus Timer' : 'Start 50m Focus Session'}
              >
                {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(50 * 60);
                }}
                className="p-1 rounded-md hover:bg-white/10 text-slate-400"
                title="Reset timer to 50m"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <button
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 border border-white/10 hover:border-cyan-400/50 text-slate-200 transition"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" /> Backup
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 border border-white/10 hover:border-emerald-400/50 text-slate-200 transition"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" /> Restore
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportBackup}
              className="hidden"
            />
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 p-2 rounded-xl text-xs bg-white/5 border border-white/10 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 transition"
              title="Reset all progress"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Pill Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/35 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            days={days}
            skills={skills}
            resources={resources}
            quizResults={quizResults}
            onNavigate={setActiveTab}
            onOpenQuiz={setActiveQuizDay}
          />
        )}
        {activeTab === 'daily' && (
          <DailyTrackerTab
            days={days}
            quizResults={quizResults}
            onUpdateDay={handleUpdateDay}
            onOpenQuiz={setActiveQuizDay}
            initialSearch={dailySearchPreset}
          />
        )}
        {activeTab === 'terminal' && <TerminalTab />}
        {activeTab === 'skills' && (
          <SkillMatrixTab skills={skills} onToggleSkill={handleToggleSkill} />
        )}
        {activeTab === 'resources' && (
          <ResourcesAndPromptsTab
            resources={resources}
            onToggleResource={handleToggleResource}
          />
        )}
      </main>

      {/* 25-Question Randomized Revision Quiz Modal */}
      {activeQuizDay && (
        <RevisionQuizModal
          dayNum={activeQuizDay}
          onClose={() => setActiveQuizDay(null)}
          onSaveQuizResult={handleSaveQuizResult}
        />
      )}

      {/* Global Cmd/Ctrl+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        days={days}
        skills={skills}
        resources={resources}
        onJumpTo={handleJumpTo}
        onOpenQuiz={setActiveQuizDay}
      />
    </div>
  );
}
