import { AdventureConfig } from '../types/game';

/**
 * Declarative Adventure Configuration.
 * Designed to match the exact JSON schema that Gemini 4 will output in Phase 2
 * when transforming uploaded PDFs or study notes into playable escape rooms.
 */
export const CALCULUS_LAB_ADVENTURE: AdventureConfig = {
  id: 'adv-calculus-cryo-lab-01',
  title: 'Protocol Zero: Cryo-Synthesis Lockdown',
  sectorCode: 'SECTOR-07 // SUB-LEVEL B4',
  subject: 'Differential & Integral Calculus',
  theme: 'Abandoned Laboratory',
  difficulty: 'Intermediate',
  estimatedMinutes: 10,
  storyBriefing:
    'A containment surge triggered automated lockdown across Research Sector 07. Auxiliary fusion power is offline, neuro-cryogenic coolant is venting, and Dr. Elena Vance evacuated minutes ago—leaving encrypted mathematical safeguards across the lab hardware. Restore power, recover her security credentials, and override the blast airlock before atmospheric lock becomes permanent.',
  ambientStatusInitial: 'EMERGENCY BACKUP // AUX POWER OFFLINE',
  ambientStatusPowered: 'FUSION BUS STABILIZED // MAINLINE POWER ACTIVE',
  powerSourcePuzzleId: 'puzzle-generator',
  objectives: [
    {
      id: 'obj-inspect-docs',
      label: 'Search Dr. Vance’s Research Desk',
      description: 'Recover evacuation notes and reactor calibration equations.',
      completedByObjectInspectId: 'obj-documents',
    },
    {
      id: 'obj-restore-power',
      label: 'Stabilize the Auxiliary Power Generator',
      description: 'Calibrate instantaneous core flux rate to bring lab electronics online.',
      completedByPuzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-unlock-safe',
      label: 'Breach the Reinforced Wall Safe',
      description: 'Use the generator’s coil bound to integrate the magnetic vault lock.',
      completedByPuzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-override-terminal',
      label: 'Execute Mainframe Containment Override',
      description: 'Insert Level-4 Keycard and maximize shield dampening efficiency.',
      completedByPuzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-open-airlock',
      label: 'Equalize & Unseal the Blast Exit Door',
      description: 'Apply the Override Token and synchronize composite airlock pressure.',
      completedByPuzzleId: 'puzzle-exit-door',
    },
  ],
  items: {
    'item-lab-notes': {
      id: 'item-lab-notes',
      name: 'Dr. Vance’s Lab Dossier',
      shortCode: 'DOC-01',
      iconName: 'FileText',
      accentColor: 'cyan',
      description: 'Handwritten evacuation log detailing Sector 07 safeguard formulas.',
      clueDetails:
        'GENERATOR CALIBRATION: Core voltage follows V(t) = 3t³ - 4t² + 7t - 5. Input instantaneous rate of change V′(t) at t = 2 seconds.\n\nVAULT PROTOCOL: Once power is active, read Upper Coil Bound (b) directly off the Generator HUD to unlock the Wall Safe.',
    },
    'item-coil-telemetry': {
      id: 'item-coil-telemetry',
      name: 'Generator Telemetry Chip',
      shortCode: 'TEL-B6',
      iconName: 'Zap',
      accentColor: 'amber',
      description: 'Diagnostic module extracted after stabilizing the fusion generator.',
      clueDetails:
        'STABILIZED MAGNETIC COIL INDEX: Upper Integration Bound b = 6.\nRequired for Wall Safe magnetic flux integral ∫₀ᵇ (3x² - 2x + 1) dx.',
    },
    'item-keycard': {
      id: 'item-keycard',
      name: 'Level-4 Cryo Keycard',
      shortCode: 'KEY-L4',
      iconName: 'KeyRound',
      accentColor: 'purple',
      description: 'High-clearance smartcard recovered from the reinforced wall safe.',
      clueDetails:
        'GRANTS ACCESS: Central Mainframe Console.\nETCHED BACKING NOTE: "Shield curve E(x) = -x³ + 9x² - 15x + 52 on [0, 6]. Enter peak efficiency value E(x*), NOT x* itself."',
    },
    'item-override-token': {
      id: 'item-override-token',
      name: 'Airlock Master Token',
      shortCode: 'OVR-99',
      iconName: 'ShieldCheck',
      accentColor: 'emerald',
      description: 'Cryptographic release cylinder compiled by the central mainframe.',
      clueDetails:
        'AUTHORIZES FINAL AIRLOCK RELEASE.\nComposite wave function: h(t) = (2t² - 5)³. Equalize seal at t = 2s using Chain Rule derivative h′(2).',
    },
  },
  puzzles: {
    'puzzle-generator': {
      id: 'puzzle-generator',
      title: 'Fusion Core Harmonic Calibration',
      concept: 'Derivatives & Instantaneous Rate of Change',
      subConcepts: ['Power Rule Differentiation', 'Evaluating Derivatives at a Point'],
      narrativeContext:
        'The reactor’s magnetic containment rings are oscillating out of phase. Dr. Vance’s notes specify locking the regulator to the exact instantaneous rate of change of core potential at t = 2 seconds.',
      questionPrompt:
        'Given core potential V(t) = 3t³ − 4t² + 7t − 5 (in kilovolts), calculate the instantaneous rate of change V′(2) in kV/s.',
      formulaDisplay: 'V(t) = 3t³ − 4t² + 7t − 5   |   Find V′(2)',
      inputType: 'numeric',
      inputPlaceholder: 'Enter flux rate...',
      unitLabel: 'kV/s',
      acceptedAnswers: ['27', '27.0'],
      hints: [
        'Instantaneous rate of change means finding the first derivative V′(t) with respect to time t.',
        'Apply the Power Rule d/dt[tⁿ] = n·tⁿ⁻¹ term by term: V′(t) = 9t² − 8t + 7 (the constant −5 differentiates to 0).',
        'Substitute t = 2 into V′(t): 9(2)² − 8(2) + 7 = 9(4) − 16 + 7 = 36 − 16 + 7.',
      ],
      rewardItemIds: ['item-coil-telemetry'],
      successMessage:
        'HARMONIC LOCK ACHIEVED (27 kV/s). Auxiliary plasma conduits ignited! Diagnostic readout stabilized at Upper Coil Bound b = 6.',
      unlockedReadout: 'ONLINE // COIL BOUND b = 6',
    },
    'puzzle-safe': {
      id: 'puzzle-safe',
      title: 'Reinforced Cryo-Vault Keypad',
      concept: 'Definite Integrals & Fundamental Theorem of Calculus',
      subConcepts: ['Antiderivatives / Indefinite Integration', 'Evaluating Definite Bounds F(b) − F(a)'],
      narrativeContext:
        'With mainline power restored, the vault’s 3-digit biometric-numeric keypad glows cyan. Its accumulated magnetic seal charge equals the definite integral from 0 to the Generator’s stabilized Coil Bound (b = 6).',
      questionPrompt:
        'Using the stabilized upper bound b = 6 from the Power Generator, evaluate the 3-digit vault combination:',
      formulaDisplay: 'Code = ∫₀⁶ (3x² − 2x + 1) dx',
      inputType: 'keypad',
      inputPlaceholder: '---',
      unitLabel: '3-DIGIT PIN',
      acceptedAnswers: ['186'],
      hints: [
        'Find the antiderivative F(x) of 3x² − 2x + 1 using the reverse power rule ∫xⁿ dx = xⁿ⁺¹/(n+1).',
        'The antiderivative is F(x) = x³ − x² + x. By the Fundamental Theorem of Calculus, compute F(6) − F(0).',
        'Evaluate at x = 6: 6³ − 6² + 6 = 216 − 36 + 6. Since F(0) = 0, that value is the 3-digit PIN.',
      ],
      rewardItemIds: ['item-keycard'],
      successMessage:
        'SOLENOID BOLTS RETRACTED (Code: 186). Inside the titanium chamber, you recover Dr. Vance’s Level-4 Cryo Keycard!',
      unlockedReadout: 'VAULT OPEN // KEYCARD RETRIEVED',
    },
    'puzzle-terminal': {
      id: 'puzzle-terminal',
      title: 'Mainframe Containment Optimization',
      concept: 'Optimization, Critical Points & Extrema',
      subConcepts: ['Finding Critical Points f′(x) = 0', 'Second Derivative / Closed Interval Test'],
      narrativeContext:
        'Level-4 Keycard accepted. Root terminal unlocked! To disengage the blast door’s magnetic clamps without overloading the grid, you must enter the MAXIMUM shield efficiency E(x) achievable on the operating interval [0, 6].',
      questionPrompt:
        'Find the absolute maximum value of shield efficiency E(x) = −x³ + 9x² − 15x + 52 on the closed interval [0, 6]. (Enter the maximum output value E, not x.)',
      formulaDisplay: 'E(x) = −x³ + 9x² − 15x + 52   on   [0, 6]',
      inputType: 'numeric',
      inputPlaceholder: 'Max E(x) value...',
      unitLabel: '% EFF',
      acceptedAnswers: ['77', '77.0'],
      hints: [
        'First find critical points inside [0, 6] by setting the derivative E′(x) = 0: E′(x) = −3x² + 18x − 15 = 0.',
        'Factor out −3: −3(x² − 6x + 5) = −3(x − 1)(x − 5) = 0, giving critical points x = 1 and x = 5.',
        'Compare E(x) at critical points and endpoints: E(0)=52, E(1)=45, E(5)=−125+225−75+52=77, E(6)=70. Enter the highest value.',
      ],
      rewardItemIds: ['item-override-token'],
      successMessage:
        'PEAK DAMPENING LOCKED AT 77% (at x = 5). Magnetic clamps disengaged! Mainframe dispensed the Airlock Master Token.',
      unlockedReadout: 'OVERRIDE ACTIVE // PEAK E = 77%',
    },
    'puzzle-exit-door': {
      id: 'puzzle-exit-door',
      title: 'Airlock Composite Pressure Seal',
      concept: 'The Chain Rule for Composite Functions',
      subConcepts: ['Outer & Inner Function Differentiation', 'Composite Rate Evaluation'],
      narrativeContext:
        'You slot the Airlock Master Token into the heavy blast door console. Green status chevrons cascade down the frame—one final manual pressure equalization remains before the outer hatch unseals.',
      questionPrompt:
        'Atmospheric pressure wave h(t) = (2t² − 5)³ must be vented at its exact derivative rate at t = 2 seconds. Compute h′(2) to open the exit door.',
      formulaDisplay: 'h(t) = (2t² − 5)³   |   Compute h′(2)',
      inputType: 'numeric',
      inputPlaceholder: 'Vent rate h′(2)...',
      unitLabel: 'kPa/s',
      acceptedAnswers: ['216', '216.0'],
      hints: [
        'Use the Chain Rule: if h(t) = [u(t)]³, then h′(t) = 3[u(t)]² · u′(t), where u(t) = 2t² − 5.',
        'Differentiate the inner function: u′(t) = 4t. Thus h′(t) = 3(2t² − 5)² · (4t) = 12t(2t² − 5)².',
        'Plug in t = 2: inner value 2(2)² − 5 = 3, so h′(2) = 12(2) · (3)² = 24 × 9.',
      ],
      rewardItemIds: [],
      successMessage:
        'PRESSURE EQUALIZED AT 216 kPa/s! Pneumatics hiss as the 4-ton blast doors part—revealing the sunlit surface elevator.',
      unlockedReadout: 'UNSEALED // ESCAPE ROUTE OPEN',
    },
  },
  objects: [
    {
      id: 'obj-documents',
      name: 'Research Documents',
      subtitle: 'Dr. Vance’s Desk & Evacuation Notes',
      kind: 'documents',
      position: { x: 24, y: 71 },
      examineTitle: 'Scattered Cryo-Research Dossier',
      examineNarrative: [
        'Illuminated by an amber desk lamp, folders of handwritten derivations and spilled coffee mark Dr. Elena Vance’s hasty departure.',
        'A red-stamped evacuation memo is clipped to the top blueprint: "IN EVENT OF CONTAINMENT LOCKDOWN — Restore the Auxiliary Fusion Generator first. Nothing in this lab runs without mainline power."',
      ],
      clueCallout: {
        label: 'RECOVERED EQUATION // GENERATOR REGULATOR',
        content:
          'Core voltage curve: V(t) = 3t³ − 4t² + 7t − 5. Lock harmonic regulator to instantaneous rate V′(t) at t = 2s. Once online, read Coil Bound (b) from Generator HUD to open the Wall Safe.',
      },
      grantsItemIdsOnInspect: ['item-lab-notes'],
    },
    {
      id: 'obj-generator',
      name: 'Power Generator',
      subtitle: 'Auxiliary Fusion Core',
      kind: 'generator',
      position: { x: 13, y: 47 },
      examineTitle: 'Mark-IV Auxiliary Fusion Generator',
      examineNarrative: [
        'Twin magnetic containment coils hum erratically under red emergency strobes. Without phase calibration, mainline conduits to the Wall Safe and Central Mainframe remain dead.',
        'A manual regulator keypad awaits the instantaneous voltage derivative rate at t = 2 seconds.',
      ],
      clueCallout: {
        label: 'DIAGNOSTIC TELEMETRY',
        content:
          'Check Dr. Vance’s Research Documents on the desk if you need the core voltage function V(t).',
      },
      puzzleId: 'puzzle-generator',
    },
    {
      id: 'obj-safe',
      name: 'Locked Safe',
      subtitle: 'Reinforced Titanium Wall Vault',
      kind: 'safe',
      position: { x: 78, y: 38 },
      examineTitle: 'Biometric-Numeric Wall Safe',
      examineNarrative: [
        'Recessed into the reinforced concrete bulkhead is a heavy cryo-rated security safe containing Level-4 clearance hardware.',
        'An anodized steel plaque above the 3-digit keypad reads: VAULT PIN = ∫₀ᵇ (3x² − 2x + 1) dx, where b is the stabilized Generator Coil Bound.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        blockedHintBadge: 'REQUIRES AUX POWER',
        blockedMessage:
          'The safe’s electronic keypad is completely dark. Etched on its casing: "Vault Code = ∫₀ᵇ (3x² − 2x + 1) dx, where b is the Power Generator’s stabilized Coil Bound." Restore the Power Generator on the left wall first!',
      },
      puzzleId: 'puzzle-safe',
    },
    {
      id: 'obj-terminal',
      name: 'Computer Terminal',
      subtitle: 'Central Containment Mainframe',
      kind: 'terminal',
      position: { x: 49, y: 48 },
      examineTitle: 'Sector 07 Central Mainframe',
      examineNarrative: [
        'Three curved ultrawide monitors span the command console, streaming real-time cryo-shield waveforms across dark glass.',
        'The security slot blinks violet—authenticated with your Level-4 Cryo Keycard. Optimization override controls are live.',
      ],
      prerequisite: {
        requiredPuzzleIds: ['puzzle-generator'],
        requiredItemIds: ['item-keycard'],
        blockedHintBadge: 'POWER + KEYCARD REQ.',
        blockedMessage:
          'The Central Mainframe requires TWO conditions to access root lockdown controls: (1) Mainline power from the Power Generator, and (2) Dr. Vance’s Level-4 Cryo Keycard locked inside the Wall Safe.',
      },
      puzzleId: 'puzzle-terminal',
    },
    {
      id: 'obj-exit-door',
      name: 'Final Exit Door',
      subtitle: 'Heavy Blast Airlock // Surface Lift',
      kind: 'exit_door',
      position: { x: 88, y: 55 },
      examineTitle: 'Reinforced Blast Airlock B4-ALPHA',
      examineNarrative: [
        'Massive interlocking titanium blast doors separate Sector 07 from the surface MagLev elevator shaft.',
        'With the Airlock Master Token engaged, the magnetic clamps have retracted—leaving only the composite pressure wave valve awaiting final calibration.',
      ],
      prerequisite: {
        requiredItemIds: ['item-override-token'],
        blockedHintBadge: 'MASTER TOKEN REQ.',
        blockedMessage:
          'Heavy electromagnetic clamps hold the blast airlock shut. Status panel flashes: "INSERT AIRLOCK MASTER TOKEN FROM CENTRAL MAINFRAME TO INITIALIZE DECOMPRESSION."',
      },
      puzzleId: 'puzzle-exit-door',
      isFinalExit: true,
    },
  ],
};
