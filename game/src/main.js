// Entry module for Terracotta Courtyard: The Kiln-Master's Alibi.
// Coordinates scene rendering, navigation, puzzles, UI panels, audio foley, and deterministic shot presets.

import {
  advanceDialogue,
  CLUE_DEFS,
  computeCurrentLead,
  createInitialStoryState,
  describeWitnessMemories,
  hasConfrontationReady,
  ITEM_DEFS,
  setDialogue,
  SPEAKER_META,
} from './storyState.js';
import { getActiveHotspots, getVisibleNpcs, SCENES } from './sceneAtlas.js';
import {
  applyDialogueChoice,
  resolveHotspotInteraction,
  startLoggiaConfrontation,
  testKilnTemperature,
} from './deductionPuzzles.js';
import { renderInventoryBar } from './inventoryBar.js';
import {
  commandWalk,
  createNavigator,
  depthScaleForY,
  drawNavigationEffects,
  teleportActor,
  updateNavigator,
} from './navigation.js';
import { renderKilnDialCanvas, renderSceneBackground } from './ligneClaireRenderer.js';
import { drawActor, drawSpeakerPortrait } from './silhouetteActors.js';
import {
  describeHoverAction,
  drawCanvasCursor,
  drawHotspotPins,
  updateCursorBadge,
} from './cursorFeedback.js';
import { attachInputManager } from './inputManager.js';
import { createFoleyAudio } from './foleyAudio.js';
import { applyShotPreset } from './shotPresets.js';

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');

const sceneNameEl = document.getElementById('scene-name');
const cursorBadgeEl = document.getElementById('cursor-badge');
const cursorVerbEl = document.getElementById('cursor-verb');
const cursorTargetEl = document.getElementById('cursor-target');

const portraitCanvas = document.getElementById('portrait-canvas');
const speakerEl = document.getElementById('dialogue-speaker');
const speakerTagEl = document.getElementById('dialogue-tag');
const dialogueTextEl = document.getElementById('dialogue-text');
const nextLineBtn = document.getElementById('btn-next-line');
const choiceTrayEl = document.getElementById('choice-tray');

const invSlotsEl = document.getElementById('inventory-slots');
const invHintEl = document.getElementById('inv-hint');
const clueCounterEl = document.getElementById('clue-counter');

const btnNotebook = document.getElementById('btn-notebook');
const btnPins = document.getElementById('btn-pins');
const btnMute = document.getElementById('btn-mute');

const notebookPanel = document.getElementById('notebook-panel');
const btnCloseNotebook = document.getElementById('btn-close-notebook');
const clueListEl = document.getElementById('clue-list');
const memoryListEl = document.getElementById('memory-list');
const currentLeadEl = document.getElementById('current-lead');

const kilnDialPanel = document.getElementById('kiln-dial-panel');
const kilnDialCanvas = document.getElementById('kiln-dial-canvas');
const dialNoteEl = document.getElementById('dial-note');
const btnCloseDial = document.getElementById('btn-close-dial');
const btnFireLatch = document.getElementById('btn-fire-latch');
const dialTempButtons = Array.from(document.querySelectorAll('.dial-temp-btn'));

const audio = createFoleyAudio();
let state = createInitialStoryState();
let nav = createNavigator(SCENES.courtyard.spawn);
const pointer = { x: 640, y: 360, visible: false, hoveredHotspot: null };

let lastRenderedSpeaker = null;
let shotMode = false;

function syncTopHud() {
  const scene = SCENES[state.sceneId];
  sceneNameEl.textContent = scene.title;
  btnPins.classList.toggle('active', state.showPins);
  btnNotebook.classList.toggle('active', state.notebookOpen);
  btnMute.classList.toggle('active', state.muted);
  btnMute.innerHTML = state.muted ? 'Muted <kbd>M</kbd>' : 'Sound <kbd>M</kbd>';
}

function syncDialogue() {
  const line = state.currentLine;
  if (!line) return;
  const meta = SPEAKER_META[line.speaker] ?? SPEAKER_META.ines;
  speakerEl.textContent = meta.name;
  speakerEl.className = meta.cssClass;
  speakerTagEl.textContent = meta.tag;
  dialogueTextEl.textContent = line.text;

  if (lastRenderedSpeaker !== line.speaker) {
    drawSpeakerPortrait(portraitCanvas, line.speaker);
    lastRenderedSpeaker = line.speaker;
  }

  nextLineBtn.classList.toggle('hidden', state.dialogueQueue.length === 0);

  choiceTrayEl.innerHTML = '';
  if (state.activeChoices && state.activeChoices.length > 0 && state.dialogueQueue.length === 0) {
    choiceTrayEl.classList.remove('hidden');
    for (const ch of state.activeChoices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn ' + (ch.accent ?? '');
      btn.dataset.choiceId = ch.id;
      btn.textContent = ch.label;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        audio.unlock();
        applyDialogueChoice(state, ch.id, {
          playSfx: audio.play,
          onStateChanged: syncAll,
          resetGame,
        });
      });
      choiceTrayEl.appendChild(btn);
    }
  } else {
    choiceTrayEl.classList.add('hidden');
  }
}

