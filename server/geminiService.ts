import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import {
  AdventureConfig,
  AdventureTheme,
  BookShelfSelection,
  CarryOverRelic,
  DifficultyLevel,
  ExpeditionStage,
  MultiStageExpedition,
  StageCountPreference,
  StudyOutlinePreview,
} from '../src/types/game.ts';
import { resolveStageThemes } from '../src/data/demoExpedition.ts';
import { getRoomStageFlavor, ThemeStationFlavor } from '../src/data/roomStageFlavors.ts';
import { validateAndNormalizeAdventure } from './adventureValidator.ts';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export function getThemeFlavor(
  theme: AdventureTheme,
  stageIndex = 0
): ThemeStationFlavor {
  return getRoomStageFlavor(theme, stageIndex);
}

export function applyThemeToAdventure(
  adventure: AdventureConfig,
  theme: AdventureTheme,
  stageIndex = 0
): AdventureConfig {
  const flavor = getRoomStageFlavor(theme, stageIndex);
  const copy = structuredClone(adventure);
  const stageRoman = stageIndex === 0 ? 'I' : stageIndex === 1 ? 'II' : 'III';
  copy.theme = theme;
  copy.ambientStatusInitial = flavor.ambientInitial;
  copy.ambientStatusPowered = flavor.ambientPowered;
  copy.sectorCode = `${flavor.sectorPrefix} // ${copy.difficulty.toUpperCase()}`;
  copy.title = `Chamber ${stageRoman}: ${flavor.roomTitleSuffix}`;

  // Apply stage-specific themed inventory artifact names & puzzle titles matching the exact room art
  if (copy.items['item-lab-notes']) copy.items['item-lab-notes'].name = flavor.demoItems.notes;
  if (copy.items['item-coil-telemetry']) copy.items['item-coil-telemetry'].name = flavor.demoItems.telemetry;
  if (copy.items['item-keycard']) copy.items['item-keycard'].name = flavor.demoItems.keycard;
  if (copy.items['item-override-token']) copy.items['item-override-token'].name = flavor.demoItems.token;

  if (copy.puzzles['puzzle-generator']) {
    copy.puzzles['puzzle-generator'].title = `${flavor.genName} Calibration`;
  }
  if (copy.puzzles['puzzle-safe']) {
    copy.puzzles['puzzle-safe'].title = `${flavor.safeName} Cipher`;
  }
  if (copy.puzzles['puzzle-terminal']) {
    copy.puzzles['puzzle-terminal'].title = `${flavor.termName} Override`;
  }
  if (copy.puzzles['puzzle-exit-door']) {
    copy.puzzles['puzzle-exit-door'].title = `${flavor.doorName} Release`;
  }

  const telemetryName = copy.items['item-coil-telemetry']?.name ?? 'Telemetry Clue';
  const keycardName = copy.items['item-keycard']?.name ?? 'Clearance Artifact';
  const tokenName = copy.items['item-override-token']?.name ?? 'Override Artifact';

  copy.storyBriefing = `You enter Chamber ${stageRoman} — a ${flavor.settingNoun}. Begin by inspecting the ${flavor.docsName}, restore energy through the ${flavor.genName}, unlock the ${flavor.safeName} and ${flavor.termName}, and unseal the ${flavor.doorName} to advance.`;

  for (const obj of copy.objects) {
    if (obj.id === 'obj-documents') {
      obj.name = flavor.docsName;
      obj.subtitle = `${copy.subject} • ${flavor.docsSubtitle}`;
      obj.examineTitle = flavor.docsName;
      obj.examineNarrative = [flavor.docsFallbackNarrative];
    } else if (obj.id === 'obj-generator') {
      obj.name = flavor.genName;
      obj.subtitle = flavor.genSubtitle;
      obj.examineTitle = `${flavor.genName} Calibration`;
      obj.examineNarrative = flavor.genNarrative;
    } else if (obj.id === 'obj-safe') {
      obj.name = flavor.safeName;
      obj.subtitle = flavor.safeSubtitle;
      obj.examineTitle = flavor.safeName;
      obj.examineNarrative = flavor.safeNarrative(telemetryName);
      if (obj.prerequisite) {
        obj.prerequisite.blockedHintBadge = flavor.safeBlockedBadge;
        obj.prerequisite.blockedMessage = flavor.safeBlockedMsg;
      }
    } else if (obj.id === 'obj-terminal') {
      obj.name = flavor.termName;
      obj.subtitle = flavor.termSubtitle;
      obj.examineTitle = flavor.termName;
      obj.examineNarrative = flavor.termNarrative;
      if (obj.prerequisite) {
        obj.prerequisite.blockedHintBadge = flavor.termBlockedBadge;
        obj.prerequisite.blockedMessage = flavor.termBlockedMsg(keycardName);
      }
    } else if (obj.id === 'obj-exit-door') {
      obj.name = flavor.doorName;
      obj.subtitle = flavor.doorSubtitle;
      obj.examineTitle = flavor.doorName;
      obj.examineNarrative = flavor.doorNarrative;
      if (obj.prerequisite) {
        obj.prerequisite.blockedHintBadge = flavor.doorBlockedBadge;
        obj.prerequisite.blockedMessage = flavor.doorBlockedMsg(tokenName);
      }
    }
  }

  // Keep left-sidebar Mission Objectives 100% synchronized with the exact assets in the room
  const genConcept = copy.puzzles['puzzle-generator']?.concept ?? 'Energy Calibration';
  const safeConcept = copy.puzzles['puzzle-safe']?.concept ?? 'Vault Cipher';
  const termConcept = copy.puzzles['puzzle-terminal']?.concept ?? 'Console Calibration';
  const doorConcept = copy.puzzles['puzzle-exit-door']?.concept ?? 'Final Verification';
  copy.objectives = [
    {
      id: 'obj-inspect-docs',
      label: flavor.objLabels.docs,
      description: `Examine the ${flavor.docsName} to recover foundational notes and hidden clues.`,
      completedByObjectInspectId: 'obj-documents',
    },
    {
      id: 'obj-restore-power',
      label: flavor.objLabels.gen,
      description: `Calibrate the ${flavor.genName} (${genConcept}).`,
      completedByPuzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-unlock-safe',
      label: flavor.objLabels.safe,
      description: `Unlock the ${flavor.safeName} using ${telemetryName} (${safeConcept}).`,
      completedByPuzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-override-terminal',
      label: flavor.objLabels.term,
      description: `Use ${keycardName} at the ${flavor.termName} (${termConcept}).`,
      completedByPuzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-open-airlock',
      label: flavor.objLabels.door,
      description: `Activate ${tokenName} at the ${flavor.doorName} (${doorConcept}).`,
      completedByPuzzleId: 'puzzle-exit-door',
    },
  ];
  return copy;
}

