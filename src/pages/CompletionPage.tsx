import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AdventureConfig,
  EscapeDebriefSummary,
  GameProgress,
  MultiStageExpedition,
} from '../types/game';

interface CompletionPageProps {
  expedition?: MultiStageExpedition;
  adventure: AdventureConfig;
  progress: GameProgress;
  summary: EscapeDebriefSummary;
  onReplay: () => void;
  onGenerateAnother: () => void;
  onChangeStudyMaterial?: () => void;
}

export const CompletionPage: React.FC<CompletionPageProps> = ({
  expedition,
  adventure,
  progress,
  summary,
  onReplay,
  onGenerateAnother,
  onChangeStudyMaterial,
}) => {
  const displayTitle = expedition?.title ?? adventure.title;
  const displaySubject = expedition?.subject ?? adventure.subject;
  const stageCount = expedition?.stages.length ?? 1;
  return (
    <div className="relative z-10 min-h-screen px-6 py-10 md:px-12 lg:px-20">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Celebratory Escape Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-[#061A23] via-[#080F20] to-[#120B29] p-8 md:p-10 shadow-glow-emerald"
        >
          {/* Animated Ring Graphic */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full border border-emerald-400/20" />
          <div className="pointer-events-none absolute -right-8 -top-8 h-56 w-56 rounded-full border border-cyan-400/20" />

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                <span>Escape Successful // Lockdown Breached</span>
              </div>
              <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
                Escape Successful!
              </h1>
              <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
                You completed <span className="font-medium text-white">{displayTitle}</span>
                {stageCount > 1 ? ` (${stageCount} linked chambers)` : ''} (
                <span className="text-purple-300">{displaySubject}</span>) generated from{' '}
                <span className="text-cyan-300">{progress.customization.sourceTitle}</span>.
              </p>
            </div>

            {/* Grade Emblem */}
            <motion.div
              initial={{ scale: 0.7, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 180 }}
              className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-cyan-400/40 bg-slate-950/80 px-7 py-5 text-center backdrop-blur"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Clearance Rank
              </span>
              <span className="bg-gradient-to-b from-emerald-300 to-cyan-400 bg-clip-text font-display text-5xl font-extrabold text-transparent">
                {summary.efficiencyGrade}
              </span>
              <span className="mt-1 font-mono text-[11px] text-emerald-300">
                {progress.customization.difficulty}
              </span>
            </motion.div>
          </div>

          {/* Core Run Telemetry */}
          <div className="mt-8 grid gap-4 border-t border-slate-800/80 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-950/65 p-4">
              <Clock className="h-6 w-6 text-cyan-400" />
              <div>
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Completion Time
                </div>
                <div className="font-mono text-2xl font-bold text-white">
                  {summary.formattedTime}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-950/65 p-4">
              <AlertCircle className="h-6 w-6 text-amber-400" />
              <div>
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Incorrect Attempts
                </div>
                <div className="font-mono text-2xl font-bold text-white">
                  {summary.totalIncorrectAttempts}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-950/65 p-4">
              <HelpCircle className="h-6 w-6 text-purple-400" />
              <div>
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Hints Decoded
                </div>
                <div className="font-mono text-2xl font-bold text-white">
                  {summary.totalHintsUsed}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Academic Mastery Breakdown */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Concepts Demonstrated */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-slate-800 bg-[#080D1C]/90 p-6 backdrop-blur-xl lg:col-span-7"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <Award className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-white">
                Concepts Practised
              </h2>
            </div>

            <div className="space-y-3">
              {summary.conceptsDemonstrated.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/70 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        item.cleanMastery ? 'text-emerald-400' : 'text-cyan-400'
                      }`}
                    />
                    <div>
                      <div className="font-display text-sm font-semibold text-white">
                        {item.concept}
                      </div>
                      <div className="font-mono text-xs text-slate-400">
                        {item.stageLabel ? `${item.stageLabel} • ` : ''}
                        {item.puzzleTitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    {item.cleanMastery ? (
                      <span className="whitespace-nowrap rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        SOLVED INDEPENDENTLY
                      </span>
                    ) : (
                      <span className="whitespace-nowrap rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        {item.attempts} ERR • {item.hintsUsed} HINTS
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Concepts Recommended for Revision */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#080D1C]/90 p-6 backdrop-blur-xl lg:col-span-5"
          >
            <div>
              <div className="mb-4 flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-purple-400" />
                <h2 className="font-display text-lg font-bold text-white">
                  Recommended for Revision
                </h2>
              </div>

              <div className="space-y-3.5">
                {summary.conceptsForRevision.map((rev, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-4 space-y-2"
                  >
                    <div className="font-display text-sm font-semibold text-purple-200">
                      {rev.concept}
                    </div>
                    <p className="font-mono text-[11px] text-purple-300/80">{rev.reason}</p>
                    <ul className="space-y-1 pt-1 text-xs text-slate-300">
                      {rev.subConcepts.map((sub, sIdx) => (
                        <li key={sIdx}>• Focus drill: {sub}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
              <button
                type="button"
                onClick={onGenerateAnother}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-3.5 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate Another Adventure</span>
              </button>

              <button
                type="button"
                onClick={onReplay}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-mono text-xs text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Replay This Adventure</span>
              </button>

              {onChangeStudyMaterial && (
                <button
                  type="button"
                  onClick={onChangeStudyMaterial}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-5 py-2.5 font-mono text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Upload Different Study Material</span>
                </button>
              )}
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};
