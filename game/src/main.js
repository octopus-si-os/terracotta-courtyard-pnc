// Entry module for Terracotta Courtyard: The Kiln-Master's Alibi (6 rooms, 40 hotspots, 6 puzzles, 4 NPCs, 8 items, 3 endings).

import {
  advanceDialogue, CLUE_DEFS, computeCurrentLead, createInitialStoryState,
  describeWitnessMemories, hasConfrontationReady, ITEM_DEFS, setDialogue, SPEAKER_META,
} from './storyState.js';
import { getActiveHotspots, getVisibleNpcs, SCENES } from './sceneAtlas.js';
import {
  applyDialogueChoice, combineInventoryItems, resolveHotspotInteraction,
  startLoggiaConfrontation, testKilnTemperature, testSluiceValves,
} from './deductionPuzzles.js';
import { renderInventoryBar } from './inventoryBar.js';
import {
  commandWalk, createNavigator, depthScaleForY, drawNavigationEffects, teleportActor, updateNavigator,
} from './navigation.js';
import {
  renderKilnDialCanvas, renderSceneBackground, renderSluiceGaugeCanvas,
} from './ligneClaireRenderer.js';
import { drawActor, drawSpeakerPortrait } from './silhouetteActors.js';
import {
  describeHoverAction, drawCanvasCursor, drawHotspotPins, updateCursorBadge,
} from './cursorFeedback.js';
import { attachInputManager } from './inputManager.js';
import { createFoleyAudio } from './foleyAudio.js';
import { applyShotPreset } from './shotPresets.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene-canvas');
const ctx = canvas.getContext('2d');
const dialTempButtons = [...document.querySelectorAll('.dial-temp-btn')];
const sluiceValveButtons = [...document.querySelectorAll('.sluice-valve-btn')];
const VALVE_CYCLE = ['LOW', 'MID', 'HIGH'];
const SCENE_INTROS = {
  conservatory: [(s) => !s.memory.metPilar, 'Sunlit emerald glass, steaming indigo, and Doña Pilar’s Brass Pigment Press. If the courtyard glaze is cold-dyed, the proof is here.'],
  scriptorium: [(s) => !s.memory.metLucia, 'The Glaze Scriptorium—tall cedar sun-shutters, saffron solvents, and Guild Notary Lucia auditing the Cobalt Cipher Ledger.'],
  cistern: [(s) => !s.memory.metTomas, 'Cool turquoise echoes beneath the fountain. Look at the three Brass Sluice Valves—and Apprentice Tomás lingering by the runoff basin.'],
  kiln: [(s) => !s.flags.recessUnlocked, 'Warm terracotta brick and fresh wood-ash. Beside the beehive arch sit the Firing Temperature Dial and Soot-Stained Damper Wheel.'],
  loggia: [(s) => !hasConfrontationReady(s), 'The Bell-Tower Loggia overlooks the bay. Once I recover the cast-bronze Master Stamp from the kiln, all four witnesses meet here.'],
};

const audio = createFoleyAudio();
let state = createInitialStoryState();
let nav = createNavigator(SCENES.courtyard.spawn);
const pointer = { x: 640, y: 360, visible: false, hoveredHotspot: null };
let lastRenderedSpeaker = null;
let shotMode = false;

function fillList(ul, items) {
  ul.innerHTML = '';
  for (const text of items) {
    const li = document.createElement('li');
    li.textContent = text;
    ul.appendChild(li);
  }
}

function syncTopHud() {
  $('scene-name').textContent = SCENES[state.sceneId].title;
  $('btn-pins').classList.toggle('active', state.showPins);
  $('btn-notebook').classList.toggle('active', state.notebookOpen);
  $('btn-mute').classList.toggle('active', state.muted);
  $('btn-mute').innerHTML = state.muted ? 'Muted <kbd>M</kbd>' : 'Sound <kbd>M</kbd>';
}

