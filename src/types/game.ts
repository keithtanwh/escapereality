export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type AdventureTheme =
  | 'Abandoned Laboratory'
  | 'Arcane Medieval Keep'
  | 'Orbital Space Station'
  | 'Haunted Asylum Study'
  | 'Mixed Realities'
  | 'Lost Spaceship'
  | 'Detective Investigation';

export type RoomVisualKey = 'laboratory' | 'medieval' | 'space' | 'horror' | 'mixed';

export type BookShelfSelection =
  | 'Abandoned Laboratory'
  | 'Arcane Medieval Keep'
  | 'Orbital Space Station'
  | 'Haunted Asylum Study'
  | 'Mixed Realities'
  | 'Surprise Reality';

export type StageCountPreference = 'auto' | 1 | 2 | 3;

export type AppScreen = 'landing' | 'library' | 'gameplay' | 'completion' | 'gave_up';

export type ObjectHotspotKind =
  | 'documents'
  | 'generator'
  | 'safe'
  | 'terminal'
  | 'exit_door';

export type PuzzleInputType = 'numeric' | 'keypad' | 'code';

export interface StudyOutlineStagePreview {
  subtopic: string;
  tierLabel: string;
  focusNotes: string;
  outgoingRelicName: string;
  outgoingRelicValue: string;
  outgoingRelicDescription: string;
}

export interface StudyOutlinePreview {
  expeditionTitle: string;
  subject: string;
  recommendedStageCount: number;
  topicBreadthSummary: string;
  stages: StudyOutlineStagePreview[];
}

export interface StudySourceDraft {
  inputMode: 'pdf' | 'text';
  sourceTitle: string;
  fileSizeLabel?: string;
  pdfBase64?: string;
  textContent?: string;
  isDemoQuickStart?: boolean;
  outlinePreview?: StudyOutlinePreview;
}

export function resolveVisualKey(theme: AdventureTheme | string): RoomVisualKey {
  switch (theme) {
    case 'Arcane Medieval Keep':
      return 'medieval';
    case 'Orbital Space Station':
    case 'Lost Spaceship':
      return 'space';
    case 'Haunted Asylum Study':
    case 'Detective Investigation':
      return 'horror';
    case 'Mixed Realities':
      return 'mixed';
    case 'Abandoned Laboratory':
    default:
      return 'laboratory';
  }
}

export interface Prerequisite {
  requiredPuzzleIds?: string[];
  requiredItemIds?: string[];
  requiredInspectedObjectIds?: string[];
  blockedMessage: string;
  blockedHintBadge: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  shortCode: string;
  iconName: 'FileText' | 'Cpu' | 'KeyRound' | 'ShieldCheck' | 'Zap';
  description: string;
  clueDetails: string;
  accentColor: 'cyan' | 'purple' | 'amber' | 'emerald';
}

export interface Puzzle {
  id: string;
  title: string;
  concept: string;
  subConcepts: string[];
  narrativeContext: string;
  questionPrompt: string;
  formulaDisplay: string;
  inputType: PuzzleInputType;
  inputPlaceholder: string;
  unitLabel?: string;
  acceptedAnswers: string[];
  hints: [string, string, string];
  rewardItemIds: string[];
  successMessage: string;
  unlockedReadout?: string;
}

export interface RoomObject {
  id: string;
  name: string;
  subtitle: string;
  kind: ObjectHotspotKind;
  position: {
    x: number;
    y: number;
  };
  examineTitle: string;
  examineNarrative: string[];
  clueCallout?: {
    label: string;
    content: string;
  };
  prerequisite?: Prerequisite;
  grantsItemIdsOnInspect?: string[];
  puzzleId?: string;
  isFinalExit?: boolean;
}

export interface MissionObjective {
  id: string;
  label: string;
  description: string;
  completedByObjectInspectId?: string;
  completedByPuzzleId?: string;
}

export interface AdventureConfig {
  id: string;
  title: string;
  sectorCode: string;
  subject: string;
  theme: AdventureTheme;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  storyBriefing: string;
  ambientStatusInitial: string;
  ambientStatusPowered: string;
  powerSourcePuzzleId: string;
  objectives: MissionObjective[];
  items: Record<string, InventoryItem>;
  puzzles: Record<string, Puzzle>;
  objects: RoomObject[];
}

export interface CarryOverRelic {
  code: string;
  name: string;
  value: string;
  fromSubtopic: string;
  description: string;
}

export interface ExpeditionStage {
  stageIndex: number;
  totalStages: number;
  tierLabel: string;
  subtopic: string;
  theme: AdventureTheme;
  incomingRelic?: CarryOverRelic;
  outgoingRelic?: CarryOverRelic;
  adventure: AdventureConfig;
}

export interface MultiStageExpedition {
  id: string;
  title: string;
  subject: string;
  sourceTitle: string;
  difficulty: DifficultyLevel;
  themeSelection: BookShelfSelection;
  isDemo: boolean;
  topicBreadthSummary: string;
  stages: ExpeditionStage[];
}

export interface AdventureCustomizationMeta {
  difficulty: DifficultyLevel;
  theme: AdventureTheme;
  sourceTitle: string;
  sourcePreview?: string;
}

export interface GameProgress {
  adventureId: string;
  customization: AdventureCustomizationMeta;
  startedAtIso: string;
  elapsedSeconds: number;
  inspectedObjectIds: string[];
  solvedPuzzleIds: string[];
  inventoryItemIds: string[];
  activatedItemIds?: string[];
  incorrectAttemptsByPuzzle: Record<string, number>;
  hintsRevealedByPuzzle: Record<string, number>;
  eventLog: string[];
  isCompleted: boolean;
  completedAtIso?: string;
}

export interface SavedStudySlot {
  slotId: string;
  savedAtIso: string;
  expedition: MultiStageExpedition;
  currentStageIndex: number;
  stageProgressMap: Record<number, GameProgress>;
  completedStageIndices: number[];
  totalElapsedSeconds: number;
  isExpeditionCompleted: boolean;
}

export interface EscapeDebriefSummary {
  totalSeconds: number;
  formattedTime: string;
  totalIncorrectAttempts: number;
  totalHintsUsed: number;
  efficiencyGrade: 'S' | 'A' | 'B' | 'C';
  conceptsDemonstrated: {
    concept: string;
    puzzleTitle: string;
    stageLabel?: string;
    attempts: number;
    hintsUsed: number;
    cleanMastery: boolean;
  }[];
  conceptsForRevision: {
    concept: string;
    subConcepts: string[];
    reason: string;
  }[];
}
