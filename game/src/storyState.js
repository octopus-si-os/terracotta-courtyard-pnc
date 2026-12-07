// Canonical story state, item definitions, clues, witness memory flags, and active UI state.

export const ITEM_DEFS = {
  loupe: {
    id: 'loupe',
    name: 'Brass Loupe',
    sub: '10x Restorer Lens',
    inspect: 'My heirloom brass loupe. Essential for glaze crazing, micro-stamps, and anything hidden in shadow.',
  },
  shard: {
    id: 'shard',
    name: 'Glaze Shard',
    sub: '840°C Crack',
    inspect: 'A chipped cobalt flake from the festival amphora. Hairline crazing—pulled far below 1120°C.',
  },
  waxSeal: {
    id: 'waxSeal',
    name: 'Wax Seal',
    sub: 'Indigo-Stained',
    inspect: 'A broken sun-rosette wax seal fished from the cistern grate. Stained with raw saffron-indigo dye, not kiln soot.',
  },
  folio: {
    id: 'folio',
    name: 'Ledger Folio',
    sub: '1120°C Formula',
    inspect: 'Doña Pilar’s torn dye sheet: "Cobalt slip vitrifies true at 1120°C. Cold-chalk dye cracks by dusk."',
  },
  masterStamp: {
    id: 'masterStamp',
    name: 'Master Stamp',
    sub: 'Bronze Sun-Die',
    inspect: 'The authentic Valsola Master Stamp, hidden inside the kiln’s 1120°C flue catch to keep it from the Guild.',
  },
};

export const CLUE_DEFS = {
  crack840: 'Festival amphora shows 840°C glaze crazing—contradicting Mateo’s noon firing receipt.',
  cisternSeal: 'Sun-rosette wax seal in the fountain drain is stained with cold conservatory indigo, not ash.',
  folio1120: 'Pilar’s ledger proves cobalt slip vitrifies only at 1120°C and logs a missing bronze stamp.',
  temperMatch: 'Brass Pigment Press test confirmed cold chalk and saffron-indigo inside the forged glaze shard.',
  flueStamp: 'Setting the kiln dial to 1120°C released a hidden wall recess holding the Original Master Stamp.',
};

export const SPEAKER_META = {
  ines: { name: 'INES SOLANO', tag: 'Art Restorer', cssClass: 'speaker-ines' },
  mateo: { name: 'MASTER MATEO', tag: 'Kiln-Master', cssClass: 'speaker-mateo' },
  pilar: { name: 'DOÑA PILAR', tag: 'Conservatory Archivist', cssClass: 'speaker-pilar' },
};

export function createInitialStoryState() {
  return {
    sceneId: 'courtyard',
    inventory: ['loupe'],
    selectedItemId: null,
    clues: new Set(),
    flags: {
      inspectedLedgerStand: false,
      inspectedAmphora: false,
      inspectedDamper: false,
      inspectedMosaic: false,
      testedTemper: false,
      kilnDialOpen: false,
      kilnTemp: 840,
      recessUnlocked: false,
      stampCollected: false,
      confrontationStarted: false,
      caseClosed: false,
      endingId: null,
    },
    memory: {
      metMateo: false,
      mateoClaimed1120: false,
      mateoChallengedCrack: false,
      mateoShownSeal: false,
      metPilar: false,
      pilarHeardMateoAlibi: false,
      pilarPressedFolio: false,
      pilarNoticedIndigo: false,
      pilarConfrontedTemper: false,
    },
    dialogueQueue: [],
    currentLine: {
      speaker: 'ines',
      text: 'The Guild inspector arrives at sunset, and the prize amphora in this courtyard is already crazed like dry mud. Time to check Master Mateo’s alibi.',
    },
    activeChoices: null,
    notebookOpen: false,
    showPins: false,
    muted: false,
    time: 0,
  };
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    return true;
  }
  return false;
}

export function addClue(state, clueId) {
  if (CLUE_DEFS[clueId] && !state.clues.has(clueId)) {
    state.clues.add(clueId);
    return true;
  }
  return false;
}

export function setDialogue(state, lines, choices = null) {
  const list = Array.isArray(lines) ? lines : [lines];
  if (list.length === 0) return;
  state.currentLine = list[0];
  state.dialogueQueue = list.slice(1);
  state.activeChoices = state.dialogueQueue.length === 0 ? choices : null;
  state.pendingChoicesAfterQueue = state.dialogueQueue.length > 0 ? choices : null;
}

export function advanceDialogue(state) {
  if (state.dialogueQueue.length > 0) {
    state.currentLine = state.dialogueQueue.shift();
    if (state.dialogueQueue.length === 0 && state.pendingChoicesAfterQueue) {
      state.activeChoices = state.pendingChoicesAfterQueue;
      state.pendingChoicesAfterQueue = null;
    }
    return true;
  }
  return false;
}

export function describeWitnessMemories(state) {
  const notes = [];
  if (state.memory.mateoClaimed1120) {
    notes.push('Mateo remembers insisting his noon firing hit a full 1120°C.');
  }
  if (state.memory.mateoChallengedCrack) {
    notes.push('Mateo remembers you spotted the 840°C hairline crazing on his crate.');
  }
  if (state.memory.mateoShownSeal) {
    notes.push('Mateo froze when you showed him the indigo-stained wax seal.');
  }
  if (state.memory.pilarHeardMateoAlibi) {
    notes.push('Doña Pilar remembers your report of Mateo’s damp-air excuse.');
  }
  if (state.memory.pilarNoticedIndigo) {
    notes.push('Doña Pilar noticed raw conservatory indigo on the cistern seal you recovered.');
  }
  if (state.memory.pilarPressedFolio) {
    notes.push('Doña Pilar knows you read her torn 1120°C firing sheet.');
  }
  if (state.memory.pilarConfrontedTemper) {
    notes.push('Doña Pilar knows you proved the cold-chalk glaze in her Brass Pigment Press.');
  }
  if (notes.length === 0) {
    notes.push('Speak with Master Mateo in the courtyard or Doña Pilar in the conservatory.');
  }
  return notes;
}

export function computeCurrentLead(state) {
  if (state.flags.caseClosed) {
    return 'Case resolved on the Bell-Tower Loggia. Revisit any witness or press Replay to test another verdict.';
  }
  if (state.flags.stampCollected) {
    return 'Lead: Ascend to the Bell-Tower Loggia from the Conservatory to confront Master Mateo and Doña Pilar.';
  }
  if (state.clues.has('folio1120') && !state.flags.recessUnlocked) {
    return 'Lead: Descend to the Vaulted Kiln Chamber and set the Firing Temperature Dial to the true cobalt mark (1120°C).';
  }
  if (state.inventory.includes('shard') && !state.flags.testedTemper) {
    return 'Lead: Test the Glaze Shard inside the Conservatory’s Brass Pigment Press and inspect the Torn Ledger Folio.';
  }
  if (!state.inventory.includes('waxSeal')) {
    return 'Lead: Inspect the Cracked Amphora Crate and examine the Fountain Cistern Grate with your Brass Loupe.';
  }
  return 'Lead: Enter the Botanical Dye Conservatory through the sunlit right archway.';
}

export function hasConfrontationReady(state) {
  return state.flags.stampCollected;
}