function syncDialogue() {
  const line = state.currentLine;
  if (!line) return;
  const meta = SPEAKER_META[line.speaker] ?? SPEAKER_META.ines;
  $('dialogue-speaker').textContent = meta.name;
  $('dialogue-speaker').className = meta.cssClass;
  $('dialogue-tag').textContent = meta.tag;
  $('dialogue-text').textContent = line.text;

  if (lastRenderedSpeaker !== line.speaker) {
    drawSpeakerPortrait($('portrait-canvas'), line.speaker);
    lastRenderedSpeaker = line.speaker;
  }

  $('btn-next-line').classList.toggle('hidden', state.dialogueQueue.length === 0);
  const tray = $('choice-tray');
  tray.innerHTML = '';
  if (state.activeChoices?.length > 0 && state.dialogueQueue.length === 0) {
    tray.classList.remove('hidden');
    for (const ch of state.activeChoices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn ' + (ch.accent ?? '');
      btn.dataset.choiceId = ch.id;
      btn.textContent = ch.label;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        audio.unlock();
        applyDialogueChoice(state, ch.id, { playSfx: audio.play, onStateChanged: syncAll, resetGame });
      });
      tray.appendChild(btn);
    }
  } else {
    tray.classList.add('hidden');
  }
}

function syncInventory() {
  renderInventoryBar(state, $('inventory-slots'), $('inv-hint'), $('clue-counter'), (itemId) => {
    audio.unlock();
    if (state.selectedItemId && state.selectedItemId !== itemId) {
      if (combineInventoryItems(state, state.selectedItemId, itemId, audio.play)) {
        state.selectedItemId = null;
        syncAll();
        return;
      }
    }
    audio.play('paper');
    if (state.selectedItemId === itemId) {
      state.selectedItemId = null;
      const def = ITEM_DEFS[itemId];
      if (def) setDialogue(state, [{ speaker: 'ines', text: def.inspect }]);
    } else {
      state.selectedItemId = itemId;
    }
    syncAll();
  });
}

function syncNotebook() {
  $('notebook-panel').classList.toggle('hidden', !state.notebookOpen);
  const showCard = state.sceneId === 'loggia' && state.flags.confrontationStarted && !state.notebookOpen;
  $('loggia-alibi-card').classList.toggle('hidden', !showCard);
  if (showCard) {
    fillList($('alibi-summary-list'), [
      '840°C Craze + Cold Indigo Press Proof',
      'Decoded Seal: Tomás’s Crescent Notch',
      'Scriptorium Cipher & Cistern Flue Pin',
      '1120°C Kiln Dial → Bronze Master Stamp',
    ]);
  }
  if (!state.notebookOpen) return;
  fillList($('clue-list'), state.clues.size
    ? [...state.clues].map((id) => CLUE_DEFS[id])
    : ['No verified physical clues yet. Inspect the courtyard crate and fountain grate.']);
  fillList($('memory-list'), describeWitnessMemories(state));
  $('current-lead').textContent = computeCurrentLead(state);
}

function syncKilnDial() {
  const show = state.sceneId === 'kiln' && state.flags.kilnDialOpen;
  $('kiln-dial-panel').classList.toggle('hidden', !show);
  if (!show) return;
  renderKilnDialCanvas($('kiln-dial-canvas'), state.flags.kilnTemp, state.flags.recessUnlocked);
  for (const btn of dialTempButtons) {
    btn.classList.toggle('active', Number(btn.dataset.temp) === state.flags.kilnTemp);
  }
  $('dial-note').textContent = state.flags.recessUnlocked
    ? '1120°C counterweight released! Inspect the open brick recess beside the damper.'
    : state.flags.fluePinInserted
      ? 'Bronze Flue Pin seated! Set 1120°C and test the flue counterweight.'
      : 'Select a mark, or seat the missing Bronze Flue Pin in the Damper Wheel first.';
}

function syncSluicePanel() {
  const show = state.sceneId === 'cistern' && state.flags.sluiceOpen;
  $('sluice-panel').classList.toggle('hidden', !show);
  if (!show) return;
  renderSluiceGaugeCanvas($('sluice-gauge-canvas'), state.flags.sluiceValves, state.flags.cisternDrained);
  sluiceValveButtons.forEach((btn, idx) => {
    const val = state.flags.sluiceValves[idx];
    $(`valve-val-${idx}`).textContent = val;
    btn.classList.toggle('valve-high', val === 'HIGH');
  });
  $('sluice-note').textContent = state.flags.cisternDrained
    ? 'Basin drained! Inspect the Turquoise Runoff Basin to collect the Bronze Flue Pin.'
    : 'Cycle SUN, WAVE, and CLAY to match the Aqueduct Frieze & Scriptorium cipher.';
}

