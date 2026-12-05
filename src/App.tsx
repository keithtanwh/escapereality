import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdventureConfig,
  AdventureCustomizationMeta,
  AppScreen,
  GameProgress,
  MultiStageExpedition,
  SavedStudySlot,
  StudySourceDraft,
} from './types/game';
import { CALCULUS_LAB_ADVENTURE } from './data/calculusLabAdventure';
import {
  computeExpeditionDebriefSummary,
  createInitialProgress,
  deleteSaveSlot,
  loadSaveSlots,
  loadSavedAdventure,
  saveActiveAdventure,
  upsertSaveSlot,
} from './engine/gameEngine';
import { useGameEngine } from './engine/useGameEngine';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { LandingPage } from './pages/LandingPage';
import { LibraryMenuPage } from './pages/LibraryMenuPage';
import { EscapeRoomPage } from './pages/EscapeRoomPage';
import { CompletionPage } from './pages/CompletionPage';
import { GiveUpPage } from './pages/GiveUpPage';

function wrapSingleAdventureAsExpedition(adv: AdventureConfig): MultiStageExpedition {
  return {
    id: `exp-single-${adv.id}`,
    title: adv.title,
    subject: adv.subject,
    sourceTitle: `${adv.subject} Study Material`,
    difficulty: adv.difficulty,
    themeSelection: adv.theme === 'Lost Spaceship'
      ? 'Orbital Space Station'
      : adv.theme === 'Detective Investigation'
      ? 'Haunted Asylum Study'
      : adv.theme,
    isDemo: true,
    topicBreadthSummary: 'Single-chamber escape study session.',
    stages: [
      {
        stageIndex: 0,
        totalStages: 1,
        tierLabel: 'Chamber I • Foundations',
        subtopic: adv.subject,
        theme: adv.theme,
        adventure: adv,
      },
    ],
  };
}

