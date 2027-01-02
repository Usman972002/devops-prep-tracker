import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shuffle,
  Sparkles,
  Check,
  ChevronLeft,
  ChevronRight,
  Award,
  RotateCcw
} from 'lucide-react';
import { REVISION_QUIZ_BANKS } from '../data/quizBanks';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateRandomized25(dayNum) {
  const bank = REVISION_QUIZ_BANKS[dayNum];
  if (!bank) return [];
  const picked = shuffleArray(bank.questions).slice(0, 25);
  return picked.map((q) => {
    const indexedOpts = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answer
    }));
    const shuffledOpts = shuffleArray(indexedOpts);
    return {
      ...q,
      shuffledOptions: shuffledOpts,
      correctIdx: shuffledOpts.findIndex((o) => o.isCorrect)
    };
  });
}

export default function RevisionQuizModal({ dayNum, onClose, onSaveQuizResult }) {
  const bank = REVISION_QUIZ_BANKS[dayNum];
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selections, setSelections] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedRemediation, setCopiedRemediation] = useState(false);

  useEffect(() => {
    if (dayNum && bank) {
      setQuestions(generateRandomized25(dayNum));
      setCurrentIdx(0);
      setSelections({});
      setSubmitted(false);
      setCopiedRemediation(false);
    }
  }, [dayNum, bank]);

  const diagnostic = useMemo(() => {
    if (!submitted || questions.length === 0) return null;
    let correctCount = 0;
    const conceptStats = {};
    const wrongList = [];

    questions.forEach((q, idx) => {
      const chosen = selections[idx];
      const isRight = chosen === q.correctIdx;
      if (!conceptStats[q.concept]) {
        conceptStats[q.concept] = { concept: q.concept, total: 0, correct: 0, wrong: 0 };
      }
      conceptStats[q.concept].total += 1;
      if (isRight) {
        correctCount += 1;
        conceptStats[q.concept].correct += 1;
      } else {
        conceptStats[q.concept].wrong += 1;
        wrongList.push({
          number: idx + 1,
          question: q.q,
          concept: q.concept,
          chosenText:
            chosen !== undefined ? q.shuffledOptions[chosen]?.text : 'Not Answered',
          correctText: q.shuffledOptions[q.correctIdx]?.text,
          explanation: q.explanation
        });
      }
    });

    const conceptBreakdown = Object.values(conceptStats)
      .map((c) => ({
        ...c,
        pct: Math.round((c.correct / c.total) * 100)
      }))
      .sort((a, b) => a.pct - b.pct);

    const weakConcepts = conceptBreakdown.filter((c) => c.wrong > 0);
    const pct = Math.round((correctCount / questions.length) * 100);

    return {
      correctCount,
      total: questions.length,
      pct,
      conceptBreakdown,
      weakConcepts,
      wrongList
    };
  }, [submitted, questions, selections]);

  if (!dayNum || !bank) return null;

  const answeredCount = Object.keys(selections).length;
  const activeQ = questions[currentIdx];

  const handleSubmitQuiz = () => {
    if (answeredCount < questions.length) {
      const proceed = window.confirm(
        `You have answered ${answeredCount} of ${questions.length} questions. Unanswered questions will be marked wrong. Submit now?`
      );
      if (!proceed) return;
    }

    // Compute result immediately to persist into parent App/Dashboard
    let correctCount = 0;
    const conceptMap = {};
    questions.forEach((q, idx) => {
      const isRight = selections[idx] === q.correctIdx;
      if (!conceptMap[q.concept]) conceptMap[q.concept] = { total: 0, wrong: 0 };
      conceptMap[q.concept].total += 1;
      if (isRight) correctCount += 1;
      else conceptMap[q.concept].wrong += 1;
    });
    const pct = Math.round((correctCount / questions.length) * 100);
    const weakConcepts = Object.entries(conceptMap)
      .filter(([, v]) => v.wrong > 0)
      .map(([concept, v]) => ({
        concept,
        wrong: v.wrong,
        total: v.total,
        pct: Math.round(((v.total - v.wrong) / v.total) * 100)
      }))
      .sort((a, b) => a.pct - b.pct);

    onSaveQuizResult(dayNum, {
      score: correctCount,
      total: questions.length,
      pct,
      weakConcepts,
      completedAt: new Date().toISOString()
    });
    setSubmitted(true);
  };

  const handleRetake = () => {
    setQuestions(generateRandomized25(dayNum));
    setCurrentIdx(0);
    setSelections({});
    setSubmitted(false);
    setCopiedRemediation(false);
  };

  const handleCopyWeakPrompt = async () => {
    if (!diagnostic) return;
    const weakListText = diagnostic.weakConcepts
      .map((c) => `- ${c.concept} (${c.correct}/${c.total} correct — ${c.pct}%)`)
      .join('\n');
    const missedQuestionsText = diagnostic.wrongList
      .slice(0, 8)
      .map((w) => `• [${w.concept}] ${w.question}`)
      .join('\n');

    const prompt = `Act as a Principal DevOps & AWS Mentor. I just completed my 25-question Revision Quiz for "${bank.module}" and scored ${diagnostic.correctCount}/${diagnostic.total} (${diagnostic.pct}%).

The system flagged these WEAK CONCEPTS that I need to re-study thoroughly:
${weakListText}

Sample questions I missed:
${missedQuestionsText}

Please generate a focused, crystal-clear remediation study guide:
1. For EACH weak concept above, explain it **like I am a 10-year-old kid** first (everyday analogy + short 2–3 sentence paragraphs), then show how it works in real production at 3+ YoE scale.
2. Give exact terminal commands + realistic sample execution outputs + real-world use cases for each weak concept.
3. Highlight the exact interview trap I fell for and give me 3 fresh check-questions per weak concept to prove I fixed the gap.`;

    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedRemediation(true);
      setTimeout(() => setCopiedRemediation(false), 2500);
    } catch {
      alert('Copy failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-white/15 bg-[#0a0f1c] shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-white/[0.03]">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-400">
              <Shuffle className="w-3.5 h-3.5" />
              25-Question Randomized Interview Assessment (3+ YoE Pool)
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">{bank.module}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {!submitted && activeQ ? (
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-300">
                    Question {currentIdx + 1} of {questions.length}
                  </span>
                  <span className="text-slate-400">
                    Answered: {answeredCount} / {questions.length}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                    style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Concept Badge + Question */}
              <div className="space-y-3">
                <span className="inline-block text-[11px] font-mono px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  Concept: {activeQ.concept}
                </span>
                <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {activeQ.q}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {activeQ.shuffledOptions.map((opt, oIdx) => {
                  const isSelected = selections[currentIdx] === oIdx;
                  const letter = String.fromCharCode(65 + oIdx);
                  return (
                    <button
                      key={oIdx}
                      onClick={() =>
                        setSelections((prev) => ({ ...prev, [currentIdx]: oIdx }))
                      }
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3 ${
                        isSelected
                          ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-glow'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06] hover:border-white/20'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm leading-relaxed">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Question Map Dots */}
              <div className="pt-2">
                <div className="text-[11px] font-mono text-slate-500 mb-2">
                  Jump to any question:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {questions.map((_, i) => {
                    const isAns = selections[i] !== undefined;
                    const isCurr = i === currentIdx;
                    return (
                      <button
                        key={i}
                        onClick={() => setCurrentIdx(i)}
                        className={`w-7 h-7 rounded-lg text-[11px] font-mono font-semibold transition border ${
                          isCurr
                            ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                            : isAns
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            diagnostic && (
              /* DIAGNOSTIC SUMMARY SCREEN */
              <div className="space-y-6">
                {/* Score Banner */}
                <div
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    diagnostic.pct >= 80
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : diagnostic.pct >= 60
                      ? 'bg-amber-500/15 border-amber-400/40'
                      : 'bg-rose-500/15 border-rose-400/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-200">
                      <Award className="w-4 h-4 text-cyan-300" />
                      Final Quiz Diagnostic Report
                    </div>
                    <div className="text-3xl font-extrabold text-white">
                      {diagnostic.correctCount} / {diagnostic.total}{' '}
                      <span className="text-xl font-mono text-cyan-300">
                        ({diagnostic.pct}%)
                      </span>
                    </div>
                    <p className="text-xs text-slate-200">
                      {diagnostic.pct >= 85
                        ? 'Interview-Ready! Strong mastery across this module.'
                        : diagnostic.pct >= 70
                        ? 'Good foundation — review the flagged weak concepts below to hit 90%+ confidence.'
                        : 'Needs Revision — re-read the weak concepts flagged below and retake a fresh random set.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {diagnostic.weakConcepts.length > 0 && (
                      <button
                        onClick={handleCopyWeakPrompt}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition"
                      >
                        {copiedRemediation ? (
                          <>
                            <Check className="w-4 h-4" /> Copied Re-Study Prompt!
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" /> Copy AI Re-Study Prompt (Weak Topics)
                          </>
                        )}
                      </button>
                    )}
                    <button
                      onClick={handleRetake}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition"
                    >
                      <RotateCcw className="w-4 h-4" /> Retake New Random 25
                    </button>
                  </div>
                </div>

                {/* Automated System Feedback on Weak Concepts */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    System Diagnostic Feedback (Concept-by-Concept)
                  </h3>

                  {diagnostic.weakConcepts.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-sm text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      Zero weak concepts detected — 100% score! You are completely ready to move to the next module.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {diagnostic.weakConcepts.map((wc) => (
                        <div
                          key={wc.concept}
                          className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-rose-200">
                              Weak Concept: {wc.concept}
                            </span>
                            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-200">
                              {wc.correct}/{wc.total} correct ({wc.pct}%) · {wc.wrong} missed
                            </span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            <strong>System Feedback:</strong> You are weak in{' '}
                            <span className="text-amber-300 font-semibold">{wc.concept}</span>. Go
                            through the theory, commands, and production examples for{' '}
                            <strong>{wc.concept}</strong> once again before moving on, then retake a
                            fresh randomized quiz.
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Full Concept Accuracy Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {diagnostic.conceptBreakdown.map((c) => (
                      <div
                        key={c.concept}
                        className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">{c.concept}</span>
                          <span
                            className={`font-mono font-semibold ${
                              c.pct >= 80
                                ? 'text-emerald-400'
                                : c.pct >= 60
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {c.correct}/{c.total} ({c.pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              c.pct >= 80
                                ? 'bg-emerald-400'
                                : c.pct >= 60
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                            }`}
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Detailed Review of Wrong Answers */}
                {diagnostic.wrongList.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-400" />
                      Wrong Answers & Senior Explanations ({diagnostic.wrongList.length})
                    </h3>
                    <div className="space-y-3">
                      {diagnostic.wrongList.map((w) => (
                        <div
                          key={w.number}
                          className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-rose-300 font-semibold">
                              Q{w.number} · {w.concept}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-white">{w.question}</div>
                          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-200">
                            <strong>Your Answer:</strong> {w.chosenText}
                          </div>
                          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200">
                            <strong>Correct Answer:</strong> {w.correctText}
                          </div>
                          <div className="text-slate-300 leading-relaxed pt-1">
                            <strong className="text-cyan-300">Why:</strong> {w.explanation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {/* Bottom Footer Controls */}
        {!submitted && (
          <div className="px-5 py-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-3">
            <button
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-200 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <div className="flex items-center gap-2">
              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : null}

              <button
                onClick={handleSubmitQuiz}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
              >
                <CheckCircle2 className="w-4 h-4" /> Submit & Get Diagnostic Feedback
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
