import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FileUp,
  KeyRound,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SavedStudySlot, StudyOutlinePreview, StudySourceDraft } from '../types/game';
import { MAX_SAVE_SLOTS, formatDuration } from '../engine/gameEngine';
import { sound } from '../utils/sound';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface LandingPageProps {
  studyDraft: StudySourceDraft | null;
  onChangeStudyDraft: (draft: StudySourceDraft | null) => void;
  onEnterLibrary: () => void;
  saveSlots: SavedStudySlot[];
  onResumeSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
}

const SAMPLE_PHYSICS_NOTES = `COURSE MODULE: CLASSICAL MECHANICS & ELECTROMAGNETISM
SECTION 1 — KINEMATICS & ENERGY:
1. Kinetic Energy: An object of mass m (kg) moving at velocity v (m/s) has kinetic energy KE = 0.5 * m * v^2 (in Joules).
2. Constant Acceleration: Velocity v = u + a * t, displacement s = u * t + 0.5 * a * t^2.

SECTION 2 — CIRCUITS & POWER:
3. Ohm's Law & Circuit Power: Voltage V = I * R, and electrical power dissipated by a resistor is P = I^2 * R (in Watts).
4. Series vs Parallel Resistance: Series R_total = R1 + R2; Parallel 1/R_total = 1/R1 + 1/R2.

SECTION 3 — WAVES & THERMODYNAMICS:
5. Ideal Gas Law: At constant volume and mole count, pressure is directly proportional to Kelvin temperature (P1 / T1 = P2 / T2).
6. Wave Speed Relation: The propagation speed of a wave equals frequency multiplied by wavelength: v = f * lambda.`;

const SAMPLE_PYTHON_NOTES = `COURSE MODULE: PYTHON ALGORITHMS & DATA STRUCTURES
PART 1 — SEQUENCES & LOOP ACCUMULATORS:
1. List Slicing & Indexing: Given nums = [10, 20, 30, 40, 50], nums[1:4] returns [20, 30, 40] and sum(nums[::2]) computes 10 + 30 + 50 = 90.
2. Loop Accumulators: Summing even numbers with for x in range(2, 11, 2): total += x yields 30.

PART 2 — RECURSION & FUNCTIONS:
3. Recursion Base Cases: A recursive factorial function fact(n) returns 1 when n <= 1 and n * fact(n - 1) otherwise; fact(5) = 120.
4. Fibonacci Recurrence: fib(1) = 1, fib(2) = 1, fib(n) = fib(n-1) + fib(n-2), so fib(7) = 13.

PART 3 — HASHING & COMPLEXITY:
5. Dictionary Lookup & Modulo Hashing: Hash bucket index = key % table_size; tracking frequency counts with counts.get(key, 0) + 1 runs in O(1) average time.
6. Binary Search Steps: Searching a sorted list of N elements requires at most ceil(log2(N)) comparisons.`;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsDataURL(file);
  });
}

function formatSavedTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved';
  }
}

