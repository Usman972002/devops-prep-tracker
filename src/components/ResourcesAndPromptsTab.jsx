import React, { useState } from 'react';
import {
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  CheckSquare,
  Square,
  PlayCircle,
  Github,
  Wand2,
  Youtube,
  FlaskConical
} from 'lucide-react';
import { MASTER_AI_PROMPTS } from '../data/prepData';

export default function ResourcesAndPromptsTab({ resources, onToggleResource }) {
  const [customTopic, setCustomTopic] = useState('Linux Process Management, Inodes & Production Networking');
  const [trackFilter, setTrackFilter] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, text) => {
    const filled = text.replace(/\[INSERT TOPIC\]/g, customTopic || '[YOUR TOPIC]');
    try {
      await navigator.clipboard.writeText(filled);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      alert('Copy failed.');
    }
  };

  const categories = [
    { name: 'Precise Complete-Module YouTube Videos', icon: Youtube, accent: 'text-rose-400' },
    { name: 'Interactive Hands-On Practice Labs', icon: FlaskConical, accent: 'text-emerald-400' },
    { name: 'Visual & Animation Sites', icon: PlayCircle, accent: 'text-cyan-400' },
    { name: 'Free GitHub Repos', icon: Github, accent: 'text-violet-400' },
    { name: 'LinkedIn Learning (Subscribed)', icon: Sparkles, accent: 'text-amber-400' }
  ];

  return (
    <div className="space-y-8">
      {/* 20-Page Master AI Prompt Studio */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-900/90 via-slate-950/90 to-cyan-950/35 p-5 space-y-4 shadow-glow">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
            <Wand2 className="w-4 h-4" />
            20-Page &quot;Explain Like I&apos;m a Kid → Production Pro&quot; Prompt Studio
          </div>
          <h3 className="text-lg font-bold text-white">
            Generate Exhaustive Interactive Handbooks, PDFs & Slide Decks on Any Module
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Type any DevOps/AWS topic below, copy the Master Prompt, and paste into Claude Artifacts or Gemini Canvas for a full 3-hour study handbook (Theory in small paragraphs → Commands & Executions → Real-World Use Cases).
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Target Module / Weak Concept to Auto-Inject:
          </label>
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="e.g., AWS VPC Subnets & NAT Gateways, Kubernetes Ingress, Terraform Remote State..."
            className="w-full px-3.5 py-2.5 text-sm bg-black/50 border border-white/15 rounded-xl text-cyan-200 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MASTER_AI_PROMPTS.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="text-sm font-semibold text-white">{p.title}</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
                    {p.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mb-3">{p.description}</p>
                <pre className="text-[11px] font-mono text-slate-300 bg-slate-950/90 border border-white/10 rounded-xl p-3 max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {p.template.replace(/\[INSERT TOPIC\]/g, customTopic || '[YOUR TOPIC]')}
                </pre>
              </div>
              <button
                onClick={() => handleCopy(p.id, p.template)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition"
              >
                {copiedId === p.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied with Topic Injected!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Prompt for Claude / Gemini
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bento-card rounded-2xl p-3.5">
        <div className="text-xs text-slate-300 font-medium">
          Filter All {resources.length} Verified Videos, Practice Labs, Animations & GitHub Repos:
        </div>
        <div className="flex items-center gap-2">
          {['All', 'Revision', 'New Upgrade'].map((t) => (
            <button
              key={t}
              onClick={() => setTrackFilter(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                trackFilter === t
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {t === 'All' ? `All (${resources.length})` : t}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Categories */}
      {categories.map(({ name, icon: Icon, accent }) => {
        const items = resources.filter(
          (r) => r.category === name && (trackFilter === 'All' || r.track === trackFilter)
        );
        if (items.length === 0) return null;

        return (
          <div key={name} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className={`w-5 h-5 ${accent}`} />
              <h3 className="text-base font-bold text-white">{name}</h3>
              <span className="text-xs font-mono text-slate-500">({items.length})</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                    r.completed
                      ? 'border-emerald-500/35 bg-emerald-950/15'
                      : 'bento-card'
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-2.5 mb-2">
                      <button
                        onClick={() => onToggleResource(r.id)}
                        className="text-slate-500 hover:text-cyan-400 mt-0.5 shrink-0"
                      >
                        {r.completed ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1">
                        <h4
                          className={`text-sm font-semibold leading-snug ${
                            r.completed ? 'line-through text-slate-500' : 'text-white'
                          }`}
                        >
                          {r.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-cyan-300">
                            {r.duration}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              r.track === 'Revision'
                                ? 'bg-sky-500/15 text-sky-300'
                                : 'bg-violet-500/15 text-violet-300'
                            }`}
                          >
                            {r.track}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                            {r.cost}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3.5">{r.bestFor}</p>
                  </div>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 transition"
                  >
                    Open Resource <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