export const App: React.FC = () => {
  const [saveSlots, setSaveSlots] = useState<SavedStudySlot[]>(() => loadSaveSlots());

  const [activeSlotId, setActiveSlotId] = useState<string | null>(() => {
    const slots = loadSaveSlots();
    return slots[0]?.slotId ?? null;
  });

  const [activeExpedition, setActiveExpedition] = useState<MultiStageExpedition>(() => {
    const slots = loadSaveSlots();
    if (slots[0]?.expedition) return slots[0].expedition;
    const legacyAdv = loadSavedAdventure() ?? CALCULUS_LAB_ADVENTURE;
    return wrapSingleAdventureAsExpedition(legacyAdv);
  });

  const [currentStageIndex, setCurrentStageIndex] = useState<number>(() => {
    const slots = loadSaveSlots();
    return slots[0]?.currentStageIndex ?? 0;
  });

  const [stageProgressMap, setStageProgressMap] = useState<Record<number, GameProgress>>(() => {
    const slots = loadSaveSlots();
    return slots[0]?.stageProgressMap ?? {};
  });

  const [completedStageIndices, setCompletedStageIndices] = useState<number[]>(() => {
    const slots = loadSaveSlots();
    return slots[0]?.completedStageIndices ?? [];
  });

  const currentStage =
    activeExpedition.stages[currentStageIndex] ?? activeExpedition.stages[0];
  const activeAdventure = currentStage.adventure;

  const engine = useGameEngine(activeAdventure);

  const [studyDraft, setStudyDraft] = useState<StudySourceDraft | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [screen, setScreen] = useState<AppScreen>('landing');

  // Keep latest stageProgressMap ref so we can compute total elapsed & persist cleanly
  const stageProgressRef = useRef(stageProgressMap);
  stageProgressRef.current = stageProgressMap;

  // Pause mission timer whenever user is NOT actively playing or explicitly paused
  useEffect(() => {
    engine.setIsTimerPaused(screen !== 'gameplay' || isPaused);
  }, [screen, isPaused, engine.setIsTimerPaused]);

  // Sync live active chamber progress into stageProgressMap & up to 3 localStorage save slots
  useEffect(() => {
    if (!activeSlotId) return;
    if (engine.progress.adventureId !== activeAdventure.id) return;

    const nextMap: Record<number, GameProgress> = {
      ...stageProgressRef.current,
      [currentStageIndex]: engine.progress,
    };
    setStageProgressMap(nextMap);

    const nextCompleted = engine.progress.isCompleted && !completedStageIndices.includes(currentStageIndex)
      ? [...completedStageIndices, currentStageIndex]
      : completedStageIndices;
    if (nextCompleted !== completedStageIndices) {
      setCompletedStageIndices(nextCompleted);
    }

    const totalElapsed = Object.values(nextMap).reduce(
      (sum, prog) => sum + (prog?.elapsedSeconds ?? 0),
      0
    );
    const isAllDone =
      activeExpedition.stages.every((_, idx) => nextCompleted.includes(idx));

    const updatedSlots = upsertSaveSlot({
      slotId: activeSlotId,
      savedAtIso: new Date().toISOString(),
      expedition: activeExpedition,
      currentStageIndex,
      stageProgressMap: nextMap,
      completedStageIndices: nextCompleted,
      totalElapsedSeconds: totalElapsed,
      isExpeditionCompleted: isAllDone,
    });
    setSaveSlots(updatedSlots);
  }, [
    engine.progress,
    activeSlotId,
    activeAdventure.id,
    activeExpedition,
    currentStageIndex,
  ]);

  const totalElapsedSeconds = useMemo(() => {
    return Object.entries(stageProgressMap).reduce((sum, [idxStr, prog]) => {
      const idx = Number(idxStr);
      if (idx === currentStageIndex && engine.progress.adventureId === activeAdventure.id) {
        return sum + engine.progress.elapsedSeconds;
      }
      return sum + (prog?.elapsedSeconds ?? 0);
    }, 0) || engine.progress.elapsedSeconds;
  }, [stageProgressMap, currentStageIndex, engine.progress, activeAdventure.id]);

  const expeditionDebriefSummary = useMemo(() => {
    const mergedMap: Record<number, GameProgress> = {
      ...stageProgressMap,
      [currentStageIndex]: engine.progress,
    };
    return computeExpeditionDebriefSummary(activeExpedition, mergedMap);
  }, [activeExpedition, stageProgressMap, currentStageIndex, engine.progress]);

  const handleLaunchExpedition = (
    expedition: MultiStageExpedition,
    meta: AdventureCustomizationMeta
  ) => {
    const firstStage = expedition.stages[0];
    const newSlotId = `slot-${Date.now()}`;
    const initialProg = createInitialProgress(firstStage.adventure, {
      ...meta,
      theme: firstStage.theme,
    });

    saveActiveAdventure(firstStage.adventure);
    setActiveExpedition(expedition);
    setCurrentStageIndex(0);
    setCompletedStageIndices([]);
    setStageProgressMap({ 0: initialProg });
    setActiveSlotId(newSlotId);

    const updatedSlots = upsertSaveSlot({
      slotId: newSlotId,
      savedAtIso: new Date().toISOString(),
      expedition,
      currentStageIndex: 0,
      stageProgressMap: { 0: initialProg },
      completedStageIndices: [],
      totalElapsedSeconds: 0,
      isExpeditionCompleted: false,
    });
    setSaveSlots(updatedSlots);

    engine.restoreProgress(initialProg);
    setIsPaused(false);
    setScreen('gameplay');
  };

  const handleResumeSlot = (slotId: string) => {
    const slot = saveSlots.find((s) => s.slotId === slotId);
    if (!slot) return;

    const stageIdx = Math.min(slot.currentStageIndex, slot.expedition.stages.length - 1);
    const targetStage = slot.expedition.stages[stageIdx];
    const targetProgress =
      slot.stageProgressMap[stageIdx] ??
      createInitialProgress(targetStage.adventure, {
        difficulty: targetStage.adventure.difficulty,
        theme: targetStage.theme,
        sourceTitle: slot.expedition.sourceTitle,
      });

    saveActiveAdventure(targetStage.adventure);
    setActiveSlotId(slot.slotId);
    setActiveExpedition(slot.expedition);
    setCurrentStageIndex(stageIdx);
    setStageProgressMap(slot.stageProgressMap);
    setCompletedStageIndices(slot.completedStageIndices);
    engine.restoreProgress(targetProgress);
    setIsPaused(false);
    setScreen('gameplay');
  };

  const handleDeleteSlot = (slotId: string) => {
    const next = deleteSaveSlot(slotId);
    setSaveSlots(next);
    if (activeSlotId === slotId) {
      setActiveSlotId(null);
    }
  };

  const handleAdvanceToNextStage = () => {
    const nextIdx = currentStageIndex + 1;
    const nextStage = activeExpedition.stages[nextIdx];
    if (!nextStage) {
      setScreen('completion');
      return;
    }

    const nextProgress =
      stageProgressMap[nextIdx] ??
      createInitialProgress(nextStage.adventure, {
        difficulty: nextStage.adventure.difficulty,
        theme: nextStage.theme,
        sourceTitle: activeExpedition.sourceTitle,
      });

    saveActiveAdventure(nextStage.adventure);
    setCurrentStageIndex(nextIdx);
    setStageProgressMap((prev) => ({ ...prev, [nextIdx]: nextProgress }));
    engine.restoreProgress(nextProgress);
    setIsPaused(false);
  };

  const handleReplayCurrentStage = () => {
    const fresh = createInitialProgress(activeAdventure, {
      difficulty: activeAdventure.difficulty,
      theme: currentStage.theme,
      sourceTitle: activeExpedition.sourceTitle,
    });
    setStageProgressMap((prev) => ({ ...prev, [currentStageIndex]: fresh }));
    setCompletedStageIndices((prev) => prev.filter((i) => i !== currentStageIndex));
    engine.restoreProgress(fresh);
    setIsPaused(false);
    setScreen('gameplay');
  };

  const handleReplayFullExpedition = () => {
    const firstStage = activeExpedition.stages[0];
    const fresh = createInitialProgress(firstStage.adventure, {
      difficulty: firstStage.adventure.difficulty,
      theme: firstStage.theme,
      sourceTitle: activeExpedition.sourceTitle,
    });
    saveActiveAdventure(firstStage.adventure);
    setCurrentStageIndex(0);
    setCompletedStageIndices([]);
    setStageProgressMap({ 0: fresh });
    engine.restoreProgress(fresh);
    setIsPaused(false);
    setScreen('gameplay');
  };

  const handleBackToLibrary = () => {
    setIsPaused(false);
    if (studyDraft) {
      setScreen('library');
    } else if (activeExpedition.isDemo) {
      setStudyDraft({
        inputMode: 'text',
        sourceTitle: activeExpedition.sourceTitle,
        isDemoQuickStart: true,
      });
      setScreen('library');
    } else {
      // Respect gated entry when no PDF/notes draft is currently loaded in memory
      setScreen('landing');
    }
  };

  const handleGiveUp = () => {
    setIsPaused(false);
    engine.closeObjectModal();
    setScreen('gave_up');
  };

  return (
    <div className="relative min-h-screen bg-[#040711] text-slate-100">
      {screen !== 'library' && <AtmosphericBackground />}

      {screen === 'landing' && (
        <LandingPage
          studyDraft={studyDraft}
          onChangeStudyDraft={setStudyDraft}
          onEnterLibrary={() => {
            if (studyDraft) setScreen('library');
          }}
          saveSlots={saveSlots}
          onResumeSlot={handleResumeSlot}
          onDeleteSlot={handleDeleteSlot}
        />
      )}

      {screen === 'library' && studyDraft && (
        <LibraryMenuPage
          studyDraft={studyDraft}
          saveSlots={saveSlots}
          onBackToLanding={() => setScreen('landing')}
          onResumeSlot={handleResumeSlot}
          onLaunchExpedition={handleLaunchExpedition}
        />
      )}

      {screen === 'gameplay' && (
        <EscapeRoomPage
          expedition={activeExpedition}
          currentStage={currentStage}
          completedStageIndices={completedStageIndices}
          adventure={activeAdventure}
          progress={engine.progress}
          totalElapsedSeconds={totalElapsedSeconds}
          isPowerOnline={engine.isPowerOnline}
          isPaused={isPaused}
          inventoryItems={engine.inventoryItems}
          selectedObject={engine.selectedObject}
          inspectedItem={engine.inspectedItem}
          newlyAcquiredItem={engine.newlyAcquiredItem}
          feedback={engine.feedback}
          onSetPaused={setIsPaused}
          onOpenObject={engine.openObject}
          onCloseObject={engine.closeObjectModal}
          onSelectInventoryItem={engine.setInspectedItem}
          onDismissNewItem={engine.dismissNewlyAcquiredItem}
          onActivateItem={engine.activateItem}
          onSubmitPuzzle={engine.submitPuzzleAnswer}
          onRevealHint={engine.revealNextHint}
          onContextualHint={engine.revealGlobalContextualHint}
          onResetAdventure={handleReplayCurrentStage}
          onBackToLibrary={handleBackToLibrary}
          onGiveUp={handleGiveUp}
          onAdvanceToNextStage={handleAdvanceToNextStage}
          onEscapeComplete={() => {
            setIsPaused(false);
            setScreen('completion');
          }}
        />
      )}

      {screen === 'completion' && (
        <CompletionPage
          expedition={activeExpedition}
          adventure={activeAdventure}
          progress={engine.progress}
          summary={expeditionDebriefSummary}
          onReplay={handleReplayFullExpedition}
          onGenerateAnother={handleBackToLibrary}
          onChangeStudyMaterial={() => setScreen('landing')}
        />
      )}

      {screen === 'gave_up' && (
        <GiveUpPage
          adventure={activeAdventure}
          progress={engine.progress}
          onRetry={handleReplayCurrentStage}
          onReturnToLibrary={handleBackToLibrary}
          onChangeStudyMaterial={() => setScreen('landing')}
        />
      )}
    </div>
  );
};

export default App;