export const LandingPage: React.FC<LandingPageProps> = ({
  studyDraft,
  onChangeStudyDraft,
  onEnterLibrary,
  saveSlots,
  onResumeSlot,
  onDeleteSlot,
}) => {
  const [inputTab, setInputTab] = useState<'pdf' | 'text'>(
    studyDraft?.inputMode === 'text' && !studyDraft.isDemoQuickStart ? 'text' : 'pdf'
  );
  const [notesTitle, setNotesTitle] = useState<string>(
    studyDraft && studyDraft.inputMode === 'text' && !studyDraft.isDemoQuickStart
      ? studyDraft.sourceTitle
      : ''
  );
  const [pastedText, setPastedText] = useState<string>(studyDraft?.textContent ?? '');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [isReadingPdf, setIsReadingPdf] = useState<boolean>(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [engineModel, setEngineModel] = useState<string>('gemini-4-hydrogen');

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallGuide, setShowInstallGuide] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewAbortRef = useRef<AbortController | null>(null);

  const runLivePreview = async (draft: StudySourceDraft) => {
    if (previewAbortRef.current) {
      previewAbortRef.current.abort();
    }
    const controller = new AbortController();
    previewAbortRef.current = controller;

    setIsPreviewLoading(true);
    setPreviewError(null);

    try {
      const res = await fetch('/api/adventures/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: draft.isDemoQuickStart ? 'demo' : 'gemini',
          sourceTitle: draft.sourceTitle,
          pdfBase64: draft.isDemoQuickStart ? undefined : draft.pdfBase64,
          textContent: draft.isDemoQuickStart ? undefined : draft.textContent,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.preview) {
        throw new Error(payload?.error || 'Could not generate sub-topic preview.');
      }
      if (!controller.signal.aborted) {
        onChangeStudyDraft({
          ...draft,
          outlinePreview: payload.preview as StudyOutlinePreview,
        });
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const rawMsg = err instanceof Error ? err.message : 'Preview analysis unavailable.';
      setPreviewError(
        /failed to fetch|networkerror/i.test(rawMsg)
          ? 'Cannot reach the Escape Reality backend on port 8080. Make sure the server is running via "npm run dev" (both client and server).'
          : rawMsg
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsPreviewLoading(false);
      }
    }
  };

  // Automatically debounce live preview when user pastes or edits study notes
  useEffect(() => {
    if (!studyDraft || studyDraft.isDemoQuickStart || studyDraft.inputMode !== 'text') return;
    if (!studyDraft.textContent || studyDraft.textContent.trim().length <= 20) return;
    if (studyDraft.outlinePreview) return;

    const handle = window.setTimeout(() => {
      void runLivePreview(studyDraft);
    }, 850);
    return () => window.clearTimeout(handle);
  }, [studyDraft?.textContent, studyDraft?.sourceTitle, studyDraft?.inputMode, studyDraft?.outlinePreview]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        setGeminiConfigured(Boolean(data?.geminiConfigured));
        if (typeof data?.model === 'string' && data.model.trim()) {
          setEngineModel(data.model.trim());
        }
      })
      .catch(() => setGeminiConfigured(false));
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      setInstallPrompt(null);
    } else {
      setShowInstallGuide(true);
    }
  };

  const handlePdfFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      sound.error();
      setErrorMsg('Please select a PDF (.pdf) study document, or switch to Paste Notes.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      sound.error();
      setErrorMsg('PDF file exceeds the 20 MB upload limit.');
      return;
    }

    setErrorMsg(null);
    setIsReadingPdf(true);
    sound.init();
    try {
      const pdfBase64 = await fileToBase64(file);
      const kb = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      sound.pickup();
      const nextDraft: StudySourceDraft = {
        inputMode: 'pdf',
        sourceTitle: file.name,
        fileSizeLabel: sizeLabel,
        pdfBase64,
        isDemoQuickStart: false,
      };
      onChangeStudyDraft(nextDraft);
      void runLivePreview(nextDraft);
    } catch (err) {
      sound.error();
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read PDF file.');
    } finally {
      setIsReadingPdf(false);
    }
  };

  const syncTextDraft = (nextText: string, nextTitle: string) => {
    setPastedText(nextText);
    setNotesTitle(nextTitle);
    setErrorMsg(null);
    if (nextText.trim().length > 20) {
      onChangeStudyDraft({
        inputMode: 'text',
        sourceTitle: nextTitle.trim() || 'Custom Pasted Study Notes',
        textContent: nextText,
        isDemoQuickStart: false,
      });
    } else if (studyDraft?.inputMode === 'text' && !studyDraft.isDemoQuickStart) {
      onChangeStudyDraft(null);
    }
  };

  const handleSelectDemoMode = () => {
    sound.init();
    sound.pickup();
    setErrorMsg(null);
    const demoDraft: StudySourceDraft = {
      inputMode: 'text',
      sourceTitle: 'DEMO MODE: Predefined Calculus Chronicle',
      isDemoQuickStart: true,
    };
    onChangeStudyDraft(demoDraft);
    void runLivePreview(demoDraft);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    setInputTab('pdf');
    void handlePdfFile(e.dataTransfer.files?.[0]);
  };

  const isDraftReady = Boolean(
    studyDraft &&
      (studyDraft.isDemoQuickStart ||
        (studyDraft.inputMode === 'pdf' && Boolean(studyDraft.pdfBase64)) ||
        (studyDraft.inputMode === 'text' && (studyDraft.textContent?.trim().length ?? 0) > 20))
  );

  const handleContinue = () => {
    if (!isDraftReady) {
      sound.error();
      setErrorMsg(
        'Please upload a PDF, paste at least 20 characters of study notes, or select Predefined Demo Mode before entering the Library Archive.'
      );
      return;
    }
    sound.init();
    sound.click();
    onEnterLibrary();
  };

  const activeSaves = saveSlots.filter((s) => !s.isExpeditionCompleted).slice(0, MAX_SAVE_SLOTS);

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between px-5 py-6 md:px-10 lg:px-16">
      {/* Top Minimal Navigation Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/40 bg-slate-900/90 shadow-glow-cyan">
            <KeyRound className="h-5 w-5 text-cyan-400" />
            <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
            </span>
          </div>
          <div>
            <span className="font-display text-lg font-bold uppercase tracking-wider text-white">
              Escape Reality
            </span>
            <span className="ml-2.5 hidden rounded border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-purple-300 sm:inline-block">
              {engineModel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs text-slate-400 sm:gap-3.5">
          <span className="hidden items-center gap-2 md:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                geminiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className={geminiConfigured ? 'text-emerald-300' : 'text-amber-300'}>
              {geminiConfigured === null
                ? 'CHECKING ENGINE...'
                : geminiConfigured
                ? `${engineModel.toUpperCase()} READY`
                : 'DEMO MODE (ADD .env KEY FOR LIVE)'}
            </span>
          </span>

          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-xs text-slate-200 transition hover:border-purple-400/60 hover:text-purple-200"
          >
            <Download className="h-3.5 w-3.5 text-purple-400" />
            <span className="hidden sm:inline">Install App</span>
            <span className="sm:hidden">PWA</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="my-auto py-8 lg:py-10">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-12">
          {/* Left Column: Hero + Multi-Slot Resume + Gated Study Material Ingestion */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-500/30 bg-slate-900/80 px-4 py-1.5 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                  Step 1 of 2 • Load Study Material
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Don&apos;t just study it.{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  Escape it.
                </span>
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
                Upload any lecture PDF or paste raw study notes from any subject. Larger topics
                automatically split into progressive, interconnected escape chambers that guide you
                from foundational concepts to final exam mastery.
              </p>
            </div>

            {/* Multi-Slot Active Study Saves (Up to 3 Slots) */}
            {activeSaves.length > 0 && (
              <section className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-4 backdrop-blur-md">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    <Layers className="h-3.5 w-3.5" />
                    <span>
                      Resume Active Study ({activeSaves.length}/{MAX_SAVE_SLOTS} Saved Slots)
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-200/70">
                    Auto-saved locally
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activeSaves.map((slot) => {
                    const currentStage =
                      slot.expedition.stages[slot.currentStageIndex] ?? slot.expedition.stages[0];
                    const stageProg = slot.stageProgressMap[slot.currentStageIndex];
                    const solvedCount = stageProg?.solvedPuzzleIds.length ?? 0;
                    return (
                      <div
                        key={slot.slotId}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/25 bg-slate-950/75 px-3.5 py-3 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-display text-sm font-semibold text-white">
                              {slot.expedition.title}
                            </span>
                            <span className="rounded border border-purple-500/35 bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] text-purple-200">
                              {slot.expedition.subject}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-400">
                            <span className="text-cyan-300">
                              Stage {slot.currentStageIndex + 1}/{slot.expedition.stages.length}
                              {currentStage?.subtopic ? ` • ${currentStage.subtopic}` : ''}
                            </span>
                            <span>{solvedCount}/4 locks</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-emerald-400" />
                              {formatDuration(slot.totalElapsedSeconds)}
                            </span>
                            <span className="text-slate-500">
                              {formatSavedTimestamp(slot.savedAtIso)}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.init();
                              sound.click();
                              onResumeSlot(slot.slotId);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Resume</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.click();
                              onDeleteSlot(slot.slotId);
                            }}
                            className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-300"
                            aria-label={`Delete saved study ${slot.expedition.title}`}
                            title="Remove saved slot"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Study Material Ingestion Card */}
            <section className="rounded-2xl border border-slate-800 bg-[#080D1C]/90 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-cyan-400" />
                  <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-200">
                    Select Study Source
                  </h2>
                </div>

                {/* Tab Switcher: Upload PDF vs Paste Notes */}
                <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-1 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      sound.click();
                      setInputTab('pdf');
                      setErrorMsg(null);
                    }}
                    className={`rounded-md px-3 py-1.5 transition ${
                      inputTab === 'pdf'
                        ? 'border border-cyan-500/40 bg-cyan-500/20 text-cyan-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Upload PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.click();
                      setInputTab('text');
                      setErrorMsg(null);
                    }}
                    className={`rounded-md px-3 py-1.5 transition ${
                      inputTab === 'text'
                        ? 'border border-cyan-500/40 bg-cyan-500/20 text-cyan-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Paste Notes
                  </button>
                </div>
              </div>

              {inputTab === 'pdf' ? (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => void handlePdfFile(e.target.files?.[0])}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                    className={`group cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
                      dragActive
                        ? 'border-cyan-400 bg-cyan-950/30'
                        : studyDraft?.inputMode === 'pdf' && studyDraft.pdfBase64
                        ? 'border-emerald-500/50 bg-emerald-950/15'
                        : 'border-slate-700/80 bg-slate-950/60 hover:border-cyan-400/60 hover:bg-slate-900/60'
                    }`}
                  >
                    {isReadingPdf ? (
                      <p className="font-mono text-xs text-cyan-300">Encoding PDF document...</p>
                    ) : (
                      <>
                        <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 transition group-hover:scale-105">
                          <FileUp className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-medium text-slate-200">
                          Drop any lecture PDF here, or click to browse
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-slate-500">
                          Parsed server-side by Gemini 4 Hydrogen into linked sub-topic rooms (up to
                          20 MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={notesTitle}
                    onChange={(e) => syncTextDraft(pastedText, e.target.value)}
                    placeholder="Optional topic title (e.g., Organic Chemistry Ch. 4, Python Algorithms...)"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <textarea
                    rows={5}
                    value={pastedText}
                    onChange={(e) => syncTextDraft(e.target.value, notesTitle)}
                    placeholder="Paste lecture notes, definitions, theorems, code snippets, or formulas here (minimum 20 characters)..."
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5 font-mono text-xs leading-relaxed text-slate-200 placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                    <span>{pastedText.trim().length} characters ready</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          sound.click();
                          syncTextDraft(
                            SAMPLE_PHYSICS_NOTES,
                            'Classical Mechanics & Electromagnetism'
                          );
                        }}
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        Load Physics Sample
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.click();
                          syncTextDraft(
                            SAMPLE_PYTHON_NOTES,
                            'Python Algorithms & Data Structures'
                          );
                        }}
                        className="text-purple-400 hover:text-purple-300"
                      >
                        Load Python Sample
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Source Confirmation Strip */}
              {isDraftReady && studyDraft && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-semibold text-emerald-200">
                        {studyDraft.sourceTitle}
                      </div>
                      <div className="font-mono text-[11px] text-emerald-400/80">
                        {studyDraft.isDemoQuickStart
                          ? 'Explicit Predefined Demo Mode (up to 3 linked Calculus stages)'
                          : studyDraft.inputMode === 'pdf'
                          ? `${studyDraft.fileSizeLabel ?? 'PDF'} • Ready for Gemini 4 Hydrogen synthesis`
                          : `${studyDraft.textContent?.trim().length ?? 0} chars • Ready for Gemini 4 Hydrogen synthesis`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.click();
                      onChangeStudyDraft(null);
                      setPastedText('');
                      setNotesTitle('');
                    }}
                    className="shrink-0 rounded-lg border border-emerald-500/30 p-1.5 text-emerald-300 hover:bg-emerald-500/20"
                    aria-label="Clear selected study source"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Explicit Predefined Demo Option */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
                <span className="font-mono text-[11px] text-slate-400">
                  No notes handy? Try our built-in showcase:
                </span>
                <button
                  type="button"
                  onClick={handleSelectDemoMode}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition ${
                    studyDraft?.isDemoQuickStart
                      ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 text-emerald-400" />
                  <span>DEMO MODE: Predefined Calculus Chronicle</span>
                </button>
              </div>

              {errorMsg && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Gated Primary CTA */}
              <div className="mt-5">
                <motion.button
                  whileHover={isDraftReady ? { scale: 1.015 } : undefined}
                  whileTap={isDraftReady ? { scale: 0.985 } : undefined}
                  type="button"
                  disabled={!isDraftReady}
                  onClick={handleContinue}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-6 py-4 font-display text-base font-semibold tracking-wide text-white shadow-glow-cyan transition-all hover:shadow-glow-purple disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                >
                  <BookOpen className="h-5 w-5" />
                  <span>Enter the Library Archive</span>
                  <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>

                {!isDraftReady && (
                  <p className="mt-2.5 text-center font-mono text-[11px] text-amber-300/90">
                    Upload a PDF, paste study notes, or select Predefined Demo Mode to unlock the
                    Library Archive.
                  </p>
                )}
              </div>
            </section>
          </motion.div>

          {/* Right Column: Dynamic Live Study Material & Sub-Topic Blueprint Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="absolute -inset-4 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-purple-600/15 to-transparent blur-2xl" />

              <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070B19]/90 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800 pb-3 font-mono text-[11px] text-slate-400">
                  <span className="truncate text-cyan-400">
                    {studyDraft?.outlinePreview
                      ? 'STUDY BLUEPRINT // LIVE PREVIEW'
                      : 'DOCUMENT & SUB-TOPIC PREVIEW'}
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span>{engineModel.toUpperCase()}</span>
                    {isDraftReady && studyDraft && !isPreviewLoading && (
                      <button
                        type="button"
                        onClick={() => void runLivePreview({ ...studyDraft, outlinePreview: undefined })}
                        className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                        title="Re-analyze study material sub-topics"
                        aria-label="Re-analyze study material sub-topics"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* STATE 1: NO MATERIAL LOADED YET */}
                {!isDraftReady && (
                  <div className="space-y-4">
                    <svg
                      viewBox="0 0 400 220"
                      className="w-full rounded-xl border border-slate-800/90 bg-[#040711]"
                    >
                      <defs>
                        <radialGradient id="portalGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.34" />
                          <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.14" />
                          <stop offset="100%" stopColor="#040711" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#06B6D4" />
                          <stop offset="100%" stopColor="#8B5CF6" />
                        </linearGradient>
                      </defs>

                      <line x1="0" y1="0" x2="130" y2="58" stroke="#1E293B" strokeWidth="1.5" />
                      <line x1="400" y1="0" x2="270" y2="58" stroke="#1E293B" strokeWidth="1.5" />
                      <line x1="0" y1="220" x2="130" y2="162" stroke="#1E293B" strokeWidth="1.5" />
                      <line x1="400" y1="220" x2="270" y2="162" stroke="#1E293B" strokeWidth="1.5" />
                      <rect
                        x="130"
                        y="58"
                        width="140"
                        height="104"
                        fill="#080E20"
                        stroke="#334155"
                        strokeWidth="2"
                      />

                      <circle cx="200" cy="110" r="78" fill="url(#portalGlow)" />
                      <circle
                        cx="200"
                        cy="110"
                        r="48"
                        fill="none"
                        stroke="url(#beamGrad)"
                        strokeWidth="2"
                        strokeDasharray="10 6"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0 200 110"
                          to="360 200 110"
                          dur="24s"
                          repeatCount="indefinite"
                        />
                      </circle>
                      <circle
                        cx="200"
                        cy="110"
                        r="34"
                        fill="none"
                        stroke="#06B6D4"
                        strokeOpacity="0.55"
                        strokeWidth="1.5"
                        strokeDasharray="16 8"
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="360 200 110"
                          to="0 200 110"
                          dur="16s"
                          repeatCount="indefinite"
                        />
                      </circle>
                      <circle cx="200" cy="104" r="8" fill="#06B6D4" />
                      <polygon points="195,110 205,110 208,127 192,127" fill="#06B6D4" />
                    </svg>

                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-center">
                      <div className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-300">
                        Awaiting Study Material
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Upload a lecture PDF, paste your notes, or choose Demo Mode on the left.
                        This preview will automatically scan your document and display the detected
                        subject, progressive sub-topics, and linked room stages.
                      </p>
                    </div>
                  </div>
                )}

                {/* STATE 2: ANALYZING UPLOADED PDF / NOTES WITH GEMINI 4 HYDROGEN */}
                {isDraftReady && isPreviewLoading && (
                  <div className="flex flex-col items-center justify-center space-y-4 rounded-xl border border-cyan-500/30 bg-[#040814] px-5 py-12 text-center">
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/10 shadow-glow-cyan">
                      <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
                        Scanning Study Material...
                      </div>
                      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                        {engineModel} is extracting key concepts from{' '}
                        <span className="text-slate-200">{studyDraft?.sourceTitle}</span> and
                        mapping linked sub-topic stages.
                      </p>
                    </div>
                  </div>
                )}

                {/* STATE 3: LIVE SUB-TOPIC BLUEPRINT PREVIEW READY */}
                {isDraftReady && !isPreviewLoading && studyDraft?.outlinePreview && (
                  <div className="space-y-4">
                    {/* Detected Subject & Topic Breadth Header */}
                    <div className="rounded-xl border border-cyan-500/30 bg-[#050A17] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-purple-200">
                          {studyDraft.outlinePreview.subject}
                        </span>
                        <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                          {studyDraft.outlinePreview.recommendedStageCount} Linked Chamber
                          {studyDraft.outlinePreview.recommendedStageCount > 1 ? 's' : ''}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-bold text-white">
                        {studyDraft.outlinePreview.expeditionTitle}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {studyDraft.outlinePreview.topicBreadthSummary}
                      </p>
                    </div>

                    {/* Linked Progressive Sub-Topics List */}
                    <div className="space-y-1.5">
                      <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                        Detected Sub-Topics &amp; Cross-Room Links
                      </div>

                      <div className="space-y-1">
                        {studyDraft.outlinePreview.stages.map((st, idx) => {
                          const isLast =
                            idx === (studyDraft.outlinePreview?.stages.length ?? 1) - 1;
                          return (
                            <React.Fragment key={`${st.subtopic}-${idx}`}>
                              <div className="rounded-xl border border-slate-800 bg-slate-900/65 p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                    {st.tierLabel || `Stage ${idx + 1}`}
                                  </span>
                                  <span className="font-mono text-[10px] text-slate-500">
                                    4 Interconnected Locks
                                  </span>
                                </div>
                                <div className="mt-0.5 font-display text-sm font-semibold text-white">
                                  {st.subtopic}
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                                  {st.focusNotes}
                                </p>
                              </div>

                              {!isLast && (
                                <div className="flex items-center justify-center gap-2 py-0.5 font-mono text-[10px] text-amber-300/90">
                                  <ArrowDown className="h-3 w-3 text-amber-400" />
                                  <span>
                                    Bridge Relic: {st.outgoingRelicName} → unlocks next sub-topic
                                  </span>
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-950/20 px-3 py-2 font-mono text-[11px] text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Blueprint cached — enter the Library Archive to select your realm.</span>
                    </div>
                  </div>
                )}

                {/* STATE 4: PREVIEW FALLBACK / ERROR */}
                {isDraftReady && !isPreviewLoading && !studyDraft?.outlinePreview && (
                  <div className="space-y-3 rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 text-xs text-amber-100">
                    <div className="flex items-center gap-2 font-mono font-semibold text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Preview Not Loaded</span>
                    </div>
                    <p className="leading-relaxed text-slate-300">
                      {previewError ??
                        'Click below to scan your material for sub-topics, or proceed directly into the Library Archive.'}
                    </p>
                    {studyDraft && (
                      <button
                        type="button"
                        onClick={() => void runLivePreview(studyDraft)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Analyze Sub-Topics Now</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-800/60 pt-4 font-mono text-xs text-slate-500 sm:flex-row">
        <span>ESCAPE REALITY // INTERACTIVE EDUCATIONAL SIMULATION</span>
        <span>BUILT FOR GOOGLE JUSTBUILDLAH GEMINI 4 BUILDATHON</span>
      </footer>

      {/* Android & iOS PWA Installation Guide Modal */}
      {showInstallGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#080E1E] p-6 shadow-glow-cyan"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Smartphone className="h-5 w-5 text-cyan-400" />
                <span>Install Escape Reality (PWA)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-300">
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="font-mono font-semibold text-cyan-300">Android (Chrome / Edge)</div>
                <p className="mt-1">
                  Tap the browser menu (<span className="text-white">⋮</span>) and choose{' '}
                  <span className="text-white">Add to Home screen</span> or{' '}
                  <span className="text-white">Install app</span>.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="font-mono font-semibold text-purple-300">iOS / iPadOS (Safari)</div>
                <p className="mt-1">
                  Tap the <span className="text-white">Share</span> button at the bottom of Safari,
                  scroll down, and select <span className="text-white">Add to Home Screen</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="mt-5 min-h-[42px] w-full rounded-xl border border-cyan-400/50 bg-cyan-500/20 font-mono text-xs text-cyan-200 hover:bg-cyan-500/30"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