function readEnvFileKey(targetKeys: string[]): string | undefined {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf-8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const rawVal = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (targetKeys.includes(key) && rawVal && rawVal !== 'your_gemini_api_key_here') {
          return rawVal;
        }
      }
    }
  } catch {
    // Ignore file read errors
  }
  return undefined;
}

export function resolveGeminiApiKey(): string | undefined {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }
  if (process.env.GOOGLE_API_KEY?.trim()) {
    return process.env.GOOGLE_API_KEY.trim();
  }
  const diskVal = readEnvFileKey(['GEMINI_API_KEY', 'GOOGLE_API_KEY']);
  if (diskVal) {
    process.env.GEMINI_API_KEY = diskVal;
    return diskVal;
  }
  return undefined;
}

/**
 * Resolves the configured Gemini 4 model from .env or process.env.
 * Defaults to gemini-4-hydrogen for fast, high-quality educational generation.
 */
export function resolveGeminiModel(): string {
  const diskModel = readEnvFileKey(['GEMINI_MODEL']);
  if (diskModel) {
    return diskModel;
  }
  if (process.env.GEMINI_MODEL?.trim()) {
    return process.env.GEMINI_MODEL.trim();
  }
  return DEFAULT_GEMINI_MODEL;
}

const PUZZLE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'In-universe themed lock title.' },
    concept: { type: Type.STRING, description: 'Specific academic concept tested from the study material.' },
    subConcepts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Two concise sub-skills for study revision.',
    },
    narrativeContext: {
      type: Type.STRING,
      description: '1 concise immersive sentence matching the selected room theme. NEVER reveal secret parameters stored in inventory items.',
    },
    questionPrompt: {
      type: Type.STRING,
      description: 'Concise, unambiguous challenge instruction with a single exact answer. Refer to needed inventory clues by item/variable name WITHOUT giving away their values.',
    },
    formulaDisplay: {
      type: Type.STRING,
      description: 'Equation, data readout, or properly formatted MULTILINE code snippet using real \\n newlines and 4-space indentation (valid syntax only).',
    },
    unitLabel: {
      type: Type.STRING,
      description: 'Short unit or answer format tag (max 10 chars, e.g. "kV", "3-DIGIT PIN", "MOL", "CODE").',
    },
    primaryAnswer: {
      type: Type.STRING,
      description: 'Exact concise answer (prefer an integer, decimal, or single-word code with no spaces).',
    },
    alternateAnswers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Optional equivalent forms (e.g. ["42", "42.0"]).',
    },
    hint1: { type: Type.STRING, description: 'Conceptual hint pointing to the right principle/formula.' },
    hint2: { type: Type.STRING, description: 'Intermediate step showing how to set up the solution.' },
    hint3: { type: Type.STRING, description: 'Near-complete walkthrough leaving only the final step.' },
    successMessage: {
      type: Type.STRING,
      description: 'Confirming narrative message upon solving, mentioning any newly revealed parameter.',
    },
    unlockedReadout: {
      type: Type.STRING,
      description: 'Short uppercase status string (max 24 chars), e.g. "ONLINE // FACTOR k = 4".',
    },
  },
  required: [
    'title',
    'concept',
    'subConcepts',
    'narrativeContext',
    'questionPrompt',
    'formulaDisplay',
    'unitLabel',
    'primaryAnswer',
    'hint1',
    'hint2',
    'hint3',
    'successMessage',
    'unlockedReadout',
  ],
};

const ITEM_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Concise themed in-universe item name (max 28 chars).' },
    description: { type: Type.STRING, description: '1-sentence description of the artifact matching the selected theme.' },
    clueDetails: {
      type: Type.STRING,
      description: 'Inspectable notes/formulas/constants stored on this item that help solve upcoming puzzles.',
    },
  },
  required: ['name', 'description', 'clueDetails'],
};

