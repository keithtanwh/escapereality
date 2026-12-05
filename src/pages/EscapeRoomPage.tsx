import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Flag,
  HelpCircle,
  KeyRound,
  Layers,
  Library,
  Package,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  AdventureConfig,
  ExpeditionStage,
  GameProgress,
  InventoryItem,
  MultiStageExpedition,
  RoomObject,
  resolveVisualKey,
} from '../types/game';
import { formatDuration } from '../engine/gameEngine';
import { ActiveAttemptFeedback } from '../engine/useGameEngine';
import { RoomSceneContainer } from '../components/scenes/RoomSceneContainer';
import { ObjectInteractionModal } from '../components/ObjectInteractionModal';
import { ItemIcon } from '../components/ItemIcon';
import { sound } from '../utils/sound';

interface EscapeRoomPageProps {
  expedition: MultiStageExpedition;
  currentStage: ExpeditionStage;
  completedStageIndices: number[];
  adventure: AdventureConfig;
  progress: GameProgress;
  totalElapsedSeconds: number;
  isPowerOnline: boolean;
  isPaused: boolean;
  inventoryItems: InventoryItem[];
  selectedObject: RoomObject | null;
  inspectedItem: InventoryItem | null;
  newlyAcquiredItem: InventoryItem | null;
  feedback: ActiveAttemptFeedback;
  onSetPaused: (paused: boolean) => void;
  onOpenObject: (id: string) => void;
  onCloseObject: () => void;
  onSelectInventoryItem: (item: InventoryItem | null) => void;
  onDismissNewItem: () => void;
  onActivateItem: (itemId: string) => void;
  onSubmitPuzzle: (puzzleId: string, answer: string) => { solved: boolean; triggersEscape: boolean };
  onRevealHint: (puzzleId: string) => void;
  onContextualHint: () => void;
  onResetAdventure: () => void;
  onBackToLibrary: () => void;
  onGiveUp: () => void;
  onAdvanceToNextStage: () => void;
  onEscapeComplete: () => void;
}

