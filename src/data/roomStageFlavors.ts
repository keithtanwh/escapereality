import { AdventureTheme, RoomVisualKey, resolveVisualKey } from '../types/game';

export interface ThemeStationFlavor {
  roomTitleSuffix: string;
  sectorPrefix: string;
  ambientInitial: string;
  ambientPowered: string;
  settingNoun: string;
  docsName: string;
  docsSubtitle: string;
  docsFallbackNarrative: string;
  genName: string;
  genSubtitle: string;
  genNarrative: string[];
  safeName: string;
  safeSubtitle: string;
  safeNarrative: (telemetryName: string) => string[];
  safeBlockedBadge: string;
  safeBlockedMsg: string;
  termName: string;
  termSubtitle: string;
  termNarrative: string[];
  termBlockedBadge: string;
  termBlockedMsg: (keycardName: string) => string;
  doorName: string;
  doorSubtitle: string;
  doorNarrative: string[];
  doorBlockedBadge: string;
  doorBlockedMsg: (tokenName: string) => string;
  objLabels: {
    docs: string;
    gen: string;
    safe: string;
    term: string;
    door: string;
  };
  demoItems: {
    notes: string;
    telemetry: string;
    keycard: string;
    token: string;
  };
}

function makeFlavor(cfg: {
  roomTitleSuffix: string;
  sectorPrefix: string;
  ambientInitial: string;
  ambientPowered: string;
  settingNoun: string;
  docsName: string;
  docsSubtitle: string;
  docsDesc: string;
  genName: string;
  genSubtitle: string;
  genDesc: string;
  safeName: string;
  safeSubtitle: string;
  safeDesc: string;
  safeBlockedBadge: string;
  termName: string;
  termSubtitle: string;
  termDesc: string;
  termBlockedBadge: string;
  doorName: string;
  doorSubtitle: string;
  doorDesc: string;
  doorBlockedBadge: string;
  verbs?: { docs?: string; gen?: string; safe?: string; term?: string; door?: string };
  demoItems: { notes: string; telemetry: string; keycard: string; token: string };
}): ThemeStationFlavor {
  const v = {
    docs: cfg.verbs?.docs ?? 'Inspect the',
    gen: cfg.verbs?.gen ?? 'Stabilize the',
    safe: cfg.verbs?.safe ?? 'Unlock the',
    term: cfg.verbs?.term ?? 'Override the',
    door: cfg.verbs?.door ?? 'Unseal the',
  };
  return {
    roomTitleSuffix: cfg.roomTitleSuffix,
    sectorPrefix: cfg.sectorPrefix,
    ambientInitial: cfg.ambientInitial,
    ambientPowered: cfg.ambientPowered,
    settingNoun: cfg.settingNoun,
    docsName: cfg.docsName,
    docsSubtitle: cfg.docsSubtitle,
    docsFallbackNarrative: cfg.docsDesc,
    genName: cfg.genName,
    genSubtitle: cfg.genSubtitle,
    genNarrative: [
      `${cfg.genDesc} Power to the ${cfg.safeName} and ${cfg.termName} stays offline until calibrated.`,
      `Consult the ${cfg.docsName} for foundational formulas and hidden parameters.`,
    ],
    safeName: cfg.safeName,
    safeSubtitle: cfg.safeSubtitle,
    safeNarrative: (telemetryName) => [
      `${cfg.safeDesc} Inside waits the clearance artifact needed for the ${cfg.termName}.`,
      `Inspect ${telemetryName} in your inventory for the hidden parameter unlocked by the ${cfg.genName}.`,
    ],
    safeBlockedBadge: cfg.safeBlockedBadge,
    safeBlockedMsg: `The ${cfg.safeName} is currently locked without energy. Calibrate the ${cfg.genName} first to restore power and reveal its telemetry clue.`,
    termName: cfg.termName,
    termSubtitle: cfg.termSubtitle,
    termNarrative: [cfg.termDesc],
    termBlockedBadge: cfg.termBlockedBadge,
    termBlockedMsg: (keycardName) =>
      `Accessing the ${cfg.termName} requires BOTH energy from the ${cfg.genName} AND ${keycardName} locked inside the ${cfg.safeName}.`,
    doorName: cfg.doorName,
    doorSubtitle: cfg.doorSubtitle,
    doorNarrative: [cfg.doorDesc],
    doorBlockedBadge: cfg.doorBlockedBadge,
    doorBlockedMsg: (tokenName) =>
      `The ${cfg.doorName} remains sealed. Complete the ${cfg.termName} first to obtain ${tokenName}.`,
    objLabels: {
      docs: `${v.docs} ${cfg.docsName}`,
      gen: `${v.gen} ${cfg.genName}`,
      safe: `${v.safe} ${cfg.safeName}`,
      term: `${v.term} ${cfg.termName}`,
      door: `${v.door} ${cfg.doorName}`,
    },
    demoItems: cfg.demoItems,
  };
}