const GEMINI_ADVENTURE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Cinematic escape room title tailored to BOTH the study topic AND selected room theme.' },
    subject: { type: Type.STRING, description: 'Academic subject extracted from the uploaded material.' },
    storyBriefing: {
      type: Type.STRING,
      description: '3-sentence atmospheric mission briefing matching the selected room theme.',
    },
    documentsExamineTitle: { type: Type.STRING },
    documentsNarrative: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 paragraphs describing the scattered themed study notes.',
    },
    documentsClueLabel: { type: Type.STRING },
    documentsClueContent: {
      type: Type.STRING,
      description: 'Key formula, definition, or parameter needed to solve Puzzle 1.',
    },
    itemLabNotes: ITEM_SCHEMA,
    itemTelemetry: ITEM_SCHEMA,
    itemKeycard: ITEM_SCHEMA,
    itemOverrideToken: ITEM_SCHEMA,
    puzzleGenerator: PUZZLE_SCHEMA,
    puzzleSafe: PUZZLE_SCHEMA,
    puzzleTerminal: PUZZLE_SCHEMA,
    puzzleExitDoor: PUZZLE_SCHEMA,
  },
  required: [
    'title',
    'subject',
    'storyBriefing',
    'documentsExamineTitle',
    'documentsNarrative',
    'documentsClueLabel',
    'documentsClueContent',
    'itemLabNotes',
    'itemTelemetry',
    'itemKeycard',
    'itemOverrideToken',
    'puzzleGenerator',
    'puzzleSafe',
    'puzzleTerminal',
    'puzzleExitDoor',
  ],
};

export interface GenerateAdventureInput {
  difficulty: DifficultyLevel;
  theme: AdventureTheme;
  sourceTitle: string;
  textContent?: string;
  pdfBase64?: string;
  subtopic?: string;
  focusNotes?: string;
  tierLabel?: string;
  stageIndex?: number;
  totalStages?: number;
  incomingRelic?: CarryOverRelic;
  outgoingRelic?: CarryOverRelic;
}

export interface GenerateExpeditionInput {
  difficulty: DifficultyLevel;
  themeSelection: BookShelfSelection;
  stageCountPreference?: StageCountPreference;
  sourceTitle: string;
  textContent?: string;
  pdfBase64?: string;
  precomputedOutline?: StudyOutlinePreview;
}

export interface PreviewStudyOutlineInput {
  sourceTitle: string;
  textContent?: string;
  pdfBase64?: string;
  stageCountPreference?: StageCountPreference;
}

const EXPEDITION_OUTLINE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    expeditionTitle: {
      type: Type.STRING,
      description: 'Compelling overarching expedition title covering the full study material.',
    },
    subject: {
      type: Type.STRING,
      description: 'Primary academic subject of the study material.',
    },
    recommendedStageCount: {
      type: Type.INTEGER,
      description: '1 for brief/narrow notes (1 concept), 2 for moderate topics (2 distinct sub-topics), or 3 for rich/broad chapters or PDFs (3 progressive sub-topics ending in an Exam Boss room).',
    },
    topicBreadthSummary: {
      type: Type.STRING,
      description: '1 concise sentence describing how the study material breaks down into linked progressive sub-topics.',
    },
    stages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          subtopic: {
            type: Type.STRING,
            description: 'Focused sub-topic name for this chamber (progressive from foundations to mastery).',
          },
          tierLabel: {
            type: Type.STRING,
            description: 'Short tier label such as "Stage 1 • Foundations", "Stage 2 • Application", or "Stage 3 • Exam Boss".',
          },
          focusNotes: {
            type: Type.STRING,
            description: 'Key concepts, formulas, definitions, or skills from the material dedicated to this stage.',
          },
          outgoingRelicName: {
            type: Type.STRING,
            description: 'Short name for a numerical bridge relic carried out of this room into the next room (max 26 chars).',
          },
          outgoingRelicValue: {
            type: Type.STRING,
            description: 'Clean small positive integer (between 2 and 25, e.g. "6" or "12") used as a linked constant in the next room.',
          },
          outgoingRelicDescription: {
            type: Type.STRING,
            description: '1 short sentence explaining how this relic links this sub-topic to the next chamber.',
          },
        },
        required: [
          'subtopic',
          'tierLabel',
          'focusNotes',
          'outgoingRelicName',
          'outgoingRelicValue',
          'outgoingRelicDescription',
        ],
      },
    },
  },
  required: [
    'expeditionTitle',
    'subject',
    'recommendedStageCount',
    'topicBreadthSummary',
    'stages',
  ],
};

