import {
  AdventureConfig,
  AdventureCustomizationMeta,
  EscapeDebriefSummary,
  GameProgress,
  MultiStageExpedition,
  RoomObject,
  SavedStudySlot,
} from '../types/game';

export const STORAGE_KEY = 'escape_reality_progress_v1';
export const ADVENTURE_STORAGE_KEY = 'escape_reality_active_adventure_v1';
export const SAVE_SLOTS_STORAGE_KEY = 'escape_reality_save_slots_v2';
export const MAX_SAVE_SLOTS = 3;

export function loadSaveSlots(): SavedStudySlot[] {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedStudySlot[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s) => Boolean(s && s.slotId && s.expedition && Array.isArray(s.expedition.stages) && s.expedition.stages.length > 0))
      .sort((a, b) => new Date(b.savedAtIso).getTime() - new Date(a.savedAtIso).getTime())
      .slice(0, MAX_SAVE_SLOTS);
  } catch {
    return [];
  }
}

export function upsertSaveSlot(slot: SavedStudySlot): SavedStudySlot[] {
  try {
    const existing = loadSaveSlots().filter((s) => s.slotId !== slot.slotId);
    const next = [slot, ...existing].slice(0, MAX_SAVE_SLOTS);
    localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [slot];
  }
}

export function deleteSaveSlot(slotId: string): SavedStudySlot[] {
  try {
    const next = loadSaveSlots().filter((s) => s.slotId !== slotId);
    localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function loadSavedAdventure(): AdventureConfig | null {
  try {
    const raw = localStorage.getItem(ADVENTURE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdventureConfig;
    if (parsed && parsed.id && parsed.puzzles && parsed.objects) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveAdventure(adventure: AdventureConfig): void {
  try {
    localStorage.setItem(ADVENTURE_STORAGE_KEY, JSON.stringify(adventure));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function createInitialProgress(
  adventure: AdventureConfig,
  customization?: Partial<AdventureCustomizationMeta>
): GameProgress {
  return {
    adventureId: adventure.id,
    customization: {
      difficulty: customization?.difficulty ?? adventure.difficulty,
      theme: customization?.theme ?? adventure.theme,
      sourceTitle:
        customization?.sourceTitle ?? `${adventure.subject} Study Material`,
      sourcePreview: customization?.sourcePreview,
    },
    startedAtIso: new Date().toISOString(),
    elapsedSeconds: 0,
    inspectedObjectIds: [],
    solvedPuzzleIds: [],
    inventoryItemIds: [],
    activatedItemIds: [],
    incorrectAttemptsByPuzzle: {},
    hintsRevealedByPuzzle: {},
    eventLog: [`[SYS] Lockdown initiated in ${adventure.sectorCode}. Auxiliary power offline.`],
    isCompleted: false,
  };
}

export function loadSavedProgress(expectedAdventureId: string): GameProgress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameProgress;
    if (parsed && parsed.adventureId === expectedAdventureId) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearSavedProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Evaluates whether all prerequisites for an interactive room object are satisfied.
 */
export function checkObjectUnlocked(
  obj: RoomObject,
  progress: GameProgress
): { unlocked: boolean; missingReasons: string[] } {
  const prereq = obj.prerequisite;
  if (!prereq) {
    return { unlocked: true, missingReasons: [] };
  }

  const missing: string[] = [];

  if (prereq.requiredPuzzleIds) {
    for (const pid of prereq.requiredPuzzleIds) {
      if (!progress.solvedPuzzleIds.includes(pid)) {
        missing.push(`Solve prerequisite system (${pid})`);
      }
    }
  }

  if (prereq.requiredItemIds) {
    for (const itemId of prereq.requiredItemIds) {
      if (!progress.inventoryItemIds.includes(itemId)) {
        missing.push(`Requires inventory item (${itemId})`);
      }
    }
  }

  if (prereq.requiredInspectedObjectIds) {
    for (const oid of prereq.requiredInspectedObjectIds) {
      if (!progress.inspectedObjectIds.includes(oid)) {
        missing.push(`Inspect clue source (${oid})`);
      }
    }
  }

  return {
    unlocked: missing.length === 0,
    missingReasons: missing,
  };
}

/**
 * Normalizes user puzzle input so answers like " 27 ", "+27", "27.0" validate cleanly.
 */
export function validatePuzzleAnswer(rawInput: string, acceptedAnswers: string[]): boolean {
  const cleaned = rawInput.trim().toLowerCase().replace(/\s+/g, '');
  if (!cleaned) return false;

  for (const ans of acceptedAnswers) {
    const target = ans.trim().toLowerCase().replace(/\s+/g, '');
    if (cleaned === target) return true;

    const numInput = Number(cleaned);
    const numTarget = Number(target);
    if (!Number.isNaN(numInput) && !Number.isNaN(numTarget) && target.length === cleaned.length) {
      if (Math.abs(numInput - numTarget) < 1e-9) return true;
    }
  }

  // Also allow numeric equivalence when input is NOT a fixed-length PIN keypad with leading zeros
  const firstTarget = acceptedAnswers[0]?.trim() ?? '';
  if (!firstTarget.startsWith('0')) {
    const numInput = Number(cleaned);
    const numTarget = Number(firstTarget);
    if (!Number.isNaN(numInput) && !Number.isNaN(numTarget) && Math.abs(numInput - numTarget) < 1e-9) {
      return true;
    }
  }

  return false;
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeDebriefSummary(
  adventure: AdventureConfig,
  progress: GameProgress
): EscapeDebriefSummary {
  const puzzleList = Object.values(adventure.puzzles);

  let totalIncorrectAttempts = 0;
  let totalHintsUsed = 0;

  const conceptsDemonstrated = puzzleList.map((puzzle) => {
    const attempts = progress.incorrectAttemptsByPuzzle[puzzle.id] ?? 0;
    const hintsUsed = progress.hintsRevealedByPuzzle[puzzle.id] ?? 0;
    totalIncorrectAttempts += attempts;
    totalHintsUsed += hintsUsed;

    return {
      concept: puzzle.concept,
      puzzleTitle: puzzle.title,
      attempts,
      hintsUsed,
      cleanMastery: attempts === 0 && hintsUsed === 0,
    };
  });

  const conceptsForRevision = puzzleList
    .filter((puzzle) => {
      const attempts = progress.incorrectAttemptsByPuzzle[puzzle.id] ?? 0;
      const hintsUsed = progress.hintsRevealedByPuzzle[puzzle.id] ?? 0;
      return attempts > 0 || hintsUsed > 0;
    })
    .map((puzzle) => {
      const attempts = progress.incorrectAttemptsByPuzzle[puzzle.id] ?? 0;
      const hintsUsed = progress.hintsRevealedByPuzzle[puzzle.id] ?? 0;
      const parts: string[] = [];
      if (attempts > 0) parts.push(`${attempts} incorrect attempt${attempts > 1 ? 's' : ''}`);
      if (hintsUsed > 0) parts.push(`${hintsUsed} progressive hint${hintsUsed > 1 ? 's' : ''} consulted`);
      return {
        concept: puzzle.concept,
        subConcepts: puzzle.subConcepts,
        reason: parts.join(' & '),
      };
    });

  // Offer a constructive subject-aware next step when all puzzles were solved cleanly
  if (conceptsForRevision.length === 0) {
    conceptsForRevision.push({
      concept: `Further Exploration in ${adventure.subject}`,
      subConcepts: [
        'All four chamber challenges were solved independently without hints or errors.',
        `Try increasing difficulty beyond ${adventure.difficulty} or uploading new ${adventure.subject} material.`,
      ],
      reason: 'No revision gaps detected during this run.',
    });
  }

  let efficiencyGrade: 'S' | 'A' | 'B' | 'C' = 'S';
  const penalty = totalIncorrectAttempts * 2 + totalHintsUsed;
  if (penalty === 0 && progress.elapsedSeconds <= 480) {
    efficiencyGrade = 'S';
  } else if (penalty <= 2) {
    efficiencyGrade = 'A';
  } else if (penalty <= 5) {
    efficiencyGrade = 'B';
  } else {
    efficiencyGrade = 'C';
  }

  return {
    totalSeconds: progress.elapsedSeconds,
    formattedTime: formatDuration(progress.elapsedSeconds),
    totalIncorrectAttempts,
    totalHintsUsed,
    efficiencyGrade,
    conceptsDemonstrated,
    conceptsForRevision,
  };
}

/**
 * Computes an aggregate educational debrief across ALL stages of a multi-stage expedition.
 */
export function computeExpeditionDebriefSummary(
  expedition: MultiStageExpedition,
  stageProgressMap: Record<number, GameProgress>
): EscapeDebriefSummary {
  let totalSeconds = 0;
  let totalIncorrectAttempts = 0;
  let totalHintsUsed = 0;
  const conceptsDemonstrated: EscapeDebriefSummary['conceptsDemonstrated'] = [];
  const conceptsForRevision: EscapeDebriefSummary['conceptsForRevision'] = [];

  for (const stage of expedition.stages) {
    const prog = stageProgressMap[stage.stageIndex];
    if (!prog) continue;
    totalSeconds += prog.elapsedSeconds;

    for (const puzzle of Object.values(stage.adventure.puzzles)) {
      const attempts = prog.incorrectAttemptsByPuzzle[puzzle.id] ?? 0;
      const hintsUsed = prog.hintsRevealedByPuzzle[puzzle.id] ?? 0;
      totalIncorrectAttempts += attempts;
      totalHintsUsed += hintsUsed;

      conceptsDemonstrated.push({
        concept: puzzle.concept,
        puzzleTitle: puzzle.title,
        stageLabel:
          expedition.stages.length > 1
            ? `Stage ${stage.stageIndex + 1}: ${stage.subtopic}`
            : undefined,
        attempts,
        hintsUsed,
        cleanMastery: attempts === 0 && hintsUsed === 0,
      });

      if (attempts > 0 || hintsUsed > 0) {
        const parts: string[] = [];
        if (attempts > 0) parts.push(`${attempts} incorrect attempt${attempts > 1 ? 's' : ''}`);
        if (hintsUsed > 0) parts.push(`${hintsUsed} progressive hint${hintsUsed > 1 ? 's' : ''} consulted`);
        conceptsForRevision.push({
          concept: puzzle.concept,
          subConcepts: puzzle.subConcepts,
          reason:
            expedition.stages.length > 1
              ? `Stage ${stage.stageIndex + 1} (${stage.subtopic}) — ${parts.join(' & ')}`
              : parts.join(' & '),
        });
      }
    }
  }

  if (conceptsForRevision.length === 0) {
    conceptsForRevision.push({
      concept: `Further Exploration in ${expedition.subject}`,
      subConcepts: [
        `All ${conceptsDemonstrated.length} challenges across ${expedition.stages.length} chamber${
          expedition.stages.length > 1 ? 's' : ''
        } were solved independently without hints or errors.`,
        `Try increasing difficulty beyond ${expedition.difficulty} or uploading new ${expedition.subject} material.`,
      ],
      reason: 'No revision gaps detected during this expedition.',
    });
  }

  let efficiencyGrade: 'S' | 'A' | 'B' | 'C' = 'S';
  const penalty = totalIncorrectAttempts * 2 + totalHintsUsed;
  const targetBudget = 480 * expedition.stages.length;
  if (penalty === 0 && totalSeconds <= targetBudget) {
    efficiencyGrade = 'S';
  } else if (penalty <= 2 * expedition.stages.length) {
    efficiencyGrade = 'A';
  } else if (penalty <= 5 * expedition.stages.length) {
    efficiencyGrade = 'B';
  } else {
    efficiencyGrade = 'C';
  }

  return {
    totalSeconds,
    formattedTime: formatDuration(totalSeconds),
    totalIncorrectAttempts,
    totalHintsUsed,
    efficiencyGrade,
    conceptsDemonstrated,
    conceptsForRevision,
  };
}