function syncCursor() {
  const action = describeHoverAction(pointer.hoveredHotspot, state.selectedItemId, SCENES[state.sceneId].shortName);
  updateCursorBadge($('cursor-badge'), $('cursor-verb'), $('cursor-target'), pointer, action);
}

function syncAll() {
  syncTopHud(); syncDialogue(); syncInventory(); syncNotebook();
  syncKilnDial(); syncSluicePanel(); syncCursor();
}

function enterScene(nextSceneId, arrivalPos) {
  const scene = SCENES[nextSceneId];
  if (!scene) return;
  state.sceneId = nextSceneId;
  state.flags.kilnDialOpen = false;
  state.flags.sluiceOpen = false;
  state.selectedItemId = null;
  pointer.hoveredHotspot = null;
  teleportActor(nav, arrivalPos ?? scene.spawn);

  if (nextSceneId === 'loggia' && hasConfrontationReady(state) && !state.flags.confrontationStarted) {
    startLoggiaConfrontation(state, audio.play);
  } else {
    const intro = SCENE_INTROS[nextSceneId];
    if (intro && intro[0](state)) setDialogue(state, [{ speaker: 'ines', text: intro[1] }]);
  }
  syncAll();
}

function resetGame() {
  state = createInitialStoryState();
  nav = createNavigator(SCENES.courtyard.spawn);
  pointer.hoveredHotspot = null;
  lastRenderedSpeaker = null;
  syncAll();
}

function renderFrame() {
  const scene = SCENES[state.sceneId];
  renderSceneBackground(ctx, state.sceneId, state, pointer.hoveredHotspot, state.time);
  drawNavigationEffects(ctx, nav);
  const drawList = getVisibleNpcs(state.sceneId, state).map((npc) => ({
    id: npc.id, x: npc.x, y: npc.y, facing: npc.facing, walking: false,
    talking: state.currentLine?.speaker === npc.id,
    scale: depthScaleForY(npc.y, scene.scaleBand),
  }));
  drawList.push({
    id: 'ines', x: nav.x, y: nav.y, facing: nav.facing, walking: nav.walking, walkPhase: nav.walkPhase,
    talking: state.currentLine?.speaker === 'ines',
    holdingLoupe: state.selectedItemId === 'loupe' || state.sceneId === 'courtyard',
    scale: depthScaleForY(nav.y, scene.scaleBand),
  });
  drawList.sort((a, b) => a.y - b.y);
  for (const actor of drawList) drawActor(ctx, actor.id, actor.x, actor.y, { ...actor, time: state.time });
  drawHotspotPins(ctx, getActiveHotspots(state.sceneId, state), pointer.hoveredHotspot?.id ?? null, state.showPins, state.time);
  drawCanvasCursor(ctx, pointer, pointer.hoveredHotspot, state.selectedItemId);
}

const toggleLedger = () => {
  audio.unlock(); audio.play('paper'); state.notebookOpen = !state.notebookOpen; syncAll();
};
$('btn-notebook').addEventListener('click', toggleLedger);
$('clue-counter').addEventListener('click', toggleLedger);
$('btn-close-notebook').addEventListener('click', () => { state.notebookOpen = false; syncAll(); });
$('btn-pins').addEventListener('click', () => { audio.unlock(); state.showPins = !state.showPins; syncAll(); });
$('btn-mute').addEventListener('click', () => { state.muted = audio.toggleMute(); syncTopHud(); });

$('btn-close-dial').addEventListener('click', () => { state.flags.kilnDialOpen = false; syncKilnDial(); });
for (const btn of dialTempButtons) {
  btn.addEventListener('click', () => {
    audio.unlock(); state.flags.kilnTemp = Number(btn.dataset.temp); audio.play('dial'); syncKilnDial();
  });
}
$('btn-fire-latch').addEventListener('click', () => { audio.unlock(); testKilnTemperature(state, state.flags.kilnTemp, audio.play); syncAll(); });