export async function generateAdventureWithGemini(
  input: GenerateAdventureInput
): Promise<AdventureConfig> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'MISSING_GEMINI_API_KEY: Server environment variable GEMINI_API_KEY is not configured. Add GEMINI_API_KEY=your_key to the .env file in the project root.'
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = resolveGeminiModel();
  const flavor = getRoomStageFlavor(input.theme, input.stageIndex ?? 0);

  const stageContextBlock =
    input.totalStages && input.totalStages > 1
      ? `\nMULTI-STAGE LINKED PROGRESSION:
- This is Chamber ${(input.stageIndex ?? 0) + 1} of ${input.totalStages} (${input.tierLabel ?? 'Progressive Stage'}).
- Dedicated Sub-Topic for THIS chamber: "${input.subtopic ?? 'Core Material'}".
- Focus concepts for this room: ${input.focusNotes ?? 'Focus strictly on this sub-topic from the source material.'}
${
  input.incomingRelic
    ? `- LINKED INCOMING RELIC FROM PREVIOUS CHAMBER ("${input.incomingRelic.fromSubtopic}"): The player enters this room carrying ${input.incomingRelic.name} (${input.incomingRelic.code}: ${input.incomingRelic.value}). Explicitly include this carried relic in documentsClueContent and itemLabNotes.clueDetails, and require the player to use the numeric value "${input.incomingRelic.value}" in Puzzle 1 (puzzleGenerator) OR Puzzle 4 (puzzleExitDoor) so the rooms are genuinely linked!`
    : '- This is the opening chamber establishing foundational concepts.'
}
${
  input.outgoingRelic
    ? `- OUTGOING BRIDGE RELIC TO NEXT CHAMBER: In puzzleExitDoor.successMessage, mention that opening this exit leads into the next sub-topic chamber AND grants Bridge Relic "${input.outgoingRelic.name}" (${input.outgoingRelic.code}: ${input.outgoingRelic.value}).`
    : '- This is the FINAL EXAM BOSS chamber! Make the final exit feel like a triumphant exam-ready synthesis.'
}`
      : '';

  const systemInstruction = `You are an expert educational escape room designer and subject-matter professor.
Transform the user's uploaded learning material into a 100% solvable, interconnected 4-puzzle point-and-click escape room set inside a "${flavor.settingNoun}" (Theme: "${input.theme}") at "${input.difficulty}" difficulty.${stageContextBlock}

THEME FIDELITY:
- Write ALL narratives, item names, and lock descriptions authentically for "${input.theme}" — NEVER mention "laboratory", "cryo-lab", or unrelated subjects when the theme is "${input.theme}"!
- Match these 5 in-room mechanisms naturally:
  * Clue Hub: "${flavor.docsName}"
  * Mechanism 1 (Power/Energy): "${flavor.genName}"
  * Mechanism 2 (Locked Vault): "${flavor.safeName}"
  * Mechanism 3 (Central Instrument): "${flavor.termName}"
  * Mechanism 4 (Final Exit): "${flavor.doorName}"

PROGRESSIVE DIFFICULTY ("${input.difficulty}"):
- Beginner: clear foundational recall/single-step problems building confidence.
- Intermediate: applied multi-step problems connecting core concepts.
- Advanced: exam-boss synthesis testing deep mastery across concepts.

STRICT GAMEPLAY & INFORMATION-HIDING RULES:
1. Ground EVERY puzzle strictly in concepts, formulas, code, or definitions from the provided study material. Keep narrativeContext and questionPrompt concise and immersive (1-2 crisp sentences).
2. NEVER LEAK INVENTORY CLUES: Never print or repeat a required parameter value, key, or hidden constant inside a puzzle's questionPrompt, narrativeContext, or formulaDisplay when that parameter belongs to an inventory item. Instead, refer to it by variable/symbol name so the player MUST inspect their collected artifacts to find the value.
3. STRICT ACYCLIC CLUE CHAIN (every clue must be obtainable BEFORE it is needed):
   - Clue Hub (${flavor.docsName} -> documentsClueContent + itemLabNotes.clueDetails): Holds a crucial hidden parameter, formula, or code input required to solve Puzzle 1 (puzzleGenerator).
   - Puzzle 1 — ${flavor.genName} (puzzleGenerator): Tests Concept 1 using the hidden clue from ${flavor.docsName}. Solving it restores room energy AND grants itemTelemetry, whose clueDetails (and unlockedReadout) reveal a new hidden parameter required for Puzzle 2 (puzzleSafe).
   - Puzzle 2 — ${flavor.safeName} (puzzleSafe): Tests Concept 2 using the hidden parameter from itemTelemetry. IMPORTANT: Its primaryAnswer MUST be a positive integer of 1 to 6 digits (digits 0-9 ONLY, e.g. "186" or "42" or "2048") for the numeric lock! Solving it grants itemKeycard, whose clueDetails reveal a hidden parameter/key required for Puzzle 3 (puzzleTerminal).
   - Puzzle 3 — ${flavor.termName} (puzzleTerminal): Tests Concept 3 using the hidden parameter from itemKeycard (requires energy + itemKeycard). Prefer a clean numeric or single-token answer. Solving it grants itemOverrideToken, whose clueDetails reveal a final hidden parameter for Puzzle 4.
   - Puzzle 4 — ${flavor.doorName} (puzzleExitDoor): MULTI-CLUE SYNTHESIS! Must require combining information from AT LEAST TWO previous discoveries (e.g., the parameter on itemOverrideToken PLUS an earlier value or constant from itemLabNotes, itemTelemetry, or itemKeycard). Mention which two artifacts to consult, without revealing their values in the prompt.
4. CODE & MATH FORMATTING:
   - Whenever a puzzle or clue involves programming code (e.g., Python, JS, C, Java, SQL), format formulaDisplay and clueDetails as clean, valid, executable MULTILINE code using real newline characters (\\n) and consistent 4-space indentation.
   - For math, use clean readable Unicode notation (x², x³, ′, ∫, −, ×, ÷, ≤, ≥).
5. VERIFICATION: Double-check every calculation and code execution trace step-by-step so primaryAnswer is 100% mathematically/logically exact, and ensure hints progressively guide the player (hint1 = concept, hint2 = setup/which item to check, hint3 = near-final step).`;

  const contents: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

  if (input.pdfBase64) {
    const cleanedBase64 = input.pdfBase64.replace(/^data:application\/pdf;base64,/, '');
    contents.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: cleanedBase64,
      },
    });
    contents.push({
      text: `Generate a complete interconnected 4-puzzle escape room from this uploaded PDF ("${input.sourceTitle}"). Difficulty: ${input.difficulty}. Theme: ${input.theme}.${
        input.subtopic ? ` Focus specifically on sub-topic: "${input.subtopic}".` : ''
      }`,
    });
  } else if (input.textContent && input.textContent.trim().length > 0) {
    contents.push({
      text: `STUDY MATERIAL ("${input.sourceTitle}"):\n\n${input.textContent.slice(0, 35000)}\n\n---\nGenerate a complete interconnected 4-puzzle escape room from the study material above. Difficulty: ${input.difficulty}. Theme: ${input.theme}.${
        input.subtopic ? ` Focus specifically on sub-topic: "${input.subtopic}".` : ''
      }`,
    });
  } else {
    throw new Error('Please provide either a PDF file or pasted study text.');
  }

  const response = await ai.models.generateContent({
    model: modelName,
    contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: GEMINI_ADVENTURE_SCHEMA,
      temperature: 0.4,
    },
  });

  const rawJson = response.text;
  if (!rawJson) {
    throw new Error('Gemini returned an empty response.');
  }

  const gen = JSON.parse(rawJson);

  const buildAnswers = (p: { primaryAnswer: string; alternateAnswers?: string[] }): string[] => {
    const set = new Set<string>();
    if (p.primaryAnswer !== undefined && p.primaryAnswer !== null) {
      set.add(String(p.primaryAnswer).trim());
    }
    for (const alt of p.alternateAnswers ?? []) {
      if (alt !== undefined && alt !== null && String(alt).trim()) {
        set.add(String(alt).trim());
      }
    }
    return Array.from(set);
  };

  const inferInputType = (primaryAns: string, preferKeypad = false): 'keypad' | 'numeric' | 'code' => {
    const trimmed = String(primaryAns).trim();
    if (preferKeypad && /^\d{1,6}$/.test(trimmed)) {
      return 'keypad';
    }
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return 'numeric';
    }
    return 'code';
  };

  const genAns = buildAnswers(gen.puzzleGenerator);
  const safeAns = buildAnswers(gen.puzzleSafe);
  const termAns = buildAnswers(gen.puzzleTerminal);
  const doorAns = buildAnswers(gen.puzzleExitDoor);

  const assembled: AdventureConfig = {
    id: `adv-gemini-${Date.now()}-${input.stageIndex ?? 0}`,
    title: gen.title,
    sectorCode: `${flavor.sectorPrefix} // ${
      input.totalStages && input.totalStages > 1
        ? `STAGE ${(input.stageIndex ?? 0) + 1}/${input.totalStages}`
        : input.difficulty.toUpperCase()
    }`,
    subject: gen.subject,
    theme: input.theme,
    difficulty: input.difficulty,
    estimatedMinutes: input.difficulty === 'Beginner' ? 8 : input.difficulty === 'Advanced' ? 15 : 12,
    storyBriefing: gen.storyBriefing,
    ambientStatusInitial: flavor.ambientInitial,
    ambientStatusPowered: flavor.ambientPowered,
    powerSourcePuzzleId: 'puzzle-generator',
    objectives: [
      {
        id: 'obj-inspect-docs',
        label: flavor.objLabels.docs,
        description: `Inspect ${gen.itemLabNotes.name} for foundational clues.`,
        completedByObjectInspectId: 'obj-documents',
      },
      {
        id: 'obj-restore-power',
        label: flavor.objLabels.gen,
        description: `Solve: ${gen.puzzleGenerator.title}`,
        completedByPuzzleId: 'puzzle-generator',
      },
      {
        id: 'obj-unlock-safe',
        label: flavor.objLabels.safe,
        description: `Solve: ${gen.puzzleSafe.title}`,
        completedByPuzzleId: 'puzzle-safe',
      },
      {
        id: 'obj-override-terminal',
        label: flavor.objLabels.term,
        description: `Use ${gen.itemKeycard.name} & solve: ${gen.puzzleTerminal.title}`,
        completedByPuzzleId: 'puzzle-terminal',
      },
      {
        id: 'obj-open-airlock',
        label: flavor.objLabels.door,
        description: `Use ${gen.itemOverrideToken.name} & solve: ${gen.puzzleExitDoor.title}`,
        completedByPuzzleId: 'puzzle-exit-door',
      },
    ],
    items: {
      'item-lab-notes': {
        id: 'item-lab-notes',
        name: gen.itemLabNotes.name,
        shortCode: 'DOC-01',
        iconName: 'FileText',
        accentColor: 'cyan',
        description: gen.itemLabNotes.description,
        clueDetails: gen.itemLabNotes.clueDetails,
      },
      'item-coil-telemetry': {
        id: 'item-coil-telemetry',
        name: gen.itemTelemetry.name,
        shortCode: 'TEL-02',
        iconName: 'Zap',
        accentColor: 'amber',
        description: gen.itemTelemetry.description,
        clueDetails: gen.itemTelemetry.clueDetails,
      },
      'item-keycard': {
        id: 'item-keycard',
        name: gen.itemKeycard.name,
        shortCode: 'KEY-L4',
        iconName: 'KeyRound',
        accentColor: 'purple',
        description: gen.itemKeycard.description,
        clueDetails: gen.itemKeycard.clueDetails,
      },
      'item-override-token': {
        id: 'item-override-token',
        name: gen.itemOverrideToken.name,
        shortCode: 'OVR-99',
        iconName: 'ShieldCheck',
        accentColor: 'emerald',
        description: gen.itemOverrideToken.description,
        clueDetails: gen.itemOverrideToken.clueDetails,
      },
    },
    puzzles: {
      'puzzle-generator': {
        id: 'puzzle-generator',
        title: gen.puzzleGenerator.title,
        concept: gen.puzzleGenerator.concept,
        subConcepts: gen.puzzleGenerator.subConcepts.slice(0, 3),
        narrativeContext: gen.puzzleGenerator.narrativeContext,
        questionPrompt: gen.puzzleGenerator.questionPrompt,
        formulaDisplay: gen.puzzleGenerator.formulaDisplay,
        inputType: inferInputType(genAns[0] ?? ''),
        inputPlaceholder: 'Enter calibration answer...',
        unitLabel: gen.puzzleGenerator.unitLabel,
        acceptedAnswers: genAns,
        hints: [gen.puzzleGenerator.hint1, gen.puzzleGenerator.hint2, gen.puzzleGenerator.hint3],
        rewardItemIds: ['item-coil-telemetry'],
        successMessage: gen.puzzleGenerator.successMessage,
        unlockedReadout: gen.puzzleGenerator.unlockedReadout,
      },
      'puzzle-safe': {
        id: 'puzzle-safe',
        title: gen.puzzleSafe.title,
        concept: gen.puzzleSafe.concept,
        subConcepts: gen.puzzleSafe.subConcepts.slice(0, 3),
        narrativeContext: gen.puzzleSafe.narrativeContext,
        questionPrompt: gen.puzzleSafe.questionPrompt,
        formulaDisplay: gen.puzzleSafe.formulaDisplay,
        inputType: inferInputType(safeAns[0] ?? '', true),
        inputPlaceholder: '---',
        unitLabel: gen.puzzleSafe.unitLabel || 'PIN',
        acceptedAnswers: safeAns,
        hints: [gen.puzzleSafe.hint1, gen.puzzleSafe.hint2, gen.puzzleSafe.hint3],
        rewardItemIds: ['item-keycard'],
        successMessage: gen.puzzleSafe.successMessage,
        unlockedReadout: gen.puzzleSafe.unlockedReadout,
      },
      'puzzle-terminal': {
        id: 'puzzle-terminal',
        title: gen.puzzleTerminal.title,
        concept: gen.puzzleTerminal.concept,
        subConcepts: gen.puzzleTerminal.subConcepts.slice(0, 3),
        narrativeContext: gen.puzzleTerminal.narrativeContext,
        questionPrompt: gen.puzzleTerminal.questionPrompt,
        formulaDisplay: gen.puzzleTerminal.formulaDisplay,
        inputType: inferInputType(termAns[0] ?? ''),
        inputPlaceholder: 'Enter override value...',
        unitLabel: gen.puzzleTerminal.unitLabel,
        acceptedAnswers: termAns,
        hints: [gen.puzzleTerminal.hint1, gen.puzzleTerminal.hint2, gen.puzzleTerminal.hint3],
        rewardItemIds: ['item-override-token'],
        successMessage: gen.puzzleTerminal.successMessage,
        unlockedReadout: gen.puzzleTerminal.unlockedReadout,
      },
      'puzzle-exit-door': {
        id: 'puzzle-exit-door',
        title: gen.puzzleExitDoor.title,
        concept: gen.puzzleExitDoor.concept,
        subConcepts: gen.puzzleExitDoor.subConcepts.slice(0, 3),
        narrativeContext: gen.puzzleExitDoor.narrativeContext,
        questionPrompt: gen.puzzleExitDoor.questionPrompt,
        formulaDisplay: gen.puzzleExitDoor.formulaDisplay,
        inputType: inferInputType(doorAns[0] ?? ''),
        inputPlaceholder: 'Enter final release answer...',
        unitLabel: gen.puzzleExitDoor.unitLabel,
        acceptedAnswers: doorAns,
        hints: [gen.puzzleExitDoor.hint1, gen.puzzleExitDoor.hint2, gen.puzzleExitDoor.hint3],
        rewardItemIds: [],
        successMessage: gen.puzzleExitDoor.successMessage,
        unlockedReadout: gen.puzzleExitDoor.unlockedReadout,
      },
    },
    objects: [
      {
        id: 'obj-documents',
        name: flavor.docsName,
        subtitle: `${gen.subject} • ${flavor.docsSubtitle}`,
        kind: 'documents',
        position: { x: 24, y: 71 },
        examineTitle: gen.documentsExamineTitle,
        examineNarrative:
          gen.documentsNarrative.length > 0
            ? gen.documentsNarrative
            : [flavor.docsFallbackNarrative],
        clueCallout: {
          label: gen.documentsClueLabel || 'RECOVERED REFERENCE CLUE',
          content: gen.documentsClueContent,
        },
        grantsItemIdsOnInspect: ['item-lab-notes'],
      },
      {
        id: 'obj-generator',
        name: flavor.genName,
        subtitle: flavor.genSubtitle,
        kind: 'generator',
        position: { x: 13, y: 47 },
        examineTitle: gen.puzzleGenerator.title,
        examineNarrative: flavor.genNarrative,
        puzzleId: 'puzzle-generator',
      },
      {
        id: 'obj-safe',
        name: flavor.safeName,
        subtitle: flavor.safeSubtitle,
        kind: 'safe',
        position: { x: 78, y: 38 },
        examineTitle: gen.puzzleSafe.title,
        examineNarrative: flavor.safeNarrative(gen.itemTelemetry.name),
        prerequisite: {
          requiredPuzzleIds: ['puzzle-generator'],
          blockedHintBadge: flavor.safeBlockedBadge,
          blockedMessage: flavor.safeBlockedMsg,
        },
        puzzleId: 'puzzle-safe',
      },
      {
        id: 'obj-terminal',
        name: flavor.termName,
        subtitle: flavor.termSubtitle,
        kind: 'terminal',
        position: { x: 49, y: 48 },
        examineTitle: gen.puzzleTerminal.title,
        examineNarrative: flavor.termNarrative,
        prerequisite: {
          requiredPuzzleIds: ['puzzle-generator'],
          requiredItemIds: ['item-keycard'],
          blockedHintBadge: flavor.termBlockedBadge,
          blockedMessage: flavor.termBlockedMsg(gen.itemKeycard.name),
        },
        puzzleId: 'puzzle-terminal',
      },
      {
        id: 'obj-exit-door',
        name: flavor.doorName,
        subtitle: flavor.doorSubtitle,
        kind: 'exit_door',
        position: { x: 88, y: 55 },
        examineTitle: gen.puzzleExitDoor.title,
        examineNarrative: flavor.doorNarrative,
        prerequisite: {
          requiredItemIds: ['item-override-token'],
          blockedHintBadge: flavor.doorBlockedBadge,
          blockedMessage: flavor.doorBlockedMsg(gen.itemOverrideToken.name),
        },
        puzzleId: 'puzzle-exit-door',
        isFinalExit: true,
      },
    ],
  };

  // Guarantee incoming Bridge Relic is clearly surfaced in the starting dossier when multi-stage
  if (input.incomingRelic) {
    const relicHeader = `CARRIED BRIDGE RELIC (${input.incomingRelic.code} from ${input.incomingRelic.fromSubtopic}): ${input.incomingRelic.name} = ${input.incomingRelic.value}\n\n`;
    const notesItem = assembled.items['item-lab-notes'];
    if (notesItem && !notesItem.clueDetails.includes(input.incomingRelic.value)) {
      notesItem.clueDetails = `${relicHeader}${notesItem.clueDetails}`;
    }
    const docObj = assembled.objects.find((o) => o.id === 'obj-documents');
    if (docObj?.clueCallout && !docObj.clueCallout.content.includes(input.incomingRelic.value)) {
      docObj.clueCallout.content = `${relicHeader}${docObj.clueCallout.content}`;
    }
  }

  const validation = validateAndNormalizeAdventure(assembled);
  if (!validation.valid) {
    throw new Error(`Generated adventure failed solvability validation: ${validation.errors.join('; ')}`);
  }

  return validation.adventure;
}

