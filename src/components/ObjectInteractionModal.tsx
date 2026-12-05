import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Delete,
  DoorOpen,
  FileText,
  HelpCircle,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import {
  AdventureConfig,
  GameProgress,
  InventoryItem,
  ObjectHotspotKind,
  RoomObject,
  RoomVisualKey,
  resolveVisualKey,
} from '../types/game';
import { checkObjectUnlocked } from '../engine/gameEngine';
import { ActiveAttemptFeedback } from '../engine/useGameEngine';
import { ItemIcon } from './ItemIcon';
import { sound } from '../utils/sound';

interface ObjectInteractionModalProps {
  object: RoomObject | null;
  adventure: AdventureConfig;
  progress: GameProgress;
  inventoryItems: InventoryItem[];
  feedback: ActiveAttemptFeedback;
  onClose: () => void;
  onActivateItem: (itemId: string) => void;
  onSubmitAnswer: (puzzleId: string, answer: string) => { solved: boolean; triggersEscape: boolean };
  onRevealHint: (puzzleId: string) => void;
}

function normalizeDisplayText(raw: string): string {
  return raw.replace(/\\n/g, '\n').replace(/\\t/g, '    ');
}

function isMultilineOrCode(text: string): boolean {
  return (
    text.includes('\n') ||
    /^\s{2,}|\b(def |function |for |while |if |class |return |SELECT |const |let )/m.test(text)
  );
}

interface MechanismVisualMeta {
  badge: string;
  borderClass: string;
  accentText: string;
  ctaLabel: string;
  authBanner: string;
  icon: React.FC<{ className?: string }>;
}

