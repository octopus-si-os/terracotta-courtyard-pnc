// Deterministic screenshot presets for make.fun dossier capture (1-cover through 4-loggia).

import { addClue, addItem, setDialogue } from './storyState.js';
import { buildLoggiaConfrontation } from './npcMemory.js';
import { getActiveHotspots } from './sceneAtlas.js';
import { teleportActor } from './navigation.js';

export function applyShotPreset(shotName, state, nav, pointer, uiCallbacks) {
  if (!shotName) return false;
  state.time = 1.65;

  if (shotName === 'cover') {
    state.sceneId = 'courtyard';
    addItem(state, 'shard');
    addItem(state, 'waxSeal');
    addClue(state, 'crack840');
    addClue(state, 'cisternSeal');
    state.flags.inspectedAmphora = true;
    state.memory.metMateo = true;
    state.memory.mateoClaimed1120 = true;
    state.memory.mateoChallengedCrack = true;
    teleportActor(nav, { x: 432, y: 486, facing: 1 });

    setDialogue(state, [
      {
        speaker: 'mateo',
        text: 'Morning sea-mist chilled the plaza, Doña Ines—my kiln ran a true 1120°C before noon! Check the ledger stand if you doubt my cobalt seal.',
      },
    ]);

    const hotspots = getActiveHotspots('courtyard', state);
    pointer.x = 806;
    pointer.y = 374;
    pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'crackedAmphora') ?? null;
  } else if (shotName === 'conservatory') {
    state.sceneId = 'conservatory';
    addItem(state, 'shard');
    addItem(state, 'waxSeal');
    addItem(state, 'folio');
    addClue(state, 'crack840');
    addClue(state, 'cisternSeal');
    addClue(state, 'folio1120');
    state.selectedItemId = 'shard';
    state.memory.metMateo = true;
    state.memory.mateoClaimed1120 = true;
    state.memory.metPilar = true;
    state.memory.pilarHeardMateoAlibi = true;
    teleportActor(nav, { x: 422, y: 478, facing: 1 });

    setDialogue(state, [
      {
        speaker: 'pilar',
        text: 'Let me guess: Master Mateo swore his kiln hit 1120°C and blamed the breeze. Crush his shard in my Brass Pigment Press and see what blue paint hides.',
      },
    ]);

    const hotspots = getActiveHotspots('conservatory', state);
    pointer.x = 556;
    pointer.y = 324;
    pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'pigmentPress') ?? null;
  } else if (shotName === 'kiln') {
    state.sceneId = 'kiln';
    addItem(state, 'shard');
    addItem(state, 'waxSeal');
    addItem(state, 'folio');
    addClue(state, 'crack840');
    addClue(state, 'cisternSeal');
    addClue(state, 'folio1120');
    addClue(state, 'temperMatch');
    state.flags.testedTemper = true;
    state.flags.kilnTemp = 1120;
    state.flags.recessUnlocked = true;
    state.flags.kilnDialOpen = true;
    teleportActor(nav, { x: 378, y: 476, facing: 1 });

    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'Click! At 1120°C—the true cobalt vitrification mark from Pilar’s folio—the brass counterweight drops and springs open the hidden brick recess!',
      },
    ]);

    const hotspots = getActiveHotspots('kiln', state);
    pointer.x = 892;
    pointer.y = 324;
    pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'hiddenRecess') ?? null;
  } else if (shotName === 'loggia') {
    state.sceneId = 'loggia';
    addItem(state, 'shard');
    addItem(state, 'waxSeal');
    addItem(state, 'folio');
    addItem(state, 'masterStamp');
    addClue(state, 'crack840');
    addClue(state, 'cisternSeal');
    addClue(state, 'folio1120');
    addClue(state, 'temperMatch');
    addClue(state, 'flueStamp');
    state.flags.testedTemper = true;
    state.flags.kilnTemp = 1120;
    state.flags.recessUnlocked = true;
    state.flags.stampCollected = true;
    state.flags.confrontationStarted = true;
    state.memory.metMateo = true;
    state.memory.mateoClaimed1120 = true;
    state.memory.mateoChallengedCrack = true;
    state.memory.metPilar = true;
    state.memory.pilarHeardMateoAlibi = true;
    state.memory.pilarConfrontedTemper = true;
    teleportActor(nav, { x: 332, y: 454, facing: 1 });

    const conf = buildLoggiaConfrontation(state);
    setDialogue(state, [conf.lines[0]], conf.choices);

    const hotspots = getActiveHotspots('loggia', state);
    pointer.x = 594;
    pointer.y = 290;
    pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'sunMosaic') ?? null;
  } else {
    return false;
  }

  uiCallbacks.syncAll();
  uiCallbacks.renderFrame();
  window.__SHOT_READY = true;
  return true;
}
