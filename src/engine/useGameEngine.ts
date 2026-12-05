import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AdventureConfig,
  AdventureCustomizationMeta,
  GameProgress,
  InventoryItem,
  RoomObject,
} from '../types/game';
import {
  checkObjectUnlocked,
  clearSavedProgress,
  computeDebriefSummary,
  createInitialProgress,
  loadSavedProgress,
  saveProgress,
  validatePuzzleAnswer,
} from './gameEngine';

export interface ActiveAttemptFeedback {
  status: 'idle' | 'error' | 'success';
  message?: string;
}

export function useGameEngine(adventure: AdventureConfig) {
  const [progress, setProgress] = useState<GameProgress>(() => {
    return loadSavedProgress(adventure.id) ?? createInitialProgress(adventure);
  });

  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [inspectedItem, setInspectedItem] = useState<InventoryItem | null>(null);
  const [newlyAcquiredItem, setNewlyAcquiredItem] = useState<InventoryItem | null>(null);
  const [feedback, setFeedback] = useState<ActiveAttemptFeedback>({ status: 'idle' });
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);

  // Persist to localStorage whenever progress updates
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Auto-dismiss newly acquired item toast after 4 seconds
  useEffect(() => {
    if (!newlyAcquiredItem) return;
    const timer = window.setTimeout(() => {
      setNewlyAcquiredItem(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [newlyAcquiredItem]);

  // Live 1-second mission timer while gameplay is active and incomplete
  useEffect(() => {
    if (progress.isCompleted || isTimerPaused) return;

    const handle = window.setInterval(() => {
      setProgress((prev) => {
        if (prev.isCompleted) return prev;
        return {
          ...prev,
          elapsedSeconds: prev.elapsedSeconds + 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(handle);
  }, [progress.isCompleted, isTimerPaused]);

  const startNewAdventure = useCallback(
    (
      customization?: Partial<AdventureCustomizationMeta>,
      overrideAdventure?: AdventureConfig
    ) => {
      const targetAdventure = overrideAdventure ?? adventure;
      clearSavedProgress();
      const fresh = createInitialProgress(targetAdventure, customization);
      setProgress(fresh);
      setSelectedObjectId(null);
      setInspectedItem(null);
      setNewlyAcquiredItem(null);
      setFeedback({ status: 'idle' });
      setIsTimerPaused(false);
    },
    [adventure]
  );

  const restoreProgress = useCallback((nextProgress: GameProgress) => {
    setProgress(nextProgress);
    setSelectedObjectId(null);
    setInspectedItem(null);
    setNewlyAcquiredItem(null);
    setFeedback({ status: 'idle' });
    setIsTimerPaused(false);
  }, []);

  const hasExistingSave = useMemo(() => {
    return (
      progress.inspectedObjectIds.length > 0 ||
      progress.solvedPuzzleIds.length > 0 ||
      progress.elapsedSeconds > 5
    );
  }, [progress]);

  const isPowerOnline = useMemo(() => {
    return progress.solvedPuzzleIds.includes(adventure.powerSourcePuzzleId);
  }, [progress.solvedPuzzleIds, adventure.powerSourcePuzzleId]);

  const inventoryItems = useMemo(() => {
    return progress.inventoryItemIds
      .map((id) => adventure.items[id])
      .filter((item): item is InventoryItem => Boolean(item));
  }, [progress.inventoryItemIds, adventure.items]);

  const selectedObject: RoomObject | null = useMemo(() => {
    if (!selectedObjectId) return null;
    return adventure.objects.find((o) => o.id === selectedObjectId) ?? null;
  }, [selectedObjectId, adventure.objects]);

  const openObject = useCallback(
    (objectId: string) => {
      const target = adventure.objects.find((o) => o.id === objectId);
      if (!target) return;

      setFeedback({ status: 'idle' });
      setSelectedObjectId(objectId);

      setProgress((prev) => {
        const unlockCheck = checkObjectUnlocked(target, prev);
        const alreadyInspected = prev.inspectedObjectIds.includes(objectId);
        const nextInspected = alreadyInspected
          ? prev.inspectedObjectIds
          : [...prev.inspectedObjectIds, objectId];

        let nextInventory = [...prev.inventoryItemIds];
        let grantedNew: InventoryItem | null = null;
        const nextLog = [...prev.eventLog];

        if (!alreadyInspected) {
          nextLog.unshift(`[SCAN] Examined ${target.name}.`);
        }

        // Grant inspection items if unlocked
        if (unlockCheck.unlocked && target.grantsItemIdsOnInspect) {
          for (const itemId of target.grantsItemIdsOnInspect) {
            if (!nextInventory.includes(itemId)) {
              nextInventory.push(itemId);
              const itemObj = adventure.items[itemId];
              if (itemObj) {
                grantedNew = itemObj;
                nextLog.unshift(`[ITEM] Acquired ${itemObj.name}.`);
              }
            }
          }
        }

        if (grantedNew) {
          setNewlyAcquiredItem(grantedNew);
        }

        return {
          ...prev,
          inspectedObjectIds: nextInspected,
          inventoryItemIds: nextInventory,
          eventLog: nextLog.slice(0, 12),
        };
      });
    },
    [adventure]
  );

  const closeObjectModal = useCallback(() => {
    setSelectedObjectId(null);
    setFeedback({ status: 'idle' });
  }, []);

  const submitPuzzleAnswer = useCallback(
    (puzzleId: string, rawAnswer: string): { solved: boolean; triggersEscape: boolean } => {
      const puzzle = adventure.puzzles[puzzleId];
      if (!puzzle) return { solved: false, triggersEscape: false };

      const isCorrect = validatePuzzleAnswer(rawAnswer, puzzle.acceptedAnswers);

      if (!isCorrect) {
        setFeedback({
          status: 'error',
          message:
            'VERIFICATION REJECTED — Input does not match system expectations. Inspect your collected clues or decode a progressive hint.',
        });
        setProgress((prev) => ({
          ...prev,
          incorrectAttemptsByPuzzle: {
            ...prev.incorrectAttemptsByPuzzle,
            [puzzleId]: (prev.incorrectAttemptsByPuzzle[puzzleId] ?? 0) + 1,
          },
          eventLog: [`[WARN] Incorrect input on ${puzzle.title}.`, ...prev.eventLog].slice(0, 12),
        }));
        return { solved: false, triggersEscape: false };
      }

      // Correct answer!
      const linkedObject = adventure.objects.find((o) => o.puzzleId === puzzleId);
      const triggersEscape = Boolean(linkedObject?.isFinalExit);

      setFeedback({
        status: 'success',
        message: puzzle.successMessage,
      });

      setProgress((prev) => {
        const alreadySolved = prev.solvedPuzzleIds.includes(puzzleId);
        const nextSolved = alreadySolved
          ? prev.solvedPuzzleIds
          : [...prev.solvedPuzzleIds, puzzleId];

        const nextInventory = [...prev.inventoryItemIds];
        let grantedItem: InventoryItem | null = null;
        const nextLog = [...prev.eventLog];

        if (!alreadySolved) {
          nextLog.unshift(`[SOLVED] ${puzzle.title} verified!`);
        }

        for (const rewardId of puzzle.rewardItemIds) {
          if (!nextInventory.includes(rewardId)) {
            nextInventory.push(rewardId);
            const itemObj = adventure.items[rewardId];
            if (itemObj) {
              grantedItem = itemObj;
              nextLog.unshift(`[ITEM] Acquired ${itemObj.name}.`);
            }
          }
        }

        if (grantedItem) {
          setNewlyAcquiredItem(grantedItem);
        }

        return {
          ...prev,
          solvedPuzzleIds: nextSolved,
          inventoryItemIds: nextInventory,
          eventLog: nextLog.slice(0, 12),
          isCompleted: triggersEscape ? true : prev.isCompleted,
          completedAtIso: triggersEscape ? new Date().toISOString() : prev.completedAtIso,
        };
      });

      return { solved: true, triggersEscape };
    },
    [adventure]
  );

  const activateItem = useCallback(
    (itemId: string) => {
      const itemObj = adventure.items[itemId];
      setProgress((prev) => {
        const current = prev.activatedItemIds ?? [];
        if (current.includes(itemId)) return prev;
        return {
          ...prev,
          activatedItemIds: [...current, itemId],
          eventLog: [
            `[AUTH] Activated ${itemObj?.name ?? itemId}.`,
            ...prev.eventLog,
          ].slice(0, 12),
        };
      });
    },
    [adventure.items]
  );

  const revealNextHint = useCallback(
    (puzzleId: string) => {
      const puzzle = adventure.puzzles[puzzleId];
      if (!puzzle) return;

      setProgress((prev) => {
        const currentRevealed = prev.hintsRevealedByPuzzle[puzzleId] ?? 0;
        if (currentRevealed >= puzzle.hints.length) return prev;
        const nextCount = currentRevealed + 1;
        return {
          ...prev,
          hintsRevealedByPuzzle: {
            ...prev.hintsRevealedByPuzzle,
            [puzzleId]: nextCount,
          },
          eventLog: [
            `[HINT] Decoded Tier-${nextCount} hint for ${puzzle.title}.`,
            ...prev.eventLog,
          ].slice(0, 12),
        };
      });
    },
    [adventure.puzzles]
  );

  const revealGlobalContextualHint = useCallback(() => {
    // Find the next unsolved puzzle in logical progression and open its object or reveal a hint
    const nextObject = adventure.objects.find((obj) => {
      if (!obj.puzzleId) {
        return !progress.inspectedObjectIds.includes(obj.id);
      }
      const unlock = checkObjectUnlocked(obj, progress);
      return unlock.unlocked && !progress.solvedPuzzleIds.includes(obj.puzzleId);
    });

    if (nextObject) {
      openObject(nextObject.id);
      if (nextObject.puzzleId) {
        revealNextHint(nextObject.puzzleId);
      }
    }
  }, [adventure.objects, progress, openObject, revealNextHint]);

  const debriefSummary = useMemo(() => {
    return computeDebriefSummary(adventure, progress);
  }, [adventure, progress]);

  return {
    progress,
    hasExistingSave,
    isPowerOnline,
    inventoryItems,
    selectedObject,
    inspectedItem,
    newlyAcquiredItem,
    feedback,
    debriefSummary,
    setIsTimerPaused,
    startNewAdventure,
    restoreProgress,
    openObject,
    closeObjectModal,
    setInspectedItem,
    dismissNewlyAcquiredItem: () => setNewlyAcquiredItem(null),
    activateItem,
    submitPuzzleAnswer,
    revealNextHint,
    revealGlobalContextualHint,
  };
}
