import React, { useState } from 'react';
import { CheckSquare, Square, Sparkles, Check } from 'lucide-react';

export default function SkillMatrixTab({ skills, onToggleSkill }) {
  const [copiedId, setCopiedId] = useState(null);

  const copySkillPrompt = async (skillObj) => {
    const prompt = `Act as a Principal DevOps & AWS Architect and Master Teacher (India 18–22 LPA bar).
Build a comprehensive, interactive multi-page / printable PDF-style study guide on: "${skillObj.skill}".
My context: ${skillObj.note}.

Structure (short, punchy 2–3 sentence paragraphs — no dense walls of text!):
1. PART 1 — Explain Like I'm a 10-Year-Old Kid -> Production Engineer (everyday analogies + ASCII/Mermaid flow diagram).
2. PART 2 — Complete Command / Config / YAML / HCL Encyclopedia (exact command, realistic terminal execution output, line-by-line breakdown, and where we use it in real production).
3. PART 3 — 3 End-to-End Real-World Production Use Cases + Troubleshooting Playbook + 7 Senior Interview Q&As.`;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(skillObj.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert('Copy failed.');
    }
  };

  return (
    <div className="bento-card rounded-2xl overflow-x-auto">
      <div className="p-5 border-b border-white/10">
        <h3 className="text-base font-bold text-white">18-Skill Interview Readiness Matrix</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Tick Concept + Lab + Interview Q&A per skill to push your Dashboard readiness to 100%.
        </p>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.02] text-xs uppercase text-slate-400">
            <th className="py-3 px-4">Domain & Skill</th>
            <th className="py-3 px-3">Track</th>
            <th className="py-3 px-3 text-center">Concept</th>
            <th className="py-3 px-3 text-center">Lab</th>
            <th className="py-3 px-3 text-center">Interview Q&A</th>
            <th className="py-3 px-3">Readiness</th>
            <th className="py-3 px-4 text-right">Kid-to-Pro Prompt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {skills.map((s) => {
            const count = (s.concept ? 1 : 0) + (s.lab ? 1 : 0) + (s.qa ? 1 : 0);
            const pct = Math.round((count / 3) * 100);
            const isNew = s.tag.includes('New');

            return (
              <tr key={s.id} className="hover:bg-white/[0.03] transition">
                <td className="py-3.5 px-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                    {s.domain}
                  </div>
                  <div className="font-semibold text-white">{s.skill}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{s.note}</div>
                </td>
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-block text-[11px] font-mono px-2.5 py-0.5 rounded-full whitespace-nowrap border ${
                      isNew
                        ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                        : 'bg-white/5 text-slate-300 border-white/10'
                    }`}
                  >
                    {s.tag}
                  </span>
                </td>
                {['concept', 'lab', 'qa'].map((field) => (
                  <td key={field} className="py-3.5 px-3 text-center">
                    <button
                      onClick={() => onToggleSkill(s.id, field)}
                      className="text-slate-500 hover:text-cyan-400 transition"
                    >
                      {s[field] ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400 inline" />
                      ) : (
                        <Square className="w-5 h-5 inline" />
                      )}
                    </button>
                  </td>
                ))}
                <td className="py-3.5 px-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100
                            ? 'bg-emerald-400'
                            : pct > 0
                            ? 'bg-cyan-400'
                            : 'bg-slate-700'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-slate-300">{pct}%</span>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    onClick={() => copySkillPrompt(s)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-cyan-400 hover:text-slate-950 text-cyan-300 border border-white/10 transition whitespace-nowrap"
                  >
                    {copiedId === s.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" /> Prompt
                      </>
                    )}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