/**
 * Fast Gemini 4 Hydrogen outline analyzer used by POST /api/adventures/preview
 * (and reused directly by generateExpeditionWithGemini to avoid duplicate API calls).
 */
export async function previewStudyOutlineWithGemini(
  input: PreviewStudyOutlineInput
): Promise<StudyOutlinePreview> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'MISSING_GEMINI_API_KEY: Server environment variable GEMINI_API_KEY is not configured. Add GEMINI_API_KEY=your_key to the .env file in the project root.'
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = resolveGeminiModel();
  const pref = input.stageCountPreference ?? 'auto';

  const outlineContents: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
  if (input.pdfBase64) {
    const cleanedBase64 = input.pdfBase64.replace(/^data:application\/pdf;base64,/, '');
    outlineContents.push({
      inlineData: { mimeType: 'application/pdf', data: cleanedBase64 },
    });
  } else if (!input.textContent || input.textContent.trim().length < 15) {
    throw new Error('Please provide either a PDF document or study notes to preview.');
  }

  const stageCountInstruction =
    pref === 'auto'
      ? 'Determine recommendedStageCount (1, 2, or 3) based on topic breadth: 1 if very short/single concept, 2 if moderate (2 clear sub-topics), or 3 if rich/broad multi-concept study notes or multi-page PDF. Return EXACTLY recommendedStageCount items in stages[].'
      : `Set recommendedStageCount = ${pref} and return EXACTLY ${pref} progressive stages in stages[].`;

  const outlinePrompt = `${
    input.textContent
      ? `STUDY MATERIAL ("${input.sourceTitle}"):\n\n${input.textContent.slice(0, 35000)}\n\n---\n`
      : `Analyze the uploaded PDF ("${input.sourceTitle}").\n`
  }Break this study material into progressive linked escape-room sub-topics (from foundational concepts in Stage 1 to applied concepts in Stage 2 and Exam Boss synthesis in the final stage).
${stageCountInstruction}
For each stage, provide an outgoingRelicValue that is a clean integer (2 to 25) that bridges that stage's sub-topic into the next chamber.`;

  outlineContents.push({ text: outlinePrompt });

  const outlineResp = await ai.models.generateContent({
    model: modelName,
    contents: outlineContents,
    config: {
      systemInstruction:
        'You are a curriculum architect designing progressive multi-room educational escape adventures. Return concise, accurate structured JSON.',
      responseMimeType: 'application/json',
      responseSchema: EXPEDITION_OUTLINE_SCHEMA,
      temperature: 0.3,
    },
  });

  const outlineRaw = outlineResp.text;
  if (!outlineRaw) {
    throw new Error('Gemini returned an empty topic outline.');
  }

  const outline = JSON.parse(outlineRaw) as StudyOutlinePreview;
  const count =
    pref === 'auto'
      ? Math.min(3, Math.max(1, Math.round(outline.recommendedStageCount || outline.stages.length || 1)))
      : pref;

  return {
    expeditionTitle: outline.expeditionTitle || input.sourceTitle,
    subject: outline.subject || 'Uploaded Study Topic',
    recommendedStageCount: count,
    topicBreadthSummary:
      outline.topicBreadthSummary ||
      `${count} linked progressive sub-topic chamber${count > 1 ? 's' : ''} detected.`,
    stages: (outline.stages ?? []).slice(0, count),
  };
}

