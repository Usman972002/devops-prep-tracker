import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  Clock,
  Target,
  BookOpen,
  Flame,
  TrendingUp,
  Award,
  Terminal,
  ClipboardCheck,
  AlertTriangle,
  ArrowUpRight
} from 'lucide-react';

export default function DashboardTab({
  days,
  skills,
  resources,
  quizResults,
  onNavigate,
  onOpenQuiz
}) {
  const stats = useMemo(() => {
    const totalDays = days.length;
    const completedDays = days.filter((d) => d.done).length;
    const overallPct = totalDays ? Math.round((completedDays / totalDays) * 100) : 0;

    const week1 = days.filter((d) => d.phase === 'Phase 1: Strict Revision');
    const week1Done = week1.filter((d) => d.done).length;
    const week1Pct = week1.length ? Math.round((week1Done / week1.length) * 100) : 0;

    const weeks2to4 = days.filter((d) => d.phase !== 'Phase 1: Strict Revision');
    const weeks2to4Done = weeks2to4.filter((d) => d.done).length;
    const weeks2to4Pct = weeks2to4.length ? Math.round((weeks2to4Done / weeks2to4.length) * 100) : 0;

    const plannedHrs = days.reduce((acc, d) => acc + Number(d.plannedHrs || 0), 0);
    const actualHrs = days.reduce((acc, d) => acc + Number(d.actualHrs || 0), 0);
    const hrsPct = plannedHrs ? Math.round((actualHrs / plannedHrs) * 100) : 0;

    const totalSkillChecks = skills.length * 3;
    const doneSkillChecks = skills.reduce(
      (acc, s) => acc + (s.concept ? 1 : 0) + (s.lab ? 1 : 0) + (s.qa ? 1 : 0),
      0
    );
    const skillPct = totalSkillChecks ? Math.round((doneSkillChecks / totalSkillChecks) * 100) : 0;

    const resourcesDone = resources.filter((r) => r.completed).length;
    const resourcePct = resources.length ? Math.round((resourcesDone / resources.length) * 100) : 0;

    // Revision Quiz stats (Days 1-7)
    const quizDays = days.filter((d) => d.hasQuiz);
    const completedQuizzes = quizDays.filter((d) => quizResults[d.day]);
    const avgQuizPct = completedQuizzes.length
      ? Math.round(
          completedQuizzes.reduce((acc, d) => acc + (quizResults[d.day]?.pct || 0), 0) /
            completedQuizzes.length
        )
      : 0;

    const allWeakConcepts = [];
    quizDays.forEach((d) => {
      const res = quizResults[d.day];
      if (res?.weakConcepts?.length) {
        res.weakConcepts.forEach((wc) => {
          allWeakConcepts.push({
            day: d.day,
            module: d.skillArea,
            ...wc
          });
        });
      }
    });

    const quizChartData = quizDays.map((d) => ({
      name: `Day ${d.day}`,
      scorePct: quizResults[d.day]?.pct || 0
    }));

    const nextDay = days.find((d) => !d.done) || days[days.length - 1];

    const phases = [
      'Phase 1: Strict Revision',
      'Phase 2: High-ROI Upgrades',
      'Phase 3: DevSecOps & AI DevOps',
      'Phase 4: Interview Mastery'
    ];
    const phaseData = phases.map((phase) => {
      const items = days.filter((d) => d.phase === phase);
      const done = items.filter((d) => d.done).length;
      const planned = items.reduce((s, d) => s + Number(d.plannedHrs || 0), 0);
      const actual = items.reduce((s, d) => s + Number(d.actualHrs || 0), 0);
      return {
        name: phase.replace(/Phase \d: /, ''),
        fullPhase: phase,
        done,
        total: items.length,
        completionPct: items.length ? Math.round((done / items.length) * 100) : 0,
        plannedHrs: planned,
        actualHrs: actual
      };
    });

    const domainMap = {};
    skills.forEach((s) => {
      if (!domainMap[s.domain]) domainMap[s.domain] = { checked: 0, total: 0 };
      domainMap[s.domain].checked += (s.concept ? 1 : 0) + (s.lab ? 1 : 0) + (s.qa ? 1 : 0);
      domainMap[s.domain].total += 3;
    });
    const domainData = Object.entries(domainMap).map(([domain, val]) => ({
      domain,
      readinessPct: Math.round((val.checked / val.total) * 100)
    }));

    return {
      completedDays,
      totalDays,
      overallPct,
      week1Done,
      week1Total: week1.length,
      week1Pct,
      weeks2to4Done,
      weeks2to4Total: weeks2to4.length,
      weeks2to4Pct,
      plannedHrs,
      actualHrs,
      hrsPct,
      skillPct,
      doneSkillChecks,
      totalSkillChecks,
      resourcesDone,
      resourcesTotal: resources.length,
      resourcePct,
      quizTotal: quizDays.length,
      quizCompletedCount: completedQuizzes.length,
      avgQuizPct,
      allWeakConcepts,
      quizChartData,
      nextDay,
      phaseData,
      domainData
    };
  }, [days, skills, resources, quizResults]);

  const kpis = [
    {
      label: 'Overall 30-Day Sprint',
      value: `${stats.overallPct}%`,
      sub: `${stats.completedDays} / ${stats.totalDays} days (Jan 2 – Jan 31)`,
      icon: Target,
      accent: 'text-cyan-400',
      bar: stats.overallPct,
      barColor: 'from-cyan-400 to-blue-500'
    },
    {
      label: 'Week 1 Strict Revision',
      value: `${stats.week1Pct}%`,
      sub: `${stats.week1Done} / ${stats.week1Total} days (Jan 2 – Jan 8)`,
      icon: Flame,
      accent: 'text-amber-400',
      bar: stats.week1Pct,
      barColor: 'from-amber-400 to-orange-500'
    },
    {
      label: 'Revision Quizzes (25 Qs)',
      value: `${stats.quizCompletedCount} / ${stats.quizTotal}`,
      sub: stats.quizCompletedCount
        ? `Avg Score: ${stats.avgQuizPct}% across taken quizzes`
        : 'Take Day 1–7 quizzes to track weak spots',
      icon: ClipboardCheck,
      accent: 'text-lime-400',
      bar: Math.round((stats.quizCompletedCount / stats.quizTotal) * 100),
      barColor: 'from-lime-400 to-emerald-500'
    },
    {
      label: 'Weak Concepts Flagged',
      value: `${stats.allWeakConcepts.length}`,
      sub: stats.allWeakConcepts.length
        ? 'Re-study flagged topics below'
        : 'Zero weak concepts flagged so far',
      icon: AlertTriangle,
      accent: stats.allWeakConcepts.length ? 'text-rose-400' : 'text-emerald-400',
      bar: stats.allWeakConcepts.length ? Math.min(stats.allWeakConcepts.length * 15, 100) : 0,
      barColor: 'from-rose-400 to-amber-500'
    },
    {
      label: 'Weeks 2–4 Upgrades & Mocks',
      value: `${stats.weeks2to4Pct}%`,
      sub: `${stats.weeks2to4Done} / ${stats.weeks2to4Total} days`,
      icon: TrendingUp,
      accent: 'text-emerald-400',
      bar: stats.weeks2to4Pct,
      barColor: 'from-emerald-400 to-teal-500'
    },
    {
      label: 'Deep Work Hours',
      value: `${stats.actualHrs} / ${stats.plannedHrs}h`,
      sub: `${stats.hrsPct}% of 104h sprint budget`,
      icon: Clock,
      accent: 'text-violet-400',
      bar: Math.min(stats.hrsPct, 100),
      barColor: 'from-violet-400 to-purple-500'
    },
    {
      label: 'Skill Matrix Readiness',
      value: `${stats.skillPct}%`,
      sub: `${stats.doneSkillChecks} / ${stats.totalSkillChecks} checkpoints`,
      icon: Award,
      accent: 'text-sky-400',
      bar: stats.skillPct,
      barColor: 'from-sky-400 to-cyan-500'
    },
    {
      label: 'Videos & Labs Completed',
      value: `${stats.resourcesDone} / ${stats.resourcesTotal}`,
      sub: `${stats.resourcePct}% curated resources done`,
      icon: BookOpen,
      accent: 'text-pink-400',
      bar: stats.resourcePct,
      barColor: 'from-pink-400 to-rose-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Active Mission Banner */}
      <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-r from-cyan-950/40 via-slate-900/70 to-violet-950/40 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-glow">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Today&apos;s Focus · Day {stats.nextDay.day} ({stats.nextDay.date}, {stats.nextDay.weekday}) · {stats.nextDay.plannedHrs}h
          </div>
          <h2 className="text-xl font-bold text-white">{stats.nextDay.skillArea}</h2>
          <p className="text-xs text-slate-300 max-w-2xl">{stats.nextDay.tasks}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('daily')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition"
          >
            Open Day {stats.nextDay.day} Plan <ArrowUpRight className="w-4 h-4" />
          </button>
          {stats.nextDay.hasQuiz && (
            <button
              onClick={() => onOpenQuiz(stats.nextDay.day)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
            >
              <ClipboardCheck className="w-4 h-4" /> Take 25-Q Revision Quiz
            </button>
          )}
          <button
            onClick={() => onNavigate('terminal')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition"
          >
            <Terminal className="w-4 h-4 text-lime-400" /> Practice Terminal
          </button>
        </div>
      </div>

      {/* Weak Concepts Alert Panel (Auto-populated from Quiz Results!) */}
      {stats.allWeakConcepts.length > 0 && (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-950/20 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              System Weak-Concept Radar ({stats.allWeakConcepts.length} Topics to Re-Study)
            </h3>
            <span className="text-[11px] font-mono text-rose-300">
              Retake quiz to clear resolved topics
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {stats.allWeakConcepts.map((wc, idx) => (
              <div
                key={`${wc.day}-${wc.concept}-${idx}`}
                className="p-3 rounded-xl bg-black/40 border border-rose-500/25 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-cyan-300">Day {wc.day}</span>
                    <span className="text-rose-300">{wc.pct}% ({wc.wrong} missed)</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{wc.concept}</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Go through {wc.concept} theory & examples again, then retake Day {wc.day} quiz.
                  </p>
                </div>
                <button
                  onClick={() => onOpenQuiz(wc.day)}
                  className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 text-left"
                >
                  Retake Day {wc.day} Quiz →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8-Card Bento KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bento-card rounded-2xl p-4 transition duration-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </span>
                <div className="p-1.5 rounded-lg bg-white/5">
                  <Icon className={`w-4 h-4 ${kpi.accent}`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-white tracking-tight">{kpi.value}</div>
              <div className="text-xs text-slate-400 mt-1">{kpi.sub}</div>
              <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${kpi.barColor} transition-all duration-500`}
                  style={{ width: `${kpi.bar}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bento-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Planned vs. Actual Hours</h3>
          <p className="text-xs text-slate-400 mb-4">104h total · 3h Mon–Sat · 5h Sun & Holidays</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.phaseData} margin={{ top: 5, right: 5, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0c111d',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="plannedHrs" name="Planned" fill="#334155" radius={[5, 5, 0, 0]} />
                <Bar dataKey="actualHrs" name="Actual" fill="#22d3ee" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Week 1 Revision Quiz Scores (%)</h3>
          <p className="text-xs text-slate-400 mb-4">Target: 85%+ across all 7 Revision Days</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.quizChartData} margin={{ top: 5, right: 5, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Quiz Score']}
                  contentStyle={{
                    backgroundColor: '#0c111d',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="scorePct" name="Quiz %" fill="#a3e635" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Skill Readiness % by Domain</h3>
          <p className="text-xs text-slate-400 mb-4">Concept + Lab + Interview Q&A</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.domainData}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis
                  dataKey="domain"
                  type="category"
                  width={98}
                  tick={{ fill: '#cbd5e1', fontSize: 10 }}
                />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Readiness']}
                  contentStyle={{
                    backgroundColor: '#0c111d',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="readinessPct" name="Readiness %" fill="#34d399" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Phase Table + Role Fit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bento-card rounded-2xl p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-3">Phase-Wise 30-Day Breakdown</h3>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
                <th className="py-2 pr-4">Phase</th>
                <th className="py-2 px-3">Days</th>
                <th className="py-2 px-3">Hours</th>
                <th className="py-2 pl-3">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {stats.phaseData.map((p) => (
                <tr key={p.fullPhase}>
                  <td className="py-3 pr-4 font-medium text-slate-200">{p.fullPhase}</td>
                  <td className="py-3 px-3 text-slate-300 font-mono text-xs">
                    {p.done} / {p.total}
                  </td>
                  <td className="py-3 px-3 text-slate-300 font-mono text-xs">
                    {p.actualHrs} / {p.plannedHrs}h
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
                          style={{ width: `${p.completionPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-cyan-300">{p.completionPct}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bento-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Target Roles & CTC Anchor</h3>
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 border border-emerald-400/20">
            <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-mono">
              Target Band (India · 3+ YoE)
            </div>
            <div className="text-xl font-bold text-white mt-0.5">₹18 – 22 LPA Fixed</div>
            <div className="text-[11px] text-slate-400">Current: ₹12 LPA · Product & GCC Tier</div>
          </div>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-semibold text-cyan-300">1. DevOps Engineer (Primary)</div>
              <p className="text-slate-400 mt-0.5">EKS + Terraform + Jenkins + Helm + ArgoCD + DevSecOps</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-semibold text-emerald-300">2. AWS Cloud Engineer (Primary)</div>
              <p className="text-slate-400 mt-0.5">VPC + IAM/IRSA + ALB Ingress + RDS + FinOps</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-semibold text-amber-300">3. SRE (Secondary Edge)</div>
              <p className="text-slate-400 mt-0.5">25% SQL optimization + 800 APIs + Prometheus/Loki</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