function syncInventory() {
  renderInventoryBar(state, invSlotsEl, invHintEl, clueCounterEl, (itemId) => {
    audio.unlock();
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
  notebookPanel.classList.toggle('hidden', !state.notebookOpen);
  if (!state.notebookOpen) return;

  clueListEl.innerHTML = '';
  if (state.clues.size === 0) {
    const li = document.createElement('li');
    li.textContent = 'No verified physical clues yet. Inspect the courtyard crate and fountain grate.';
    clueListEl.appendChild(li);
  } else {
    for (const clueId of state.clues) {
      const li = document.createElement('li');
      li.textContent = CLUE_DEFS[clueId];
      clueListEl.appendChild(li);
    }
  }

  memoryListEl.innerHTML = '';
  for (const note of describeWitnessMemories(state)) {
    const li = document.createElement('li');
    li.textContent = note;
    memoryListEl.appendChild(li);
  }

  currentLeadEl.textContent = computeCurrentLead(state);
}

function syncKilnDial() {
  const show = state.sceneId === 'kiln' && state.flags.kilnDialOpen;
  kilnDialPanel.classList.toggle('hidden', !show);
  if (!show) return;

  renderKilnDialCanvas(kilnDialCanvas, state.flags.kilnTemp, state.flags.recessUnlocked);
  for (const btn of dialTempButtons) {
    btn.classList.toggle('active', Number(btn.dataset.temp) === state.flags.kilnTemp);
  }
  dialNoteEl.textContent = state.flags.recessUnlocked
    ? '1120°C counterweight released! Inspect the open brick recess beside the damper.'
    : 'Select the true cobalt vitrification mark, then test the flue counterweight.';
}

function syncCursor() {
  const scene = SCENES[state.sceneId];
  const action = describeHoverAction(pointer.hoveredHotspot, state.selectedItemId, scene.shortName);
  updateCursorBadge(cursorBadgeEl, cursorVerbEl, cursorTargetEl, pointer, action);
}

function syncAll() {
  syncTopHud();
  syncDialogue();
  syncInventory();
  syncNotebook();
  syncKilnDial();
  syncCursor();
}

function enterScene(nextSceneId, arrivalPos) {
  const scene = SCENES[nextSceneId];
  if (!scene) return;
  state.sceneId = nextSceneId;
  state.flags.kilnDialOpen = false;
  state.selectedItemId = null;
  pointer.hoveredHotspot = null;
  teleportActor(nav, arrivalPos ?? scene.spawn);

  if (nextSceneId === 'loggia' && hasConfrontationReady(state) && !state.flags.confrontationStarted) {
    startLoggiaConfrontation(state, audio.play);
  } else if (nextSceneId === 'conservatory' && !state.memory.metPilar) {
    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'Sunlit emerald glass, steaming indigo, and Doña Pilar’s Brass Pigment Press. If the courtyard glaze is cold-dyed, the proof is in this room.',
      },
    ]);
  } else if (nextSceneId === 'kiln' && !state.flags.recessUnlocked) {
    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'Warm terracotta brick and fresh wood-ash. Look at that brass Firing Temperature Dial mounted beside the beehive arch.',
      },
    ]);
  } else if (nextSceneId === 'loggia' && !hasConfrontationReady(state)) {
    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'The Bell-Tower Loggia overlooks the whole bay. Once I recover the Original Master Stamp from the kiln, I can settle this alibi here.',
      },
    ]);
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

  // Depth-sort Ines and visible NPCs by foot Y coordinate
  const drawList = [];
  for (const npc of getVisibleNpcs(state.sceneId, state)) {
    drawList.push({
      id: npc.id,
      x: npc.x,
      y: npc.y,
      facing: npc.facing,
      walking: false,
      talking: state.currentLine?.speaker === npc.id,
      scale: depthScaleForY(npc.y, scene.scaleBand),
    });
  }
  drawList.push({
    id: 'ines',
    x: nav.x,
    y: nav.y,
    facing: nav.facing,
    walking: nav.walking,
    walkPhase: nav.walkPhase,
    talking: state.currentLine?.speaker === 'ines',
    holdingLoupe: state.selectedItemId === 'loupe' || state.sceneId === 'courtyard',
    scale: depthScaleForY(nav.y, scene.scaleBand),
  });

  drawList.sort((a, b) => a.y - b.y);
  for (const actor of drawList) {
    drawActor(ctx, actor.id, actor.x, actor.y, {
      scale: actor.scale,
      facing: actor.facing,
      walking: actor.walking,
      walkPhase: actor.walkPhase,
      talking: actor.talking,
      holdingLoupe: actor.holdingLoupe,
      time: state.time,
    });
  }

  const hotspots = getActiveHotspots(state.sceneId, state);
  drawHotspotPins(ctx, hotspots, pointer.hoveredHotspot?.id ?? null, state.showPins, state.time);
  drawCanvasCursor(ctx, pointer, pointer.hoveredHotspot, state.selectedItemId);
}