/**
 * Uses Gemini 4 Hydrogen to analyze study material breadth, break it into 1-3 progressive
 * linked sub-topics, and generate all rooms in parallel with cross-room CarryOverRelics.
 */
export async function generateExpeditionWithGemini(
  input: GenerateExpeditionInput
): Promise<MultiStageExpedition> {
  const pref = input.stageCountPreference ?? 'auto';

  const canReusePreview =
    Boolean(input.precomputedOutline && input.precomputedOutline.stages?.length > 0) &&
    (pref === 'auto' || input.precomputedOutline?.stages.length === pref);

  const outline: StudyOutlinePreview = canReusePreview
    ? input.precomputedOutline!
    : await previewStudyOutlineWithGemini({
        sourceTitle: input.sourceTitle,
        textContent: input.textContent,
        pdfBase64: input.pdfBase64,
        stageCountPreference: pref,
      });

  const targetCount =
    pref === 'auto'
      ? Math.min(3, Math.max(1, Math.round(outline.recommendedStageCount || outline.stages.length || 1)))
      : pref;

  const plannedStages = outline.stages.slice(0, targetCount);
  while (plannedStages.length < targetCount) {
    const idx = plannedStages.length;
    plannedStages.push({
      subtopic: idx === targetCount - 1 ? `${outline.subject} Exam Synthesis` : `${outline.subject} Part ${idx + 1}`,
      tierLabel:
        idx === 0
          ? 'Stage 1 • Foundations'
          : idx === targetCount - 1
          ? `Stage ${idx + 1} • Exam Boss`
          : `Stage ${idx + 1} • Application`,
      focusNotes: `Progressive concepts from ${input.sourceTitle}.`,
      outgoingRelicName: `Bridge Constant ${idx + 1}`,
      outgoingRelicValue: String(6 + idx * 4),
      outgoingRelicDescription: `Constant linking Stage ${idx + 1} to Stage ${idx + 2}.`,
    });
  }

  const stageThemes = resolveStageThemes(input.themeSelection, targetCount);

  // Build deterministic cross-room relics ahead of time so all stages can be generated in parallel!
  const relics: Array<CarryOverRelic | undefined> = plannedStages.map((ps, idx) => {
    if (idx >= targetCount - 1) return undefined;
    const numericVal = ps.outgoingRelicValue.replace(/[^0-9]/g, '') || String(6 + idx * 4);
    return {
      code: `REL-S${idx + 1}`,
      name: ps.outgoingRelicName || `Stage ${idx + 1} Bridge Constant`,
      value: numericVal,
      fromSubtopic: ps.subtopic,
      description: ps.outgoingRelicDescription,
    };
  });

  // Progressive difficulty scaling across multi-stage runs
  const stageDifficulties: DifficultyLevel[] = plannedStages.map((_, idx) => {
    if (targetCount === 1) return input.difficulty;
    if (targetCount === 2) {
      return idx === 0
        ? input.difficulty === 'Advanced'
          ? 'Intermediate'
          : 'Beginner'
        : input.difficulty === 'Beginner'
        ? 'Intermediate'
        : input.difficulty;
    }
    // 3 stages: Beginner -> Intermediate -> Advanced (Exam Boss), biased slightly by user selection
    if (idx === 0) return input.difficulty === 'Advanced' ? 'Intermediate' : 'Beginner';
    if (idx === 1) return 'Intermediate';
    return 'Advanced';
  });

  const stageAdventures = await Promise.all(
    plannedStages.map((ps, idx) =>
      generateAdventureWithGemini({
        difficulty: stageDifficulties[idx],
        theme: stageThemes[idx],
        sourceTitle: input.sourceTitle,
        textContent: input.textContent,
        pdfBase64: input.pdfBase64,
        subtopic: ps.subtopic,
        focusNotes: ps.focusNotes,
        tierLabel: ps.tierLabel,
        stageIndex: idx,
        totalStages: targetCount,
        incomingRelic: idx > 0 ? relics[idx - 1] : undefined,
        outgoingRelic: relics[idx],
      })
    )
  );

  const stages: ExpeditionStage[] = stageAdventures.map((adventure, idx) => ({
    stageIndex: idx,
    totalStages: targetCount,
    tierLabel: plannedStages[idx].tierLabel,
    subtopic: plannedStages[idx].subtopic,
    theme: stageThemes[idx],
    incomingRelic: idx > 0 ? relics[idx - 1] : undefined,
    outgoingRelic: relics[idx],
    adventure,
  }));

  return {
    id: `exp-gemini-${Date.now()}`,
    title: outline.expeditionTitle || stages[0].adventure.title,
    subject: outline.subject || stages[0].adventure.subject,
    sourceTitle: input.sourceTitle,
    difficulty: input.difficulty,
    themeSelection: input.themeSelection,
    isDemo: false,
    topicBreadthSummary:
      outline.topicBreadthSummary ||
      `${targetCount} linked sub-topic chamber${targetCount > 1 ? 's' : ''} synthesized from your notes.`,
    stages,
  };
}