export const EscapeRoomPage: React.FC<EscapeRoomPageProps> = ({
  expedition,
  currentStage,
  completedStageIndices,
  adventure,
  progress,
  totalElapsedSeconds,
  isPowerOnline,
  isPaused,
  inventoryItems,
  selectedObject,
  inspectedItem,
  newlyAcquiredItem,
  feedback,
  onSetPaused,
  onOpenObject,
  onCloseObject,
  onSelectInventoryItem,
  onDismissNewItem,
  onActivateItem,
  onSubmitPuzzle,
  onRevealHint,
  onContextualHint,
  onResetAdventure,
  onBackToLibrary,
  onGiveUp,
  onAdvanceToNextStage,
  onEscapeComplete,
}) => {
  const [showBriefingModal, setShowBriefingModal] = useState<boolean>(
    progress.elapsedSeconds < 2 && progress.inspectedObjectIds.length === 0
  );
  const [showGiveUpConfirm, setShowGiveUpConfirm] = useState<boolean>(false);
  const [escapeSequenceActive, setEscapeSequenceActive] = useState<boolean>(false);
  const [stageTransitionOpen, setStageTransitionOpen] = useState<boolean>(false);
  const [volumePercent, setVolumePercent] = useState<number>(() =>
    Math.round(sound.getVolume() * 100)
  );
  const [isMuted, setIsMuted] = useState<boolean>(() => sound.isMuted());

  const visualKey = resolveVisualKey(adventure.theme);
  const hasNextStage = currentStage.stageIndex < expedition.stages.length - 1;
  const nextStage = hasNextStage ? expedition.stages[currentStage.stageIndex + 1] : null;
  const firstDocObject =
    adventure.objects.find((o) => o.kind === 'documents') ?? adventure.objects[0];

  // Reset briefing/transition overlays cleanly whenever stage changes
  useEffect(() => {
    setStageTransitionOpen(false);
    setEscapeSequenceActive(false);
    setShowBriefingModal(progress.elapsedSeconds < 2 && progress.inspectedObjectIds.length === 0);
  }, [currentStage.stageIndex, adventure.id]);

  // Sync audio atmosphere whenever theme or power status changes
  useEffect(() => {
    sound.setRoomAtmosphere(visualKey, isPowerOnline);
  }, [visualKey, isPowerOnline]);

  // Keyboard shortcut: Escape closes open overlays or toggles Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'Escape') {
        if (showGiveUpConfirm) {
          setShowGiveUpConfirm(false);
        } else if (inspectedItem) {
          onSelectInventoryItem(null);
        } else if (selectedObject) {
          onCloseObject();
        } else if (showBriefingModal) {
          setShowBriefingModal(false);
        } else if (!escapeSequenceActive && !stageTransitionOpen) {
          onSetPaused(!isPaused);
        }
      } else if (
        (e.key === 'p' || e.key === 'P') &&
        !selectedObject &&
        !showBriefingModal &&
        !escapeSequenceActive &&
        !stageTransitionOpen
      ) {
        onSetPaused(!isPaused);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPaused,
    selectedObject,
    inspectedItem,
    showBriefingModal,
    showGiveUpConfirm,
    escapeSequenceActive,
    stageTransitionOpen,
    onCloseObject,
    onSelectInventoryItem,
    onSetPaused,
  ]);

  const handleToggleMute = () => {
    sound.init();
    const next = !isMuted;
    sound.setMuted(next);
    setIsMuted(next);
    setVolumePercent(next ? 0 : Math.round(sound.getVolume() * 100));
    if (!next) {
      sound.setRoomAtmosphere(visualKey, isPowerOnline);
      sound.click();
    }
  };

  const handleVolumeChange = (nextPct: number) => {
    sound.init();
    const clamped = Math.max(0, Math.min(100, nextPct));
    setVolumePercent(clamped);
    sound.setVolume(clamped / 100);
    setIsMuted(clamped === 0);
    if (clamped > 0) {
      sound.setRoomAtmosphere(visualKey, isPowerOnline);
    }
  };

  const handlePuzzleSubmit = (puzzleId: string, answer: string) => {
    const res = onSubmitPuzzle(puzzleId, answer);
    if (res.solved && res.triggersEscape) {
      if (hasNextStage) {
        window.setTimeout(() => {
          onCloseObject();
          setStageTransitionOpen(true);
        }, 900);
      } else {
        window.setTimeout(() => {
          onCloseObject();
          setEscapeSequenceActive(true);
        }, 950);
        window.setTimeout(() => {
          onEscapeComplete();
        }, 2400);
      }
    }
    return res;
  };

  const totalSlots = 4;
  const emptySlotCount = Math.max(0, totalSlots - inventoryItems.length);

  return (
    <div className="relative z-10 flex min-h-screen flex-col justify-between px-3 py-3 sm:px-4 sm:py-4 lg:px-8">
      {/* ================= TOP TACTICAL HUD BAR ================= */}
      <header className="mx-auto mb-2.5 flex w-full max-w-[1540px] flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800/90 bg-[#070C1A]/90 px-3.5 py-2.5 backdrop-blur-xl sm:px-4 sm:py-3">
        {/* Sector Identity */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              isPowerOnline
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                : 'border-red-500/50 bg-red-500/15 text-red-400'
            }`}
          >
            <Zap className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-display text-sm font-bold text-white sm:text-base">
                {adventure.title}
              </span>
              <span className="hidden rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-cyan-300 md:inline-block">
                {adventure.difficulty.toUpperCase()}
              </span>
              <span className="hidden rounded border border-purple-500/35 bg-purple-500/10 px-2 py-0.5 font-mono text-[10px] text-purple-200 xl:inline-block">
                {currentStage.subtopic}
              </span>
            </div>
            <div className="truncate font-mono text-[11px] text-slate-400">
              {adventure.sectorCode} • {adventure.theme} • {expedition.sourceTitle}
            </div>
          </div>
        </div>

        {/* Telemetry & Gameplay Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Elapsed Game Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs sm:text-sm ${
              isPaused
                ? 'border-amber-500/50 bg-amber-950/30 text-amber-300'
                : 'border-slate-700/90 bg-slate-950 text-cyan-300'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span className="font-semibold tracking-wider">
              {formatDuration(totalElapsedSeconds)}
            </span>
            {isPaused && <span className="text-[10px] uppercase text-amber-300">PAUSED</span>}
          </div>

          {/* Progressive Hint Trigger */}
          <button
            type="button"
            onClick={() => {
              sound.init();
              sound.click();
              onContextualHint();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-2 font-mono text-xs font-medium text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/25"
          >
            <HelpCircle className="h-3.5 w-3.5 text-purple-300" />
            <span className="hidden sm:inline">Hint</span>
          </button>

          {/* Mission Briefing */}
          <button
            type="button"
            onClick={() => {
              sound.click();
              setShowBriefingModal(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-2 font-mono text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
            title="View chamber briefing"
          >
            <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden md:inline">Briefing</span>
          </button>

          {/* Pause / Resume */}
          <button
            type="button"
            onClick={() => {
              sound.click();
              onSetPaused(!isPaused);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-2 font-mono text-xs transition ${
              isPaused
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-amber-400/50 hover:text-amber-200'
            }`}
            title="Pause or resume study timer (P)"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* Back to Library Menu (Auto-Saved into Slot) */}
          <button
            type="button"
            onClick={() => {
              sound.click();
              onBackToLibrary();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-2 font-mono text-xs text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200"
            title="Save progress to slot and return to Library Menu"
          >
            <Library className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden lg:inline">Library Menu</span>
          </button>

          {/* Give Up */}
          <button
            type="button"
            onClick={() => {
              sound.click();
              setShowGiveUpConfirm(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-950/25 px-2.5 py-2 font-mono text-xs text-rose-300 transition hover:border-rose-400 hover:bg-rose-950/50"
            title="Give up and view worked solutions"
          >
            <Flag className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Give Up</span>
          </button>

          {/* Volume Bar + Mute Toggle */}
          <div
            className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 text-slate-300"
            title={`Audio volume: ${isMuted ? 0 : volumePercent}%`}
          >
            <button
              type="button"
              onClick={handleToggleMute}
              className="flex items-center justify-center transition hover:text-cyan-300"
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-slate-500" />
              ) : (
                <Volume2 className="h-4 w-4 text-cyan-400" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : volumePercent}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Master volume"
              className="h-1.5 w-16 cursor-pointer accent-cyan-400 sm:w-20"
            />
            <span className="hidden w-7 text-right font-mono text-[10px] text-slate-400 sm:inline">
              {isMuted ? 0 : volumePercent}%
            </span>
          </div>
        </div>
      </header>

      {/* ================= MULTI-STAGE SUB-TOPIC LINKED PROGRESSION BAR ================= */}
      {expedition.stages.length > 1 && (
        <div className="mx-auto mb-3 flex w-full max-w-[1540px] flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800/80 bg-[#060B18]/85 px-4 py-2 backdrop-blur-lg">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>Linked Sub-Topics:</span>
            </span>

            {expedition.stages.map((st, idx) => {
              const isDone = completedStageIndices.includes(idx);
              const isCurrent = idx === currentStage.stageIndex;
              return (
                <div
                  key={st.adventure.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                    isDone
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : isCurrent
                      ? 'border-cyan-400/60 bg-cyan-500/20 font-semibold text-cyan-200'
                      : 'border-slate-800 bg-slate-950/70 text-slate-500'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <span className="font-bold">S{idx + 1}</span>
                  )}
                  <span className="max-w-[180px] truncate">{st.subtopic}</span>
                </div>
              );
            })}
          </div>

          {currentStage.incomingRelic && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-500/15 px-3 py-1 font-mono text-[10px] text-amber-200">
              <KeyRound className="h-3 w-3 text-amber-400" />
              <span>
                Carried Relic ({currentStage.incomingRelic.code}):{' '}
                <strong className="text-white">{currentStage.incomingRelic.value}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* ================= MAIN STAGE: OBJECTIVES SIDEBAR + REALISTIC 2D ROOM SCENE ================= */}
      <main className="mx-auto grid w-full max-w-[1540px] flex-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left Mission Objectives & Telemetry Feed */}
        <aside className="order-2 flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#070C1A]/90 p-4 backdrop-blur-xl lg:order-1 lg:col-span-3">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-cyan-300">
                Mission Objectives
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {progress.solvedPuzzleIds.length}/4 LOCKS
              </span>
            </div>

            <ul className="space-y-2.5">
              {(() => {
                const statuses = adventure.objectives.map((obj) => {
                  const targetAsset = adventure.objects.find(
                    (roomObj) =>
                      (obj.completedByObjectInspectId &&
                        roomObj.id === obj.completedByObjectInspectId) ||
                      (obj.completedByPuzzleId && roomObj.puzzleId === obj.completedByPuzzleId)
                  );
                  return {
                    obj,
                    targetAsset,
                    isDone: Boolean(
                      (obj.completedByObjectInspectId &&
                        progress.inspectedObjectIds.includes(obj.completedByObjectInspectId)) ||
                        (obj.completedByPuzzleId &&
                          progress.solvedPuzzleIds.includes(obj.completedByPuzzleId))
                    ),
                  };
                });
                const firstIncompleteIdx = statuses.findIndex((s) => !s.isDone);
                const visibleCount =
                  firstIncompleteIdx === -1 ? statuses.length : firstIncompleteIdx + 1;
                const hiddenCount = statuses.length - visibleCount;

                return (
                  <>
                    {statuses.slice(0, visibleCount).map(({ obj, targetAsset, isDone }) => (
                      <li
                        key={obj.id}
                        className={`rounded-xl border p-3 transition ${
                          isDone
                            ? 'border-emerald-500/30 bg-emerald-950/20'
                            : 'border-cyan-500/40 bg-cyan-950/15'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {isDone ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                          )}
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-semibold ${
                                isDone ? 'text-emerald-200 line-through opacity-85' : 'text-white'
                              }`}
                            >
                              {obj.label}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                              {obj.description}
                            </p>
                            {targetAsset && (
                              <div className="mt-1.5 inline-flex items-center gap-1 rounded border border-slate-700/80 bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                                <span>Room Asset:</span>
                                <span className="font-semibold text-slate-100">
                                  {targetAsset.name}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                    {hiddenCount > 0 && (
                      <li className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-3 py-2.5 font-mono text-[11px] text-slate-500">
                        + {hiddenCount} classified stage{hiddenCount > 1 ? 's' : ''} locked —
                        complete current objective to reveal.
                      </li>
                    )}
                  </>
                );
              })()}
            </ul>
          </div>

          {/* Live System Event Log */}
          <div className="mt-4 border-t border-slate-800 pt-3">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              Chamber Telemetry Log
            </div>
            <div className="max-h-28 space-y-1 overflow-y-auto font-mono text-[11px] text-slate-400">
              {progress.eventLog.slice(0, 5).map((entry, idx) => (
                <div key={idx} className={idx === 0 ? 'text-cyan-300' : 'text-slate-500'}>
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Center/Right Realistic 2D Interactive Room Canvas */}
        <section className="order-1 flex flex-col justify-center gap-3 lg:order-2 lg:col-span-9">
          <RoomSceneContainer
            adventure={adventure}
            progress={progress}
            isPowerOnline={isPowerOnline}
            stageIndex={currentStage.stageIndex}
            onSelectObject={onOpenObject}
          />

          {/* Mobile Portrait Touch Quick-Access Mechanism Bar */}
          <div className="grid grid-cols-2 gap-2 sm:hidden">
            {adventure.objects.map((obj) => {
              const solved = Boolean(
                obj.puzzleId && progress.solvedPuzzleIds.includes(obj.puzzleId)
              );
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    sound.init();
                    sound.click();
                    onOpenObject(obj.id);
                  }}
                  className={`flex min-h-[44px] touch-manipulation items-center justify-between rounded-xl border px-3 py-2 text-left font-mono text-[11px] active:scale-95 ${
                    solved
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                      : 'border-slate-700/90 bg-slate-900/90 text-slate-200'
                  }`}
                >
                  <span className="truncate font-semibold">{obj.name}</span>
                  <span className="ml-1.5 text-[9px] uppercase text-cyan-400">
                    {solved ? 'OK' : 'TAP'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* ================= BOTTOM INVENTORY BAR ================= */}
      <footer className="mx-auto mt-3 w-full max-w-[1540px] rounded-xl border border-slate-800/90 bg-[#070C1A]/90 px-4 py-3 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400">
            <Package className="h-4 w-4 text-cyan-400" />
            <span>Field Inventory</span>
            <span className="hidden text-slate-600 md:inline">
              • Click any acquired item to examine hidden clues
            </span>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-2.5 sm:max-w-3xl sm:grid-cols-4">
            {inventoryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sound.click();
                  onSelectInventoryItem(item);
                }}
                className="group flex items-center gap-2.5 rounded-lg border border-cyan-500/40 bg-slate-900/90 px-3 py-2 text-left transition hover:border-cyan-300 hover:bg-cyan-950/30"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-500/10">
                  <ItemIcon itemId={item.id} themeKey={visualKey} size={24} />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-semibold text-white">
                    {item.name}
                  </div>
                  <div className="font-mono text-[10px] text-cyan-400">{item.shortCode}</div>
                </div>
              </button>
            ))}

            {Array.from({ length: emptySlotCount }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="flex items-center justify-center rounded-lg border border-dashed border-slate-800 bg-slate-950/50 px-3 py-2.5 font-mono text-[11px] text-slate-600"
              >
                [ EMPTY SLOT ]
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* ================= OBJECT / PUZZLE INTERACTION MODAL ================= */}
      <ObjectInteractionModal
        object={selectedObject}
        adventure={adventure}
        progress={progress}
        inventoryItems={inventoryItems}
        feedback={feedback}
        onClose={onCloseObject}
        onActivateItem={onActivateItem}
        onSubmitAnswer={handlePuzzleSubmit}
        onRevealHint={onRevealHint}
      />

      {/* ================= INVENTORY ITEM CLUE INSPECTOR MODAL ================= */}
      <AnimatePresence>
        {inspectedItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => onSelectInventoryItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-[#080E1E] p-6 shadow-glow-cyan"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10">
                    <ItemIcon itemId={inspectedItem.id} themeKey={visualKey} size={28} />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-cyan-400">
                      INVENTORY ARTIFACT // {inspectedItem.shortCode}
                    </span>
                    <h3 className="font-display text-xl font-bold text-white">
                      {inspectedItem.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectInventoryItem(null)}
                  className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-300">{inspectedItem.description}</p>
              <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-cyan-500/30 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-cyan-200">
                {inspectedItem.clueDetails.replace(/\\n/g, '\n')}
              </pre>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectInventoryItem(null)}
                  className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-4 py-2 font-mono text-xs text-cyan-200 hover:bg-cyan-500/30"
                >
                  Close Dossier
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= NEW ITEM ACQUIRED FLOATING TOAST ================= */}
      <AnimatePresence>
        {newlyAcquiredItem && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 right-6 z-50 flex items-center gap-3.5 rounded-xl border border-emerald-400/50 bg-[#061823]/95 px-5 py-3.5 shadow-glow-emerald backdrop-blur-xl"
          >
            <Sparkles className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                Added to Inventory
              </div>
              <div className="font-display text-sm font-bold text-white">
                {newlyAcquiredItem.name}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissNewItem}
              className="ml-2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= STAGE-TO-STAGE BRIDGE TRANSITION MODAL ================= */}
      <AnimatePresence>
        {stageTransitionOpen && nextStage && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#030A14]/92 p-4 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-xl rounded-3xl border border-emerald-400/45 bg-[#070E1E] p-7 shadow-glow-emerald"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  Stage {currentStage.stageIndex + 1} of {expedition.stages.length} Cleared!
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Passage to Next Sub-Topic Open
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                You mastered <span className="font-semibold text-white">{currentStage.subtopic}</span>
                . Stepping through the unsealed exit carries your newly recovered Bridge Relic into
                the next chamber.
              </p>

              {currentStage.outgoingRelic && (
                <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-950/25 p-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <KeyRound className="h-4 w-4 text-amber-400" />
                    <span>Bridge Relic Carried Forward ({currentStage.outgoingRelic.code})</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-base font-bold text-white">
                      {currentStage.outgoingRelic.name}
                    </span>
                    <span className="rounded-lg border border-amber-400/50 bg-slate-950 px-3 py-1 font-mono text-sm font-bold text-amber-300">
                      {currentStage.outgoingRelic.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-amber-100/80">
                    {currentStage.outgoingRelic.description}
                  </p>
                </div>
              )}

              <div className="mt-4 rounded-2xl border border-cyan-500/30 bg-slate-950/80 p-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
                  NEXT CHAMBER // {nextStage.tierLabel}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-white">
                  {nextStage.subtopic}
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-400">
                  World: {nextStage.theme} • Difficulty: {nextStage.adventure.difficulty}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.init();
                  sound.pickup();
                  setStageTransitionOpen(false);
                  onAdvanceToNextStage();
                }}
                className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 font-display text-base font-semibold text-white shadow-glow-emerald transition hover:brightness-110"
              >
                <span>Enter Stage {nextStage.stageIndex + 1} Chamber</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= PAUSE MODAL ================= */}
      <AnimatePresence>
        {isPaused && !escapeSequenceActive && !stageTransitionOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#080D1C] p-6 shadow-2xl"
            >
              <div className="font-mono text-xs uppercase tracking-widest text-amber-400">
                SIMULATION PAUSED // TIMER FROZEN
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {adventure.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Your progress (Stage {currentStage.stageIndex + 1}/{expedition.stages.length} •{' '}
                <span className="font-mono text-cyan-300">
                  {formatDuration(totalElapsedSeconds)}
                </span>
                ) is saved in your study slots. Resume right here or return to the Library Shelf
                anytime.
              </p>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    onSetPaused(false);
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-3 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume Study</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    onBackToLibrary();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-2.5 font-mono text-xs text-amber-200 transition hover:bg-amber-500/20"
                >
                  <Library className="h-4 w-4" />
                  <span>Back to Library Menu (Save &amp; Resume Later)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    onSetPaused(false);
                    onResetAdventure();
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 font-mono text-xs text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart Current Chamber</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    onSetPaused(false);
                    setShowGiveUpConfirm(true);
                  }}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/30 px-5 py-2.5 font-mono text-xs text-rose-300 transition hover:bg-rose-950/60"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Give Up &amp; View Worked Solutions</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= GIVE UP CONFIRMATION MODAL ================= */}
      <AnimatePresence>
        {showGiveUpConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setShowGiveUpConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-rose-500/45 bg-[#0a0c1a] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-2.5 font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
                <AlertTriangle className="h-4 w-4" />
                <span>Confirm Give Up</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                End this chamber attempt and reveal worked solutions?
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                Giving up will show the complete answers, hidden clues, and progressive hints for{' '}
                <span className="text-white">{adventure.title}</span> so you can study them and
                retry anytime.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowGiveUpConfirm(false)}
                  className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-mono text-xs text-slate-200 hover:border-slate-500"
                >
                  Keep Solving
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    setShowGiveUpConfirm(false);
                    onGiveUp();
                  }}
                  className="min-h-[42px] rounded-xl border border-rose-400/50 bg-rose-600/80 px-4 py-2 font-mono text-xs font-bold text-white transition hover:bg-rose-500"
                >
                  Reveal Solutions &amp; Exit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= INITIAL MISSION BRIEFING MODAL ================= */}
      <AnimatePresence>
        {showBriefingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-[#070C1A] p-7 shadow-glow-cyan"
            >
              <div className="font-mono text-xs uppercase tracking-widest text-red-400">
                {currentStage.tierLabel.toUpperCase()} // {adventure.theme.toUpperCase()}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {adventure.title}
              </h2>
              <div className="mt-1 font-mono text-xs text-purple-300">
                Sub-Topic Focus: {currentStage.subtopic}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {adventure.storyBriefing}
              </p>

              {currentStage.incomingRelic && (
                <div className="mt-4 rounded-xl border border-amber-500/35 bg-amber-950/25 p-3.5 font-mono text-xs text-amber-200">
                  <span className="font-bold text-amber-300">CARRIED BRIDGE RELIC: </span>
                  {currentStage.incomingRelic.name} ({currentStage.incomingRelic.value}) from{' '}
                  {currentStage.incomingRelic.fromSubtopic}.
                </div>
              )}

              <div className="mt-4 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/90 p-4 font-mono text-xs text-slate-300">
                <div className="font-semibold text-cyan-300">OPERATIONAL PROTOCOL:</div>
                <div>• Tap or click realistic objects in the room scene to investigate them.</div>
                <div>
                  • Start by examining{' '}
                  <span className="text-white">
                    {firstDocObject?.name ?? 'the study archive'}
                  </span>{' '}
                  for hidden clues.
                </div>
                <div>
                  • Inspect and activate collected items to unlock interconnected mechanisms.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.init();
                  sound.setRoomAtmosphere(visualKey, isPowerOnline);
                  sound.click();
                  setShowBriefingModal(false);
                }}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 py-3.5 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110"
              >
                Enter Chamber
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= FINAL ESCAPE CINEMATIC TRANSITION ================= */}
      <AnimatePresence>
        {escapeSequenceActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#030A14]/95 px-6 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-4 text-center"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-500/20 shadow-glow-emerald">
                <ShieldCheck className="h-10 w-10 text-emerald-300" />
              </div>
              <div className="font-mono text-xs uppercase tracking-[0.3em] text-emerald-400">
                ALL {expedition.stages.length} CHAMBER{expedition.stages.length > 1 ? 'S' : ''}{' '}
                CONQUERED // {adventure.sectorCode}
              </div>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Escape Route Open. Exiting {expedition.title}...
              </h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
