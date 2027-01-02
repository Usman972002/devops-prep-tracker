import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Square,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Calendar,
  Filter,
  ChevronDown,
  ChevronUp,
  Youtube,
  FlaskConical,
  ClipboardCheck,
  AlertTriangle
} from 'lucide-react';

const STATUS_OPTIONS = ['Not Started', 'In Progress', 'Partial', 'Done'];

const STATUS_STYLES = {
  'Not Started': 'bg-slate-900 text-slate-300 border-white/10',
  'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  Partial: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  Done: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
};

export default function DailyTrackerTab({
  days,
  quizResults,
  onUpdateDay,
  onOpenQuiz,
  initialSearch = ''
}) {
  const [phaseFilter, setPhaseFilter] = useState('All');
  const [search, setSearch] = useState(initialSearch);
  const [copiedDay, setCopiedDay] = useState(null);
  const [expandedPromptDay, setExpandedPromptDay] = useState(null);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const phases = [
    'All',
    'Phase 1: Strict Revision',
    'Phase 2: High-ROI Upgrades',
    'Phase 3: DevSecOps & AI DevOps',
    'Phase 4: Interview Mastery'
  ];

  const filtered = days.filter((d) => {
    const matchPhase = phaseFilter === 'All' || d.phase === phaseFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      d.skillArea.toLowerCase().includes(q) ||
      d.tasks.toLowerCase().includes(q) ||
      d.date.includes(q) ||
      `day ${d.day}`.includes(q);
    return matchPhase && matchSearch;
  });

  const handleCopyPrompt = async (dayNum, promptText) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedDay(dayNum);
      setTimeout(() => setCopiedDay(null), 2200);
    } catch {
      alert('Copy failed — please preview the prompt and copy manually.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="bento-card rounded-2xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="w-4 h-4 text-slate-400 mr-1" />
          {phases.map((p) => (
            <button
              key={p}
              onClick={() => setPhaseFilter(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                phaseFilter === p
                  ? 'bg-cyan-400 text-slate-950 font-semibold'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {p === 'All' ? 'All 30 Days (Jan 2–31)' : p.replace(/Phase \d: /, '')}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Day, Linux, AWS, K8s, Terraform..."
          className="px-3.5 py-1.5 text-xs bg-black/40 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 lg:w-72"
        />
      </div>

      {/* 30 Day Cards */}
      <div className="space-y-3.5">
        {filtered.map((item) => {
          const isHolidayOrSun = item.dayType !== 'Weekday';
          const isExpanded = expandedPromptDay === item.day;
          const qRes = quizResults[item.day];

          return (
            <div
              key={item.day}
              className={`rounded-2xl border p-4 sm:p-5 transition ${
                item.done
                  ? 'border-emerald-500/35 bg-emerald-950/15 backdrop-blur-md'
                  : 'bento-card'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start gap-4 justify-between">
                {/* Left: Checkbox + Curriculum + Videos + 20-Page Master Prompt + Revision Quiz */}
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() =>
                      onUpdateDay(item.day, {
                        done: !item.done,
                        status: !item.done ? 'Done' : 'In Progress',
                        actualHrs:
                          !item.done && Number(item.actualHrs) === 0
                            ? item.plannedHrs
                            : item.actualHrs
                      })
                    }
                    className="mt-0.5 text-slate-400 hover:text-cyan-400 transition shrink-0"
                    title="Mark day complete"
                  >
                    {item.done ? (
                      <CheckSquare className="w-6 h-6 text-emerald-400" />
                    ) : (
                      <Square className="w-6 h-6" />
                    )}
                  </button>

                  <div className="space-y-3 flex-1">
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                        Day {item.day}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono">
                        <Calendar className="w-3.5 h-3.5" />
                        {item.date} ({item.weekday})
                      </span>
                      {isHolidayOrSun && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          {item.dayType} · {item.plannedHrs}h Boost
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          item.hasQuiz
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                        }`}
                      >
                        {item.hasQuiz ? 'Strict Revision + 25-Q Quiz' : item.phase.replace(/Phase \d: /, '')}
                      </span>
                    </div>

                    <h4
                      className={`text-base sm:text-lg font-bold ${
                        item.done ? 'line-through text-slate-500' : 'text-white'
                      }`}
                    >
                      {item.skillArea}
                    </h4>

                    <p className="text-sm text-slate-300 leading-relaxed">{item.tasks}</p>

                    {/* Precise Curated YouTube Videos (1-3 per module) */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                        Precise Complete-Module Video Resources & Hands-On Lab:
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.videos.map((v, vIdx) => (
                          <a
                            key={vIdx}
                            href={v.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-100 border border-rose-500/30 transition"
                          >
                            <Youtube className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>{v.title}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-rose-300">
                              {v.tag}
                            </span>
                          </a>
                        ))}

                        <a
                          href={item.practiceLab.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 border border-emerald-500/25 transition"
                        >
                          <FlaskConical className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{item.practiceLab.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                      </div>
                    </div>

                    {/* Action Bar: 20-Page Master AI Prompt + End-of-Day 25-Question Quiz (Revision Days Only) */}
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleCopyPrompt(item.day, item.claudePrompt)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 transition shadow-sm"
                      >
                        {copiedDay === item.day ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied 20-Page Master Prompt!
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Copy 20-Page &quot;Kid-to-Pro&quot; Study Prompt
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setExpandedPromptDay(isExpanded ? null : item.day)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white bg-white/5 border border-white/10 transition"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" /> Hide Prompt
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" /> Preview Full Prompt
                          </>
                        )}
                      </button>

                      {/* Revision Quiz Button — STRICTLY on Revision Days (Days 1-7) */}
                      {item.hasQuiz && (
                        <button
                          onClick={() => onOpenQuiz(item.day)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 text-slate-950 transition shadow-sm"
                        >
                          <ClipboardCheck className="w-4 h-4" />
                          {qRes
                            ? `Retake 25-Q Quiz (Last: ${qRes.pct}%)`
                            : 'End-of-Day 25-Question Quiz'}
                        </button>
                      )}
                    </div>

                    {/* Inline Quiz Weak-Concept Summary Chip if Completed */}
                    {item.hasQuiz && qRes && (
                      <div
                        className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                          qRes.weakConcepts?.length
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {qRes.weakConcepts?.length ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                          ) : (
                            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          <span>
                            <strong>Quiz Result: {qRes.score}/{qRes.total} ({qRes.pct}%)</strong>
                            {qRes.weakConcepts?.length
                              ? ` — Weak concepts to re-study: ${qRes.weakConcepts
                                  .map((w) => w.concept)
                                  .join(', ')}`
                              : ' — Zero weak concepts! Ready for the next module.'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Expandable Full Prompt Preview */}
                    {isExpanded && (
                      <div className="mt-2 p-4 rounded-xl bg-black/70 border border-cyan-500/30 text-xs font-mono text-slate-300 whitespace-pre-wrap relative max-h-96 overflow-y-auto">
                        <button
                          onClick={() => handleCopyPrompt(item.day, item.claudePrompt)}
                          className="sticky top-0 float-right p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-300"
                          title="Copy prompt"
                        >
                          {copiedDay === item.day ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {item.claudePrompt}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Daily Progress Logging Controls */}
                <div className="lg:w-72 shrink-0 space-y-2.5 bg-black/40 border border-white/10 rounded-xl p-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">
                        Status
                      </label>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          onUpdateDay(item.day, {
                            status: e.target.value,
                            done: e.target.value === 'Done'
                          })
                        }
                        className={`w-full text-xs px-2 py-1.5 rounded-lg border focus:outline-none ${
                          STATUS_STYLES[item.status] || STATUS_STYLES['Not Started']
                        }`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-slate-950 text-slate-100">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">
                        Hrs ({item.plannedHrs}h)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="12"
                        step="0.5"
                        value={item.actualHrs}
                        onChange={(e) =>
                          onUpdateDay(item.day, { actualHrs: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full text-xs font-mono px-2 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-slate-100 focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase text-slate-400 mb-1">
                        Conf (1–5)
                      </label>
                      <select
                        value={item.confidence}
                        onChange={(e) =>
                          onUpdateDay(item.day, { confidence: Number(e.target.value) })
                        }
                        className="w-full text-xs font-mono px-2 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-slate-100 focus:outline-none focus:border-cyan-400"
                      >
                        <option value={0}>—</option>
                        <option value={1}>1 / 5</option>
                        <option value={2}>2 / 5</option>
                        <option value={3}>3 / 5</option>
                        <option value={4}>4 / 5</option>
                        <option value={5}>5 / 5</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase text-slate-400 mb-1">
                      What I Learned Today
                    </label>
                    <textarea
                      rows={3}
                      value={item.learned}
                      onChange={(e) => onUpdateDay(item.day, { learned: e.target.value })}
                      placeholder="Log key concepts, commands executed, or weak areas from today's quiz..."
                      className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
