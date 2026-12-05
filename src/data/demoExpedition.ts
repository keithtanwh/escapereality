import {
  AdventureConfig,
  AdventureTheme,
  BookShelfSelection,
  CarryOverRelic,
  DifficultyLevel,
  ExpeditionStage,
  MultiStageExpedition,
  StageCountPreference,
} from '../types/game';
import { CALCULUS_LAB_ADVENTURE } from './calculusLabAdventure';

const STAGE_2_INTEGRAL_ADVENTURE: AdventureConfig = {
  id: 'adv-calculus-stage-2-integrals',
  title: 'Chamber II: Accumulation & Flux Vault',
  sectorCode: 'WING-02 // INTEGRAL CORE',
  subject: 'Differential & Integral Calculus',
  theme: 'Abandoned Laboratory',
  difficulty: 'Intermediate',
  estimatedMinutes: 10,
  storyBriefing:
    'Breaching the first chamber unlocked the inner Accumulation Wing. Your carried bridge relic from Stage 1 contains the upper integration limit K₁ needed to charge the wing’s conduits, unlock the inner vault, and synthesize the next clearance relic.',
  ambientStatusInitial: 'STAGE 2 LOCKDOWN // INTEGRAL BUS OFFLINE',
  ambientStatusPowered: 'ACCUMULATION BUS ONLINE // STAGE 2 ACTIVE',
  powerSourcePuzzleId: 'puzzle-generator',
  objectives: [
    {
      id: 'obj-inspect-docs',
      label: 'Inspect Stage 2 Dossier & Stage 1 Relic',
      description: 'Review your carried constant K₁ and the wing’s accumulation laws.',
      completedByObjectInspectId: 'obj-documents',
    },
    {
      id: 'obj-restore-power',
      label: 'Restore Wing II Power Core',
      description: 'Integrate linear flux from 0 to K₁ using your Stage 1 bridge relic.',
      completedByPuzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-unlock-safe',
      label: 'Unlock the Accumulation Vault',
      description: 'Compute the definite integral up to the hidden bound revealed by power telemetry.',
      completedByPuzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-override-terminal',
      label: 'Calibrate Average Value Console',
      description: 'Insert your clearance artifact and compute the mean function output.',
      completedByPuzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-open-airlock',
      label: 'Unseal Passage to Final Boss Chamber',
      description: 'Combine Stage 1’s carried constant K₁ with your Override Token multiplier.',
      completedByPuzzleId: 'puzzle-exit-door',
    },
  ],
  items: {
    'item-lab-notes': {
      id: 'item-lab-notes',
      name: 'Wing II Integral Dossier',
      shortCode: 'DOC-02',
      iconName: 'FileText',
      accentColor: 'cyan',
      description: 'Linked study archive incorporating the Bridge Relic carried from Stage 1.',
      clueDetails:
        'CARRIED RELIC FROM STAGE 1 (REL-S1): Upper Bound Constant K₁ = 6.\n\nPOWER INTEGRAL LAW: Accumulate total flux ∫₀^(K₁) (2x + 3) dx to restore Wing II systems.',
    },
    'item-coil-telemetry': {
      id: 'item-coil-telemetry',
      name: 'Flux Integrator Module',
      shortCode: 'TEL-A4',
      iconName: 'Zap',
      accentColor: 'amber',
      description: 'Stabilized output log recovered after powering Wing II.',
      clueDetails:
        'VAULT INTEGRATION LIMIT: Upper Bound a = 4.\nApply this limit to the Vault lock polynomial integral ∫₀ᵃ (6x² + 4x) dx.',
    },
    'item-keycard': {
      id: 'item-keycard',
      name: 'Wing II Clearance Seal',
      shortCode: 'KEY-W2',
      iconName: 'KeyRound',
      accentColor: 'purple',
      description: 'Encrypted credential extracted from the Wing II vault.',
      clueDetails:
        'CONSOLE PARAMETER: Interval Length L = 6 (spanning [0, L]).\nRecall Average Value formula: f_avg = (1 / L) · ∫₀ᴸ f(x) dx.',
    },
    'item-override-token': {
      id: 'item-override-token',
      name: 'Boss Gate Bridge Key',
      shortCode: 'OVR-S2',
      iconName: 'ShieldCheck',
      accentColor: 'emerald',
      description: 'Synthesized passkey linking Wing II to the Exam Boss Chamber.',
      clueDetails:
        'FINAL STAGE-2 MULTIPLIER: Scale Factor c = 3.\nCombine c with your Stage 1 constant K₁ from Wing II Integral Dossier to unseal the exit.',
    },
  },
  puzzles: {
    'puzzle-generator': {
      id: 'puzzle-generator',
      title: 'Definite Integral Flux Startup',
      concept: 'Fundamental Theorem of Calculus (Definite Integrals)',
      subConcepts: ['Antiderivative Power Rule', 'Evaluating Bounds [0, K₁]'],
      narrativeContext:
        'The Wing II power core requires total accumulated charge over [0, K₁], where K₁ is stored on your carried Stage 1 Bridge Relic.',
      questionPrompt:
        'Using the Stage 1 constant K₁ from your Wing II Integral Dossier, evaluate the definite integral ∫₀^(K₁) (2x + 3) dx.',
      formulaDisplay: 'Flux = ∫₀^(K₁) (2x + 3) dx   |   Check Dossier for K₁',
      inputType: 'numeric',
      inputPlaceholder: 'Enter total flux...',
      unitLabel: 'WB',
      acceptedAnswers: ['54', '54.0'],
      hints: [
        'Check Wing II Integral Dossier in your inventory to read K₁ = 6 (carried from Stage 1).',
        'Find the antiderivative of (2x + 3), which is F(x) = x² + 3x.',
        'Evaluate F(6) − F(0) = (6² + 3·6) − 0 = 36 + 18.',
      ],
      rewardItemIds: ['item-coil-telemetry'],
      successMessage:
        'ACCUMULATION BUS STABILIZED (54 Wb)! Wing II conduits energized and revealed Vault Bound a = 4.',
      unlockedReadout: 'ONLINE // BOUND a = 4',
    },
    'puzzle-safe': {
      id: 'puzzle-safe',
      title: 'Polynomial Vault Integrator',
      concept: 'Integrating Polynomial Functions',
      subConcepts: ['Term-by-Term Integration', 'Upper-Bound Substitution'],
      narrativeContext:
        'The inner vault cipher requires integrating the quadratic shielding profile up to the bound a revealed by the Flux Integrator Module.',
      questionPrompt:
        'Using bound a from your Flux Integrator Module, compute the 3-digit PIN given by ∫₀ᵃ (6x² + 4x) dx.',
      formulaDisplay: 'PIN = ∫₀ᵃ (6x² + 4x) dx   |   Check Module for a',
      inputType: 'keypad',
      inputPlaceholder: '3-DIGIT',
      unitLabel: 'PIN',
      acceptedAnswers: ['160'],
      hints: [
        'Inspect the Flux Integrator Module in your inventory to find a = 4.',
        'Integrate term-by-term: ∫6x² dx = 2x³ and ∫4x dx = 2x², so F(x) = 2x³ + 2x².',
        'Evaluate F(4) = 2(4³) + 2(4²) = 2(64) + 2(16) = 128 + 32.',
      ],
      rewardItemIds: ['item-keycard'],
      successMessage:
        'VAULT PIN 160 ACCEPTED! Inside rests the Wing II Clearance Seal containing interval length L = 6.',
      unlockedReadout: 'OPEN // INTERVAL L = 6',
    },
    'puzzle-terminal': {
      id: 'puzzle-terminal',
      title: 'Mean Density Calibration',
      concept: 'Average Value of a Continuous Function',
      subConcepts: ['Average Value Theorem', 'Definite Integral Normalization'],
      narrativeContext:
        'The control console balances chamber pressure by matching the average value of f(x) = 3x² across [0, L].',
      questionPrompt:
        'Using interval length L from your Wing II Clearance Seal, find the average value f_avg = (1 / L) · ∫₀ᴸ 3x² dx.',
      formulaDisplay: 'f_avg = (1 / L) · ∫₀ᴸ 3x² dx   |   Check Clearance Seal for L',
      inputType: 'numeric',
      inputPlaceholder: 'Enter mean value...',
      unitLabel: 'AVG',
      acceptedAnswers: ['36', '36.0'],
      hints: [
        'Inspect Wing II Clearance Seal in your inventory to find L = 6.',
        'The antiderivative of 3x² is x³, so ∫₀⁶ 3x² dx = 6³ − 0 = 216.',
        'Divide the integral by interval length L = 6: 216 ÷ 6.',
      ],
      rewardItemIds: ['item-override-token'],
      successMessage:
        'MEAN DENSITY LOCKED (36)! Boss Gate Bridge Key compiled with multiplier c = 3.',
      unlockedReadout: 'VERIFIED // FACTOR c = 3',
    },
    'puzzle-exit-door': {
      id: 'puzzle-exit-door',
      title: 'Stage II Multi-Clue Passage Seal',
      concept: 'Constant Integration & Cross-Stage Synthesis',
      subConcepts: ['Constant Multiple Rule', 'Multi-Parameter Synthesis'],
      narrativeContext:
        'The passage into the final Exam Boss Chamber verifies BOTH your Stage 1 carried constant K₁ and your newly forged multiplier c.',
      questionPrompt:
        'Combine multiplier c (Boss Gate Bridge Key) and Stage 1 constant K₁ (Wing II Integral Dossier) to evaluate F = c · ∫₀^(K₁) 5 dx.',
      formulaDisplay: 'F = c · ∫₀^(K₁) 5 dx   |   Combine Bridge Key (c) + Dossier (K₁)',
      inputType: 'numeric',
      inputPlaceholder: 'Enter passage code...',
      unitLabel: 'SEAL',
      acceptedAnswers: ['90', '90.0'],
      hints: [
        'Check two artifacts: Boss Gate Bridge Key gives c = 3, and Wing II Integral Dossier gives K₁ = 6.',
        'The integral of a constant 5 from 0 to K₁ is simply 5 × K₁ = 5 × 6 = 30.',
        'Multiply by scale factor c = 3: 3 × 30.',
      ],
      rewardItemIds: [],
      successMessage:
        'WING II UNSEALED (90)! You recovered Bridge Relic M₂ = 12 — stepping forward into the Exam Boss Chamber!',
      unlockedReadout: 'PASSAGE OPEN // M₂ = 12',
    },
  },
  objects: [
    {
      id: 'obj-documents',
      name: 'Research Desk',
      subtitle: 'Stage II Dossier & Stage I Relic',
      kind: 'documents',
      position: { x: 16, y: 74 },
      examineTitle: 'Wing II Integral Dossier & Stage I Relic',
      examineNarrative: [
        'Your carried Bridge Relic from Stage 1 hums beside the Wing II Integral Dossier, projecting the upper integration constant K₁.',
        'Review these formulas carefully before calibrating the Wing II power core.',
      ],
      clueCallout: {
        label: 'LINKED STAGE-1 RELIC & WING II LAW',
        content:
          'Carried from Stage 1 (REL-S1): K₁ = 6\nCore Flux Integral: ∫₀^(K₁) (2x + 3) dx',
      },
      grantsItemIdsOnInspect: ['item-lab-notes'],
    },
    {
      id: 'obj-generator',
      name: 'Power Generator',
      subtitle: 'Wing II Accumulation Core',
      kind: 'generator',
      position: { x: 35, y: 50 },
      examineTitle: 'Wing II Accumulation Core',
      examineNarrative: [
        'The Wing II conduits remain dark until the definite integral over your Stage 1 bound K₁ is verified.',
      ],
      puzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-safe',
      name: 'Wall Vault Safe',
      subtitle: 'Polynomial Cipher Lock',
      kind: 'safe',
      position: { x: 54, y: 40 },
      examineTitle: 'Wing II Accumulation Vault',
      examineNarrative: [
        'A reinforced cipher vault protects the Wing II Clearance Seal.',
        'Inspect your Flux Integrator Module for the hidden upper bound a.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        blockedHintBadge: 'REQUIRES POWER',
        blockedMessage: 'Restore Wing II power first to energize the vault and obtain bound a.',
      },
      puzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-terminal',
      name: 'Control Terminal',
      subtitle: 'Average Value Console',
      kind: 'terminal',
      position: { x: 64, y: 66 },
      examineTitle: 'Wing II Calibration Console',
      examineNarrative: [
        'Insert your Wing II Clearance Seal to access the mean-density calibration routine.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        requiredItemIds: ['item-keycard'],
        blockedHintBadge: 'POWER + SEAL REQ.',
        blockedMessage: 'Requires active Wing II power AND the Wing II Clearance Seal from the vault.',
      },
      puzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-exit-door',
      name: 'Passage Exit Door',
      subtitle: 'Gateway to Exam Boss Chamber',
      kind: 'exit_door',
      position: { x: 87, y: 52 },
      examineTitle: 'Stage II Passage Seal',
      examineNarrative: [
        'Beyond this bulkhead lies the final Exam Boss Chamber. Activate your Boss Gate Bridge Key to enter the final verification.',
      ],
      prerequisite: {
        requiredItemIds: ['item-override-token'],
        blockedHintBadge: 'BRIDGE KEY REQ.',
        blockedMessage: 'Complete the Wing II Calibration Console first to forge the Boss Gate Bridge Key.',
      },
      puzzleId: 'puzzle-exit-door',
      isFinalExit: true,
    },
  ],
};

