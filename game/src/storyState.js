// Canonical story state, 8 inventory items, 6 physical clues, 4-NPC witness memory ledger, and UI state.

export const ITEM_DEFS = {
  loupe: {
    id: 'loupe',
    name: 'Brass Loupe',
    sub: '10x Lens',
    inspect: 'My heirloom 10x brass loupe. Reveals glaze crazing, hidden notches, and raking-light cipher marks.',
  },
  shard: {
    id: 'shard',
    name: 'Glaze Shard',
    sub: '840°C Flake',
    inspect: 'A chipped cobalt flake from the festival amphora. Hairline crazing proves an 840°C pull—far below 1120°C.',
  },
  waxSeal: {
    id: 'waxSeal',
    name: 'Wax Seal',
    sub: 'Indigo Smear',
    inspect: 'A broken sun-rosette wax seal hooked from the cistern grate. Thick raw indigo hides the maker mark underneath.',
  },
  folio: {
    id: 'folio',
    name: 'Ledger Folio',
    sub: '1120°C Note',
    inspect: 'Pilar’s torn firing sheet: "Cobalt vitrifies at 1120°C. Cipher locked by raking sun; bronze stamp in upper flue."',
  },
  saffronOil: {
    id: 'saffronOil',
    name: 'Saffron Solvent',
    sub: 'Dye Stripper',
    inspect: 'Citrus-saffron turpentine from the Scriptorium. Combine it with the Wax Seal in my satchel to strip raw indigo.',
  },
  sealRubbing: {
    id: 'sealRubbing',
    name: 'Decoded Seal',
    sub: 'Notch + Code',
    inspect: 'Stripped clean of blue dye! Shows Apprentice Tomás’s crescent notch and the cistern cipher watermark.',
  },
  flueKey: {
    id: 'flueKey',
    name: 'Bronze Flue Pin',
    sub: 'Counterweight',
    inspect: 'A notched bronze counterweight pin fished from the drained cistern. Fits the Kiln’s 1120°C brass damper wheel.',
  },
  masterStamp: {
    id: 'masterStamp',
    name: 'Master Stamp',
    sub: 'Bronze Sun-Die',
    inspect: 'The authentic Valsola Master Stamp, recovered from the 1120°C kiln flue recess. Proof for the Loggia tribunal.',
  },
};

export const CLUE_DEFS = {
  crack840: 'Courtyard amphora shows 840°C craze cracks—contradicting Mateo’s noon 1120°C receipt.',
  cisternSeal: 'Sun-rosette wax seal from the fountain drain is coated in raw conservatory indigo.',
  temperMatch: 'Brass Pigment Press crushed the Glaze Shard into soft cold-chalk dye, not vitrified glass.',
  scriptoriumCipher: 'Raking-light Scriptorium ledger exposes the dawn cart crash and sluice valve order: HIGH · LOW · MID.',
  cisternDrain: 'Setting the Cistern valves (HIGH·LOW·MID) drained the basin and yielded Tomás’s dropped Bronze Flue Pin.',
  flueStamp: 'Pinning the damper and firing dial to 1120°C released the hidden kiln recess holding the Master Stamp.',
};

export const SPEAKER_META = {
  ines: { name: 'INES SOLANO', tag: 'Art Restorer', cssClass: 'speaker-ines' },
  mateo: { name: 'MASTER MATEO', tag: 'Kiln-Master', cssClass: 'speaker-mateo' },
  pilar: { name: 'DOÑA PILAR', tag: 'Dye Archivist', cssClass: 'speaker-pilar' },
  tomas: { name: 'TOMÁS', tag: 'Kiln Apprentice', cssClass: 'speaker-tomas' },
  lucia: { name: 'NOTARY LUCIA', tag: 'Guild Inspector', cssClass: 'speaker-lucia' },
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
      inspectedFolio: false,
      inspectedFrieze: false,
      inspectedDamper: false,
      inspectedAsh: false,
      inspectedMosaic: false,
      testedTemper: false,
      shutterOpen: false,
      cipherDecoded: false,
      sluiceOpen: false,
      sluiceValves: ['LOW', 'MID', 'LOW'],
      cisternDrained: false,
      fluePinInserted: false,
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
      metTomas: false,
      tomasConfessedCart: false,
      tomasShownNotch: false,
      tomasSawDrain: false,
      metLucia: false,
      luciaWarnedSunset: false,
      luciaSawCipher: false,
      luciaShownProof: false,
    },
    dialogueQueue: [],
    pendingChoicesAfterQueue: null,
    currentLine: {
      speaker: 'ines',
      text: 'Notary Lucia seals the Guild charter at sunset, and the prize amphora in this courtyard is crazed like dry mud. Time to test Master Mateo’s alibi.',
    },
    activeChoices: null,
    notebookOpen: false,
    showPins: false,
    muted: false,
    time: 0,
  };
}