function getMechanismMeta(
  kind: ObjectHotspotKind,
  visualKey: RoomVisualKey,
  sectorCode: string
): MechanismVisualMeta {
  if (visualKey === 'medieval') {
    const map: Record<ObjectHotspotKind, MechanismVisualMeta> = {
      documents: {
        badge: 'ANCIENT GRIMOIRE // FIELD ARCHIVES',
        borderClass: 'border-amber-500/45',
        accentText: 'text-amber-300',
        ctaLabel: 'Log Grimoire',
        authBanner: 'ARCHIVE LOGGED',
        icon: FileText,
      },
      generator: {
        badge: 'ALCHEMICAL HEARTH // RESONANCE REGULATOR',
        borderClass: 'border-amber-500/50',
        accentText: 'text-amber-300',
        ctaLabel: 'Ignite & Calibrate',
        authBanner: 'EMBER ALIGNED',
        icon: Zap,
      },
      safe: {
        badge: 'IRON-BOUND RELIC CHEST // RUNE LOCK',
        borderClass: 'border-purple-500/50',
        accentText: 'text-amber-200',
        ctaLabel: 'Unseal Relic Lock',
        authBanner: 'LOCK ENGAGED',
        icon: Lock,
      },
      terminal: {
        badge: `CELESTIAL ORRERY // ${sectorCode}`,
        borderClass: 'border-purple-500/50',
        accentText: 'text-purple-300',
        ctaLabel: 'Align Astral Mechanism',
        authBanner: 'SIGNET MEDALLION AUTHENTICATED',
        icon: Cpu,
      },
      exit_door: {
        badge: 'IRON PORTCULLIS // MULTI-CLUE SEAL',
        borderClass: 'border-emerald-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Verify & Raise Gate',
        authBanner: 'RUNIC SEAL READY',
        icon: DoorOpen,
      },
    };
    return map[kind];
  }

  if (visualKey === 'space') {
    const map: Record<ObjectHotspotKind, MechanismVisualMeta> = {
      documents: {
        badge: 'STAR-CHART DATAPAD // FLIGHT ARCHIVE',
        borderClass: 'border-sky-500/45',
        accentText: 'text-sky-300',
        ctaLabel: 'Log Telemetry',
        authBanner: 'DATAPAD LOGGED',
        icon: FileText,
      },
      generator: {
        badge: 'PLASMA WARP CORE // THRUSTER REGULATOR',
        borderClass: 'border-cyan-500/50',
        accentText: 'text-cyan-300',
        ctaLabel: 'Stabilize Warp Core',
        authBanner: 'CORE REGULATOR',
        icon: Zap,
      },
      safe: {
        badge: 'CRYO-ARMORY STASIS POD // CIPHER LOCK',
        borderClass: 'border-indigo-500/50',
        accentText: 'text-sky-300',
        ctaLabel: 'Release Stasis Seal',
        authBanner: 'POD ACCESS',
        icon: Lock,
      },
      terminal: {
        badge: `HOLO-NAV BRIDGE CLI // ${sectorCode}`,
        borderClass: 'border-purple-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Execute Bridge Override',
        authBanner: 'SECURITY ACCESS: BIO-CHIP AUTHENTICATED',
        icon: Cpu,
      },
      exit_door: {
        badge: 'ORBITAL IRIS AIRLOCK // MULTI-CLUE VERIFICATION',
        borderClass: 'border-emerald-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Verify & Open Airlock',
        authBanner: 'AIRLOCK READY',
        icon: DoorOpen,
      },
    };
    return map[kind];
  }

  if (visualKey === 'mixed') {
    const map: Record<ObjectHotspotKind, MechanismVisualMeta> = {
      documents: {
        badge: 'NEXUS CHRONICLE // DIMENSIONAL ARCHIVE',
        borderClass: 'border-fuchsia-500/45',
        accentText: 'text-fuchsia-300',
        ctaLabel: 'Log Chronicle',
        authBanner: 'CHRONICLE LOGGED',
        icon: FileText,
      },
      generator: {
        badge: 'PRISM RIFT CORE // HARMONIC REGULATOR',
        borderClass: 'border-amber-500/50',
        accentText: 'text-amber-300',
        ctaLabel: 'Harmonize Rift Core',
        authBanner: 'RIFT HARMONIZED',
        icon: Zap,
      },
      safe: {
        badge: 'DIMENSIONAL LOCKBOX // RUNIC CIPHER',
        borderClass: 'border-purple-500/50',
        accentText: 'text-fuchsia-200',
        ctaLabel: 'Unseal Nexus Vault',
        authBanner: 'LOCKBOX ENGAGED',
        icon: Lock,
      },
      terminal: {
        badge: `ASTRAL CONSOLE // ${sectorCode}`,
        borderClass: 'border-cyan-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Align Nexus Matrix',
        authBanner: 'DIMENSIONAL KEY AUTHENTICATED',
        icon: Cpu,
      },
      exit_door: {
        badge: 'DIMENSIONAL PORTAL // MULTI-CLUE SEAL',
        borderClass: 'border-emerald-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Verify & Open Portal',
        authBanner: 'RIFT PORTAL READY',
        icon: DoorOpen,
      },
    };
    return map[kind];
  }

  if (visualKey === 'horror') {
    const map: Record<ObjectHotspotKind, MechanismVisualMeta> = {
      documents: {
        badge: 'ASYLUM CASE LEDGER // SEALED DOSSIER',
        borderClass: 'border-rose-500/45',
        accentText: 'text-rose-300',
        ctaLabel: 'Record Ledger',
        authBanner: 'DOSSIER LOGGED',
        icon: FileText,
      },
      generator: {
        badge: 'ANTIQUE TESLA COIL // VOLTAGE REGULATOR',
        borderClass: 'border-amber-500/50',
        accentText: 'text-amber-300',
        ctaLabel: 'Stabilize Discharge',
        authBanner: 'COIL ACTIVE',
        icon: Zap,
      },
      safe: {
        badge: 'RELIQUARY SAFE // COMBINATION DIAL',
        borderClass: 'border-rose-500/50',
        accentText: 'text-rose-300',
        ctaLabel: 'Unlock Reliquary',
        authBanner: 'SAFE ENGAGED',
        icon: Lock,
      },
      terminal: {
        badge: `REEL-TO-REEL OSCILLOSCOPE // ${sectorCode}`,
        borderClass: 'border-purple-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Decode Tape Signal',
        authBanner: 'KEY AUTHENTICATED — TAPE DECK ACTIVE',
        icon: Cpu,
      },
      exit_door: {
        badge: 'CHAINED GOTHIC DOORS // MULTI-CLUE SEAL',
        borderClass: 'border-emerald-500/50',
        accentText: 'text-emerald-300',
        ctaLabel: 'Verify & Break Chains',
        authBanner: 'EXIT READY',
        icon: DoorOpen,
      },
    };
    return map[kind];
  }

  // Default: Abandoned Laboratory
  const labMap: Record<ObjectHotspotKind, MechanismVisualMeta> = {
    documents: {
      badge: 'FIELD DOSSIER // INSPECTABLE NOTES',
      borderClass: 'border-amber-500/40',
      accentText: 'text-amber-300',
      ctaLabel: 'Log Dossier',
      authBanner: 'DOSSIER LOGGED',
      icon: FileText,
    },
    generator: {
      badge: 'POWER REGULATOR // CALIBRATION CONSOLE',
      borderClass: 'border-cyan-500/50',
      accentText: 'text-cyan-300',
      ctaLabel: 'Calibrate Regulator',
      authBanner: 'CONDUIT READY',
      icon: Zap,
    },
    safe: {
      badge: 'REINFORCED VAULT // LOCK MECHANISM',
      borderClass: 'border-sky-500/50',
      accentText: 'text-sky-300',
      ctaLabel: 'Unlock Vault Solenoid',
      authBanner: 'SOLENOID POWERED',
      icon: Lock,
    },
    terminal: {
      badge: `MAINFRAME CLI // root@${sectorCode.toLowerCase()}:~$`,
      borderClass: 'border-purple-500/50',
      accentText: 'text-emerald-300',
      ctaLabel: 'Run Override Command',
      authBanner: 'SECURITY ACCESS: KEYCARD AUTHENTICATED',
      icon: Cpu,
    },
    exit_door: {
      badge: 'AIRLOCK SEAL // MULTI-CLUE VERIFICATION',
      borderClass: 'border-emerald-500/50',
      accentText: 'text-emerald-300',
      ctaLabel: 'Verify & Unseal Exit',
      authBanner: 'EXIT OVERRIDE READY',
      icon: DoorOpen,
    },
  };
  return labMap[kind];
}