$('btn-close-sluice').addEventListener('click', () => { state.flags.sluiceOpen = false; syncSluicePanel(); });
sluiceValveButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    audio.unlock();
    const cur = VALVE_CYCLE.indexOf(state.flags.sluiceValves[idx]);
    state.flags.sluiceValves[idx] = VALVE_CYCLE[(cur + 1) % VALVE_CYCLE.length];
    audio.play('dial'); syncSluicePanel();
  });
});
$('btn-drain-sluice').addEventListener('click', () => { audio.unlock(); testSluiceValves(state, audio.play); syncAll(); });
$('btn-next-line').addEventListener('click', () => { audio.unlock(); if (advanceDialogue(state)) { audio.play('paper'); syncDialogue(); } });

attachInputManager(canvas, state, pointer, {
  unlockAudio: () => audio.unlock(),
  onPointerUpdate: () => syncCursor(),
  onCancelSelection: () => { if (state.selectedItemId) { state.selectedItemId = null; syncAll(); } },
  onTogglePins: () => { state.showPins = !state.showPins; syncAll(); },
  onToggleNotebook: toggleLedger,
  onToggleMute: () => { state.muted = audio.toggleMute(); syncTopHud(); },
  onEscape: () => {
    state.selectedItemId = null; state.notebookOpen = false;
    state.flags.kilnDialOpen = false; state.flags.sluiceOpen = false; syncAll();
  },
  onAdvanceDialogue: () => { if (advanceDialogue(state)) { audio.play('paper'); syncDialogue(); } },
  onSelectItem: (itemId) => {
    if (state.selectedItemId && state.selectedItemId !== itemId) {
      if (combineInventoryItems(state, state.selectedItemId, itemId, audio.play)) {
        state.selectedItemId = null; syncAll(); return;
      }
    }
    state.selectedItemId = state.selectedItemId === itemId ? null : itemId;
    syncAll();
  },
  onClickFloor: (x, y, isDouble) => {
    state.flags.kilnDialOpen = false; state.flags.sluiceOpen = false; state.notebookOpen = false;
    commandWalk(nav, x, y, SCENES[state.sceneId], { fast: isDouble }); syncAll();
  },
  onClickHotspot: (hotspot, isDouble) => {
    state.notebookOpen = false;
    if (hotspot.id !== 'firingDial') state.flags.kilnDialOpen = false;
    if (hotspot.id !== 'sluiceValves') state.flags.sluiceOpen = false;
    const chosenItem = state.selectedItemId;
    commandWalk(nav, hotspot.stand.x, hotspot.stand.y, SCENES[state.sceneId], {
      fast: isDouble,
      instant: isDouble && hotspot.kind === 'exit',
      finalFacing: hotspot.stand.facing,
      rippleColor: hotspot.kind === 'exit' ? '#b83063' : '#c85a32',
      onArrive: () => {
        nav.facing = hotspot.stand.facing;
        resolveHotspotInteraction(state, hotspot, chosenItem, {
          enterScene, playSfx: audio.play,
          openKilnDial: () => { state.flags.kilnDialOpen = true; syncKilnDial(); },
          openSluicePanel: () => { state.flags.sluiceOpen = true; syncSluicePanel(); },
          onStateChanged: syncAll,
        });
      },
    });
  },
});

window.__GAME_STATE = () => ({
  sceneId: state.sceneId, inventory: [...state.inventory], selectedItemId: state.selectedItemId,
  clues: [...state.clues], flags: { ...state.flags, sluiceValves: [...state.flags.sluiceValves] },
  memory: { ...state.memory }, speaker: state.currentLine?.speaker ?? null,
  dialogue: state.currentLine?.text ?? '', choices: state.activeChoices ? state.activeChoices.map((c) => c.id) : [],
  ines: { x: Math.round(nav.x), y: Math.round(nav.y), walking: nav.walking },
  counts: {
    rooms: Object.keys(SCENES).length,
    hotspots: Object.values(SCENES).reduce((n, sc) => n + sc.hotspots.length, 0),
    items: Object.keys(ITEM_DEFS).length, clues: Object.keys(CLUE_DEFS).length,
    npcs: 4, puzzles: 6, endings: 3,
  },
});

const requestedShot = new URLSearchParams(window.location.search).get('shot');
if (requestedShot) {
  shotMode = applyShotPreset(requestedShot, state, nav, pointer, { syncAll, renderFrame });
} else {
  syncAll(); renderFrame(); window.__SHOT_READY = true;
}

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!shotMode) { state.time += dt; updateNavigator(nav, dt, audio.play); renderFrame(); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
