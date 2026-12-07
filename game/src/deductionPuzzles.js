// Story-driven puzzle and interaction resolver (zero brute-force item mashing).

import { addClue, addItem, ITEM_DEFS, setDialogue } from './storyState.js';
import {
  buildLoggiaConfrontation,
  getMateoCourtyardDialogue,
  getPilarConservatoryDialogue,
  resolveConfrontationChoice,
} from './npcMemory.js';

export function resolveHotspotInteraction(state, hotspot, selectedItemId, callbacks) {
  const { enterScene, playSfx, openKilnDial, onStateChanged } = callbacks;

  if (hotspot.kind === 'exit' && !selectedItemId) {
    playSfx('step');
    enterScene(hotspot.targetScene, hotspot.arrival);
    return;
  }

  if (selectedItemId) {
    const handled = resolveItemOnHotspot(state, hotspot, selectedItemId, callbacks);
    state.selectedItemId = null;
    onStateChanged();
    if (handled) return;
  }

  switch (hotspot.id) {
    case 'crackedAmphora':
      state.flags.inspectedAmphora = true;
      if (addItem(state, 'shard')) {
        addClue(state, 'crack840');
        playSfx('clink');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'Spiderweb crazing across the cobalt shoulder! I lifted a loose Glaze Shard—this vessel was pulled near 840°C, nowhere near Mateo’s claimed 1120°C.',
          },
        ]);
      } else {
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'The festival amphora sits cracked in straw. Whatever blue coat hides its flaw should be tested in a pigment press.',
          },
        ]);
      }
      break;

    case 'glazeLedger':
      state.flags.inspectedLedgerStand = true;
      playSfx('paper');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Mateo’s firing receipt, freshly blotted: "Royal Cobalt Amphora — Fired 1120°C, sealed with Sun-Rosette Stamp before noon." Yet the wax ribbon is torn clean off.',
        },
      ]);
      break;

    case 'fountainGrate':
      if (!state.inventory.includes('waxSeal')) {
        playSfx('water');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'Beneath the turquoise runoff, a fleck of wax glints wedged inside the iron cistern grate. My Brass Loupe can hook and inspect it without dropping it into the drain.',
          },
        ]);
      } else {
        playSfx('water');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'Clear fountain water now. Someone rinsed raw blue dye down this grate in a hurry.',
          },
        ]);
      }
      break;

    case 'mateo': {
      playSfx('voiceMateo');
      const res = getMateoCourtyardDialogue(state);
      setDialogue(state, res.lines, res.choices ?? null);
      break;
    }

    case 'indigoVat':
      playSfx('water');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Warm saffron-indigo steep, swirled with crushed limestone chalk. Rich enough to fool a hurried eye—until the noon sun dries it brittle.',
        },
      ]);
      break;

    case 'pigmentPress':
      if (state.flags.testedTemper) {
        playSfx('clink');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'The brass screw still holds blue chalk powder—proof that the amphora’s glaze was patched cold, never vitrified in the kiln.',
          },
        ]);
      } else {
        playSfx('clink');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'Doña Pilar’s Brass Pigment Press. If I crush a Glaze Shard from the courtyard amphora under this screw, it will reveal whether the blue is fired glass or cold dye.',
          },
        ]);
      }
      break;

    case 'ledgerFolio':
      if (addItem(state, 'folio')) {
        addClue(state, 'folio1120');
        playSfx('paper');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'A torn dye folio tucked under the blotter: "Valsola cobalt vitrifies strictly at 1120°C; an 840°C pull crazes by dusk. Master Stamp moved to upper flue catch — D.P."',
          },
        ]);
      } else {
        playSfx('paper');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'Only ink rings left on the workbench. The torn folio in my satchel already names the true 1120°C vitrification mark.',
          },
        ]);
      }
      break;

    case 'pilar': {
      playSfx('voicePilar');
      const res = getPilarConservatoryDialogue(state);
      setDialogue(state, res.lines, res.choices ?? null);
      break;
    }

    case 'amphoraRack':
      playSfx('clink');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Tap one of Mateo’s older amphorae and it rings like a bronze bell—true 1120°C glassed cobalt. The forged courtyard vessel sounded dull as wet plaster.',
        },
      ]);
      break;

    case 'damperWheel':
      state.flags.inspectedDamper = true;
      playSfx('dial');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Fresh wood-ash coats only the 840°C stop-pin. The 1120°C brass slot is rubbed bright, wired straight to a counterweight beside the brick recess.',
        },
      ]);
      break;

    case 'firingDial':
      playSfx('dial');
      openKilnDial();
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Three enamel stops on the brass bezel: 840°C Low Slip, 980°C Bisque, and 1120°C Cobalt. The ledger and damper both point to the true cobalt vitrification mark.',
        },
      ]);
      break;

    case 'hiddenRecess':
      if (!state.flags.recessUnlocked) {
        playSfx('clink');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'A hollow brick recess sealed behind an iron flue catch. Turning the Firing Temperature Dial to the right mark will trip its counterweight.',
          },
        ]);
      } else if (!state.flags.stampCollected) {
        state.flags.stampCollected = true;
        addItem(state, 'masterStamp');
        addClue(state, 'flueStamp');
        playSfx('chime');
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'The Original Master Stamp—cast bronze with a clean sun-rosette die! Mateo and Pilar are waiting upstairs on the Bell-Tower Loggia. Time to settle the alibi.',
          },
        ]);
      } else {
        setDialogue(state, [
          {
            speaker: 'ines',
            text: 'The flue recess is empty now. The Master Stamp is safe in my satchel.',
          },
        ]);
      }
      break;

    case 'sunMosaic':
      state.flags.inspectedMosaic = true;
      playSfx('clink');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'The restored Sun-Tile Mosaic—every cobalt ray vitrified at 1120°C to outlast a century of salt wind. It deserves an honest amphora beside it.',
        },
      ]);
      break;

    case 'bronzeBell':
      playSfx('chime');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'The Guild Vespers Bell. When its bronze tongue strikes at sunset, the inspector expects a sealed verdict.',
        },
      ]);
      break;

    case 'mateoLoggia':
    case 'pilarLoggia':
      startLoggiaConfrontation(state, playSfx);
      break;

    default:
      setDialogue(state, [{ speaker: 'ines', text: 'Warm limestone and sunlit clay—nothing else concealed here.' }]);
      break;
  }

  onStateChanged();
}