export const ObjectInteractionModal: React.FC<ObjectInteractionModalProps> = ({
  object,
  adventure,
  progress,
  inventoryItems,
  feedback,
  onClose,
  onActivateItem,
  onSubmitAnswer,
  onRevealHint,
}) => {
  const [answerInput, setAnswerInput] = useState<string>('');
  const [activeClueItemId, setActiveClueItemId] = useState<string | null>(null);
  const [justActivated, setJustActivated] = useState<boolean>(false);

  useEffect(() => {
    setAnswerInput('');
    setActiveClueItemId(null);
    setJustActivated(false);
  }, [object?.id]);

  if (!object) return null;

  const visualKey = resolveVisualKey(adventure.theme);
  const mech = getMechanismMeta(object.kind, visualKey, adventure.sectorCode);
  const MechIcon = mech.icon;
  const unlockState = checkObjectUnlocked(object, progress);
  const puzzle = object.puzzleId ? adventure.puzzles[object.puzzleId] : null;
  const isPuzzleSolved = puzzle ? progress.solvedPuzzleIds.includes(puzzle.id) : false;
  const hintsRevealedCount = puzzle ? progress.hintsRevealedByPuzzle[puzzle.id] ?? 0 : 0;
  const wrongAttempts = puzzle ? progress.incorrectAttemptsByPuzzle[puzzle.id] ?? 0 : 0;

  // Check if player owns required inventory items but has not yet explicitly inserted/activated them
  const activatedIds = progress.activatedItemIds ?? [];
  const pendingActivationItems: InventoryItem[] = unlockState.unlocked
    ? (object.prerequisite?.requiredItemIds ?? [])
        .filter((id) => !activatedIds.includes(id))
        .map((id) => adventure.items[id])
        .filter((item): item is InventoryItem => Boolean(item))
    : [];

  const requiresExplicitActivation = pendingActivationItems.length > 0 && !isPuzzleSolved;

  const handleActivateRequired = (itemId: string) => {
    sound.init();
    sound.cardSwipe();
    onActivateItem(itemId);
    setJustActivated(true);
    window.setTimeout(() => setJustActivated(false), 900);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!puzzle || !answerInput.trim()) return;
    sound.init();
    const res = onSubmitAnswer(puzzle.id, answerInput);
    if (res.solved) {
      if (puzzle.id === adventure.powerSourcePuzzleId) {
        sound.powerUp();
      } else if (res.triggersEscape) {
        sound.doorEscape();
      } else {
        sound.unlockSuccess();
      }
    } else {
      sound.error();
    }
  };

  const handleKeypadDigit = (digit: string) => {
    if (answerInput.length >= 6) return;
    sound.init();
    sound.keypadTone(Number(digit) || 0);
    setAnswerInput((prev) => prev + digit);
  };

  const handleKeypadBackspace = () => {
    sound.click();
    setAnswerInput((prev) => prev.slice(0, -1));
  };

  const activeClueItem = inventoryItems.find((i) => i.id === activeClueItemId) ?? null;
  const formattedFormula = puzzle ? normalizeDisplayText(puzzle.formulaDisplay) : '';
  const formulaIsCode = isMultilineOrCode(formattedFormula);

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-2 backdrop-blur-md sm:items-center sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-[#080D1C] shadow-[0_0_60px_rgba(6,182,212,0.18)] ${mech.borderClass} ${
            justActivated || feedback.status === 'success' ? 'animate-unlock-flash' : ''
          }`}
        >
          {/* Mechanism Header Bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#080D1C]/95 px-4 py-3.5 backdrop-blur sm:px-6">
            <div className="min-w-0 pr-3">
              <div
                className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest sm:text-[11px] ${mech.accentText}`}
              >
                <MechIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{mech.badge}</span>
              </div>
              <h2 className="mt-0.5 truncate font-display text-lg font-bold text-white sm:text-xl">
                {object.examineTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.click();
                onClose();
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-400 transition hover:border-cyan-400/50 hover:text-white active:scale-95"
              aria-label="Close inspection panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="space-y-4 p-4 sm:p-5">
            {/* Narrative Observation */}
            <div className="space-y-1.5 text-sm leading-relaxed text-slate-300">
              {object.examineNarrative.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Clue Callout (Field Notes / Documents) */}
            {unlockState.unlocked && object.clueCallout && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-950/15 p-4">
                <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{object.clueCallout.label}</span>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-amber-500/20 bg-slate-950/80 p-3 font-mono text-xs leading-relaxed text-amber-100">
                  {normalizeDisplayText(object.clueCallout.content)}
                </pre>
                {object.kind === 'documents' && (
                  <p className="mt-2 font-mono text-[11px] text-cyan-300">
                    ✓ Saved to your Field Inventory for reference at any locked mechanism.
                  </p>
                )}
              </div>
            )}

            {/* CASE 1: PREREQUISITES NOT MET (LOCKED) */}
            {!unlockState.unlocked && object.prerequisite && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-amber-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                      ACCESS DENIED // {object.prerequisite.blockedHintBadge}
                    </div>
                    <p className="text-sm leading-relaxed text-amber-100/90">
                      {object.prerequisite.blockedMessage}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 1B: PLAYER OWNS REQUIRED ITEM -> EXPLICIT HARDWARE ACTIVATION STEP */}
            {requiresExplicitActivation && (
              <div className="space-y-3 rounded-xl border border-purple-500/40 bg-purple-950/20 p-4 sm:p-5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-purple-300">
                  <ShieldCheck className="h-4 w-4 text-purple-400" />
                  <span>CLEARANCE ARTIFACT ACTIVATION REQUIRED</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  You carry the required item in your inventory. Inspect its clue data and activate
                  it here to unlock this mechanism:
                </p>
                <div className="space-y-2.5">
                  {pendingActivationItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-xl border border-purple-400/30 bg-slate-950/85 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-purple-400/30 bg-purple-500/10">
                          <ItemIcon itemId={item.id} themeKey={visualKey} size={24} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] text-purple-300">
                            {item.shortCode}
                          </div>
                          <div className="font-display text-sm font-semibold text-white">
                            {item.name}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">{item.description}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleActivateRequired(item.id)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-glow-purple transition hover:brightness-110 active:scale-95"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Insert &amp; Activate</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CASE 2: UNLOCKED & ACTIVATED PUZZLE INTERFACE */}
            {unlockState.unlocked && !requiresExplicitActivation && puzzle && (
              <div
                className={`space-y-4 rounded-xl border p-4 sm:p-5 ${
                  object.kind === 'terminal'
                    ? 'border-emerald-500/35 bg-[#040B0D]'
                    : 'border-slate-800 bg-slate-950/85'
                }`}
              >
                {/* Terminal Security Banner */}
                {object.kind === 'terminal' && (
                  <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 font-mono text-[11px] text-emerald-300">
                    <span className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5" />
                      <span>{mech.authBanner}</span>
                    </span>
                    <span className="hidden text-emerald-400/80 sm:inline">
                      {adventure.sectorCode}
                    </span>
                  </div>
                )}

                {/* Final Exit Door Multi-Clue Banner */}
                {object.kind === 'exit_door' && !isPuzzleSolved && (
                  <div className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-cyan-950/25 px-3 py-2 font-mono text-[11px] text-cyan-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      FINAL VERIFICATION: Combine hidden clues from your collected inventory items
                      below.
                    </span>
                  </div>
                )}

                {/* Puzzle Top Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 pb-3">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-purple-400">
                      CONCEPT // {puzzle.concept}
                    </span>
                    <h3 className="font-display text-base font-semibold text-white sm:text-lg">
                      {puzzle.title}
                    </h3>
                  </div>
                  {isPuzzleSolved ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      VERIFIED
                    </span>
                  ) : (
                    wrongAttempts > 0 && (
                      <span className="font-mono text-xs text-amber-400">
                        Attempts: {wrongAttempts}
                      </span>
                    )
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-400">{puzzle.narrativeContext}</p>

                {/* Challenge & Multiline Code / Math Display Box */}
                <div className="rounded-xl border border-cyan-500/30 bg-[#050914] p-3.5 sm:p-4">
                  <p className="text-sm font-medium leading-relaxed text-slate-100">
                    {puzzle.questionPrompt}
                  </p>
                  <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/95 p-3 sm:p-3.5">
                    {formulaIsCode ? (
                      <pre className="overflow-x-auto whitespace-pre text-left font-mono text-xs leading-relaxed text-cyan-200 sm:text-sm">
                        <code>{formattedFormula}</code>
                      </pre>
                    ) : (
                      <div className="overflow-x-auto whitespace-pre-wrap text-center font-mono text-sm font-semibold tracking-wide text-cyan-300 sm:text-base">
                        {formattedFormula}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Inventory Clue Reference Bar inside Modal */}
                {inventoryItems.length > 0 && !isPuzzleSolved && (
                  <div className="space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:text-[11px]">
                      Inspect Collected Clues &amp; Artifacts:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {inventoryItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            sound.click();
                            setActiveClueItemId((prev) => (prev === item.id ? null : item.id));
                          }}
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition active:scale-95 ${
                            activeClueItemId === item.id
                              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                              : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <ItemIcon itemId={item.id} themeKey={visualKey} size={18} />
                          <span>{item.name}</span>
                        </button>
                      ))}
                    </div>
                    {activeClueItem && (
                      <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-cyan-500/30 bg-slate-900/95 p-3 font-mono text-xs leading-relaxed text-cyan-100">
                        {normalizeDisplayText(activeClueItem.clueDetails)}
                      </pre>
                    )}
                  </div>
                )}

                {/* Puzzle Input Controls */}
                {!isPuzzleSolved ? (
                  <form onSubmit={handleFormSubmit} className="space-y-3.5">
                    {puzzle.inputType === 'keypad' ? (
                      /* Tactile Numeric Vault Keypad UI */
                      <div className="mx-auto max-w-xs space-y-2.5 rounded-xl border border-slate-800 bg-[#070C18] p-3.5">
                        <div className="flex items-center justify-between rounded-lg border border-cyan-500/40 bg-slate-950 px-3.5 py-2.5">
                          <span className="font-mono text-[10px] uppercase text-slate-500">
                            {puzzle.unitLabel || 'PIN'}
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={answerInput}
                            onChange={(e) => setAnswerInput(e.target.value)}
                            placeholder={puzzle.inputPlaceholder}
                            className="w-28 bg-transparent text-right font-mono text-lg font-bold tracking-[0.25em] text-cyan-300 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                            <button
                              key={digit}
                              type="button"
                              onClick={() => handleKeypadDigit(digit)}
                              className="min-h-[44px] rounded-lg border border-slate-800 bg-slate-900 py-2 font-mono text-base font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/15 active:scale-95"
                            >
                              {digit}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              sound.click();
                              setAnswerInput('');
                            }}
                            className="min-h-[44px] rounded-lg border border-slate-800 bg-slate-900/70 py-2 font-mono text-xs text-slate-400 hover:text-white active:scale-95"
                          >
                            CLR
                          </button>
                          <button
                            type="button"
                            onClick={() => handleKeypadDigit('0')}
                            className="min-h-[44px] rounded-lg border border-slate-800 bg-slate-900 py-2 font-mono text-base font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/15 active:scale-95"
                          >
                            0
                          </button>
                          <button
                            type="button"
                            onClick={handleKeypadBackspace}
                            className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 py-2 text-slate-400 hover:text-white active:scale-95"
                            aria-label="Backspace"
                          >
                            <Delete className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={!answerInput.trim()}
                          className="min-h-[44px] w-full rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-white shadow-glow-cyan transition hover:brightness-110 active:scale-95 disabled:opacity-40"
                        >
                          {mech.ctaLabel}
                        </button>
                      </div>
                    ) : (
                      /* Calibration / CLI / Verification Input */
                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <div className="relative flex-1">
                          {object.kind === 'terminal' && (
                            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-emerald-400">
                              $&gt;
                            </span>
                          )}
                          <input
                            type="text"
                            inputMode={puzzle.inputType === 'numeric' ? 'decimal' : 'text'}
                            value={answerInput}
                            onChange={(e) => setAnswerInput(e.target.value)}
                            placeholder={puzzle.inputPlaceholder}
                            autoFocus
                            className={`min-h-[48px] w-full rounded-xl border bg-slate-900 py-3 pr-20 font-mono text-base text-white placeholder-slate-500 focus:outline-none ${
                              object.kind === 'terminal'
                                ? 'border-emerald-500/40 pl-10 focus:border-emerald-400'
                                : 'border-slate-700 pl-4 focus:border-cyan-400'
                            }`}
                          />
                          {puzzle.unitLabel && (
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                              {puzzle.unitLabel}
                            </span>
                          )}
                        </div>
                        <button
                          type="submit"
                          disabled={!answerInput.trim()}
                          className="min-h-[48px] rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-3 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110 active:scale-95 disabled:opacity-40"
                        >
                          {mech.ctaLabel}
                        </button>
                      </div>
                    )}
                  </form>
                ) : (
                  /* Solved Confirmation Banner */
                  <div className="animate-unlock-flash rounded-xl border border-emerald-500/45 bg-emerald-950/35 p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <div className="space-y-1">
                        <div className="font-mono text-xs font-bold text-emerald-300">
                          {puzzle.unlockedReadout ?? 'MECHANISM UNLOCKED'}
                        </div>
                        <p className="text-xs leading-relaxed text-emerald-100/90">
                          {puzzle.successMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Feedback Toast */}
                {feedback.status === 'error' && !isPuzzleSolved && (
                  <div className="animate-shake-error flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/30 p-3.5 text-xs text-red-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{feedback.message}</span>
                  </div>
                )}

                {/* Progressive 3-Tier Hint System */}
                {!isPuzzleSolved && (
                  <div className="border-t border-slate-800/80 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-400">
                        Progressive Hints ({hintsRevealedCount}/{puzzle.hints.length})
                      </span>
                      {hintsRevealedCount < puzzle.hints.length && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.click();
                            onRevealHint(puzzle.id);
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 px-3.5 py-1.5 font-mono text-xs text-purple-300 transition hover:border-purple-400 hover:bg-purple-500/20 active:scale-95"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>Decode Hint {hintsRevealedCount + 1}</span>
                        </button>
                      )}
                    </div>

                    {hintsRevealedCount > 0 && (
                      <div className="mt-3 space-y-2">
                        {puzzle.hints.slice(0, hintsRevealedCount).map((hintText, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-purple-500/25 bg-purple-950/20 px-3.5 py-2.5 text-xs leading-relaxed text-purple-100"
                          >
                            <span className="mr-2 font-mono font-bold text-purple-400">
                              [HINT {idx + 1}]
                            </span>
                            {hintText}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Footer Dismiss */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onClose();
                }}
                className="min-h-[42px] rounded-lg border border-slate-700 bg-slate-900 px-5 py-2 font-mono text-xs text-slate-300 transition hover:border-slate-500 hover:text-white active:scale-95"
              >
                Return to Room
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