const STAGE_3_BOSS_ADVENTURE: AdventureConfig = {
  id: 'adv-calculus-stage-3-boss',
  title: 'Chamber III: Exam Boss Synthesis Vault',
  sectorCode: 'APEX-03 // FINAL SYNTHESIS',
  subject: 'Differential & Integral Calculus',
  theme: 'Abandoned Laboratory',
  difficulty: 'Advanced',
  estimatedMinutes: 12,
  storyBriefing:
    'Welcome to the Apex Exam Boss Chamber. Every lock here synthesizes derivatives, definite integrals, and optimization—anchored by Bridge Relic M₂ = 12 carried from Wing II. Clear all four master locks to escape completely!',
  ambientStatusInitial: 'FINAL BOSS LOCKDOWN // APEX CORE OFFLINE',
  ambientStatusPowered: 'APEX CORE ONLINE // FINAL ESCAPE ARMED',
  powerSourcePuzzleId: 'puzzle-generator',
  objectives: [
    {
      id: 'obj-inspect-docs',
      label: 'Study Apex Dossier & Stage II Relic',
      description: 'Log carried constant M₂ and inspect the optimization curve.',
      completedByObjectInspectId: 'obj-documents',
    },
    {
      id: 'obj-restore-power',
      label: 'Maximize Apex Core Efficiency',
      description: 'Optimize quadratic output P(x) using Stage II’s carried constant M₂.',
      completedByPuzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-unlock-safe',
      label: 'Crack Kinematics Vault PIN',
      description: 'Integrate velocity v(t) over [0, 4] using telemetry parameter m.',
      completedByPuzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-override-terminal',
      label: 'Solve Chain-Rule Master Console',
      description: 'Activate your keycard and differentiate the composite signal g(x).',
      completedByPuzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-open-airlock',
      label: 'Execute Grand Multi-Clue Escape',
      description: 'Synthesize M₂, k, and r across your artifacts to breach the final exit!',
      completedByPuzzleId: 'puzzle-exit-door',
    },
  ],
  items: {
    'item-lab-notes': {
      id: 'item-lab-notes',
      name: 'Apex Exam Master Dossier',
      shortCode: 'DOC-03',
      iconName: 'FileText',
      accentColor: 'cyan',
      description: 'Final synthesis ledger pairing Stage II’s Bridge Relic with optimization laws.',
      clueDetails:
        'CARRIED RELIC FROM STAGE 2 (REL-S2): Synthesis Constant M₂ = 12.\n\nAPEX OPTIMIZATION CURVE: P(x) = −x² + M₂·x + 5. Find the maximum output P(x*).',
    },
    'item-coil-telemetry': {
      id: 'item-coil-telemetry',
      name: 'Apex Telemetry Core',
      shortCode: 'TEL-M3',
      iconName: 'Zap',
      accentColor: 'amber',
      description: 'Kinematic readout unlocked after maximizing Apex Core output.',
      clueDetails:
        'KINEMATIC VELOCITY PARAMETER: Drift Constant m = 3.\nVault velocity curve: v(t) = 3t² + 2m.',
    },
    'item-keycard': {
      id: 'item-keycard',
      name: 'Apex Master Keycard',
      shortCode: 'KEY-APX',
      iconName: 'KeyRound',
      accentColor: 'purple',
      description: 'Master clearance credential recovered from the kinematics vault.',
      clueDetails:
        'COMPOSITE SIGNAL OFFSET: Constant k = 5.\nRequired for Chain Rule Console AND the Grand Final Exit equation.',
    },
    'item-override-token': {
      id: 'item-override-token',
      name: 'Grand Escape Cipher',
      shortCode: 'OVR-MAX',
      iconName: 'ShieldCheck',
      accentColor: 'emerald',
      description: 'Final master release token compiled by the Apex Console.',
      clueDetails:
        'GRAND SYNTHESIS MULTIPLIER: Factor r = 2.\nCombine r with M₂ (Apex Dossier) and k (Apex Master Keycard) at the Final Exit.',
    },
  },
  puzzles: {
    'puzzle-generator': {
      id: 'puzzle-generator',
      title: 'Apex Quadratic Optimization',
      concept: 'Optimization & Critical Points',
      subConcepts: ['First Derivative Test', 'Evaluating Global Maximum'],
      narrativeContext:
        'To ignite the Apex Core, find the peak efficiency value P(x*) using constant M₂ carried from Stage 2.',
      questionPrompt:
        'Using M₂ from your Apex Exam Master Dossier, find the MAXIMUM value P(x*) of P(x) = −x² + M₂·x + 5.',
      formulaDisplay: 'P(x) = −x² + M₂·x + 5   |   Find max P(x*) (check Dossier for M₂)',
      inputType: 'numeric',
      inputPlaceholder: 'Enter max P(x*)...',
      unitLabel: 'MAX',
      acceptedAnswers: ['41', '41.0'],
      hints: [
        'Inspect Apex Exam Master Dossier to read M₂ = 12 (carried from Stage 2).',
        'Differentiate and set P′(x) = −2x + 12 = 0 to find critical point x* = 6.',
        'Substitute x* = 6 back into P(x): −(6)² + 12(6) + 5 = −36 + 72 + 5.',
      ],
      rewardItemIds: ['item-coil-telemetry'],
      successMessage:
        'APEX CORE PEAKED AT 41! Chamber illuminated and revealed Drift Constant m = 3.',
      unlockedReadout: 'ONLINE // DRIFT m = 3',
    },
    'puzzle-safe': {
      id: 'puzzle-safe',
      title: 'Kinematics Displacement Vault',
      concept: 'Integral Kinematics (Velocity to Displacement)',
      subConcepts: ['Integrating Velocity v(t)', 'Definite Integral over [0, 4]'],
      narrativeContext:
        'The kinematics vault unlocks when given total displacement over t ∈ [0, 4] using parameter m from Apex Telemetry Core.',
      questionPrompt:
        'Using m from your Apex Telemetry Core, calculate the 2-digit displacement PIN: ∫₀⁴ (3t² + 2m) dt.',
      formulaDisplay: 'PIN = ∫₀⁴ (3t² + 2m) dt   |   Check Telemetry Core for m',
      inputType: 'keypad',
      inputPlaceholder: '2-DIGIT',
      unitLabel: 'PIN',
      acceptedAnswers: ['88'],
      hints: [
        'Inspect Apex Telemetry Core in your inventory to find m = 3, so 2m = 6.',
        'Integrate v(t) = 3t² + 6 to obtain displacement s(t) = t³ + 6t.',
        'Evaluate s(4) − s(0) = 4³ + 6(4) = 64 + 24.',
      ],
      rewardItemIds: ['item-keycard'],
      successMessage:
        'DISPLACEMENT PIN 88 VERIFIED! You obtained the Apex Master Keycard with constant k = 5.',
      unlockedReadout: 'OPEN // CONSTANT k = 5',
    },
    'puzzle-terminal': {
      id: 'puzzle-terminal',
      title: 'Composite Chain-Rule Override',
      concept: 'Chain Rule Differentiation',
      subConcepts: ['Outer & Inner Derivatives', 'Point Evaluation at x = 1'],
      narrativeContext:
        'The Apex Master Console requires the exact derivative g′(1) using offset k from your Apex Master Keycard.',
      questionPrompt:
        'Using constant k from your Apex Master Keycard, evaluate g′(1) for g(x) = (x² + k)².',
      formulaDisplay: 'g(x) = (x² + k)²   |   Find g′(1) (check Keycard for k)',
      inputType: 'numeric',
      inputPlaceholder: 'Enter g′(1)...',
      unitLabel: 'RATE',
      acceptedAnswers: ['24', '24.0'],
      hints: [
        'Inspect Apex Master Keycard in your inventory to read k = 5.',
        'Apply the Chain Rule: g′(x) = 2(x² + k) · (2x) = 4x(x² + k).',
        'Substitute x = 1 and k = 5: 4(1)(1² + 5) = 4 × 6.',
      ],
      rewardItemIds: ['item-override-token'],
      successMessage:
        'CHAIN-RULE OVERRIDE COMPLETE (24)! Grand Escape Cipher compiled with factor r = 2.',
      unlockedReadout: 'VERIFIED // FACTOR r = 2',
    },
    'puzzle-exit-door': {
      id: 'puzzle-exit-door',
      title: 'Grand Multi-Relic Final Escape',
      concept: 'Cross-Stage Exam Synthesis',
      subConcepts: ['Multi-Artifact Parameter Chaining', 'Final Verification Formula'],
      narrativeContext:
        'The final barrier to freedom requires combining THREE relics across your journey: M₂ from Stage 2, k from the Vault, and r from the Apex Console!',
      questionPrompt:
        'Combine M₂ (Apex Dossier), k (Apex Master Keycard), and r (Grand Escape Cipher) to compute Master Code C = r · (M₂ · k + 4).',
      formulaDisplay: 'C = r · (M₂ · k + 4)   |   Combine Dossier (M₂) + Keycard (k) + Cipher (r)',
      inputType: 'numeric',
      inputPlaceholder: 'Enter master code...',
      unitLabel: 'CODE',
      acceptedAnswers: ['128', '128.0'],
      hints: [
        'Gather all three constants from your inventory: M₂ = 12, k = 5, and r = 2.',
        'First compute inside the parentheses: M₂ · k + 4 = (12 × 5) + 4 = 60 + 4 = 64.',
        'Multiply by factor r = 2: 2 × 64.',
      ],
      rewardItemIds: [],
      successMessage:
        'GRAND MASTER CODE 128 ACCEPTED! All three progressive Calculus wings conquered — escape route wide open!',
      unlockedReadout: 'FREEDOM // CODE 128',
    },
  },
  objects: [
    {
      id: 'obj-documents',
      name: 'Research Desk',
      subtitle: 'Apex Exam Dossier & Stage II Relic',
      kind: 'documents',
      position: { x: 16, y: 74 },
      examineTitle: 'Apex Exam Master Dossier',
      examineNarrative: [
        'Your Bridge Relic from Stage 2 locks into the Apex Dossier, revealing synthesis constant M₂ = 12.',
        'Every lock in this final chamber builds on derivatives, integrals, and optimization.',
      ],
      clueCallout: {
        label: 'LINKED STAGE-2 RELIC & APEX LAW',
        content: 'Carried from Stage 2 (REL-S2): M₂ = 12\nOptimization Curve: P(x) = −x² + M₂·x + 5',
      },
      grantsItemIdsOnInspect: ['item-lab-notes'],
    },
    {
      id: 'obj-generator',
      name: 'Power Generator',
      subtitle: 'Apex Optimization Core',
      kind: 'generator',
      position: { x: 35, y: 50 },
      examineTitle: 'Apex Optimization Core',
      examineNarrative: [
        'Maximize the quadratic output curve using your carried Stage 2 constant M₂ to bring the Boss Chamber online.',
      ],
      puzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-safe',
      name: 'Wall Vault Safe',
      subtitle: 'Kinematics Cipher Lock',
      kind: 'safe',
      position: { x: 54, y: 40 },
      examineTitle: 'Kinematics Vault',
      examineNarrative: [
        'Integrate the velocity profile using parameter m from Apex Telemetry Core to extract the Master Keycard.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        blockedHintBadge: 'REQUIRES POWER',
        blockedMessage: 'Maximize the Apex Core first to power the vault and reveal constant m.',
      },
      puzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-terminal',
      name: 'Control Terminal',
      subtitle: 'Chain-Rule Master Console',
      kind: 'terminal',
      position: { x: 64, y: 66 },
      examineTitle: 'Apex Master Console',
      examineNarrative: [
        'Activate your Apex Master Keycard to run the final Chain Rule calibration.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        requiredItemIds: ['item-keycard'],
        blockedHintBadge: 'POWER + KEY REQ.',
        blockedMessage: 'Requires Apex Core power AND the Apex Master Keycard from the vault.',
      },
      puzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-exit-door',
      name: 'Grand Exit Door',
      subtitle: 'Final Multi-Relic Barrier',
      kind: 'exit_door',
      position: { x: 87, y: 52 },
      examineTitle: 'Grand Escape Barrier',
      examineNarrative: [
        'Activate your Grand Escape Cipher and synthesize all three relics (M₂, k, r) to break free!',
      ],
      prerequisite: {
        requiredItemIds: ['item-override-token'],
        blockedHintBadge: 'CIPHER REQ.',
        blockedMessage: 'Complete the Apex Master Console first to compile the Grand Escape Cipher.',
      },
      puzzleId: 'puzzle-exit-door',
      isFinalExit: true,
    },
  ],
};