function resolveItemOnHotspot(state, hotspot, itemId, callbacks) {
  const { playSfx } = callbacks;

  if (itemId === 'loupe' && hotspot.id === 'fountainGrate') {
    if (addItem(state, 'waxSeal')) {
      addClue(state, 'cisternSeal');
      playSfx('chime');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'Got it! Through the Brass Loupe I hooked a cracked Wax Seal from the grate—stamped with a sun-rosette and smeared with raw saffron-indigo dye, not kiln soot.',
        },
      ]);
      return true;
    }
    setDialogue(state, [{ speaker: 'ines', text: 'Only clear fountain water left behind the grate.' }]);
    return true;
  }

  if (itemId === 'loupe' && hotspot.id === 'crackedAmphora') {
    state.flags.inspectedAmphora = true;
    addItem(state, 'shard');
    addClue(state, 'crack840');
    playSfx('clink');
    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'At 10x magnification the story is unmistakable: unmelted chalk grains inside an 840°C craze-crack. I kept a Glaze Shard for the pigment press.',
      },
    ]);
    return true;
  }

  if (itemId === 'shard' && hotspot.id === 'pigmentPress') {
    if (!state.flags.testedTemper) {
      state.flags.testedTemper = true;
      addClue(state, 'temperMatch');
      playSfx('chime');
      setDialogue(state, [
        {
          speaker: 'ines',
          text: 'The Brass Pigment Press crushes the Glaze Shard into soft cobalt-indigo powder—identical to Pilar’s vat! True 1120°C glass would have scratched the brass.',
        },
      ]);
      return true;
    }
    setDialogue(state, [{ speaker: 'ines', text: 'Already verified: cold indigo-chalk slip over an 840°C body.' }]);
    return true;
  }

  if (itemId === 'waxSeal' && hotspot.id === 'mateo') {
    state.memory.mateoShownSeal = true;
    playSfx('voiceMateo');
    setDialogue(state, [
      {
        speaker: 'mateo',
        text: 'Where did you—the cistern grate?! Put that away before the Guild clerk sees! The ink on that wax is Pilar’s dye, not my soot.',
      },
    ]);
    return true;
  }

  if (itemId === 'waxSeal' && hotspot.id === 'pilar') {
    state.memory.pilarNoticedIndigo = true;
    playSfx('voicePilar');
    setDialogue(state, [
      {
        speaker: 'pilar',
        text: 'So Mateo tossed the broken seal into the fountain instead of the hearth. Fine—inspect the kiln’s firing dial at 1120°C if you want the bronze original.',
      },
    ]);
    return true;
  }

  if (itemId === 'masterStamp' && (hotspot.id === 'mateoLoggia' || hotspot.id === 'pilarLoggia' || hotspot.id === 'sunMosaic')) {
    startLoggiaConfrontation(state, playSfx);
    return true;
  }

  const item = ITEM_DEFS[itemId];
  setDialogue(state, [
    {
      speaker: 'ines',
      text: `My ${item ? item.name : 'tool'} does not belong on ${hotspot.name}. Follow the glaze and firing clues instead.`,
    },
  ]);
  return true;
}

export function testKilnTemperature(state, temp, playSfx) {
  state.flags.kilnTemp = temp;
  playSfx('dial');
  if (temp === 1120) {
    state.flags.recessUnlocked = true;
    playSfx('chime');
    setDialogue(state, [
      {
        speaker: 'ines',
        text: 'Click! At 1120°C—the true cobalt vitrification mark—the brass counterweight drops and springs open the hidden brick recess!',
      },
    ]);
    return true;
  }
  if (temp === 840) {
    setDialogue(state, [
      {
        speaker: 'ines',
        text: '840°C is the low shortcut Mateo used on the cracked amphora. The brass catch stays locked.',
      },
    ]);
    return false;
  }
  setDialogue(state, [
    {
      speaker: 'ines',
      text: '980°C only warms raw bisque clay—not hot enough to vitrify Valsola cobalt or trip the hidden counterweight.',
    },
  ]);
  return false;
}

export function startLoggiaConfrontation(state, playSfx) {
  if (state.flags.caseClosed) {
    const res = resolveConfrontationChoice(state, state.flags.endingId);
    setDialogue(state, res.lines, res.choices);
    return;
  }
  state.flags.confrontationStarted = true;
  playSfx('voicePilar');
  const conf = buildLoggiaConfrontation(state);
  setDialogue(state, conf.lines, conf.choices);
}

export function applyDialogueChoice(state, choiceId, callbacks) {
  if (choiceId === 'replay_game') {
    callbacks.resetGame();
    return;
  }
  callbacks.playSfx('chime');
  const res = resolveConfrontationChoice(state, choiceId);
  setDialogue(state, res.lines, res.choices);
  callbacks.onStateChanged();
}
