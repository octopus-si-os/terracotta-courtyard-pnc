// Deterministic screenshot presets for make.fun dossier capture and 6-room visual QA.

import { addClue, addItem, setDialogue } from './storyState.js';
import { buildLoggiaConfrontation } from './npcMemory.js';
import { getActiveHotspots } from './sceneAtlas.js';
import { teleportActor } from './navigation.js';

export function applyShotPreset(shotName, state, nav, pointer, uiCallbacks) {
  if (!shotName) return false;
  state.time = 1.65;

  if (shotName === 'cover') {
    state.sceneId = 'courtyard';
    ['shard', 'waxSeal', 'folio'].forEach((id) => addItem(state, id));
    addClue(state, 'crack840');
    addClue(state, 'cisternSeal');
    state.flags.inspectedAmphora = true;
    state.memory.metMateo = true;
    state.memory.mateoClaimed1120 = true;
    state.memory.mateoChallengedCrack = true;
    teleportActor(nav, { x: 432, y: 486, facing: 1 });
    setDialogue(state, [{
      speaker: 'mateo',
      text: 'Morning sea-mist chilled the plaza, Doña Ines—my kiln ran a true 1120°C before noon! Check the ledger stand if you doubt it.',
    }]);
    const hotspots = getActiveHotspots('courtyard', state);
    pointer.x = 812; pointer.y = 372; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'crackedAmphora') ?? null;
  } else if (shotName === 'conservatory') {
    state.sceneId = 'conservatory';
    ['shard', 'waxSeal', 'folio', 'saffronOil'].forEach((id) => addItem(state, id));
    ['crack840', 'cisternSeal'].forEach((c) => addClue(state, c));
    state.selectedItemId = 'shard';
    state.memory.metMateo = true; state.memory.mateoClaimed1120 = true;
    state.memory.metPilar = true; state.memory.pilarHeardMateoAlibi = true;
    teleportActor(nav, { x: 422, y: 478, facing: 1 });
    setDialogue(state, [{
      speaker: 'pilar',
      text: 'Let me guess: Mateo swore his kiln hit 1120°C and blamed the breeze. Crush his Glaze Shard in my Brass Pigment Press and see what cold paint hides.',
    }]);
    const hotspots = getActiveHotspots('conservatory', state);
    pointer.x = 556; pointer.y = 324; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'pigmentPress') ?? null;
  } else if (shotName === 'scriptorium') {
    state.sceneId = 'scriptorium';
    ['shard', 'waxSeal', 'folio', 'saffronOil', 'sealRubbing'].forEach((id) => addItem(state, id));
    ['crack840', 'cisternSeal', 'temperMatch', 'scriptoriumCipher'].forEach((c) => addClue(state, c));
    state.flags.shutterOpen = true;
    state.flags.cipherDecoded = true;
    state.selectedItemId = 'sealRubbing';
    state.memory.metLucia = true; state.memory.luciaSawCipher = true;
    teleportActor(nav, { x: 378, y: 474, facing: 1 });
    setDialogue(state, [{
      speaker: 'lucia',
      text: 'Ingenious—angling the sun-shutter exposed the Dawn Cart Ledger right under my eyes! Now drain the Cistern valves at HIGH · LOW · MID.',
    }]);
    const hotspots = getActiveHotspots('scriptorium', state);
    pointer.x = 556; pointer.y = 338; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'cipherDesk') ?? null;
  } else if (shotName === 'cistern') {
    state.sceneId = 'cistern';
    ['shard', 'waxSeal', 'folio', 'saffronOil', 'sealRubbing'].forEach((id) => addItem(state, id));
    ['crack840', 'cisternSeal', 'temperMatch', 'scriptoriumCipher'].forEach((c) => addClue(state, c));
    state.flags.sluiceValves = ['HIGH', 'LOW', 'MID'];
    state.flags.cisternDrained = true;
    state.flags.sluiceOpen = true;
    state.memory.metTomas = true; state.memory.tomasShownNotch = true;
    teleportActor(nav, { x: 344, y: 476, facing: 1 });
    setDialogue(state, [{
      speaker: 'tomas',
      text: 'You washed my crescent notch off the seal AND balanced SUN:HIGH · WAVE:LOW · CLAY:MID! Take the Bronze Flue Pin from the drained basin.',
    }]);
    const hotspots = getActiveHotspots('cistern', state);
    pointer.x = 526; pointer.y = 290; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'sluiceValves') ?? null;
  } else if (shotName === 'kiln') {
    state.sceneId = 'kiln';
    ['shard', 'waxSeal', 'folio', 'saffronOil', 'sealRubbing', 'flueKey'].forEach((id) => addItem(state, id));
    ['crack840', 'cisternSeal', 'temperMatch', 'scriptoriumCipher', 'cisternDrain'].forEach((c) => addClue(state, c));
    state.flags.testedTemper = true;
    state.flags.fluePinInserted = true;
    state.flags.kilnTemp = 1120;
    state.flags.recessUnlocked = true;
    state.flags.kilnDialOpen = true;
    teleportActor(nav, { x: 378, y: 476, facing: 1 });
    setDialogue(state, [{
      speaker: 'ines',
      text: 'Click! With Tomás’s Bronze Flue Pin seated at 1120°C—the true cobalt vitrification mark—the counterweight springs open the hidden brick recess!',
    }]);
    const hotspots = getActiveHotspots('kiln', state);
    pointer.x = 892; pointer.y = 324; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'hiddenRecess') ?? null;
  } else if (shotName === 'loggia') {
    state.sceneId = 'loggia';
    ['shard', 'waxSeal', 'folio', 'saffronOil', 'sealRubbing', 'flueKey', 'masterStamp'].forEach((id) => addItem(state, id));
    ['crack840', 'cisternSeal', 'temperMatch', 'scriptoriumCipher', 'cisternDrain', 'flueStamp'].forEach((c) => addClue(state, c));
    state.flags.testedTemper = true;
    state.flags.fluePinInserted = true;
    state.flags.kilnTemp = 1120;
    state.flags.recessUnlocked = true;
    state.flags.stampCollected = true;
    state.flags.confrontationStarted = true;
    state.memory.metMateo = true; state.memory.mateoChallengedCrack = true;
    state.memory.metPilar = true; state.memory.pilarHeardMateoAlibi = true; state.memory.pilarConfrontedTemper = true;
    state.memory.metTomas = true; state.memory.tomasShownNotch = true;
    state.memory.metLucia = true; state.memory.luciaSawCipher = true;
    teleportActor(nav, { x: 280, y: 462, facing: 1 });

    const conf = buildLoggiaConfrontation(state);
    setDialogue(state, [conf.lines[0]], conf.choices);

    const hotspots = getActiveHotspots('loggia', state);
    pointer.x = 580; pointer.y = 290; pointer.visible = true;
    pointer.hoveredHotspot = hotspots.find((h) => h.id === 'sunMosaic') ?? null;
  } else {
    return false;
  }

  uiCallbacks.syncAll();
  uiCallbacks.renderFrame();
  window.__SHOT_READY = true;
  return true;
}
