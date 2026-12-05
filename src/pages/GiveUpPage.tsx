import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  HelpCircle,
  KeyRound,
  Library,
  RotateCcw,
} from 'lucide-react';
import { AdventureConfig, GameProgress, resolveVisualKey } from '../types/game';
import { formatDuration } from '../engine/gameEngine';
import { ItemIcon } from '../components/ItemIcon';

interface GiveUpPageProps {
  adventure: AdventureConfig;
  progress: GameProgress;
  onRetry: () => void;
  onReturnToLibrary: () => void;
  onChangeStudyMaterial: () => void;
}

function normalizeText(raw: string): string {
  return raw.replace(/\\n/g, '\n').replace(/\\t/g, '    ');
}

function isCodeBlock(text: string): boolean {
  return (
    text.includes('\n') ||
    /^\s{2,}|\b(def |function |for |while |if |class |return |SELECT |const |let )/m.test(text)
  );
}

export const GiveUpPage: React.FC<GiveUpPageProps> = ({
  adventure,
  progress,
  onRetry,
  onReturnToLibrary,
  onChangeStudyMaterial,
}) => {
  const visualKey = resolveVisualKey(adventure.theme);
  const orderedPuzzles = adventure.objects
    .filter((obj) => Boolean(obj.puzzleId && adventure.puzzles[obj.puzzleId]))
    .map((obj) => ({
      object: obj,
      puzzle: adventure.puzzles[obj.puzzleId!],
      solved: progress.solvedPuzzleIds.includes(obj.puzzleId!),
    }));

  const allItems = Object.values(adventure.items);
  const totalHints = Object.values(progress.hintsRevealedByPuzzle).reduce((a, b) => a + b, 0);

  return (
    <div className="relative z-10 min-h-screen px-5 py-8 md:px-12 lg:px-20">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Header Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-rose-500/40 bg-gradient-to-br from-[#230a18] via-[#0c0d1f] to-[#080c1a] p-7 shadow-2xl md:p-9"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-rose-500/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-rose-300">
            <Flag className="h-3.5 w-3.5" />
            <span>Simulation Ended // Worked Solutions Unlocked</span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            Study Walkthrough: {adventure.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Review the complete answers, hidden inventory clues, and step-by-step hints for{' '}
            <span className="text-purple-300">{adventure.subject}</span> (
            <span className="text-cyan-300">{progress.customization.sourceTitle}</span>), then retry
            when you&apos;re ready!
          </p>

          <div className="mt-6 grid gap-3 border-t border-slate-800/80 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/65 p-3.5">
              <Clock className="h-5 w-5 text-cyan-400" />
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">Time Studied</div>
                <div className="font-mono text-xl font-bold text-white">
                  {formatDuration(progress.elapsedSeconds)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/65 p-3.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">Locks Cleared</div>
                <div className="font-mono text-xl font-bold text-white">
                  {progress.solvedPuzzleIds.length} / {orderedPuzzles.length}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/65 p-3.5">
              <HelpCircle className="h-5 w-5 text-purple-400" />
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">Hints Decoded</div>
                <div className="font-mono text-xl font-bold text-white">{totalHints}</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Worked Solutions List */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            <h2>Complete Puzzle Solutions &amp; Step-by-Step Explanations</h2>
          </div>

          <div className="space-y-4">
            {orderedPuzzles.map(({ object, puzzle, solved }, idx) => {
              const formattedFormula = normalizeText(puzzle.formulaDisplay);
              const asCode = isCodeBlock(formattedFormula);
              return (
                <div
                  key={puzzle.id}
                  className="rounded-2xl border border-slate-800 bg-[#080D1C]/90 p-5 backdrop-blur-xl sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-purple-400">
                        STAGE {idx + 1} • {object.name} • {puzzle.concept}
                      </div>
                      <h3 className="mt-0.5 font-display text-lg font-semibold text-white">
                        {puzzle.title}
                      </h3>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        solved
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {solved ? 'YOU SOLVED THIS' : 'UNSOLVED — REVIEW'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-200">
                    {puzzle.questionPrompt}
                  </p>

                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/90 p-3.5">
                    {asCode ? (
                      <pre className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-cyan-200">
                        <code>{formattedFormula}</code>
                      </pre>
                    ) : (
                      <div className="font-mono text-sm font-semibold text-cyan-300">
                        {formattedFormula}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-4 py-3">
                    <span className="font-mono text-xs font-bold uppercase text-emerald-400">
                      Accepted Answer:
                    </span>
                    <span className="font-mono text-sm font-bold text-white">
                      {puzzle.acceptedAnswers[0]}
                    </span>
                    {puzzle.unitLabel && (
                      <span className="font-mono text-xs text-emerald-300">
                        ({puzzle.unitLabel})
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Worked Walkthrough:
                    </div>
                    {puzzle.hints.map((hint, hIdx) => (
                      <div
                        key={hIdx}
                        className="rounded-lg border border-purple-500/20 bg-purple-950/15 px-3.5 py-2 text-xs leading-relaxed text-slate-200"
                      >
                        <span className="mr-2 font-mono font-bold text-purple-400">
                          Step {hIdx + 1}:
                        </span>
                        {hint}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Hidden Inventory Clues Reference */}
        {allItems.length > 0 && (
          <section className="rounded-2xl border border-slate-800 bg-[#080D1C]/90 p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 font-display text-base font-bold text-white">
              <KeyRound className="h-4 w-4 text-amber-400" />
              <h2>Hidden Room Artifacts &amp; Clues Reference</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {allItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/75 p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <ItemIcon itemId={item.id} themeKey={visualKey} size={22} />
                    <div>
                      <div className="font-display text-sm font-semibold text-white">
                        {item.name}
                      </div>
                      <div className="font-mono text-[10px] text-cyan-400">{item.shortCode}</div>
                    </div>
                  </div>
                  <pre className="mt-2.5 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-300">
                    {normalizeText(item.clueDetails)}
                  </pre>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-center gap-3 pb-6">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-6 py-3 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retry This Chamber</span>
          </button>

          <button
            type="button"
            onClick={onReturnToLibrary}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-6 py-3 font-mono text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Library className="h-4 w-4" />
            <span>Return to Library Shelf</span>
          </button>

          <button
            type="button"
            onClick={onChangeStudyMaterial}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-mono text-xs text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <FileText className="h-4 w-4" />
            <span>Load Different Study Material</span>
          </button>
        </div>
      </div>
    </div>
  );
};