// Button & panel listeners
btnNotebook.addEventListener('click', () => {
  audio.unlock();
  audio.play('paper');
  state.notebookOpen = !state.notebookOpen;
  syncAll();
});

btnCloseNotebook.addEventListener('click', () => {
  state.notebookOpen = false;
  syncAll();
});

btnPins.addEventListener('click', () => {
  audio.unlock();
  state.showPins = !state.showPins;
  syncAll();
});

btnMute.addEventListener('click', () => {
  state.muted = audio.toggleMute();
  syncTopHud();
});

btnCloseDial.addEventListener('click', () => {
  state.flags.kilnDialOpen = false;
  syncKilnDial();
});

for (const btn of dialTempButtons) {
  btn.addEventListener('click', () => {
    audio.unlock();
    state.flags.kilnTemp = Number(btn.dataset.temp);
    audio.play('dial');
    syncKilnDial();
  });
}

btnFireLatch.addEventListener('click', () => {
  audio.unlock();
  testKilnTemperature(state, state.flags.kilnTemp, audio.play);
  syncAll();
});

nextLineBtn.addEventListener('click', () => {
  audio.unlock();
  if (advanceDialogue(state)) {
    audio.play('paper');
    syncDialogue();
  }
});

// Canvas & keyboard interactions
attachInputManager(canvas, state, pointer, {
  unlockAudio: () => audio.unlock(),
  onPointerUpdate: () => syncCursor(),
  onCancelSelection: () => {
    if (state.selectedItemId) {
      state.selectedItemId = null;
      syncAll();
    }
  },
  onTogglePins: () => {
    state.showPins = !state.showPins;
    syncAll();
  },
  onToggleNotebook: () => {
    audio.play('paper');
    state.notebookOpen = !state.notebookOpen;
    syncAll();
  },
  onToggleMute: () => {
    state.muted = audio.toggleMute();
    syncTopHud();
  },
  onEscape: () => {
    state.selectedItemId = null;
    state.notebookOpen = false;
    state.flags.kilnDialOpen = false;
    syncAll();
  },
  onAdvanceDialogue: () => {
    if (advanceDialogue(state)) {
      audio.play('paper');
      syncDialogue();
    }
  },
  onSelectItem: (itemId) => {
    state.selectedItemId = state.selectedItemId === itemId ? null : itemId;
    syncAll();
  },
  onClickFloor: (x, y, isDouble) => {
    state.flags.kilnDialOpen = false;
    state.notebookOpen = false;
    const scene = SCENES[state.sceneId];
    commandWalk(nav, x, y, scene, { fast: isDouble });
    syncKilnDial();
    syncNotebook();
  },
  onClickHotspot: (hotspot, isDouble) => {
    state.notebookOpen = false;
    if (hotspot.id !== 'firingDial') state.flags.kilnDialOpen = false;
    const scene = SCENES[state.sceneId];
    const chosenItem = state.selectedItemId;
    commandWalk(nav, hotspot.stand.x, hotspot.stand.y, scene, {
      fast: isDouble,
      instant: isDouble && hotspot.kind === 'exit',
      finalFacing: hotspot.stand.facing,
      rippleColor: hotspot.kind === 'exit' ? '#b83063' : '#c85a32',
      onArrive: () => {
        nav.facing = hotspot.stand.facing;
        resolveHotspotInteraction(state, hotspot, chosenItem, {
          enterScene,
          playSfx: audio.play,
          openKilnDial: () => {
            state.flags.kilnDialOpen = true;
            syncKilnDial();
          },
          onStateChanged: syncAll,
        });
      },
    });
  },
});

// Expose read-only inspection handle for automated Playwright verification
window.__GAME_STATE = () => ({
  sceneId: state.sceneId,
  inventory: [...state.inventory],
  selectedItemId: state.selectedItemId,
  clues: [...state.clues],
  flags: { ...state.flags },
  memory: { ...state.memory },
  speaker: state.currentLine?.speaker ?? null,
  dialogue: state.currentLine?.text ?? '',
  choices: state.activeChoices ? state.activeChoices.map((c) => c.id) : [],
  ines: { x: Math.round(nav.x), y: Math.round(nav.y), walking: nav.walking },
});

// Boot: check ?shot= parameter for deterministic screenshot capture
const params = new URLSearchParams(window.location.search);
const requestedShot = params.get('shot');
if (requestedShot) {
  shotMode = applyShotPreset(requestedShot, state, nav, pointer, { syncAll, renderFrame });
} else {
  syncAll();
  renderFrame();
  window.__SHOT_READY = true;
}

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!shotMode) {
    state.time += dt;
    updateNavigator(nav, dt, audio.play);
    renderFrame();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
