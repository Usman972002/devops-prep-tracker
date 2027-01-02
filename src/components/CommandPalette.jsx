import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Terminal,
  PlayCircle,
  Calendar,
  Cpu,
  X,
  ArrowRight,
  ClipboardCheck
} from 'lucide-react';

export default function CommandPalette({
  open,
  onClose,
  days,
  skills,
  resources,
  onJumpTo,
  onOpenQuiz
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    if (!q || 'terminal'.includes(q) || 'shell'.includes(q) || 'kubectl'.includes(q)) {
      list.push({
        type: 'Tool',
        title: 'Open Multi-Tool Interactive Practice Terminal',
        sub: 'Linux, kubectl, docker, terraform, aws, helm, argocd, git, trivy, python3',
        icon: Terminal,
        action: () => onJumpTo('terminal')
      });
    }

    days.forEach((d) => {
      if (
        d.hasQuiz &&
        (!q || 'quiz'.includes(q) || d.skillArea.toLowerCase().includes(q) || `day ${d.day}`.includes(q))
      ) {
        list.push({
          type: '25-Q Quiz',
          title: `Day ${d.day} Revision Quiz: ${d.skillArea}`,
          sub: '25 randomized 3+ YoE interview questions + weak-concept diagnostics',
          icon: ClipboardCheck,
          action: () => onOpenQuiz(d.day)
        });
      }
    });

    days.forEach((d) => {
      if (
        !q ||
        d.skillArea.toLowerCase().includes(q) ||
        `day ${d.day}`.includes(q) ||
        d.date.includes(q)
      ) {
        list.push({
          type: `Day ${d.day}`,
          title: d.skillArea,
          sub: `${d.date} (${d.weekday}) · ${d.phase} · ${d.plannedHrs}h`,
          icon: Calendar,
          action: () => onJumpTo('daily', { search: d.skillArea })
        });
      }
    });

    resources.forEach((r) => {
      if (!q || r.title.toLowerCase().includes(q) || r.bestFor.toLowerCase().includes(q)) {
        list.push({
          type: r.category.includes('Video') ? 'Video' : 'Resource',
          title: r.title,
          sub: `${r.duration} · ${r.track}`,
          icon: PlayCircle,
          action: () => window.open(r.url, '_blank', 'noopener,noreferrer')
        });
      }
    });

    skills.forEach((s) => {
      if (!q || s.skill.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q)) {
        list.push({
          type: 'Skill',
          title: s.skill,
          sub: `${s.domain} · ${s.tag}`,
          icon: Cpu,
          action: () => onJumpTo('skills')
        });
      }
    });

    return list.slice(0, 14);
  }, [query, days, skills, resources, onJumpTo, onOpenQuiz]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0c111d] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="w-4 h-4 text-cyan-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Day, 25-Q Quiz, Practice Terminal, Video, Linux, AWS, Kubernetes..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-white/5">
          {results.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching days, quizzes, videos, or skills found.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-cyan-500/10 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-cyan-400/40">
                      <Icon className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-100 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400 truncate">{item.sub}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                      {item.type}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-white/[0.02] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Tip: Press ESC to close</span>
          <span>Ctrl+K / Cmd+K anywhere</span>
        </div>
      </div>
    </div>
  );
}