export function addItem(state, itemId) {
  if (!ITEM_DEFS[itemId] || state.inventory.includes(itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

export function addClue(state, clueId) {
  if (!CLUE_DEFS[clueId] || state.clues.has(clueId)) return false;
  state.clues.add(clueId);
  return true;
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
  if (state.dialogueQueue.length === 0) return false;
  state.currentLine = state.dialogueQueue.shift();
  if (state.dialogueQueue.length === 0 && state.pendingChoicesAfterQueue) {
    state.activeChoices = state.pendingChoicesAfterQueue;
    state.pendingChoicesAfterQueue = null;
  }
  return true;
}

export function describeWitnessMemories(state) {
  const m = state.memory;
  const notes = [];
  if (m.mateoClaimed1120) notes.push('Mateo remembers swearing his noon firing hit 1120°C.');
  if (m.mateoChallengedCrack) notes.push('Mateo remembers you exposed the 840°C craze cracks on his crate.');
  if (m.mateoShownSeal) notes.push('Mateo froze when you held up the indigo-stained wax seal.');
  if (m.pilarHeardMateoAlibi) notes.push('Doña Pilar remembers your report of Mateo’s sea-mist alibi.');
  if (m.pilarNoticedIndigo) notes.push('Doña Pilar noticed raw conservatory dye on the cistern seal.');
  if (m.pilarConfrontedTemper) notes.push('Doña Pilar knows you proved cold chalk inside her Brass Pigment Press.');
  if (m.tomasConfessedCart) notes.push('Apprentice Tomás remembers admitting the mule cart cracked the true jar at dawn.');
  if (m.tomasShownNotch) notes.push('Tomás flinched when you showed the Decoded Seal bearing his crescent notch.');
  if (m.tomasSawDrain) notes.push('Tomás watched you drain the cistern and recover his dropped Bronze Flue Pin.');
  if (m.luciaWarnedSunset) notes.push('Notary Lucia remembers setting the sunset Vespers deadline on your audit.');
  if (m.luciaSawCipher) notes.push('Notary Lucia saw you angle the raking shutter to read the Dawn Cart Ledger.');
  if (m.luciaShownProof) notes.push('Notary Lucia logged the physical evidence you presented in the Scriptorium.');
  if (notes.length === 0) {
    notes.push('Question Mateo in the Courtyard, Pilar in the Conservatory, Tomás in the Cistern, and Lucia in the Scriptorium.');
  }
  return notes;
}

export function computeCurrentLead(state) {
  if (state.flags.caseClosed) return 'Case settled on the Bell-Tower Loggia. Replay to test another verdict.';
  if (state.flags.stampCollected) return 'Lead: Ascend from the Scriptorium to the Bell-Tower Loggia for the sunset tribunal.';
  if (state.inventory.includes('flueKey') && !state.flags.recessUnlocked) {
    return 'Lead: Fit the Bronze Flue Pin into the Kiln Damper Wheel and set the Firing Dial to 1120°C.';
  }
  if (state.flags.cipherDecoded && !state.inventory.includes('flueKey')) {
    return 'Lead: Descend to the Rainwater Cistern and set the Sluice Valves to HIGH · LOW · MID.';
  }
  if (state.inventory.includes('waxSeal') && !state.flags.cipherDecoded) {
    return 'Lead: Enter the Glaze Scriptorium, combine Saffron Solvent + Wax Seal, open the Sun-Shutter, and decode the Cipher Ledger.';
  }
  if (state.inventory.includes('shard') && !state.flags.testedTemper) {
    return 'Lead: Test the Glaze Shard in the Conservatory’s Brass Pigment Press and take the Torn Ledger Folio.';
  }
  return 'Lead: Inspect the Cracked Amphora Crate and use your Brass Loupe on the Fountain Cistern Grate.';
}

export function hasConfrontationReady(state) {
  return state.flags.stampCollected;
}
