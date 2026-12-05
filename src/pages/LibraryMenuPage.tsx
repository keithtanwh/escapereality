import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  FileText,
  Flame,
  FlaskConical,
  HelpCircle,
  Layers,
  Loader2,
  Play,
  Rocket,
  Skull,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AdventureCustomizationMeta,
  BookShelfSelection,
  DifficultyLevel,
  MultiStageExpedition,
  SavedStudySlot,
  StageCountPreference,
  StudySourceDraft,
} from '../types/game';
import { BOOK_COVER_IMAGES } from '../data/bookCovers';
import { buildDemoExpedition } from '../data/demoExpedition';
import { formatDuration } from '../engine/gameEngine';
import { sound } from '../utils/sound';

interface LibraryMenuPageProps {
  studyDraft: StudySourceDraft;
  saveSlots: SavedStudySlot[];
  onBackToLanding: () => void;
  onResumeSlot: (slotId: string) => void;
  onLaunchExpedition: (
    expedition: MultiStageExpedition,
    meta: AdventureCustomizationMeta
  ) => void;
}

interface BookVolume {
  selection: BookShelfSelection;
  fullTitle: string;
  editionTag: string;
  locationCode: string;
  accent: string;
  description: string;
  interactablesPreview: string[];
  icon: React.ReactNode;
}

const VOLUMES: BookVolume[] = [
  {
    selection: 'Abandoned Laboratory',
    fullTitle: 'Abandoned Laboratory',
    editionTag: 'VOLUME I',
    locationCode: 'SECTOR 09 // RESEARCH BAY',
    accent: '#22d3ee',
    description:
      'Wake inside a dimly lit abandoned research bay. Calibrate the copper-coil turbine generator, crack the recessed vault safe, authenticate the dual-CRT workstation, and unseal the blast airlock.',
    interactablesPreview: [
      'Turbine Generator',
      'Wall Vault Safe',
      'Dual-CRT Terminal',
      'Armored Blast Airlock',
    ],
    icon: <FlaskConical className="h-5 w-5 text-cyan-300" />,
  },
  {
    selection: 'Arcane Medieval Keep',
    fullTitle: 'Arcane Medieval Keep',
    editionTag: 'VOLUME II',
    locationCode: 'ALDRIC WING // CITADEL',
    accent: '#fbbf24',
    description:
      'Step beneath moonlit gothic arches. Rekindle the alchemical cauldron hearth, unlock the iron-bound oak relic chest, align the brass celestial orrery, and raise the portcullis gate.',
    interactablesPreview: [
      'Alchemical Hearth',
      'Iron-Bound Relic Chest',
      'Celestial Brass Orrery',
      'Gothic Portcullis Gate',
    ],
    icon: <Flame className="h-5 w-5 text-amber-300" />,
  },
  {
    selection: 'Orbital Space Station',
    fullTitle: 'Orbital Space Station',
    editionTag: 'VOLUME III',
    locationCode: 'DECK HELIOS // ORBITAL',
    accent: '#38bdf8',
    description:
      'Drift above a glowing nebula aboard Deck Helios. Stabilize the vertical plasma warp core, unseal the cryo-armory stasis pod, authorize the holographic bridge console, and open the iris airlock.',
    interactablesPreview: [
      'Plasma Warp Core',
      'Cryo-Armory Stasis Pod',
      'Holo-Nav Bridge Console',
      'Circular Iris Airlock',
    ],
    icon: <Rocket className="h-5 w-5 text-sky-300" />,
  },
  {
    selection: 'Haunted Asylum Study',
    fullTitle: 'Haunted Asylum Study',
    editionTag: 'VOLUME IV',
    locationCode: 'WARD IV // PARLOR',
    accent: '#f43f5e',
    description:
      'Storm lightning splits the barred parlor windows. Stabilize the antique copper Tesla coil, crack the cast-iron reliquary safe, decode the reel-to-reel oscilloscope, and shatter the exit chains.',
    interactablesPreview: [
      'Antique Tesla Coil',
      'Claw-Foot Reliquary Safe',
      'Reel-to-Reel Oscilloscope',
      'Chained Gothic Doors',
    ],
    icon: <Skull className="h-5 w-5 text-rose-300" />,
  },
  {
    selection: 'Mixed Realities',
    fullTitle: 'Mixed Realities Nexus',
    editionTag: 'VOLUME V',
    locationCode: 'NEXUS RIFT // MULTIVERSE',
    accent: '#e879f9',
    description:
      'Step into a surreal dimensional rift where marble archives, brass clockwork, plasma conduits, and cosmic nebula sanctuaries collide across 3 bespoke chambers.',
    interactablesPreview: [
      'Clockwork Prism Dynamo',
      'Holographic Astrolabe',
      'Runic Titanium Lockbox',
      'Dimensional Rift Portal',
    ],
    icon: <Sparkles className="h-5 w-5 text-fuchsia-300" />,
  },
  {
    selection: 'Surprise Reality',
    fullTitle: 'Mystery Reality Volume',
    editionTag: 'VOLUME VI',
    locationCode: 'ARCHIVE RANDOMIZER',
    accent: '#34d399',
    description:
      'Let the Archive secretly select one of the five bespoke realistic worlds—each with unique Level 1, Level 2, and Exam Boss chambers.',
    interactablesPreview: [
      'Random Bespoke World',
      '3 Unique Stage Rooms',
      'Gemini 4 Hydrogen Powered',
      'Unexpected Atmosphere',
    ],
    icon: <HelpCircle className="h-5 w-5 text-emerald-300" />,
  },
];

