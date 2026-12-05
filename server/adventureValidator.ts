import {
  AdventureConfig,
  InventoryItem,
  Puzzle,
  RoomObject,
} from '../src/types/game.ts';
import {
  checkObjectUnlocked,
  createInitialProgress,
  validatePuzzleAnswer,
} from '../src/engine/gameEngine.ts';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  adventure: AdventureConfig;
}

const REQUIRED_OBJECT_IDS = [
  'obj-documents',
  'obj-generator',
  'obj-safe',
  'obj-terminal',
  'obj-exit-door',
] as const;

const REQUIRED_PUZZLE_IDS = [
  'puzzle-generator',
  'puzzle-safe',
  'puzzle-terminal',
  'puzzle-exit-door',
] as const;

/**
 * Validates schema integrity, normalizes input types (e.g. ensuring keypad puzzles
 * only use keypad UI when the answer is purely digits 0-9), and simulates a full
 * player walkthrough from initial state to verify 100% solvability.
 */
export function validateAndNormalizeAdventure(raw: AdventureConfig): ValidationResult {
  const errors: string[] = [];
  const adventure: AdventureConfig = structuredClone(raw);

  if (!adventure.id || !adventure.title || !adventure.storyBriefing) {
    errors.push('Missing top-level adventure metadata (id, title, or storyBriefing).');
  }

  // 1. Validate required objects exist for the 2D Laboratory scene
  const objectMap = new Map<string, RoomObject>();
  for (const obj of adventure.objects ?? []) {
    objectMap.set(obj.id, obj);
  }
  for (const reqObjId of REQUIRED_OBJECT_IDS) {
    if (!objectMap.has(reqObjId)) {
      errors.push(`Missing required scene object: ${reqObjId}`);
    }
  }

  // 2. Validate puzzles, answers, hints, and reward items
  for (const pid of REQUIRED_PUZZLE_IDS) {
    const puzzle: Puzzle | undefined = adventure.puzzles?.[pid];
    if (!puzzle) {
      errors.push(`Missing required puzzle: ${pid}`);
      continue;
    }

    if (!puzzle.questionPrompt?.trim()) {
      errors.push(`Puzzle ${pid} is missing questionPrompt.`);
    }
    if (!puzzle.formulaDisplay?.trim()) {
      puzzle.formulaDisplay = puzzle.title || 'SYSTEM CHALLENGE';
    }

    // Filter non-empty answers and ensure string normalization
    puzzle.acceptedAnswers = (puzzle.acceptedAnswers ?? [])
      .map((a) => String(a).trim())
      .filter((a) => a.length > 0);

    if (puzzle.acceptedAnswers.length === 0) {
      errors.push(`Puzzle ${pid} has no valid acceptedAnswers.`);
    }

    // Ensure keypad UI is ONLY used when primary answer is 1-6 digits (0-9)
    if (puzzle.inputType === 'keypad') {
      const primaryAns = puzzle.acceptedAnswers[0] ?? '';
      if (!/^\d{1,6}$/.test(primaryAns)) {
        puzzle.inputType = 'code';
        puzzle.inputPlaceholder = 'Enter vault code...';
      }
    }

    // Ensure exactly 3 progressive hints
    const rawHints = Array.isArray(puzzle.hints) ? puzzle.hints.filter(Boolean) : [];
    while (rawHints.length < 3) {
      rawHints.push(`Review the clue details and verify your calculation for ${puzzle.concept}.`);
    }
    puzzle.hints = [rawHints[0], rawHints[1], rawHints[2]];

    // Verify all reward items exist in adventure.items
    for (const itemId of puzzle.rewardItemIds ?? []) {
      if (!adventure.items?.[itemId]) {
        errors.push(`Puzzle ${pid} references missing reward item: ${itemId}`);
      }
    }
  }

  // 3. Verify object inspection item references & prerequisite references
  for (const obj of adventure.objects ?? []) {
    for (const itemId of obj.grantsItemIdsOnInspect ?? []) {
      const item: InventoryItem | undefined = adventure.items?.[itemId];
      if (!item) {
        errors.push(`Object ${obj.id} grants missing item: ${itemId}`);
      }
    }
    if (obj.puzzleId && !adventure.puzzles?.[obj.puzzleId]) {
      errors.push(`Object ${obj.id} references missing puzzle: ${obj.puzzleId}`);
    }
    for (const reqPid of obj.prerequisite?.requiredPuzzleIds ?? []) {
      if (!adventure.puzzles?.[reqPid]) {
        errors.push(`Object ${obj.id} prerequisite references unknown puzzle: ${reqPid}`);
      }
    }
    for (const reqIid of obj.prerequisite?.requiredItemIds ?? []) {
      if (!adventure.items?.[reqIid]) {
        errors.push(`Object ${obj.id} prerequisite references unknown item: ${reqIid}`);
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, adventure };
  }

  // 4. Full BFS Dependency & Solvability Simulation
  const simProgress = createInitialProgress(adventure);
  let madeProgress = true;
  let escaped = false;
  let guard = 0;

  while (madeProgress && guard < 25) {
    madeProgress = false;
    guard++;

    for (const obj of adventure.objects) {
      const unlockCheck = checkObjectUnlocked(obj, simProgress);
      if (!unlockCheck.unlocked) continue;

      // Inspect object & collect inspection items
      if (!simProgress.inspectedObjectIds.includes(obj.id)) {
        simProgress.inspectedObjectIds.push(obj.id);
        madeProgress = true;
      }

      for (const itemId of obj.grantsItemIdsOnInspect ?? []) {
        if (!simProgress.inventoryItemIds.includes(itemId)) {
          simProgress.inventoryItemIds.push(itemId);
          madeProgress = true;
        }
      }

      // Attempt attached puzzle using primary acceptedAnswer
      if (obj.puzzleId && !simProgress.solvedPuzzleIds.includes(obj.puzzleId)) {
        const puzzle = adventure.puzzles[obj.puzzleId];
        const candidateAnswer = puzzle.acceptedAnswers[0];
        if (!validatePuzzleAnswer(candidateAnswer, puzzle.acceptedAnswers)) {
          errors.push(
            `Puzzle ${puzzle.id} primary answer "${candidateAnswer}" failed engine answer validator.`
          );
          break;
        }

        simProgress.solvedPuzzleIds.push(puzzle.id);
        madeProgress = true;

        for (const rewardId of puzzle.rewardItemIds ?? []) {
          if (!simProgress.inventoryItemIds.includes(rewardId)) {
            simProgress.inventoryItemIds.push(rewardId);
          }
        }

        if (obj.isFinalExit) {
          escaped = true;
        }
      }
    }
  }

  for (const pid of REQUIRED_PUZZLE_IDS) {
    if (!simProgress.solvedPuzzleIds.includes(pid)) {
      errors.push(`Unreachable/unsolvable puzzle in dependency chain: ${pid}`);
    }
  }

  if (!escaped) {
    errors.push('Final exit door could not be unlocked and solved from initial state.');
  }

  return {
    valid: errors.length === 0,
    errors,
    adventure,
  };
}