const ALL_THEMES: AdventureTheme[] = [
  'Abandoned Laboratory',
  'Arcane Medieval Keep',
  'Orbital Space Station',
  'Haunted Asylum Study',
  'Mixed Realities',
];

export function resolveStageThemes(
  selection: BookShelfSelection,
  count: number
): AdventureTheme[] {
  if (selection === 'Mixed Realities') {
    return Array.from({ length: count }, () => 'Mixed Realities');
  }
  if (selection === 'Surprise Reality') {
    const picked = ALL_THEMES[Math.floor(Math.random() * ALL_THEMES.length)];
    return Array.from({ length: count }, () => picked);
  }
  return Array.from({ length: count }, () => selection);
}

export function buildDemoExpedition(
  themeSelection: BookShelfSelection,
  difficulty: DifficultyLevel,
  stagePref: StageCountPreference,
  themeTransform: (adv: AdventureConfig, theme: AdventureTheme, stageIndex: number) => AdventureConfig
): MultiStageExpedition {
  const stageCount: 1 | 2 | 3 = stagePref === 'auto' ? 3 : stagePref;
  const stageThemes = resolveStageThemes(themeSelection, stageCount);

  const relic1to2: CarryOverRelic = {
    code: 'REL-S1',
    name: 'Harmonic Upper Bound',
    value: 'K₁ = 6',
    fromSubtopic: 'Derivatives & Instantaneous Rates',
    description: 'Upper integration constant carried from Chamber I into Chamber II.',
  };

  const relic2to3: CarryOverRelic = {
    code: 'REL-S2',
    name: 'Accumulation Synthesis Constant',
    value: 'M₂ = 12',
    fromSubtopic: 'Definite Integrals & Accumulation',
    description: 'Optimization coefficient carried from Chamber II into the Exam Boss Chamber.',
  };

  const baseStages: Array<{
    tierLabel: string;
    subtopic: string;
    rawAdv: AdventureConfig;
    incomingRelic?: CarryOverRelic;
    outgoingRelic?: CarryOverRelic;
  }> = [
    {
      tierLabel: stageCount === 1 ? 'Chamber I • Foundations' : 'Stage 1 • Foundations',
      subtopic: 'Derivatives & Instantaneous Rates',
      rawAdv: CALCULUS_LAB_ADVENTURE,
      outgoingRelic: stageCount > 1 ? relic1to2 : undefined,
    },
    {
      tierLabel: stageCount === 2 ? 'Stage 2 • Final Application' : 'Stage 2 • Intermediate Application',
      subtopic: 'Definite Integrals & Accumulation',
      rawAdv: STAGE_2_INTEGRAL_ADVENTURE,
      incomingRelic: relic1to2,
      outgoingRelic: stageCount > 2 ? relic2to3 : undefined,
    },
    {
      tierLabel: 'Stage 3 • Exam Boss Synthesis',
      subtopic: 'Optimization & Multi-Topic Mastery',
      rawAdv: STAGE_3_BOSS_ADVENTURE,
      incomingRelic: relic2to3,
    },
  ];

  const stages: ExpeditionStage[] = baseStages.slice(0, stageCount).map((st, idx) => {
    const theme = stageThemes[idx];
    const cloned = structuredClone(st.rawAdv);
    cloned.id = `${st.rawAdv.id}-${Date.now()}-${idx}`;
    cloned.difficulty = difficulty;
    cloned.theme = theme;
    const themed = themeTransform(cloned, theme, idx);
    return {
      stageIndex: idx,
      totalStages: stageCount,
      tierLabel: st.tierLabel,
      subtopic: st.subtopic,
      theme,
      incomingRelic: st.incomingRelic,
      outgoingRelic: st.outgoingRelic,
      adventure: themed,
    };
  });

  return {
    id: `exp-demo-${Date.now()}`,
    title:
      stageCount > 1
        ? `Calculus Mastery Chronicle (${stageCount} Linked Chambers)`
        : stages[0].adventure.title,
    subject: 'Differential & Integral Calculus',
    sourceTitle: 'DEMO MODE: Predefined Calculus Lockdown',
    difficulty,
    themeSelection,
    isDemo: true,
    topicBreadthSummary:
      stageCount === 1
        ? 'Single-chamber foundational Calculus lockdown.'
        : `${stageCount} linked sub-topic chambers progressing from Foundations to ${
            stageCount === 3 ? 'Exam Boss Synthesis' : 'Applied Integration'
          }.`,
    stages,
  };
}