const DIFFICULTIES: {
  id: DifficultyLevel;
  label: string;
  desc: string;
}[] = [
  {
    id: 'Beginner',
    label: 'Beginner',
    desc: 'Direct derivations & generous hints.',
  },
  {
    id: 'Intermediate',
    label: 'Intermediate',
    desc: 'Applied multi-step clue chaining.',
  },
  {
    id: 'Advanced',
    label: 'Advanced',
    desc: 'Exam-boss synthesis & mastery checks.',
  },
];

const STAGE_OPTIONS: {
  id: StageCountPreference;
  label: string;
  desc: string;
}[] = [
  {
    id: 'auto',
    label: 'Auto (Recommended)',
    desc: 'Automatically splits into 1–3 linked sub-topic rooms based on topic breadth.',
  },
  {
    id: 1,
    label: '1 Chamber',
    desc: 'Focused single-room sprint covering core concepts.',
  },
  {
    id: 2,
    label: '2 Linked Rooms',
    desc: 'Stage 1 Foundations → Stage 2 Application with bridge relic.',
  },
  {
    id: 3,
    label: '3 Linked Rooms',
    desc: 'Foundations → Application → Final Exam Boss Chamber.',
  },
];

export const LibraryMenuPage: React.FC<LibraryMenuPageProps> = ({
  studyDraft,
  saveSlots,
  onBackToLanding,
  onResumeSlot,
  onLaunchExpedition,
}) => {
  const [hoveredSelection, setHoveredSelection] = useState<BookShelfSelection | null>(null);
  const [previewSelection, setPreviewSelection] =
    useState<BookShelfSelection>('Abandoned Laboratory');
  const [selectingBook, setSelectingBook] = useState<BookShelfSelection | null>(null);
  const [openedBook, setOpenedBook] = useState<BookVolume | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [stagePref, setStagePref] = useState<StageCountPreference>('auto');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewVolume =
    VOLUMES.find((v) => v.selection === previewSelection) ?? VOLUMES[0];
  const latestActiveSave = saveSlots.find((s) => !s.isExpeditionCompleted);

  const handleSelectBook = (vol: BookVolume) => {
    if (selectingBook || isGenerating) return;
    sound.init();
    sound.pickup();
    setErrorMsg(null);
    setSelectingBook(vol.selection);
    window.setTimeout(() => {
      setSelectingBook(null);
      setOpenedBook(vol);
    }, 520);
  };

  const handleLaunch = async (forceDemo: boolean) => {
    if (!openedBook || isGenerating) return;
    const useDemo = forceDemo || Boolean(studyDraft.isDemoQuickStart);

    setErrorMsg(null);
    setIsGenerating(true);
    setGenerationStep(
      useDemo
        ? 'Preparing linked predefined Demo chambers & bridge relics...'
        : 'Gemini 4 Hydrogen is breaking down sub-topics & synthesizing linked escape rooms in parallel...'
    );

    try {
      const response = await fetch('/api/adventures/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: useDemo ? 'demo' : 'gemini',
          difficulty,
          themeSelection: openedBook.selection,
          stageCountPreference: stagePref,
          sourceTitle: useDemo
            ? 'DEMO MODE: Predefined Calculus Chronicle'
            : studyDraft.sourceTitle,
          pdfBase64: useDemo ? undefined : studyDraft.pdfBase64,
          textContent: useDemo ? undefined : studyDraft.textContent,
          precomputedOutline: useDemo ? undefined : studyDraft.outlinePreview,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.expedition) {
        throw new Error(payload?.error || 'Failed to generate escape room with Gemini 4 Hydrogen.');
      }

      const expedition = payload.expedition as MultiStageExpedition;
      const firstStage = expedition.stages[0];
      setGenerationStep('Validated puzzle chains & relics — entering Chamber I...');
      sound.unlockSuccess();
      onLaunchExpedition(expedition, {
        difficulty,
        theme: firstStage.theme,
        sourceTitle: expedition.sourceTitle,
        sourcePreview:
          !useDemo && studyDraft.textContent
            ? studyDraft.textContent.slice(0, 240)
            : undefined,
      });
    } catch (err) {
      if (useDemo) {
        const offlineDemo = buildDemoExpedition(
          openedBook.selection,
          difficulty,
          stagePref,
          (adv) => adv
        );
        onLaunchExpedition(offlineDemo, {
          difficulty,
          theme: offlineDemo.stages[0].theme,
          sourceTitle: offlineDemo.sourceTitle,
        });
      } else {
        sound.error();
        const rawMsg = err instanceof Error ? err.message : 'Gemini 4 Hydrogen generation failed.';
        setErrorMsg(
          /failed to fetch|networkerror/i.test(rawMsg)
            ? 'Cannot reach the Escape Reality backend on port 8080. Make sure the server is running via "npm run dev" (both client and server).'
            : rawMsg
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="library-screen">
      <div className="library-lamp-cone" />

      {/* Top Library Navigation Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 pt-5 md:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sound.click();
              onBackToLanding();
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-500/30 bg-[#1a100c]/85 px-4 py-2 font-mono text-xs text-amber-100 backdrop-blur transition hover:border-amber-400/60 hover:bg-[#271812]"
          >
            <ArrowLeft className="h-4 w-4 text-amber-400" />
            <span>Back to Study Material</span>
          </button>

          <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#19100c]/85 px-3.5 py-2 backdrop-blur">
            <FileText className="h-4 w-4 shrink-0 text-amber-400" />
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300/90">
                {studyDraft.isDemoQuickStart
                  ? 'PREDEFINED DEMO MODE'
                  : studyDraft.inputMode === 'pdf'
                  ? 'LOADED PDF • GEMINI 4 HYDROGEN'
                  : 'LOADED NOTES • GEMINI 4 HYDROGEN'}
              </div>
              <div className="max-w-[240px] truncate text-xs font-semibold text-white sm:max-w-[340px]">
                {studyDraft.sourceTitle}
              </div>
            </div>
          </div>
        </div>

        {latestActiveSave && (
          <button
            type="button"
            onClick={() => {
              sound.init();
              sound.click();
              onResumeSlot(latestActiveSave.slotId);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-semibold text-emerald-200 shadow-glow-emerald transition hover:bg-emerald-500/30"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>
              Resume Latest: Stage {latestActiveSave.currentStageIndex + 1}/
              {latestActiveSave.expedition.stages.length} (
              {formatDuration(latestActiveSave.totalElapsedSeconds)})
            </span>
          </button>
        )}
      </header>

      {/* Center Zoomed-In 3D Perspective Bookshelf Showcase */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-6">
        <div className="mb-2 text-center">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400">
            THE ARCHIVE LIBRARY // STEP 2 OF 2
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-wider text-amber-50 sm:text-4xl">
            CHOOSE A REALITY FROM THE SHELF
          </h1>
          <p className="mt-1 text-xs text-amber-100/70 sm:text-sm">
            Hover a volume to preview its realm, then click to choose linked sub-topic stages and
            step inside.
          </p>
        </div>

        {/* 3D Perspective Bookshelf with 6 Illustrated Book Covers */}
        <div className="bookshelf-3d-stage">
          <div className="bookshelf-3d-ledge">
            <div className="books-cover-grid">
              {VOLUMES.map((vol) => {
                const isHovered = hoveredSelection === vol.selection;
                const isSelecting = selectingBook === vol.selection;
                return (
                  <button
                    key={vol.selection}
                    type="button"
                    aria-label={`Select ${vol.fullTitle}`}
                    className={`book-cover-card ${isHovered ? 'is-hovered' : ''} ${
                      isSelecting ? 'is-selecting' : ''
                    }`}
                    style={
                      {
                        '--bg-image': BOOK_COVER_IMAGES[vol.selection],
                      } as React.CSSProperties
                    }
                    onMouseEnter={() => {
                      sound.hover();
                      setHoveredSelection(vol.selection);
                      setPreviewSelection(vol.selection);
                    }}
                    onMouseLeave={() => setHoveredSelection(null)}
                    onFocus={() => {
                      setHoveredSelection(vol.selection);
                      setPreviewSelection(vol.selection);
                    }}
                    onBlur={() => setHoveredSelection(null)}
                    onClick={() => handleSelectBook(vol)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Reading Desk Preview Plaque beneath the Shelf */}
        <div className="relative z-10 mt-2 flex w-full max-w-4xl flex-col items-start justify-between gap-4 rounded-2xl border border-amber-500/30 bg-[#140d0a]/90 p-5 shadow-2xl backdrop-blur-md md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-950/90"
              style={{ border: `1.5px solid ${previewVolume.accent}` }}
            >
              {previewVolume.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <strong
                  className="font-display text-base font-bold sm:text-lg"
                  style={{ color: previewVolume.accent }}
                >
                  {previewVolume.fullTitle}
                </strong>
                <span className="font-mono text-[10px] uppercase tracking-widest text-amber-200/60">
                  CLICK VOLUME TO OPEN
                </span>
              </div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                {previewVolume.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 md:max-w-[260px] md:justify-end">
            {previewVolume.interactablesPreview.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-200"
                style={{ border: `1px solid ${previewVolume.accent}44` }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </main>

      {/* Open 2-Page Book Spread Modal upon Selecting a Volume */}
      {openedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
          onClick={() => {
            if (!isGenerating) setOpenedBook(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-amber-500/40 bg-[#0b1020] shadow-[0_25px_80px_rgba(0,0,0,0.85)] md:grid-cols-2"
          >
            {/* Left Book Page: World Lore & Interactables */}
            <div className="flex flex-col justify-between border-b border-slate-800 bg-gradient-to-br from-[#19121a] via-[#100e1c] to-[#080c18] p-6 md:border-b-0 md:border-r md:p-7">
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <span
                    className="rounded-full bg-white/5 px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest"
                    style={{
                      border: `1px solid ${openedBook.accent}`,
                      color: openedBook.accent,
                    }}
                  >
                    {openedBook.editionTag}
                  </span>
                  <span className="font-mono text-[10px] tracking-widest text-slate-400">
                    {openedBook.locationCode}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold text-amber-50">
                  {openedBook.fullTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {openedBook.description}
                </p>

                <div className="mt-5">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-400">
                    Realistic Mechanisms Inside
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {openedBook.interactablesPreview.map((item) => (
                      <div
                        key={item}
                        className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200"
                      >
                        • {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5 font-mono text-[11px] text-slate-400">
                <div className="text-cyan-300">ACTIVE STUDY MATERIAL:</div>
                <div className="mt-0.5 truncate text-slate-200">{studyDraft.sourceTitle}</div>
                {studyDraft.outlinePreview && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {studyDraft.outlinePreview.stages.map((st, idx) => (
                      <span
                        key={idx}
                        className="rounded border border-purple-500/35 bg-purple-500/15 px-2 py-0.5 text-[10px] text-purple-200"
                      >
                        S{idx + 1}: {st.subtopic}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Book Page: Sub-Topic Stages + Difficulty + Launch */}
            <div className="flex flex-col justify-between bg-[#080D1C] p-6 md:p-7">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                    <Layers className="h-4 w-4 text-cyan-400" />
                    <span>1. Sub-Topic Linked Stages</span>
                  </div>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setOpenedBook(null)}
                    className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white disabled:opacity-40"
                    aria-label="Close volume"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {STAGE_OPTIONS.map((opt) => {
                    const selected = stagePref === opt.id;
                    return (
                      <button
                        key={String(opt.id)}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => {
                          sound.click();
                          setStagePref(opt.id);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          selected
                            ? 'border-cyan-400/75 bg-cyan-500/15 shadow-glow-cyan'
                            : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-display text-xs font-semibold text-white">
                          {opt.label}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-purple-300">
                    <Sliders className="h-3.5 w-3.5 text-purple-400" />
                    <span>2. Base Difficulty</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTIES.map((d) => {
                      const selected = difficulty === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => {
                            sound.click();
                            setDifficulty(d.id);
                          }}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            selected
                              ? 'border-purple-400/75 bg-purple-500/15 shadow-glow-purple'
                              : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                          }`}
                        >
                          <div className="font-display text-xs font-semibold text-white">
                            {d.label}
                          </div>
                          <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{d.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-xs leading-relaxed text-red-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => void handleLaunch(Boolean(studyDraft.isDemoQuickStart))}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-5 py-3.5 font-display text-sm font-semibold text-white shadow-glow-cyan transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Synthesizing Linked Chambers...</span>
                    </>
                  ) : studyDraft.isDemoQuickStart ? (
                    <>
                      <BookOpen className="h-4 w-4" />
                      <span>Launch Predefined Demo Expedition</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Synthesize &amp; Enter (Gemini 4 Hydrogen)</span>
                    </>
                  )}
                </button>

                {isGenerating && (
                  <p className="animate-pulse text-center font-mono text-[11px] text-cyan-300">
                    {generationStep}
                  </p>
                )}

                {!studyDraft.isDemoQuickStart && (
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => void handleLaunch(true)}
                    className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2 font-mono text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                    <span>DEMO MODE: Play Predefined Calculus Chronicle Instead</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