const STAGE_FLAVORS: Record<RoomVisualKey, [ThemeStationFlavor, ThemeStationFlavor, ThemeStationFlavor]> = {
  laboratory: [
    // Stage 1: Abandoned Research Bay (laboratory.png)
    makeFlavor({
      roomTitleSuffix: 'Sector 09 Research Bay',
      sectorPrefix: 'SECTOR-09 // BAY I',
      ambientInitial: 'EMERGENCY BACKUP // TURBINE OFFLINE',
      ambientPowered: 'TURBINE STABILIZED // MAINLINE POWER ACTIVE',
      settingNoun: 'dimly lit abandoned scientific research bay',
      docsName: 'Research Desk',
      docsSubtitle: 'Open Notebook, Binders & Lamp',
      docsDesc: 'Open laboratory notebooks, clipboards, and evacuation folders rest beneath the warm amber gooseneck lamp on the left workbench.',
      genName: 'Power Turbine Generator',
      genSubtitle: 'Copper-Coil Auxiliary Core',
      genDesc: 'The tall copper-coil turbine generator hums weakly under emergency backup lighting.',
      safeName: 'Reinforced Wall Safe',
      safeSubtitle: 'Recessed Steel Vault & Keypad',
      safeDesc: 'A heavy steel vault recessed into the back bulkhead wall guards the clearance keycard.',
      safeBlockedBadge: 'REQUIRES AUX POWER',
      termName: 'Dual-CRT Terminal',
      termSubtitle: 'Cyan Command Workstation',
      termDesc: 'Twin glowing cyan CRT monitors illuminate the metallic command workstation. Your clearance keycard unlocks the override prompt.',
      termBlockedBadge: 'POWER + KEYCARD REQ.',
      doorName: 'Armored Blast Airlock',
      doorSubtitle: 'Heavy Steel Exit Door & Wheel',
      doorDesc: 'A massive steel blast door with a central locking wheel and side keypad seals the far-right exit.',
      doorBlockedBadge: 'MASTER TOKEN REQ.',
      verbs: { docs: 'Search the' },
      demoItems: {
        notes: 'Dr. Vance’s Lab Dossier',
        telemetry: 'Turbine Telemetry Chip',
        keycard: 'Level-4 Cryo Keycard',
        token: 'Airlock Master Token',
      },
    }),
    // Stage 2: Cryo-Containment & Bio-Synthesis Wing (laboratory_2.png)
    makeFlavor({
      roomTitleSuffix: 'Cryo-Containment Wing',
      sectorPrefix: 'CRYO-WING // LAB II',
      ambientInitial: 'CRYO MIST VENTING // COOLANT MANIFOLD OFFLINE',
      ambientPowered: 'COOLANT MANIFOLD ONLINE // CRYO BUS ACTIVE',
      settingNoun: 'frost-veiled cryo-containment and bio-synthesis wing',
      docsName: 'Bio-Research Lab Bench',
      docsSubtitle: 'Specimen Vials & Field Dossiers',
      docsDesc: 'Glass specimen vials, metal canisters, and stacked cryo-synthesis dossiers rest under an amber desk lamp on the stainless bench.',
      genName: 'Plasma Cryo-Coolant Manifold',
      genSubtitle: 'Pressurized Blue Plasma Column',
      genDesc: 'Insulated frost pipes and twin blue plasma sight-glasses shiver along the tall cryo-coolant manifold.',
      safeName: 'Central Bio-Containment Vault',
      safeSubtitle: 'Armored Glass Pillar Safe',
      safeDesc: 'An illuminated containment safe built directly into the central concrete pillar seals away the high-security clearance card.',
      safeBlockedBadge: 'REQUIRES CRYO POWER',
      termName: 'Surgical Mainframe Console',
      termSubtitle: 'Dual-Screen Diagnostic Station',
      termDesc: 'Two glowing cyan waveform monitors and a trackball deck sit on the forensic workstation.',
      termBlockedBadge: 'POWER + CARD REQ.',
      doorName: 'Decontamination Bulkhead Door',
      doorSubtitle: 'Triple-Wheel Steel Airlock',
      doorDesc: 'A heavy industrial steel decontamination bulkhead barred by locking handwheels seals the passage to the reactor core.',
      doorBlockedBadge: 'CLEARANCE TOKEN REQ.',
      verbs: { docs: 'Examine the' },
      demoItems: {
        notes: 'Cryo-Wing Synthesis Dossier',
        telemetry: 'Coolant Pressure Module',
        keycard: 'Bio-Vault Access Card',
        token: 'Bulkhead Release Cipher',
      },
    }),
    // Stage 3 Boss: Apex Fusion Reactor Core Chamber (laboratory_3.png)
    makeFlavor({
      roomTitleSuffix: 'Apex Fusion Reactor Core',
      sectorPrefix: 'APEX CORE // BOSS III',
      ambientInitial: 'CONTAINMENT CRITICAL // TOKAMAK UNSTABLE',
      ambientPowered: 'TOKAMAK LOCKED // FINAL SHUTTER ARMED',
      settingNoun: 'colossal underground apex fusion reactor core boss chamber',
      docsName: 'Reactor Blueprint Lectern',
      docsSubtitle: 'Rolled Schematics & Manual',
      docsDesc: 'Rolled structural blueprints and an open reactor safety manual lie beneath the lamp on the angled steel lectern.',
      genName: 'Fusion Tokamak Core',
      genSubtitle: 'Central Plasma Containment Tower',
      genDesc: 'A monumental vertical fusion tokamak core radiates blinding cyan energy in the center of the grated reactor floor.',
      safeName: 'Shielded Titanium Override Safe',
      safeSubtitle: 'Heavy Floor Vault & Wheel',
      safeDesc: 'A massive floor-standing titanium vault safe with spoked steel locking bars guards the apex master keycard.',
      safeBlockedBadge: 'REQUIRES TOKAMAK LOCK',
      termName: 'Master Reactor Command Console',
      termSubtitle: 'Six-Screen Curved Control Array',
      termDesc: 'Six green-cyan telemetry monitors and banks of override toggles span the curved reactor bridge console.',
      termBlockedBadge: 'CORE + KEYCARD REQ.',
      doorName: 'Hydraulic Blast Shutter Gate',
      doorSubtitle: 'Chevron-Framed Exit Barrier',
      doorDesc: 'Monumental steel blast shutters framed in yellow-black hazard chevrons bar the final escape shaft.',
      doorBlockedBadge: 'APEX CIPHER REQ.',
      verbs: { docs: 'Study the', door: 'Breach the' },
      demoItems: {
        notes: 'Apex Reactor Blueprints',
        telemetry: 'Tokamak Flux Module',
        keycard: 'Apex Master Keycard',
        token: 'Grand Shutter Cipher',
      },
    }),
  ],

  medieval: [
    // Stage 1: Alchemical Hearth Chamber (medieval.png)
    makeFlavor({
      roomTitleSuffix: 'Alchemical Hearth Chamber',
      sectorPrefix: 'CITADEL KEEP // HALL I',
      ambientInitial: 'TORCHLIGHT FLICKERING // HEARTH EXTINGUISHED',
      ambientPowered: 'ALCHEMICAL HEARTH KINDLED // LEY-LINES ACTIVE',
      settingNoun: 'torchlit gothic stone medieval castle chamber',
      docsName: 'Scholar’s Grimoire Lectern',
      docsSubtitle: 'Illuminated Grimoire & Scrolls',
      docsDesc: 'An open illuminated grimoire, rolled parchment scrolls, and burning tallow candles rest on the carved oak lectern.',
      genName: 'Alchemical Cauldron Hearth',
      genSubtitle: 'Stone Fireplace & Copper Alembic',
      genDesc: 'A heavy iron cauldron hangs above glowing embers inside the carved stone hearth beside brass alembic coils.',
      safeName: 'Iron-Bound Relic Chest',
      safeSubtitle: 'Oak Coffer on Stone Dais',
      safeDesc: 'An iron-strapped dark oak relic chest rests on a low stone dais.',
      safeBlockedBadge: 'REQUIRES HEARTH FLAME',
      termName: 'Celestial Brass Orrery',
      termSubtitle: 'Astrolabe on Stone Pedestal',
      termDesc: 'Concentric antique brass planetary rings rise above an octagonal carved stone pedestal.',
      termBlockedBadge: 'HEARTH + SEAL REQ.',
      doorName: 'Iron Portcullis Gate',
      doorSubtitle: 'Arched Stone Exit Gateway',
      doorDesc: 'Heavy iron portcullis bars seal the central gothic stone archway beneath the moonlit lancet windows.',
      doorBlockedBadge: 'FINAL SEAL REQ.',
      verbs: { docs: 'Inspect the', gen: 'Rekindle the', term: 'Align the', door: 'Raise the' },
      demoItems: {
        notes: 'Archmage’s Grimoire Pages',
        telemetry: 'Ember Resonance Crystal',
        keycard: 'Royal Signet Medallion',
        token: 'Runic Portcullis Seal',
      },
    }),
    // Stage 2: Grand Scriptorium & Arcane Observatory (medieval_2.png)
    makeFlavor({
      roomTitleSuffix: 'Grand Scriptorium Observatory',
      sectorPrefix: 'OBSERVATORY // TOWER II',
      ambientInitial: 'STARLIGHT DIM // CRYSTAL BRAZIER DORMANT',
      ambientPowered: 'CRYSTAL BRAZIER LIT // ASTRAL WARDS ACTIVE',
      settingNoun: 'moonlit medieval tower scriptorium and celestial observatory',
      docsName: 'Illuminated Manuscript Lectern',
      docsSubtitle: 'Open Codex, Quills & Candles',
      docsDesc: 'A grand carved oak lectern beneath the starry lancet window holds an illuminated astronomy codex flanked by quills and wax candles.',
      genName: 'Arcane Crystal Brazier',
      genSubtitle: 'Wrought-Iron Flame Tripod',
      genDesc: 'Ringed with glowing amethyst and amber prism shards, the standing iron brazier powers the observatory’s arcane locks.',
      safeName: 'Iron-Grated Reliquary Vault',
      safeSubtitle: 'Stone Wall Alcove Gate',
      safeDesc: 'Heavy rusted iron lattice bars and an antique wall padlock guard the recessed stone reliquary vault.',
      safeBlockedBadge: 'REQUIRES BRAZIER FIRE',
      termName: 'Brass Meridian Telescope Desk',
      termSubtitle: 'Telescope & Astrolabe Table',
      termDesc: 'A polished antique brass refractor telescope and armillary sphere sit aimed at the full moon on the carved oak observatory desk.',
      termBlockedBadge: 'FIRE + SIGNET REQ.',
      doorName: 'Vaulted Cloister Oak Door',
      doorSubtitle: 'Wrought-Iron Archway Door',
      doorDesc: 'A massive arched timber cloister door bound with forged iron strap hinges and an ornate keyhole bars the stairwell to the throne vault.',
      doorBlockedBadge: 'CLOISTER SEAL REQ.',
      verbs: { docs: 'Read the', gen: 'Ignite the', term: 'Calibrate the', door: 'Open the' },
      demoItems: {
        notes: 'Astronomer’s Codex Folio',
        telemetry: 'Brazier Prism Shard',
        keycard: 'Meridian Brass Key',
        token: 'Cloister Rune Seal',
      },
    }),
    // Stage 3 Boss: Citadel Royal Throne Vault & Sanctum (medieval_3.png)
    makeFlavor({
      roomTitleSuffix: 'Royal Throne Vault & Sanctum',
      sectorPrefix: 'SANCTUM // BOSS III',
      ambientInitial: 'SANCTUM SEALED // FORGE OBELISK COLD',
      ambientPowered: 'RUNIC OBELISK AFLAME // CATHEDRAL DOORS ARMED',
      settingNoun: 'soaring royal medieval cathedral throne vault and boss sanctum',
      docsName: 'Royal Decree Velvet Table',
      docsSubtitle: 'Wax-Sealed Scrolls & Candelabra',
      docsDesc: 'Crimson velvet drapes the carved oak royal table laden with wax-sealed parchment decrees beneath a flickering brass candelabra.',
      genName: 'Runic Molten Forge Obelisk',
      genSubtitle: 'Glowing Carved Stone Monolith',
      genDesc: 'Molten golden fire pulses weakly through deep carved fissures up the towering stone forge obelisk.',
      safeName: 'Gilded Dragon Treasury Coffer',
      safeSubtitle: 'Gold-Bound Vault on Marble Plinth',
      safeDesc: 'An ornate gilded royal treasury chest sculpted with dragon clasps rests atop a carved stone plinth.',
      safeBlockedBadge: 'REQUIRES OBELISK FLAME',
      termName: 'Obsidian Sanctum Altar',
      termSubtitle: 'Floating Golden Rings Console',
      termDesc: 'Luminous golden geometric rings spin gently above the black obsidian sanctum altar and its carved stone codex.',
      termBlockedBadge: 'OBELISK + SEAL REQ.',
      doorName: 'Bronze Runic Cathedral Doors',
      doorSubtitle: 'Monumental Twin Sanctum Gates',
      doorDesc: 'Towering bronze-and-oak cathedral doors blazing with circular golden runic seals mark the grand exit to freedom.',
      doorBlockedBadge: 'ROYAL CIPHER REQ.',
      verbs: { docs: 'Study the', gen: 'Awaken the', term: 'Master the', door: 'Unseal the' },
      demoItems: {
        notes: 'Royal Sanctum Scrolls',
        telemetry: 'Molten Rune Ember',
        keycard: 'Dragon Sovereign Seal',
        token: 'Grand Cathedral Crest',
      },
    }),
  ],

  space: [
    // Stage 1: Orbital Starship Bridge (space.png)
    makeFlavor({
      roomTitleSuffix: 'Deck Helios Command Bridge',
      sectorPrefix: 'DECK HELIOS // BRIDGE I',
      ambientInitial: 'EMERGENCY THRUSTERS // WARP CORE OFFLINE',
      ambientPowered: 'PLASMA WARP CORE ONLINE // DECK GRID ACTIVE',
      settingNoun: 'deep-space orbital starship command bridge',
      docsName: 'Star-Chart Bridge Console',
      docsSubtitle: 'Flight Slates & Orbital Binders',
      docsDesc: 'Illuminated glass star-chart tablets and flight binders rest along the curved bridge alcove console beneath the nebula viewport.',
      genName: 'Plasma Warp Core',
      genSubtitle: 'Toroidal Containment Column',
      genDesc: 'Toroidal magnetic rings surround the vertical plasma column on the far right bulkhead.',
      safeName: 'Cryo-Armory Stasis Pod',
      safeSubtitle: 'Cylindrical Titanium Locker',
      safeDesc: 'A vertical cylindrical titanium stasis locker holds the officer clearance artifact.',
      safeBlockedBadge: 'REQUIRES WARP POWER',
      termName: 'Holo-Nav Pedestal Console',
      termSubtitle: 'Bridge Holographic Pedestal',
      termDesc: 'Glowing blue orbital rings hover above the angled bridge navigation pedestal.',
      termBlockedBadge: 'WARP + BIO-CHIP REQ.',
      doorName: 'Circular Iris Airlock',
      doorSubtitle: 'Pressurized Bulkhead Hatch',
      doorDesc: 'Interlocking brushed-titanium iris blades seal the massive circular airlock on the left bulkhead.',
      doorBlockedBadge: 'OVERRIDE DIRECTIVE REQ.',
      demoItems: {
        notes: 'Orbital Star-Chart Slate',
        telemetry: 'Warp Core Telemetry Cell',
        keycard: 'Officer Bio-Chip',
        token: 'Iris Airlock Directive',
      },
    }),
    // Stage 2: Hydroponics & Engineering Bay (space_2.png)
    makeFlavor({
      roomTitleSuffix: 'Hydroponics Engineering Bay',
      sectorPrefix: 'BIO-DECK // BAY II',
      ambientInitial: 'LIFE SUPPORT LOW // ION MANIFOLD OFFLINE',
      ambientPowered: 'ION MANIFOLD ACTIVE // BIO-DECK ONLINE',
      settingNoun: 'bioluminescent starship hydroponics and engineering bay',
      docsName: 'Botanical Observation Desk',
      docsSubtitle: 'Glass Tablets & Bio-Specimens',
      docsDesc: 'Illuminated holographic glass tablets and glowing botanical specimens rest along the metallic observation desk on the far right.',
      genName: 'Horizontal Ion-Drive Manifold',
      genSubtitle: 'Cyan Plasma & Copper Conduits',
      genDesc: 'Three glowing cyan plasma containment cells sit mounted between heavy copper conduits along the left engineering bulkhead.',
      safeName: 'Zero-G Titanium Cargo Safe',
      safeSubtitle: 'Double-Wheel Armored Locker',
      safeDesc: 'A massive twin-wheel titanium cargo safe with a glowing blue bulkhead keypad stands on the far left.',
      safeBlockedBadge: 'REQUIRES ION POWER',
      termName: 'Bio-Diagnostics Holo Console',
      termSubtitle: 'Emerald Molecular Pedestal',
      termDesc: 'A glowing emerald molecular lattice rotates above the curved bio-diagnostics pedestal.',
      termBlockedBadge: 'ION + PASSKEY REQ.',
      doorName: 'Octagonal Docking Airlock',
      doorSubtitle: 'Hydraulic Pressurized Bulkhead',
      doorDesc: 'An octagonal armored bulkhead sealed by dual hydraulic locking bars leads toward the escape pod hangar.',
      doorBlockedBadge: 'DOCKING CIPHER REQ.',
      demoItems: {
        notes: 'Hydroponics Telemetry Pad',
        telemetry: 'Ion Manifold Flux Cell',
        keycard: 'Cargo Vault Passkey',
        token: 'Docking Release Token',
      },
    }),
    // Stage 3 Boss: Command Deck Escape Pod Hangar (space_3.png)
    makeFlavor({
      roomTitleSuffix: 'Escape Pod Launch Hangar',
      sectorPrefix: 'LAUNCH BAY // BOSS III',
      ambientInitial: 'LAUNCH LOCKOUT // CAPACITORS DISCHARGED',
      ambientPowered: 'CAPACITORS CHARGED // ESCAPE POD READY',
      settingNoun: 'armored orbital escape pod launch hangar boss chamber',
      docsName: 'Flight-Recorder Telemetry Desk',
      docsSubtitle: 'Dual Glass Displays & Manuals',
      docsDesc: 'Illuminated tactical flight displays and emergency launch checklists cover the twin-leg telemetry desk on the left.',
      genName: 'Antimatter Launch Capacitors',
      genSubtitle: 'Twin Plasma Power Columns',
      genDesc: 'Two towering vertical antimatter capacitor tubes crackle with blue plasma along the far-left launch bulkhead.',
      safeName: 'Launch-Code Titanium Vault',
      safeSubtitle: 'Spoked Bulkhead Security Safe',
      safeDesc: 'A fortified steel launch-code vault bolted beside the escape hatch guards the commander launch chip.',
      safeBlockedBadge: 'REQUIRES CAPACITORS',
      termName: 'Launch-Control Bridge Console',
      termSubtitle: 'Holographic Trajectory & Throttle',
      termDesc: 'A wide angled launch-control desk displaying an orbital trajectory arc and heavy physical thrust levers commands the hangar.',
      termBlockedBadge: 'POWER + LAUNCH CHIP REQ.',
      doorName: 'Orbital Escape Pod Hatch',
      doorSubtitle: 'Quad-Clamp Launch Doorway',
      doorDesc: 'Four massive yellow hydraulic clamps lock the circular orbital escape pod hatch in the center of the hangar.',
      doorBlockedBadge: 'LAUNCH OVERRIDE REQ.',
      verbs: { door: 'Launch via the' },
      demoItems: {
        notes: 'Escape Pod Flight Recorder',
        telemetry: 'Capacitor Charge Module',
        keycard: 'Commander Launch Chip',
        token: 'Orbital Release Directive',
      },
    }),
  ],

  horror: [
    // Stage 1: Victorian Director's Study (horror.png)
    makeFlavor({
      roomTitleSuffix: 'Ward IV Director’s Study',
      sectorPrefix: 'WARD IV // STUDY I',
      ambientInitial: 'CANDLELIGHT FLICKER // TESLA COIL DEAD',
      ambientPowered: 'TESLA COIL ARCS LIVE // INSTRUMENTS POWERED',
      settingNoun: 'storm-lit Victorian haunted asylum director’s study',
      docsName: 'Mahogany Ledger Bookcase',
      docsSubtitle: 'Open Case Ledger & Banker’s Lamp',
      docsDesc: 'Leather-bound medical ledgers and an open case journal rest beneath the green banker’s lamp on the tall mahogany bookcase.',
      genName: 'Antique Tesla Coil',
      genSubtitle: 'Copper Spire & Vacuum Tubes',
      genDesc: 'A copper-wound Tesla coil with glowing violet vacuum tubes stands on its mahogany cabinet.',
      safeName: 'Cast-Iron Reliquary Safe',
      safeSubtitle: 'Victorian Brass-Dial Vault',
      safeDesc: 'A heavy black cast-iron Victorian safe with a brass combination dial sits beside the bookcase.',
      safeBlockedBadge: 'REQUIRES TESLA CHARGE',
      termName: 'Oscilloscope & Tape Desk',
      termSubtitle: 'Reel-to-Reel & Green CRT Console',
      termDesc: 'A glowing green phosphor waveform pulses on the vintage oscilloscope beside the reel-to-reel tape machine under the stormy arched window.',
      termBlockedBadge: 'CHARGE + KEY REQ.',
      doorName: 'Chained Gothic Doors',
      doorSubtitle: 'Padlocked Double Oak Exit',
      doorDesc: 'Heavy rusted iron chains and an antique brass padlock bind the tall arched double gothic oak doors.',
      doorBlockedBadge: 'FINAL CIPHER REQ.',
      verbs: { docs: 'Search the', gen: 'Ignite the', term: 'Decode the', door: 'Unchain the' },
      demoItems: {
        notes: 'Asylum Case Ledger',
        telemetry: 'Tesla Vacuum Tube',
        keycard: 'Brass Skeleton Key',
        token: 'Wax-Sealed Exit Cipher',
      },
    }),
    // Stage 2: Asylum Apothecary & Electrotherapy Ward (horror_2.png)
    makeFlavor({
      roomTitleSuffix: 'Apothecary Electrotherapy Ward',
      sectorPrefix: 'WARD IV // APOTHECARY II',
      ambientInitial: 'STORM STATIC // WIMSHURST GENERATOR IDLE',
      ambientPowered: 'ELECTROSTATIC ARCS ACTIVE // WARD POWERED',
      settingNoun: 'moonlit 1920s asylum apothecary and electrotherapy ward',
      docsName: 'Apothecary Casebook Workbench',
      docsSubtitle: 'Tincture Bottles & Oil Lamp',
      docsDesc: 'An open handwritten apothecary ledger, amber tincture bottles, and a glowing glass oil lamp cover the carved wooden workbench.',
      genName: 'Wimshurst Electrostatic Generator',
      genSubtitle: 'Glass Disks & Brass Leyden Jars',
      genDesc: 'Spinning glass sector plates and brass Leyden jars crackle with faint violet arcs on the far-right mahogany stand.',
      safeName: 'Rusted Steel Medicine Safe',
      safeSubtitle: 'Antique Dual-Dial Cabinet',
      safeDesc: 'A weathered, rust-streaked steel medicine safe with twin brass combination dials guards the ward passkey.',
      safeBlockedBadge: 'REQUIRES STATIC CHARGE',
      termName: 'Telegraph & Polygraph Table',
      termSubtitle: 'Drum Recorder & Vacuum Tubes',
      termDesc: 'A brass telegraph key, rotating paper polygraph drum, and three glowing vacuum tubes rest on the examination table.',
      termBlockedBadge: 'CHARGE + KEY REQ.',
      doorName: 'Barred Iron Ward Gate',
      doorSubtitle: 'Chained Stone Archway Gate',
      doorDesc: 'Heavy vertical iron bars bound by chains and a rusted padlock seal the arched exit toward the clocktower stairs.',
      doorBlockedBadge: 'WARD CIPHER REQ.',
      verbs: { docs: 'Examine the', gen: 'Charge the', term: 'Decode the', door: 'Unbolt the' },
      demoItems: {
        notes: 'Apothecary Formula Book',
        telemetry: 'Charged Leyden Capacitor',
        keycard: 'Ward Iron Passkey',
        token: 'Polygraph Release Strip',
      },
    }),
    // Stage 3 Boss: Clocktower Bell-Chamber & Attic Sanctum (horror_3.png)
    makeFlavor({
      roomTitleSuffix: 'Clocktower Attic Sanctum',
      sectorPrefix: 'BELFRY // BOSS III',
      ambientInitial: 'MIDNIGHT CHIME HALTED // CLOCKWORK JAMMED',
      ambientPowered: 'CLOCKWORK TURNING // BELFRY SEAL ARMED',
      settingNoun: 'soaring moonlit Victorian clocktower attic boss sanctum',
      docsName: 'Occult Ritual Study Table',
      docsSubtitle: 'Grimoire, Magnifier & Candles',
      docsDesc: 'A battered oak study table strewn with flickering candles, a brass magnifying glass, and an open ritual grimoire stands in the foreground.',
      genName: 'Brass Clockwork Pendulum Drive',
      genSubtitle: 'Colossal Interlocking Gear Pillar',
      genDesc: 'Enormous antique brass gears and a heavy pendulum drive tower beneath the giant backlit Roman-numeral clock face.',
      safeName: 'Velvet-Inlaid Gothic Safe',
      safeSubtitle: 'Riveted Iron Reliquary Cabinet',
      safeDesc: 'A crimson-velvet and riveted iron safe with a heavy brass combination dial stands tucked against the left rafters.',
      safeBlockedBadge: 'REQUIRES CLOCKWORK',
      termName: 'Phonograph & Frequency Console',
      termSubtitle: 'Brass Horn & Tuning Dials',
      termDesc: 'A vintage brass-horn wax-cylinder phonograph sits beside an analog vacuum-tube frequency tuner on the right walnut desk.',
      termBlockedBadge: 'GEARS + KEY REQ.',
      doorName: 'Chained Belfry Exit Doors',
      doorSubtitle: 'Luminous Seal & Crossed Chains',
      doorDesc: 'Heavy iron chains crisscross the arched belfry exit doors around a glowing central seal lock.',
      doorBlockedBadge: 'MIDNIGHT SEAL REQ.',
      verbs: { docs: 'Consult the', gen: 'Restart the', term: 'Tune the', door: 'Shatter the' },
      demoItems: {
        notes: 'Clocktower Ritual Grimoire',
        telemetry: 'Brass Escapement Gear',
        keycard: 'Belfry Master Key',
        token: 'Wax Cylinder Release Seal',
      },
    }),
  ],

  mixed: [
    // Stage 1: The Fractured Archive Crossroads (mixed_1.png)
    makeFlavor({
      roomTitleSuffix: 'Fractured Archive Crossroads',
      sectorPrefix: 'NEXUS RIFT // REALM I',
      ambientInitial: 'RIFT DESYNCHRONIZED // PRISM DYNAMO DORMANT',
      ambientPowered: 'PRISM DYNAMO ALIGNED // RIFT CONDUITS ACTIVE',
      settingNoun: 'surreal fractured dimensional archive blending marble arches, brass clockwork, and cyan holograms',
      docsName: 'Floating Chronicle Lectern',
      docsSubtitle: 'Stone Plinth & Holo Star-Notes',
      docsDesc: 'An open illuminated tome glows with violet edges atop a carved marble lectern beneath floating cyan holographic charts.',
      genName: 'Clockwork Prism Dynamo',
      genSubtitle: 'Brass Rings & Suspended Crystal',
      genDesc: 'Giant brass gimbal rings orbit a levitating violet-cyan energy crystal inside the towering clockwork dynamo.',
      safeName: 'Runic Titanium Lockbox',
      safeSubtitle: 'Glowing Rune Safe & Keypad',
      safeDesc: 'An obsidian-and-steel vault inscribed with luminous golden runes and a glowing cyan keypad rests on a marble pedestal.',
      safeBlockedBadge: 'REQUIRES PRISM CHARGE',
      termName: 'Holographic Astrolabe Pedestal',
      termSubtitle: 'Obsidian & Orbital Rings Console',
      termDesc: 'Shimmering cyan-and-magenta orbital rings float above a sleek obsidian and gold astrolabe pedestal.',
      termBlockedBadge: 'PRISM + KEY REQ.',
      doorName: 'Violet-Gold Dimensional Gate',
      doorSubtitle: 'Swirling Rift Archway Portal',
      doorDesc: 'A swirling violet-and-gold dimensional vortex fills the rune-carved stone archway on the far right.',
      doorBlockedBadge: 'RIFT KEY REQ.',
      verbs: { docs: 'Inspect the', gen: 'Harmonize the', term: 'Align the', door: 'Open the' },
      demoItems: {
        notes: 'Fractured Nexus Chronicle',
        telemetry: 'Clockwork Prism Shard',
        keycard: 'Dimensional Sigil Key',
        token: 'Rift Resonance Token',
      },
    }),
    // Stage 2: The Chrono-Clockwork Foundry Rift (mixed_2.png)
    makeFlavor({
      roomTitleSuffix: 'Chrono-Clockwork Foundry Rift',
      sectorPrefix: 'CHRONO FOUNDRY // REALM II',
      ambientInitial: 'TEMPORAL DRIFT // CHRONO-CORE UNBALANCED',
      ambientPowered: 'CHRONO-CORE LOCKED // IRIS PORTAL CHARGING',
      settingNoun: 'reality-warped gothic foundry fused with brass clockwork gears and crackling plasma conduits',
      docsName: 'Gilded Schematic Drafting Table',
      docsSubtitle: 'Luminous Parchment Blueprints',
      docsDesc: 'Luminous golden schematics lie unfurled across an ornate brass-and-wood drafting table beneath the cosmic arched windows.',
      genName: 'Crystal Chrono-Core Pillar',
      genSubtitle: 'Orbiting Brass & Plasma Column',
      genDesc: 'Spinning golden astrolabe rings and crackling violet lightning encircle the central vertical crystal chrono-core.',
      safeName: 'Runic Steel Containment Vault',
      safeSubtitle: 'Riveted Iron Vault & Holo-Pad',
      safeDesc: 'A heavy riveted iron vault fitted with a glowing cyan electronic keypad guards the temporal weaver passkey.',
      safeBlockedBadge: 'REQUIRES CHRONO-CORE',
      termName: 'Reality-Weaver Console Desk',
      termSubtitle: 'Vacuum Tubes & Brass Astrolabe',
      termDesc: 'Glowing antique vacuum tubes, brass astrolabe dials, and holographic levers crown the left reality-weaver console.',
      termBlockedBadge: 'CORE + PASSKEY REQ.',
      doorName: 'Golden Dimensional Iris Portal',
      doorSubtitle: 'Celestial Interlocking Gate',
      doorDesc: 'Four carved golden-bronze celestial petals interlock over a starry void inside the monumental circular portal frame.',
      doorBlockedBadge: 'PORTAL CIPHER REQ.',
      verbs: { docs: 'Study the', gen: 'Stabilize the', term: 'Weave the', door: 'Unseal the' },
      demoItems: {
        notes: 'Chrono-Foundry Blueprints',
        telemetry: 'Temporal Coil Crystal',
        keycard: 'Weaver Harmonic Key',
        token: 'Golden Iris Cipher',
      },
    }),
    // Stage 3 Boss: The Astral Nexus Singularity Sanctum (mixed_3.png)
    makeFlavor({
      roomTitleSuffix: 'Astral Nexus Singularity Sanctum',
      sectorPrefix: 'ASTRAL NEXUS // BOSS III',
      ambientInitial: 'SINGULARITY UNBOUND // BEACON SPIRE DIM',
      ambientPowered: 'SINGULARITY HARMONIZED // NEXUS PORTAL ARMED',
      settingNoun: 'cosmic white-marble astral nexus boss sanctum floating inside a violet starfield nebula',
      docsName: 'Levitating Nexus Codex Plinth',
      docsSubtitle: 'Floating Tome & Astral Charts',
      docsDesc: 'An open astral book hovers gently above a gold-inlaid marble plinth framed by translucent holographic star-maps.',
      genName: 'Crystalline Singularity Spire',
      genSubtitle: 'Coiled Magenta-Cyan Beacon',
      genDesc: 'A towering faceted crystal spire wrapped in helical brass-and-steel containment coils radiates cosmic energy on the right.',
      safeName: 'Floating Celestial Cube Vault',
      safeSubtitle: 'Levitation Dais & Golden Gear Lock',
      safeDesc: 'An intricate brass-and-titanium cube vault hovers over a stepped marble dais with concentric golden lock rings.',
      safeBlockedBadge: 'REQUIRES SINGULARITY',
      termName: 'Starlight Master Nav Console',
      termSubtitle: 'Hovering Obsidian Holo-Platform',
      termDesc: 'A levitating obsidian-and-cyan command platform projects swirling golden orbital matrices above the marble star-map floor.',
      termBlockedBadge: 'SPIRE + SEAL REQ.',
      doorName: 'Emerald-Gold Astral Nexus Portal',
      doorSubtitle: 'Colossal Cosmic Rift Gateway',
      doorDesc: 'Encircled by giant floating metallic orbital rings, a radiant emerald-and-gold astral vortex marks the final exit across realities.',
      doorBlockedBadge: 'NEXUS CIPHER REQ.',
      verbs: { docs: 'Consult the', gen: 'Channel the', term: 'Command the', door: 'Cross the' },
      demoItems: {
        notes: 'Astral Nexus Codex',
        telemetry: 'Singularity Prism Core',
        keycard: 'Celestial Cube Key',
        token: 'Grand Nexus Seal',
      },
    }),
  ],
};

export function getRoomStageFlavor(
  theme: AdventureTheme | string,
  stageIndex = 0
): ThemeStationFlavor {
  const key = resolveVisualKey(theme);
  const clamped = Math.max(0, Math.min(2, Math.floor(stageIndex))) as 0 | 1 | 2;
  return STAGE_FLAVORS[key][clamped];
}
